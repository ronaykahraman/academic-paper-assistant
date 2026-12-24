const EMBED_URL = "http://localhost:11434/api/embed";
const EMBED_MODEL = "nomic-embed-text";

async function embedTexts(texts, prefix = "", batchSize = 16, signal) {
  const all = [];
  for (let i = 0; i < texts.length; i += batchSize) {
    const batch = texts.slice(i, i + batchSize).map((t) => prefix + t);
    const res = await fetch(EMBED_URL, {
      method: "POST",
      signal,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ model: EMBED_MODEL, input: batch }),
    });
    if (!res.ok) {
  const errorText = await res.text();
  throw new Error("Embedding failed with status " + res.status + ": " + errorText);
}
    const data = await res.json();
    all.push(...data.embeddings);
  }
  return all;
}

function cosine(a, b) {
  let dot = 0, na = 0, nb = 0;
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
    na += a[i] * a[i];
    nb += b[i] * b[i];
  }
  return dot / (Math.sqrt(na) * Math.sqrt(nb));
}

async function search(question, chunks, vectors, topK = 3, signal) {
  const [q] = await embedTexts([question], "search_query: ", 16, signal);
  return chunks
    .map((c, i) => ({ ...c, score: cosine(q, vectors[i]) }))
    .sort((a, b) => b.score - a.score)
    .slice(0, topK);
}

module.exports = { embedTexts, cosine, search };