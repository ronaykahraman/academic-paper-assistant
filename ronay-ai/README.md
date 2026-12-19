\# Ronay - AI Backend



Express backend that talks to Gemma 3 4B through Ollama.



\## Requirements



\- Ollama installed and running

\- Model pulled: `ollama pull gemma3:4b`

\- Node.js



\## Run



```

cd ronay-ai/backend

npm install

node server.js

```



Server starts at http://localhost:3001



\## Endpoint: POST /api/summarize



Request body (JSON):



```

{ "text": "Abstract or paper text here" }

```



Success response:



```

{ "summary": "Three sentence summary..." }

```



Error responses:



\- 400: `{ "error": "text is required" }`

\- 500: `{ "error": "Could not get a summary. Is Ollama running?" }`



Notes: input is cut to 6000 characters. A summary takes a few seconds.
## Endpoint: POST /api/upload-pdf

Send a PDF as multipart form data with the field name `file`. It reads the text, splits it into chunks and creates embeddings (can take up to a minute for long PDFs).

Success response:

```
{ "docId": "1", "name": "paper.pdf", "pages": 34, "chunks": 153 }
```

Errors: 400 (no file), 422 (no readable text), 500 (Ollama not running).

## Endpoint: POST /api/chat-pdf

Request body (JSON):

```
{ "docId": "1", "question": "What does Theorem 1.2 say?" }
```

Success response:

```
{ "answer": "...", "sources": [ { "page": 3, "score": 0.776 } ] }
```

Errors: 400 (no question), 404 (unknown docId, upload the PDF first), 500 (Ollama not running).

Notes: uploaded documents are kept in memory. If the server restarts, upload the PDF again.

## Extra model needed

```
ollama pull nomic-embed-text
```
## Endpoint: POST /api/upload-pdf

Send a PDF as multipart form data with the field name `file`. The server reads the text, splits it into chunks and creates embeddings (can take up to a minute for long PDFs).

Success response:

```
{ "docId": "1", "name": "paper.pdf", "pages": 34, "chunks": 153 }
```

Errors: 400 (no file), 422 (no readable text), 500 (Ollama not running).

## Endpoint: POST /api/chat-pdf

Request body (JSON):

```
{ "docId": "1", "question": "What does Theorem 1.2 say?" }
```

Success response:

```
{ "answer": "...", "sources": [ { "page": 3, "score": 0.776 } ] }
```

Errors: 400 (no question), 404 (unknown docId, upload the PDF first), 500 (Ollama not running).

Notes: uploaded documents are kept in memory. If the server restarts, upload the PDF again.

## Extra model needed

```
ollama pull nomic-embed-text
```
