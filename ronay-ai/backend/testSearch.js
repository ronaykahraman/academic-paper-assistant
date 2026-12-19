const { extractText, chunkPages } = require("./pdfUtils");
const { embedTexts, search } = require("./embed");

async function main() {
  const pages = await extractText(process.argv[2]);
  const chunks = chunkPages(pages);
  console.log("Embedding " + chunks.length + " chunks...");
  const vectors = await embedTexts(chunks.map((c) => c.text), "search_document: ");
  console.log("Done. Vector size:", vectors[0].length);

  const question = process.argv[3] || "What is the main result of the paper?";
  console.log("Question:", question);
  const results = await search(question, chunks, vectors);
  results.forEach((r) => {
    console.log("\nPage " + r.page + " (score " + r.score.toFixed(3) + "):");
    console.log(r.text.slice(0, 250));
  });
}

main().catch((e) => console.error(e.message));