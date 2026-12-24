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
const OVERVIEW = /(main|primary|key) (goal|aim|purpose|objective|idea|contribution|focus)|(goal|aim|purpose|objective) of|(paper|article|study|survey) about|summar|abstract|ana (amac|hedef|fikir)|amacı|özet|ne hakkında/i;

const documents = new Map();
let nextId = 1;

router.post("/upload-pdf", upload.single("file"), async (req, res) => {
  if (!req.file) return res.status(400).json({ error: "file is required" });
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
    if (err.name === "InvalidPDFException") {
      return res.status(422).json({ error: "This file is damaged or not a valid PDF." });
    }
    if (err.name === "PasswordException") {
      return res.status(422).json({ error: "This PDF is password protected." });
    }
    res.status(500).json({ error: "Could not process the PDF. Is Ollama running?" });
  }
});

router.post("/chat-pdf", async (req, res) => {
  const { docId, question } = req.body;
  const doc = documents.get(String(docId));
  if (!doc) return res.status(404).json({ error: "Document not found. Upload the PDF first." });
  if (!question || !question.trim()) return res.status(400).json({ error: "question is required" });

  const signal = abortOnClose(res);
  const started = Date.now();
  try {
    let top = await search(question, doc.chunks, doc.vectors, 5, signal);

    // General questions: always include the start of the paper (abstract)
    if (OVERVIEW.test(question)) {
      const intro = doc.chunks.slice(0, 4);
      const rest = top.filter((c) => !intro.some((i) => i.text === c.text)).slice(0, 2);
      top = [...intro, ...rest];
    }

    const context = top
      .map((c, i) => "[S" + (i + 1) + "] (Page " + c.page + ") " + c.text)
      .join("\n\n");

    const response = await fetch(OLLAMA_URL, {
      method: "POST",
      signal,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: MODEL,
        stream: false,
        keep_alive: "30m",
        options: { temperature: 0.1, num_predict: 400 },
        messages: [
          {
            role: "system",
            content:
              "You answer questions about an academic paper. Use only the provided passages. " +
              "Answer briefly and end each sentence with the passage it comes from, like [S1]. " +
              "A paper's objective is often stated as 'this paper', 'this survey' or 'we'. " +
              "Say 'I could not find this in the document.' only if no passage is related. " +
              "Do not invent facts, links, or references.",
          },
          { role: "user", content: "Passages:\n" + context + "\n\nQuestion: " + question },
        ],
      }),
    });
    if (!response.ok) throw new Error("Ollama returned status " + response.status);

    const data = await response.json();
    const raw = data.message.content;
    const tags = raw.match(/\[S\d+[^\]]*\]/g) || [];
    const cited = new Set(tags.flatMap((t) => t.match(/\d+/g)).map(Number));
    const answer = raw.replace(/\s*\[S\d+[^\]]*\]/g, "").trim();

    console.log("Answered in " + (Date.now() - started) / 1000 + " s");
    res.json({
      answer,
      sources: top.map((c, i) => ({
        page: c.page,
        excerpt: c.text,
        cited: cited.has(i + 1),
        score: c.score === undefined ? null : Number(c.score.toFixed(3)),
      })),
    });
  } catch (err) {
    if (signal.aborted) return;
    console.error(err.message);
    res.status(500).json({ error: "Could not get an answer. Is Ollama running?" });
  }
});

router.delete("/pdf/:docId", (req, res) => {
  if (documents.delete(req.params.docId)) console.log("Deleted document " + req.params.docId);
  res.status(204).end();
});

router.use((err, req, res, next) => {
  if (err.code === "LIMIT_FILE_SIZE") {
    return res.status(413).json({ error: "The PDF is larger than 20 MB." });
  }
  next(err);
});

module.exports = router;