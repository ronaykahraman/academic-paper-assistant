const OPENALEX_URL = "https://api.openalex.org/works";

// OpenAlex'in ters indeks formatındaki özetini normal metne çevirir.
function reconstructAbstract(invertedIndex) {
  if (!invertedIndex) return "";

  const words = [];

  for (const [word, positions] of Object.entries(invertedIndex)) {
    for (const position of positions) {
      words[position] = word;
    }
  }

  return words.filter(Boolean).join(" ");
}

// OpenAlex üzerinden akademik makale arar.
async function searchOpenAlex(query, perPage = 20) {
  if (!query || !query.trim()) {
    throw new Error("Arama konusu boş olamaz.");
  }

  const params = new URLSearchParams({
    search: query.trim(),
    per_page: String(perPage),
    select:
      "id,doi,display_name,publication_year,cited_by_count,type,authorships,abstract_inverted_index,primary_location",
  });

  const response = await fetch(`${OPENALEX_URL}?${params}`);

  if (!response.ok) {
    throw new Error(`OpenAlex API hatası: ${response.status}`);
  }

  const data = await response.json();

  return data.results.map((paper) => ({
    id: paper.id,
    title: paper.display_name || "Başlık bulunamadı",
    authors: (paper.authorships || [])
      .map((item) => item.author?.display_name)
      .filter(Boolean),
    year: paper.publication_year,
    citations: paper.cited_by_count || 0,
    type: paper.type,
    abstract: reconstructAbstract(paper.abstract_inverted_index),
    doi: paper.doi,
    url:
      paper.primary_location?.landing_page_url ||
      paper.doi ||
      paper.id,
    source: "OpenAlex",
  }));
}

module.exports = {
  searchOpenAlex,
  reconstructAbstract,
};