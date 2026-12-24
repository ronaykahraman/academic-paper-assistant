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

    // Kaynakların çalışma durumlarını belirle
    const sourceStatus = {
        openalex: {
            status: openAlexResponse.status === "fulfilled" ? "success" : "error",
            message: openAlexResponse.status === "fulfilled"
                ? null
                : "OpenAlex kaynağına şu anda ulaşılamıyor."
        },
        pubmed: {
            status: pubMedResponse.status === "fulfilled" ? "success" : "error",
            message: pubMedResponse.status === "fulfilled"
                ? null
                : "PubMed kaynağına şu anda ulaşılamıyor."
        }
    };

    if (openAlexResponse.status === "rejected") {
        console.error("OpenAlex API hatası:", openAlexResponse.reason.message);
    }

    if (pubMedResponse.status === "rejected") {
        console.error("PubMed API hatası:", pubMedResponse.reason.message);
    }

    console.log("OpenAlex sonuçları:", openAlexResults.length);
    console.log("PubMed sonuçları:", pubMedResults.length);

    // İki kaynaktan gelen makaleleri birleştir
    const allPapers = [
        ...openAlexResults,
        ...pubMedResults,
    ];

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

    // En az bir kaynak çalıştıysa makaleleri puanlayarak sırala
    const rankedPapers = uniquePapers.length > 0
        ? await rankPapers(query, uniquePapers)
        : [];

    console.log("\nSIRALANMIŞ MAKALELER:");

    rankedPapers.forEach((paper, index) => {
        console.log(
            index + 1,
            paper.source,
            paper.title,
            "Puan:",
            paper.finalScore
        );
    });

    console.log("Sıralanmış tüm makaleler döndürülüyor:", rankedPapers.length);

    // Makaleleri ve kaynak durumlarını birlikte döndür
    return {
        papers: rankedPapers,
        sourceStatus
    };

} catch (error) {
    console.error("Makale arama hatası:", error.message);
    throw error;
}

}

module.exports = { searchAllSources };