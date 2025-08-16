// script.js
const summarizeForm = document.getElementById("summarizeForm");
const shareForm = document.getElementById("shareForm");
const summarizeLoading = document.getElementById("summarizeLoading");
const shareLoading = document.getElementById("shareLoading");
const summarizeStatus = document.getElementById("summarizeStatus");
const shareStatus = document.getElementById("shareStatus");
const summaryTextarea = document.getElementById("summary");
const summaryToSendTextarea = document.getElementById("summaryToSend");

function showStatus(element, message, type) {
  element.textContent = message;
  element.className = `status-message ${type}`;
  element.style.display = "block";
}

function hideStatus(element) {
  element.style.display = "none";
}

// Handle summary generation
summarizeForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  hideStatus(summarizeStatus);
  summarizeLoading.style.display = "block";

  const transcript = document.getElementById("transcript").value;
  const instruction = document.getElementById("instruction").value;

  try {
    // Use the absolute path to the backend server, including the API endpoint
    const response = await fetch(
      "https://meeting-summarizer-backend-ekhu.onrender.com/api/summarize-form",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: transcript, instruction }),
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "Failed to generate summary");
    }

    const summary = data.summary || "⚠️ No summary returned";
    summaryTextarea.value = summary;
    summaryToSendTextarea.value = summary;

    showStatus(summarizeStatus, "Summary generated successfully!", "success");
  } catch (err) {
    showStatus(summarizeStatus, `Error: ${err.message}`, "error");
  } finally {
    summarizeLoading.style.display = "none";
  }
});

// Handle summary sharing
shareForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  hideStatus(shareStatus);
  shareLoading.style.display = "block";

  const to = document.getElementById("to").value;
  const subject = document.getElementById("subject").value;
  const text = summaryToSendTextarea.value;

  try {
    // Use the absolute path to the backend server, including the API endpoint
    const response = await fetch(
      "https://meeting-summarizer-backend-ekhu.onrender.com/api/share-form",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ to, subject, text }),
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "Failed to send email");
    }

    showStatus(shareStatus, data.message, "success");
  } catch (err) {
    showStatus(shareStatus, `Error: ${err.message}`, "error");
  } finally {
    shareLoading.style.display = "none";
  }
});

// Keep the summaryToSend textarea updated as the user edits the main summary
summaryTextarea.addEventListener("input", () => {
  summaryToSendTextarea.value = summaryTextarea.value;
});