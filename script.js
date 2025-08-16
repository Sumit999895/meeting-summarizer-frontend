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

// Handle summary generation (UPDATED FOR STREAMING)
summarizeForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  hideStatus(summarizeStatus);
  summarizeLoading.style.display = "block";
  summaryTextarea.value = ""; // Clear previous summary

  const transcript = document.getElementById("transcript").value;
  const instruction = document.getElementById("instruction").value;

  try {
    const response = await fetch(
      "https://meeting-summarizer-backend-ekhu.onrender.com/api/summarize-form",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: transcript, instruction }),
      }
    );

    // CRITICAL FIX: Check if the HTTP status is okay before streaming
    if (!response.ok) {
        // Read the error message from the response body
        const errorData = await response.json();
        throw new Error(errorData.error || "Server responded with an error.");
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder("utf-8");

    // Start reading the stream
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;

      const chunk = decoder.decode(value);
      const lines = chunk.split("\n\n").filter(Boolean);

      for (const line of lines) {
        if (line.startsWith("data:")) {
          try {
            const data = JSON.parse(line.substring(5));
            if (data.content) {
              summaryTextarea.value += data.content;
              summaryTextarea.scrollTop = summaryTextarea.scrollHeight; // Auto-scroll
            }
          } catch (e) {
            console.error("Error parsing streamed JSON:", e);
          }
        }
      }
    }

    // Finalize the text after streaming is done
    summaryToSendTextarea.value = summaryTextarea.value;
    showStatus(summarizeStatus, "Summary generated successfully!", "success");
  } catch (err) {
    showStatus(summarizeStatus, `Error: ${err.message}`, "error");
  } finally {
    summarizeLoading.style.display = "none";
  }
});

// Handle summary sharing (no changes here)
shareForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  hideStatus(shareStatus);
  shareLoading.style.display = "block";

  const to = document.getElementById("to").value;
  const subject = document.getElementById("subject").value;
  const text = summaryToSendTextarea.value;

  try {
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