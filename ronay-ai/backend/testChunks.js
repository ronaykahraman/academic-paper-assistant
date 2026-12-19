const { extractText, chunkPages } = require("./pdfUtils");

extractText(process.argv[2]).then((pages) => {
  const chunks = chunkPages(pages);
  console.log("Total chunks:", chunks.length);
  console.log("Chunk 0:", chunks[0]);
  console.log("Chunk 10:", chunks[10]);
});