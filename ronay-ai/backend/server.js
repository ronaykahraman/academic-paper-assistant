const express = require("express");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json({ limit: "2mb" }));
app.use("/api", require("./pdfRoutes"));
const OLLAMA_URL = "http://localhost:11434/api/chat";
const MODEL = "gemma3:4b";
const PORT = 3001;

app.post("/api/summarize", async (req, res) => {
  const { text } = req.body;

  if (!text || !text.trim()) {
    return res.status(400).json({ error: "text is required" });
  }

  // Small model: keep the input short
  const trimmed = text.slice(0, 6000);

  try {
    const response = await fetch(OLLAMA_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: MODEL,
        stream: false,
        messages: [
          {
            role: "system",
            content:
              "You summarize academic papers for students. Use only the provided text. Do not invent facts, links, or references.",
          },
          {
            role: "user",
            content:
              "Summarize the following text in 3 concise sentences. Output only the summary itself, with no introduction like 'Here is a summary'.\n\n" + trimmed,
          },
        ],
      }),
    });

    if (!response.ok) {
      throw new Error("Ollama returned status " + response.status);
    }

    const data = await response.json();
    res.json({ summary: data.message.content.trim() });
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ error: "Could not get a summary. Is Ollama running?" });
  }
});

app.listen(PORT, () => {
  console.log("Backend running at http://localhost:" + PORT);
});