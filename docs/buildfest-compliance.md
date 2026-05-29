# Buildfest Compliance Map

This document maps TruthLens AI to the Infinity AI Buildfest 2026 participant guide and the TruthLens challenge requirements.

## Track Fit

**Track:** Social Media / InfoTech  
**Challenge:** AI for Authenticity, Trust & Information Integrity  
**Project:** TruthLens AI: Trust & Misinformation Engine

## Required Capabilities

| Requirement | Implementation |
| --- | --- |
| AI-native architecture | Dedicated retrieval, ranking, graph scoring, media inspection, explainability, and personalization layers. |
| Full-stack integration | React/shadcn frontend plus Express API with modular service layer. |
| RAG + trusted sources + citations | `server/services/sources.ts` retrieves GDELT, Wikipedia, scraped URL text, and trusted fixtures; `server/services/analyzer.ts` ranks snippets and returns citations. |
| Graph-based reasoning | `buildGraph()` creates claim, source, evidence, entity, and risk nodes with weighted edges. |
| Scraping + parsing real-world data | `scrapeUrl()` parses HTML article text with Cheerio. |
| Personalization engine | Persona-specific next actions for journalists, educators, moderators, and public users. |
| Bangla + localization | English/Bangla UI copy, Bangla Wikipedia retrieval, and localized analysis summaries. |
| Deepfake / watermark checks | Browser-side image signal analyzer checks local pixel anomalies, compression inconsistency, and provenance hints. |
| Public dashboard | Live score, verdict, evidence, graph, alerts, citations, and explainability console. |
| Scalable, cloud-ready design | Separate frontend/API, environment variables, Dockerfile, no paid API dependency, and stateless request processing. |

## Judging Rubric Alignment

| Rubric Area | Design Response |
| --- | --- |
| Innovation | Combines RAG, graph trust, media authenticity, localization, and role-based guidance in one investigation console. |
| Technical Execution | Modular service architecture with typed request validation, source aggregation, ranking, graph scoring, and explainable outputs. |
| Business Model / Global Readiness | Can serve newsrooms, civic organizations, educators, and platform safety teams. Free-source base lowers adoption cost in emerging markets. |
| Real-World Impact / Ethical AI | Transparent citations, bias-aware scoring, no opaque takedowns, no paid or private data requirement, and privacy-preserving local media check. |
| Scalability / NRB Collaboration | Cloud-native API boundary and docs make it easy for advisors to review architecture, compliance, and deployment. |
| Presentation | Dashboard supports a 3-minute demo: problem, claim input, RAG evidence, graph trust, media check, impact/KPIs. |

## KPIs

- False content detection: measured by low trust score for unsupported/high-risk claims.
- Trust score precision: measured by source credibility, corroboration, and evidence relevance signals.
- Response latency: returned as `latencyMs` from the API.
- Explainability: every score includes citations, factors, and graph edges.

## Ethics and Responsible AI

- Uses lawful public APIs and user-supplied URLs only.
- Shows reasoning and citations for AI decisions.
- Avoids claiming absolute truth; uses trust and confidence levels.
- Provides softer intervention guidance for moderators when evidence is mixed.
- Keeps uploaded image inspection local in the browser.
