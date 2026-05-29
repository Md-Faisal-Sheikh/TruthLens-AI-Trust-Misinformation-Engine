# Cloud Deployment Notes

TruthLens AI is designed as a stateless web app plus API service.

## Environment

```bash
PORT=8787
OLLAMA_BASE_URL=http://localhost:11434
OLLAMA_MODEL=llama3.2
```

Ollama is optional. Without it, the app uses deterministic evidence summaries.

## Suggested Free-Friendly Deployment

- Frontend: Vercel, Netlify, Cloudflare Pages, or any static host.
- Backend: Render free tier, Fly.io free allowance where available, Railway trial/free credits, or a small VPS.
- Local LLM: optional Ollama on a local machine or self-hosted GPU/CPU instance.
- Data: stateless by default; add Postgres/Supabase only if saving investigations or user accounts.

## API Boundary

- `GET /api/health`: readiness check.
- `POST /api/analyze`: claim verification request.

## Scaling Path

1. Add a job queue for continuous monitoring and scheduled source refresh.
2. Store evidence embeddings in Supabase PGVector or another vector database.
3. Store claim/source relationships in Neo4j, Memgraph, or Postgres graph tables.
4. Add C2PA metadata verification for stronger media provenance.
5. Add user/team auth, audit logs, and moderator review workflows.

## Privacy

- Claim analysis sends only the claim and optional URL to the backend.
- Browser media analysis does not upload image files.
- The current prototype does not store personal data.
