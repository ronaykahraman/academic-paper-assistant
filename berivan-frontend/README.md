# Academic Paper Assistant — Frontend

A responsive academic research interface built with React and Vite.

## Technologies

- React
- Vite
- JavaScript
- CSS
- PDF.js

## Features

- Academic paper search through the backend API
- Top 5 recommended papers and other results
- Ranking score breakdown (Why this paper?)
- AI-generated abstract summaries
- PDF upload and validation
- Interactive PDF preview with zoom and page navigation
- PDF-based AI question answering
- Clickable retrieved page references
- Loading, error, cancellation and retry states
- Responsive desktop and mobile layouts

## Installation

From the repository root:

```bash
cd berivan-frontend
npm ci
npm run dev
```

Open http://localhost:5173 in your browser.

## Backend Setup

Install Ollama and download the required models:

```bash
ollama pull gemma3:4b
ollama pull nomic-embed-text
```

Ensure Ollama is running.

In a separate terminal, from the repository root:

```bash
cd nazlican-api
npm ci

cd ../ronay-ai/backend
npm ci
node server.js
```

The default backend URL is http://localhost:3001.

An alternative backend URL can be configured in a local
.env.local file using VITE_API_BASE_URL.

## Connected API Endpoints

| Method | Endpoint | Purpose |
| --- | --- | --- |
| POST | /api/search | Academic paper search and ranking |
| POST | /api/summarize | Abstract summarization |
| POST | /api/upload-pdf | PDF processing |
| POST | /api/chat-pdf | PDF question answering |

## Current Integration Status

- AI Summary: connected to the local backend.
- PDF upload and chat: connected to the local backend.
- PDF preview and page navigation: implemented.
- Academic search and ranking: connected to the real backend.
- PubMed search: verified through integration tests.
- OpenAlex search: full frontend verification pending due to rate limiting.
- Exact evidence highlighting: pending backend support.

## Known Limitations

- External source failures may cause incomplete search results.
- Some PubMed metadata requires character decoding and publication type normalization.
- Missing citation data is displayed as unavailable.
- AI response times depend on hardware and model inference.
- Removing a PDF clears frontend state, not backend memory.

Retrieved pages are candidate evidence, not verified citations.
AI-generated answers may contain mistakes.

The frontend accepts PDF files up to 10 MB.

## Development Checks

```bash
npm run lint
npm run build
```

## Project Structure

- src/components — reusable UI components
- src/pages — search and PDF upload pages
- src/hooks — state and request management
- src/services — API connections and data contracts
- src/styles — interface styling
- src/utils — validation and formatting helpers
- src/data — demo and test fixtures

## Frontend Developer

Berivan — Academic Paper Assistant team project.
