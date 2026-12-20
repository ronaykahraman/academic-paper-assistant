const { searchOpenAlex } = require("../api/openalex");

async function test() {
  try {
    const papers = await searchOpenAlex("artificial intelligence", 5);

    console.log("Bulunan makale sayısı:", papers.length);

    papers.forEach((paper, index) => {
      console.log(`\n${index + 1}. ${paper.title}`);
      console.log("Yazarlar:", paper.authors.join(", "));
      console.log("Yıl:", paper.year);
      console.log("Atıf:", paper.citations);
      console.log("Özet:", paper.abstract.slice(0, 200));
    });
  } catch (error) {
    console.error("Test başarısız:", error.message);
  }
}

test();