const BASE_URL = "https://eutils.ncbi.nlm.nih.gov/entrez/eutils";

const { XMLParser } = require("fast-xml-parser");

const parser = new XMLParser({
    ignoreAttributes: false,
    attributeNamePrefix: "",
});

async function searchPubMed(query, maxResults = 10) {
    try {
        // 1. Konuya göre makale ID'lerini bul
        const searchUrl = new URL(`${BASE_URL}/esearch.fcgi`);

        searchUrl.searchParams.set("db", "pubmed");
        searchUrl.searchParams.set("term", query);
        searchUrl.searchParams.set("retmax", maxResults);
        searchUrl.searchParams.set("retmode", "json");
        searchUrl.searchParams.set("sort", "relevance");

        const searchResponse = await fetch(searchUrl);
        if (!searchResponse.ok) {
            throw new Error(`PubMed arama hatası: ${searchResponse.status}`);
        }

        const searchData = await searchResponse.json();
        const ids = searchData.esearchresult.idlist;

        if (!ids || ids.length === 0) {
            return [];
        }

        // 2. Bulunan ID'lerin makale bilgilerini getir
        const fetchUrl = new URL(`${BASE_URL}/efetch.fcgi`);

        fetchUrl.searchParams.set("db", "pubmed");
        fetchUrl.searchParams.set("id", ids.join(","));
        fetchUrl.searchParams.set("retmode", "xml");

        const fetchResponse = await fetch(fetchUrl);
        if (!fetchResponse.ok) {
            throw new Error(`PubMed makale bilgisi hatası: ${fetchResponse.status}`);
        }

        const xmlData = await fetchResponse.text();
        const parsedData = parser.parse(xmlData);

        const articles = parsedData.PubmedArticleSet?.PubmedArticle || [];
        const articleList = Array.isArray(articles) ? articles : [articles];

        // 3. Makale bilgilerini düzenle
        return articleList.map((item) => {
            const article = item.MedlineCitation?.Article;

            const publicationTypeData = article.PublicationTypeList?.PublicationType;

const publicationTypes = publicationTypeData
    ? (Array.isArray(publicationTypeData)
        ? publicationTypeData
        : [publicationTypeData]
      ).map(type =>
        typeof type === "object" ? type["#text"] || "" : type
      ).filter(Boolean)
    : [];

            if (!article) return null;

            const title = article.ArticleTitle || "Başlık bulunamadı";

            const abstractData = article.Abstract?.AbstractText;
            let abstract = "";

            if (Array.isArray(abstractData)) {
                abstract = abstractData
                    .map((part) =>
                        typeof part === "object" ? part["#text"] || "" : part
                    )
                    .join(" ");
            } else if (typeof abstractData === "object" && abstractData !== null) {
                abstract = abstractData["#text"] || "";
            } else {
                abstract = abstractData || "";
            }

            const authorData = article.AuthorList?.Author || [];
            const authors = Array.isArray(authorData) ? authorData : [authorData];

            const authorNames = authors.map((author) => {
                const lastName = author.LastName || "";
                const foreName = author.ForeName || "";
                return `${foreName} ${lastName}`.trim();
            }).filter(Boolean);

            const pubDate = article.Journal?.JournalIssue?.PubDate;
            const year = Number.parseInt(
                pubDate?.Year || pubDate?.MedlineDate || "",
                10
            ) || null;

            const pmid = String(item.MedlineCitation?.PMID?.["#text"] || item.MedlineCitation?.PMID || "");
            
            const articleIds = item.PubmedData?.ArticleIdList?.ArticleId;

const articleIdList = articleIds
    ? (Array.isArray(articleIds) ? articleIds : [articleIds])
    : [];

const doiEntry = articleIdList.find(
    (id) =>
        typeof id === "object" &&
        String(id.IdType || id.idType || "").toLowerCase() === "doi"
);

const doi = doiEntry?.["#text"] || null;
            return {
    source: "PubMed",
    title,
    authors: authorNames,
    year,
    doi,
    citations: null,
type: publicationTypes[0] || null,
publicationType: publicationTypes[0] || null,
abstract,
    url: `https://pubmed.ncbi.nlm.nih.gov/${pmid}/`,
    pmid,
};
        }).filter(Boolean);

    } catch (error) {
        console.error("PubMed API hatası:", error.message);
        throw error;
    }
}

module.exports = { searchPubMed };