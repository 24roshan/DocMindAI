# DocMind AI

A RAG-powered PDF Q&A assistant that answers questions using **only** the content of an uploaded document — and proves it. Every claim in an answer is cited back to the exact source chunk, and a groundedness check flags any answer that isn't actually backed by retrieved context.

Built to go beyond a typical "chat with your PDF" clone by implementing **hybrid retrieval** (vector similarity + keyword search, merged with Reciprocal Rank Fusion) instead of relying on vector search alone.

## Why this exists

Most RAG demos stop at "retrieve chunks, feed to LLM, print answer" — and quietly inherit the LLM's tendency to hallucinate even when given the right context. This project treats that as the actual problem to solve:

- **Hybrid retrieval** catches both semantic queries ("what's the sentiment of this section") and exact-term queries ("what's the SKU number") that vector-only search often misses.
- **Citation-forced generation** requires the model to tag every claim with the chunk it came from, instead of answering in free text.
- **Groundedness verification** checks the model's own citations after generation, and flags low-confidence answers when the model ignores the retrieved context or cites something that wasn't actually retrieved.

## How it works

```
PDF upload
   │
   ▼
Text extraction (pdf-parse)
   │
   ▼
Paragraph/sentence-aware chunking with overlap
   │
   ▼
Embeddings (Gemini gemini-embedding-001)
   │
   ▼
Stored in Postgres + pgvector (Supabase)
   │
   ▼
Question comes in
   │
   ├──► Vector similarity search ──┐
   │                                ├──► Reciprocal Rank Fusion ──► top chunks
   └──► Keyword (full-text) search ─┘
   │
   ▼
Gemini generates answer, citing [chunk:N] per claim
   │
   ▼
Groundedness check verifies citations are real and present
   │
   ▼
React UI renders answer + clickable citations + source panel
```

## Tech stack

| Layer        | Tech                                                                  |
| ------------ | --------------------------------------------------------------------- |
| Frontend     | React (Vite) + Tailwind CSS                                           |
| Backend      | Node.js + Express                                                     |
| Vector store | Supabase (Postgres + pgvector)                                        |
| Embeddings   | Gemini `gemini-embedding-001`                                         |
| Generation   | Gemini `gemini-2.5-flash`                                             |
| Retrieval    | Hybrid: vector similarity + Postgres full-text search, merged via RRF |

## Setup

### 1. Supabase

1. Create a free project at [supabase.com](https://supabase.com).
2. Open the SQL Editor and run the schema in `server/db/schema.sql`.
3. Go to Project Settings → API Keys and copy your **Project URL** and **secret key** (not the publishable key).

### 2. Gemini

Get an API key from [aistudio.google.com/apikey](https://aistudio.google.com/apikey).

### 3. Backend

```bash
cd server
npm install
cp .env.example .env
# fill in GEMINI_API_KEY, SUPABASE_URL, SUPABASE_SERVICE_KEY
npm run dev
```

Runs at `http://localhost:5000`.

### 4. Frontend

```bash
cd Client
npm install
npm run dev
```

Runs at `http://localhost:5173` (proxies `/api` requests to the backend).

## Project structure

```
server/
  config/        Gemini + Supabase clients
  services/      chunking, embeddings, hybrid retrieval, generation
  routes/        upload.js (ingestion pipeline), query.js (ask + answer)
  db/schema.sql  Postgres tables + pgvector similarity/keyword search functions
Client/
  src/components/  ChatWindow, SourcePanel, UploadButton
  src/App.jsx      wires everything together
```

## Known limitations

These are intentional v1 scope cuts, not oversights — noted here for transparency and as a roadmap:

- **No authentication.** Every uploaded document is globally queryable. Adding JWT-based auth (already implemented in a separate project, [AnyOneTalk](https://github.com/24roshan/AnyOneTalk)) and scoping documents per user is the natural next step.
- **PDF-only ingestion.** GitHub repo ingestion is scoped for v2.
- **Page numbers aren't tracked precisely** — `pdf-parse` returns full-document text rather than per-page text. A `pdfjs-dist`-based extractor would fix this.
- **Groundedness check verifies citation presence, not semantic accuracy.** A stronger version would re-embed each claim and check similarity against its cited chunk.

## What I'd build next

- Multi-document support with per-document filtering
- Streaming responses via Server-Sent Events
- A stronger groundedness score based on claim-level embedding similarity, not just citation presence

---

Built by [Roshan Jha](https://github.com/24roshan) — [LinkedIn](https://www.linkedin.com/in/roshan-jha-a32647247/) · [LeetCode](https://leetcode.com/u/HRhKrqGT6u/)
