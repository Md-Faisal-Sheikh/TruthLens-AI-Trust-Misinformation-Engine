# TruthLens AI: Trust & Misinformation Engine

TruthLens AI is a Buildfest-ready full-stack app for the Social Media / InfoTech track. It verifies claims with retrieval augmented generation, free/no-key public sources, graph-based trust scoring, media authenticity checks, Bangla localization, and transparent explainability.

## What It Demonstrates

- **Fact verification:** RAG pipeline over GDELT news search, Wikipedia search, scraped article text, and local trusted-source fixtures.
- **Deepfake and watermark checks:** Browser-side image signal analysis plus server-side media provenance and watermark heuristics.
- **Trust score:** Graph credibility model over claim, source, evidence, domain reputation, corroboration, recency, risk signals, and citations.
- **Public dashboard:** Live claim analysis, alerts, evidence graph, score breakdown, citations, and personalization by user role.
- **Bangla and localization:** English/Bangla UI copy, Bangla query mode, localized explanations, and Bangladesh-first trusted source catalog.
- **Cloud-ready:** Separate React frontend and Express API, environment configuration, Dockerfile, and modular service layers.

## Free APIs Only

The app uses public/free sources that do not require paid keys:

- GDELT DOC 2.0 API for global news retrieval.
- MediaWiki/Wikipedia REST search for encyclopedic context.
- Optional local Ollama endpoint for free local LLM summarization. If Ollama is not running, the deterministic RAG explainer remains fully functional.

## Run Locally

```bash
npm install
npm run dev
```

Open `http://localhost:5173`. The API runs on `http://localhost:8787`.

## Build

```bash
npm run build
```

## Package

```powershell
npm run zip
```

This creates `truthlens-ai.zip` in the project root.

## Architecture

```mermaid
flowchart LR
  UI["React + shadcn dashboard"] --> API["Express API"]
  API --> Scraper["URL scraper/parser"]
  API --> RAG["RAG ranker"]
  API --> Graph["Graph trust scorer"]
  API --> Media["Media authenticity service"]
  RAG --> GDELT["GDELT DOC 2.0"]
  RAG --> Wiki["Wikipedia REST"]
  RAG --> Fixtures["Trusted local fixtures"]
  Graph --> Explain["Transparent score + citations"]
  Explain --> UI
```

## Buildfest Compliance Docs

- `docs/buildfest-compliance.md`
- `docs/prompt-pack.md`
- `docs/cloud-deployment.md`
