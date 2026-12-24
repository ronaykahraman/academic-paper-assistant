const { searchAllSources } = require("../api/search");
const readline = require("readline");

const rl = readline.createInterface({
input: process.stdin,
output: process.stdout
});

rl.question("Hangi konuda makale aramak istiyorsunuz? ", async (query) => {
if (!query.trim()) {
console.log("Lütfen bir arama konusu girin.");
rl.close();
return;
}

try {
    console.log(`\n"${query}" konusu için makaleler aranıyor...\n`);

    const result = await searchAllSources(query);
    const papers = result.papers;
    const sourceStatus = result.sourceStatus;

    console.log("\nKAYNAK DURUMLARI:");

    console.log(
        "OpenAlex:",
        sourceStatus.openalex.status,
        sourceStatus.openalex.message || ""
    );

    console.log(
        "PubMed:",
        sourceStatus.pubmed.status,
        sourceStatus.pubmed.message || ""
    );

    console.log("\nKAYNAKLARA GÖRE SONUÇLAR:");

    console.log(
        "OpenAlex:",
        papers.filter(p => p.source === "OpenAlex").length
    );

    console.log(
        "PubMed:",
        papers.filter(p => p.source === "PubMed").length
    );

    console.log("\nTOPLAM MAKALE:", papers.length);
    console.log("\nMAKALE LİSTESİ:\n");

    papers.forEach((paper, index) => {
        console.log(`${index + 1}. ${paper.title}`);
        console.log("Kaynak:", paper.source);
        console.log("Yıl:", paper.year);
        console.log("Link:", paper.url);
        console.log("DOI:", paper.doi);
        console.log("Benzerlik Puanı:", paper.similarity);
        console.log("Atıf Puanı:", paper.citationScore);
        console.log("Güncellik Puanı:", paper.recencyScore);
        console.log("Yayın Türü Puanı:", paper.publicationTypeScore);
        console.log("Yayın Türü:", paper.publicationType || paper.type);
        console.log("Toplam Puan:", paper.finalScore);
        console.log("-----------------------------");
    });

} catch (error) {
    console.error("Test başarısız:", error.message);
} finally {
    rl.close();
}

});