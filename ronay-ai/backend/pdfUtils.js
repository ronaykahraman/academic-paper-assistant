const fs = require("fs");

async function extractText(path) {
  const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");
  const data = new Uint8Array(typeof path === "string" ? fs.readFileSync(path) : path);
  const pdf = await pdfjs.getDocument({ data }).promise;
  const pages = [];
  for (let i = 1; i <= pdf.numPages; i++) {
    const page = await pdf.getPage(i);
    const content = await page.getTextContent();
    pages.push(content.items.map((item) => item.str).join(" "));
  }
  return pages;
}

function chunkPages(pages, size = 800, overlap = 100) {
  const chunks = [];
  pages.forEach((pageText, i) => {
    const clean = pageText.replace(/\s+/g, " ").trim();
    for (let start = 0; start < clean.length; start += size - overlap) {
      const piece = clean.slice(start, start + size);
      if (piece.length > 50) chunks.push({ page: i + 1, text: piece });
      if (start + size >= clean.length) break;
    }
  });
  return chunks;
}

module.exports = { extractText, chunkPages };