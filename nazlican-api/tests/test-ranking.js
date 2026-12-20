const { searchOpenAlex } = require("../api/openalex");
const { rankPapers } = require("../algorithms/ranking");

async function test() {
  try {
    const query = process.argv.slice(2).join(" ").trim();

if (!query) {
  console.log("Lütfen bir arama konusu gir.");
  return;
}

    console.log("Makaleler getiriliyor...");

    const papers = await searchOpenAlex(query, 10);

    console.log("Bulunan makale:", papers.length);
    console.log("Makaleler sıralanıyor...");

    const rankedPapers = await rankPapers(query, papers);

    console.log("\n--- EN İYİ 5 MAKALE ---");

    rankedPapers.slice(0, 5).forEach((paper, index) => {
      console.log(`\n${index + 1}. ${paper.title}`);
      console.log("Yıl:", paper.year);
      console.log("Atıf:", paper.citations);
      console.log("Benzerlik:", paper.similarity);
      console.log("Toplam puan:", paper.finalScore);
    });

  } catch (error) {
    console.error("Test başarısız:", error.message);
  }
}

test();