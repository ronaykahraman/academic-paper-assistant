const { searchOpenAlex } = require("./openalex");
const { searchPubMed } = require("./pubmed");
const { rankPapers } = require("../algorithms/ranking");

// Makale başlıklarını karşılaştırmaya uygun hale getir
function normalizeTitle(title) {
    return (title || "")
        .toLowerCase()
        .replace(/[^\p{L}\p{N}]/gu, "");
}

async function searchAllSources(query) {
    try {
        console.log("OpenAlex ve PubMed kaynaklarında arama yapılıyor...");

        const [openAlexResponse, pubMedResponse] = await Promise.allSettled([
    searchOpenAlex(query, 10),
    searchPubMed(query, 10),
]);

const openAlexResults =
    openAlexResponse.status === "fulfilled"
        ? openAlexResponse.value
        : [];

const pubMedResults =
    pubMedResponse.status === "fulfilled"
        ? pubMedResponse.value
        : [];

if (openAlexResponse.status === "rejected") {
    console.error("OpenAlex API hatası:", openAlexResponse.reason.message);
}

if (pubMedResponse.status === "rejected") {
    console.error("PubMed API hatası:", pubMedResponse.reason.message);
}

if (
    openAlexResponse.status === "rejected" &&
    pubMedResponse.status === "rejected"
) {
    throw new Error("OpenAlex ve PubMed kaynaklarının ikisinde de arama başarısız oldu.");
}

        console.log("OpenAlex sonuçları:", openAlexResults.length);
        console.log("PubMed sonuçları:", pubMedResults.length);

        const allPapers = [
            ...openAlexResults,
            ...pubMedResults,
        ];

        console.log(
    "OpenAlex örnek atıf:",
    openAlexResults[0]?.citations
);

console.log(
    "PubMed örnek atıf:",
    pubMedResults[0]?.citations
);

console.log(
    "PubMed örnek makale:",
    pubMedResults[0]?.title
);

console.log(
    "PubMed özet uzunluğu:",
    pubMedResults[0]?.abstract?.length
);

console.log(
    "PubMed yayın yılı:",
    pubMedResults[0]?.year
);

        // Tekrarlanan makaleleri temizle
        const uniquePapers = [];
        const seenDOIs = new Set();
        const seenTitles = new Set();

        for (const paper of allPapers) {
            const doi = paper.doi?.toLowerCase().trim();
            const title = normalizeTitle(paper.title);

            if (doi && seenDOIs.has(doi)) continue;
            if (title && seenTitles.has(title)) continue;

            if (doi) seenDOIs.add(doi);
            if (title) seenTitles.add(title);

            uniquePapers.push(paper);
        }

        console.log("Tekrarsız toplam makale:", uniquePapers.length);

        // Makaleleri puanlayarak sırala
        const rankedPapers = await rankPapers(query, uniquePapers);

        console.log("\nSIRALANMIŞ TÜM MAKALELER:");

rankedPapers.forEach((paper, index) => {
    console.log(
        index + 1,
        paper.source,
        paper.title,
        "Puan:",
        paper.finalScore
    );
});

        // Sıralanmış tüm makaleleri döndür
console.log("Sıralanmış tüm makaleler döndürülüyor:", rankedPapers.length);

return rankedPapers;

    } catch (error) {
        console.error("Makale arama hatası:", error.message);
        throw error;
    }
}

module.exports = { searchAllSources };