# DocMind

Ask questions about your PDFs and check every answer. DocMind answers only from the pages you upload, cites the passages it used, and says "not found" when the document does not contain the answer.

**Live demo:** https://askdocmind.vercel.app
(The backend runs on a free tier, so the first request after a quiet period can take up to a minute.)

## Features

- Upload PDFs (up to 10 MB and 100 pages) and ask questions in plain language
- Answers with numbered citations. Click a citation to see the exact source passage and its page
- Abstains with "not found" instead of guessing when the document does not answer the question
- Per-document chat history, secure login (JWT in httpOnly cookies), and per-user rate limits

## How it works

1. A PDF is uploaded and its text is extracted page by page (`pdf-parse`).
2. The text is split into overlapping chunks (800 characters, 150 overlap).
3. Each chunk is embedded with the Gemini embedding API (768 dimensions) and stored in MongoDB Atlas.
4. A question is embedded the same way. Cosine similarity, implemented by hand, ranks the chunks.
5. The top 6 chunks above a similarity threshold (0.645) go to Gemini with strict grounding rules.
6. Gemini returns a cited answer, or `NOT_FOUND`, which the app shows as "not found in this document".

## Tech stack

| Part | Technology |
|---|---|
| Frontend | React, Vite, TypeScript, Tailwind CSS |
| Backend | Node.js, Express, TypeScript |
| Database | MongoDB Atlas (Mongoose) |
| AI | Gemini embeddings and Gemini chat model |
| Hosting | Vercel (frontend), Render (backend) |

## Evaluation

I measured the system instead of only demoing it. The eval script (`npm run eval`) uses hand-written questions: 20 per PDF (10 answerable, 5 unrelated, 5 near-miss). A near-miss question is one where the document discusses the topic but does not contain the answer.

- **PDF 1** was the development set, used for tuning.
- **PDF 2** was held out. Its configuration was frozen before the run and it was run once.
- A retrieval "hit" means the phrases needed to answer the question were present in the retrieved chunks. This is stricter than checking only the page number.

Frozen configuration: chunk size 800, overlap 150, `TOP_K` 6, `MIN_SIMILARITY` 0.645.

| | Answerable questions answered correctly | Correct abstentions | Retrieval hit |
|---|---|---|---|
| PDF 1 (development) | 10/10 | 10/10 | 10/10 |
| PDF 2 (held out, one run) | 7/10 | 10/10 | 10/10 |

### What I found

- **The first retrieval metric was misleading.** Checking only the page number reported a 100% hit rate while one answer chunk was missing. Switching to an evidence-text check exposed the real failure: the chunk with the answer ranked 6th, 0.002 behind 5th place. Raising `TOP_K` from 5 to 6 fixed it (9/10 became 10/10 on PDF 1).
- **Chunk size (500, 800, 1200):** retrieval hit was 10/10 at all three on PDF 1, so the data did not separate them. 1200 caused one false refusal because its best score (0.644) fell just under the threshold. I kept 800.
- **A similarity threshold tuned on one document did not transfer.** The lowest answerable score was 0.674 on PDF 1 and 0.613 on PDF 2, which caused 2 of the 3 PDF 2 failures. The third failure was a keyword mismatch in the generated answer.
- **Abstention held up** (10/10 on both PDFs, including near-miss questions), but this is driven by the prompt, not the threshold. Highest unanswerable scores overlapped with answerable ones.
- **Local latency:** median 4.4 s, P95 5.1 s on PDF 2 (laptop, local server). Deployed latency is measured separately, see below.

### Limits of these results

- 20 questions per PDF is a small sample, so I report fractions and not precise percentages.
- The held-out result comes from one run and the model uses a non-zero temperature, so answers can vary between runs. A later run of the same 20 questions on the live site answered one near-miss question (backup cooling equipment) that was refused in the eval run. So abstention on this PDF was 10/10 in the eval run and about 9/10 in the second pass. The answer text was not saved in that run, so its content was not checked.
- I did not retune after seeing PDF 2. A fixed global threshold is a known weakness, and per-document calibration or hybrid retrieval is the next thing to test, on a new held-out PDF.

## Deployed latency

Measured with `npm run latency` against the live site (through the Vercel proxy, from my laptop), using the 20 PDF 2 questions with 7 seconds between requests. Only the time of each question request is counted.

| Metric | Result |
|---|---|
| All 20 questions | median 4.5 s, P95 5.1 s |
| Questions that reached the model (12) | median 4.7 s, P95 5.2 s |
| Questions rejected before the model (8, low similarity) | median 1.1 s |
| First request after idle (cold start, free tier) | about 18 s |

With 20 samples, P95 is close to the maximum. Local numbers (median 4.4 s on the same PDF) and deployed numbers are close, which suggests most time is spent in the embedding and Gemini calls and not in hosting.

## Run locally

Requirements: Node 20 or newer, a MongoDB Atlas database, and a Gemini API key.

```bash
# backend
cd backend
cp .env.example .env        # then fill in your own values
npm install
npm run dev                 # http://localhost:8000

# frontend (second terminal)
cd frontend
npm install
npm run dev                 # http://localhost:5173
```

## Scripts

Run these from `backend/`:

| Command | What it does |
|---|---|
| `npm run dev` | Start the API with auto-reload |
| `npm run build && npm start` | Build and run the production server |
| `npm run eval -- <documentId> [questionsFile] [--retrieval-only]` | Run the evaluation on an uploaded, ready document |
| `npm run latency -- <documentId> [questionsFile]` | Time the ask endpoint on a running server (set `API_URL`, `EMAIL`, `PASSWORD`) |

## Deploy

- **Backend (Render):** root directory `backend`, build command `npm install --include=dev && npm run build`, start command `npm start`, health check `/api/health`. Set the variables from `backend/.env.example`, with `NODE_ENV=production` and `CORS_ORIGIN` set to the frontend URL.
- **Frontend (Vercel):** root directory `frontend`. In `frontend/vercel.json`, set the rewrite destination to the backend URL so API calls and login cookies stay same-origin.
- In MongoDB Atlas, allow the host's network access.

## Project structure

```
backend/
  src/
    controllers/   request handlers
    middlewares/   auth, uploads, rate limits, errors
    models/        Mongoose models (user, document, chunk, message)
    routes/        API routes
    services/      pdf processing, chunking, embeddings, retrieval, generation, QA
  scripts/         eval.ts, latency.ts
frontend/
  src/
    components/    UI pieces (chat, upload box, cards)
    pages/         login, register, dashboard, document chat
    hooks/ api/    data loading and API calls
```

## Known limitations

- Works on PDFs with selectable text. Scanned image PDFs are not supported (no OCR).
- Each question scores all chunks of one document in memory. This is fine for the 100-page limit but would need a vector index at larger scale.
- The similarity threshold is global and not calibrated per document.