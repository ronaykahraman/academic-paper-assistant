const { embedTexts, cosine } = require("../../ronay-ai/backend/embed");

// Yayın türüne göre puan belirler.
function getPublicationTypeScore(paper) {
  const type = String(
    paper.publicationType || paper.type || ""
  ).toLowerCase();

  if (
    type.includes("systematic review") ||
    type.includes("meta-analysis")
  ) {
    return 1.0;
  }

  if (type.includes("review")) {
    return 0.9;
  }

  if (
    type.includes("article") ||
    type.includes("research")
  ) {
    return 0.8;
  }

  if (type.includes("editorial") || type.includes("letter")) {
    return 0.4;
  }

  if (!type) {
    return 0.5;
  }

  return 0.6;
}

// Makaleleri puanlayıp sıralar.
async function rankPapers(query, papers) {
  if (!query || !query.trim()) {
    throw new Error("Arama konusu boş olamaz.");
  }

  if (!papers || papers.length === 0) {
    return [];
  }

  // Arama konusunu vektöre dönüştür.
  const [queryVector] = await embedTexts(
    [query],
    "search_query: "
  );

  // Makale başlıkları ve özetlerini vektörleştir.
  const paperTexts = papers.map(
    (paper) => `${paper.title}. ${paper.abstract || ""}`
  );

  const paperVectors = await embedTexts(
    paperTexts,
    "search_document: "
  );

  const currentYear = new Date().getFullYear();

  const scoredPapers = papers.map((paper, index) => {
    // Anlamsal benzerlik
    const similarity = Math.max(
      0,
      cosine(queryVector, paperVectors[index])
    );

    // Güncellik puanı
    const publicationYear = Number(paper.year);

const hasValidYear =
  Number.isInteger(publicationYear) &&
  publicationYear >= 1800 &&
  publicationYear <= currentYear;

const recencyScore = hasValidYear
  ? Math.max(0, 1 - (currentYear - publicationYear) / 10)
  : null;

    // Atıf puanı
    const citationScore =
      paper.citations !== null &&
      paper.citations !== undefined
        ? Math.min(
            Math.log1p(Math.max(0, paper.citations)) /
              Math.log1p(1000),
            1
          )
        : null;

    // Yayın türü puanı
    const publicationTypeScore =
      getPublicationTypeScore(paper);

    let finalScore;

if (citationScore !== null && recencyScore !== null) {
  finalScore =
    similarity * 0.55 +
    citationScore * 0.20 +
    recencyScore * 0.15 +
    publicationTypeScore * 0.10;

} else if (citationScore === null && recencyScore !== null) {
  finalScore =
    similarity * 0.70 +
    recencyScore * 0.20 +
    publicationTypeScore * 0.10;

} else if (citationScore !== null && recencyScore === null) {
  finalScore =
    similarity * (0.55 / 0.85) +
    citationScore * (0.20 / 0.85) +
    publicationTypeScore * (0.10 / 0.85);

} else {
  finalScore =
    similarity * (0.70 / 0.80) +
    publicationTypeScore * (0.10 / 0.80);
}

    return {
  ...paper,
  similarity: Number(similarity.toFixed(4)),
  citationScore:
    citationScore !== null
      ? Number(citationScore.toFixed(4))
      : null,
  recencyScore:
  recencyScore !== null
    ? Number(recencyScore.toFixed(4))
    : null,
  publicationTypeScore: Number(
    publicationTypeScore.toFixed(4)
  ),
  finalScore: Number(finalScore.toFixed(4)),
};
  });

  return scoredPapers.sort(
    (a, b) => b.finalScore - a.finalScore
  );
}

module.exports = {
  rankPapers,
  getPublicationTypeScore,
};