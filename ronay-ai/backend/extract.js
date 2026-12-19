const fs = require("fs");

async function extractText(path) {
  const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");
  const data = new Uint8Array(fs.readFileSync(path));
  const pdf = await pdfjs.getDocument({ data }).promise;
  const pages = [];
  for (let i = 1; i <= pdf.numPages; i++) {
    const page = await pdf.getPage(i);
    const content = await page.getTextContent();
    pages.push(content.items.map((item) => item.str).join(" "));
  }
  return pages;
}

extractText(process.argv[2]).then((pages) => {
  console.log("Pages:", pages.length);
  console.log("First 500 characters of page 1:");
  console.log(pages[0].slice(0, 500));
});