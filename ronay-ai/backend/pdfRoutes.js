const express = require("express");
const multer = require("multer");
const { extractText, chunkPages } = require("./pdfUtils");
const { embedTexts, search } = require("./embed");
const { abortOnClose } = require("./abort");

const router = express.Router();
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 20 * 1024 * 1024 },
});

const OLLAMA_URL = "http://localhost:11434/api/chat";
const MODEL = "gemma3:4b";

// In-memory store: docId -> { name, chunks, vectors }
const documents = new Map();
let nextId = 1;

router.post("/upload-pdf", upload.single("file"), async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: "file is required" });
  }
  const signal = abortOnClose(res);
  try {
    const pages = await extractText(req.file.buffer);
    const chunks = chunkPages(pages);
    if (chunks.length === 0) {
      return res.status(422).json({ error: "No readable text found in this PDF" });
    }
    const vectors = await embedTexts(chunks.map((c) => c.text), "search_document: ", 16, signal);
    if (signal.aborted) return;
    const docId = String(nextId++);
    documents.set(docId, { name: req.file.originalname, chunks, vectors });
    res.json({ docId, name: req.file.originalname, pages: pages.length, chunks: chunks.length });
  } catch (err) {
    if (signal.aborted) return;
    console.error(err.message);
    res.status(500).json({ error: "Could not process the PDF. Is Ollama running?" });
  }
});

router.post("/chat-pdf", async (req, res) => {
  const { docId, question } = req.body;
  const doc = documents.get(String(docId));
  if (!doc) {
    return res.status(404).json({ error: "Document not found. Upload the PDF first." });
  }
  if (!question || !question.trim()) {
    return res.status(400).json({ error: "question is required" });
  }
  const signal = abortOnClose(res);
  try {
    const top = await search(question, doc.chunks, doc.vectors, 5, signal);
    const context = top.map((c) => "[Page " + c.page + "] " + c.text).join("\n\n");

    const response = await fetch(OLLAMA_URL, {
      method: "POST",
      signal,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: MODEL,
        stream: false,
        messages: [
          {
            role: "system",
            content:
              "You answer questions about an academic paper. Use only the provided context. " +
              "If the answer is not in the context, say: I could not find this in the document. " +
              "Do not invent facts, links, or references. Mention page numbers when useful.",
          },
          { role: "user", content: "Context:\n" + context + "\n\nQuestion: " + question },
        ],
      }),
    });
    if (!response.ok) {
      throw new Error("Ollama returned status " + response.status);
    }
    const data = await response.json();
    res.json({
      answer: data.message.content.trim(),
      sources: top.map((c) => ({ page: c.page, score: Number(c.score.toFixed(3)) })),
    });
  } catch (err) {
    if (signal.aborted) return;
    console.error(err.message);
    res.status(500).json({ error: "Could not get an answer. Is Ollama running?" });
  }
});

router.delete("/pdf/:docId", (req, res) => {
  if (documents.delete(req.params.docId)) {
    console.log("Deleted document " + req.params.docId);
  }
  res.status(204).end();
});

module.exports = router;