const { searchPubMed } = require("../api/pubmed");

async function test() {
    try {
        const papers = await searchPubMed("artificial intelligence in healthcare", 5);

        console.log("PubMed'den gelen makale sayısı:", papers.length);
        console.log("\nMakale sonuçları:\n");

        papers.forEach((paper, index) => {
            console.log(`${index + 1}. ${paper.title}`);
            console.log("Yıl:", paper.year);
            console.log("Yazarlar:", paper.authors.join(", "));
            console.log("Özet:", paper.abstract.substring(0, 250));
            console.log("Link:", paper.url);
            console.log("-----------------------------");
        });
    } catch (error) {
        console.error("Test başarısız:", error.message);
    }
}

test();