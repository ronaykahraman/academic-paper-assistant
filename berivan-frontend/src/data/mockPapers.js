/**
 * DEMO DATA. None of these are real publications.
 *
 * Titles, authors and abstracts are visibly placeholders. DOI, URL, citation
 * count and score are null so no invented academic data can reach the UI.
 * Some records omit fields on purpose, to exercise the missing-data display.
 */
const base = {
  citations: null,
  source: 'Demo source',
  doi: null,
  url: null,
  score: null,
  scoreBreakdown: null,
}

/** @type {import('../services/paperContract.js').Paper[]} */
export const mockPapers = [
  {
    ...base,
    id: 'demo-1',
    title: 'Demo paper 1: Depression in university students',
    authors: ['Demo Author A', 'Demo Author B'],
    year: 2024,
    publicationType: 'Review',
    abstract:
      'Placeholder abstract about depression. The real abstract will appear here once an academic data source is connected.',
  },
  {
    ...base,
    id: 'demo-2',
    title: 'Demo paper 2: Digital interventions for depression and anxiety',
    authors: ['Demo Author C'],
    year: 2022,
    publicationType: 'Journal article',
    abstract:
      'Placeholder abstract about depression and anxiety. It is slightly longer than the others so that line wrapping, spacing and reading width can be checked on both narrow and wide screens before real records are available.',
  },
  {
    ...base,
    id: 'demo-3',
    title: 'Demo paper 3: Sleep quality and depression',
    authors: ['Demo Author D', 'Demo Author E', 'Demo Author F'],
    year: 2019,
    publicationType: 'Journal article',
    abstract: null,
  },
  {
    ...base,
    id: 'demo-4',
    title: 'Demo paper 4: Machine learning for medical imaging',
    authors: ['Demo Author G'],
    year: 2023,
    publicationType: 'Conference paper',
    abstract: 'Placeholder abstract about machine learning.',
  },
  {
    ...base,
    id: 'demo-5',
    title: 'Demo paper 5: Machine learning in climate research',
    authors: [],
    year: null,
    publicationType: null,
    abstract: 'Placeholder abstract about machine learning and climate.',
  },
  {
    ...base,
    id: 'demo-6',
    title:
      'Demo paper 6: A long text sample with a deliberately extended title, used to check how headings wrap on phones, tablets and wide desktop screens',
    authors: Array.from(
      { length: 12 },
      (_, index) => `Demo Author L${index + 1}`,
    ),
    year: 2021,
    publicationType: 'Journal article',
    abstract: Array.from(
      { length: 12 },
      (_, index) =>
        `Placeholder sentence ${index + 1} of a long text sample, written only to test the Show more and Show less control.`,
    ).join(' '),
  },
]
