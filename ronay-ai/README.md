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

