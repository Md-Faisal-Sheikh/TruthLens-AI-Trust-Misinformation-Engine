import { sourceReputation } from "../data/sourceReputation";
import type { AnalyzeInput, EvidenceDocument, GraphEdge, GraphNode, RankedEvidence, Stance } from "../types";
import { ollamaSummary } from "./llm";
import { collectEvidence } from "./sources";
import { bestSnippet, extractEntities, idFor, overlapScore, sensationalRisk, tokenize } from "./text";

function domainScore(source: string) {
  const normalized = source.replace(/^www\./, "").toLowerCase();
  return sourceReputation[normalized] ?? (normalized.endsWith(".gov.bd") ? 86 : normalized.includes("wikipedia") ? 74 : 55);
}

function inferStance(claim: string, doc: EvidenceDocument, relevance: number): Stance {
  const contradictionTerms = ["false", "fake", "hoax", "misleading", "denied", "not true", "ভুয়া", "মিথ্যা", "গুজব"];
  const supportTerms = ["confirmed", "official", "announced", "issued", "reported", "নিশ্চিত", "ঘোষণা", "জারি"];
  const text = `${doc.title} ${doc.text}`.toLowerCase();
  const contradiction = contradictionTerms.some((term) => text.includes(term));
  const support = supportTerms.some((term) => text.includes(term));
  if (contradiction && relevance > 16) return "contradicts";
  if (support && relevance > 16) return "supports";
  if (relevance > 28 && domainScore(doc.source) > 75) return "supports";
  return "context";
}

function rankEvidence(claim: string, docs: EvidenceDocument[]): RankedEvidence[] {
  return docs
    .map((doc) => {
      const relevance = overlapScore(claim, `${doc.title} ${doc.text}`);
      const credibility = domainScore(doc.source);
      return {
        ...doc,
        relevance,
        credibility,
        snippet: bestSnippet(claim, doc.text),
        stance: inferStance(claim, doc, relevance)
      };
    })
    .filter((doc) => doc.relevance > 3 || doc.credibility > 85)
    .sort((a, b) => b.relevance + b.credibility * 0.35 - (a.relevance + a.credibility * 0.35))
    .slice(0, 8);
}

function buildGraph(claim: string, evidence: RankedEvidence[], risk: number) {
  const nodes: GraphNode[] = [{ id: "claim", label: claim.slice(0, 80), type: "claim" }];
  const edges: GraphEdge[] = [];
  const sourceIds = new Map<string, string>();

  for (const item of evidence.slice(0, 6)) {
    const sourceId = `source-${idFor(item.source)}`;
    if (!sourceIds.has(item.source)) {
      sourceIds.set(item.source, sourceId);
      nodes.push({ id: sourceId, label: item.source, type: "source", score: item.credibility });
      edges.push({ from: "claim", to: sourceId, label: "checked against source", weight: item.credibility });
    }

    const evidenceId = `evidence-${item.id}`;
    nodes.push({ id: evidenceId, label: item.title.slice(0, 70), type: "evidence", score: item.relevance });
    edges.push({
      from: sourceId,
      to: evidenceId,
      label: item.stance === "supports" ? "corroborates" : item.stance === "contradicts" ? "challenges" : "adds context",
      weight: item.relevance
    });
  }

  for (const entity of extractEntities(claim).slice(0, 3)) {
    const entityId = `entity-${idFor(entity)}`;
    nodes.push({ id: entityId, label: entity, type: "entity" });
    edges.push({ from: "claim", to: entityId, label: "mentions", weight: 50 });
  }

  if (risk > 35) {
    nodes.push({ id: "risk-sensational", label: "Sensational language risk", type: "risk", score: risk });
    edges.push({ from: "claim", to: "risk-sensational", label: "language signal", weight: risk });
  }

  return { nodes, edges };
}

function scoreClaim(claim: string, evidence: RankedEvidence[]) {
  const risk = sensationalRisk(claim);
  const top = evidence.slice(0, 5);
  const sourceDiversity = new Set(top.map((item) => item.source)).size;
  const avgCredibility = top.length ? top.reduce((sum, item) => sum + item.credibility, 0) / top.length : 35;
  const avgRelevance = top.length ? top.reduce((sum, item) => sum + item.relevance, 0) / top.length : 0;
  const supports = top.filter((item) => item.stance === "supports").length;
  const contradicts = top.filter((item) => item.stance === "contradicts").length;
  const corroboration = Math.min(100, sourceDiversity * 18 + supports * 12 + avgRelevance * 0.55);
  const contradictionPenalty = contradicts * 16;
  const trustScore = Math.round(
    Math.max(4, Math.min(96, avgCredibility * 0.38 + corroboration * 0.42 + avgRelevance * 0.2 - risk * 0.28 - contradictionPenalty))
  );
  const confidence = Math.round(Math.min(96, 35 + top.length * 8 + sourceDiversity * 7 + avgRelevance * 0.35));

  return {
    trustScore,
    confidence,
    risk,
    signals: [
      {
        label: "Source credibility",
        value: avgCredibility,
        reason: "Weighted by known institution and domain reliability."
      },
      {
        label: "Cross-source corroboration",
        value: corroboration,
        reason: "Rewards agreement across independent sources."
      },
      {
        label: "Claim-evidence match",
        value: avgRelevance,
        reason: "Lexical retrieval similarity between the claim and cited evidence."
      },
      {
        label: "Manipulation language risk",
        value: risk,
        reason: "Detects viral, urgent, or exaggerated language patterns."
      }
    ]
  };
}

function verdict(score: number, locale: AnalyzeInput["locale"]) {
  if (locale === "bn") {
    if (score >= 72) return "সম্ভবত নির্ভরযোগ্য";
    if (score >= 45) return "আরও প্রেক্ষাপট দরকার";
    return "উচ্চ ভুল তথ্য ঝুঁকি";
  }
  if (score >= 72) return "Likely reliable";
  if (score >= 45) return "Needs more context";
  return "High misinformation risk";
}

function personaActions(persona: AnalyzeInput["persona"], score: number) {
  const shared =
    score < 45
      ? ["Do not amplify until an official or primary source confirms it."]
      : ["Publish with citation links and a visible confidence note."];
  const actions: Record<AnalyzeInput["persona"], string[]> = {
    journalist: [
      "Contact the primary agency named in the claim before publishing.",
      "Compare timestamps across at least two independent newsrooms.",
      ...shared
    ],
    educator: [
      "Use this as a media literacy example: source, date, evidence, and language signals.",
      "Ask students to identify which citation is primary versus contextual.",
      ...shared
    ],
    moderator: [
      "Apply a soft context label when evidence is mixed; reserve removal for harmful falsehoods.",
      "Monitor repost velocity and repeated low-trust domains.",
      ...shared
    ],
    public: [
      "Read the top citations before sharing.",
      "Look for official confirmations and avoid urgent share requests.",
      ...shared
    ]
  };
  return actions[persona];
}

function localizedSummary(score: number, citations: number) {
  return `বিশ্লেষণে ${citations}টি প্রাসঙ্গিক উৎস ব্যবহার করা হয়েছে। গ্রাফ স্কোর, উৎসের বিশ্বাসযোগ্যতা এবং ভাষাগত ঝুঁকি মিলিয়ে বিশ্বাস স্কোর ${score}%।`;
}

export async function analyzeClaim(input: AnalyzeInput) {
  const started = Date.now();
  const evidenceDocs = await collectEvidence(input);
  const ranked = rankEvidence(input.claim, evidenceDocs);
  const score = scoreClaim(input.claim, ranked);
  const graph = buildGraph(input.claim, ranked, score.risk);
  const citations = ranked.slice(0, 6).map((item) => ({
    title: item.title,
    url: item.url,
    source: item.source,
    publishedAt: item.publishedAt,
    snippet: item.snippet,
    stance: item.stance,
    credibility: item.credibility
  }));

  const deterministicSummary = `TruthLens compared the claim with ${citations.length} retrieved or trusted sources. The graph model found ${score.signals[1].value.toFixed(
    0
  )}% corroboration, ${score.signals[0].value.toFixed(0)}% average source credibility, and ${score.risk}% manipulation-language risk.`;

  const llmPrompt = [
    "Write a short neutral fact-check summary using only the supplied evidence.",
    `Claim: ${input.claim}`,
    `Trust score: ${score.trustScore}`,
    `Evidence: ${citations.map((citation) => `${citation.source}: ${citation.snippet}`).join("\n")}`
  ].join("\n");

  const llm = await ollamaSummary(llmPrompt);

  return {
    id: idFor(`${input.claim}-${Date.now()}`),
    verdict: verdict(score.trustScore, input.locale),
    trustScore: score.trustScore,
    confidence: score.confidence,
    latencyMs: Date.now() - started,
    claim: input.claim,
    summary: llm || deterministicSummary,
    localizedSummary: localizedSummary(score.trustScore, citations.length),
    signals: score.signals,
    citations,
    alerts: [
      {
        severity: score.trustScore < 45 ? "high" : "low",
        title: score.trustScore < 45 ? "Potential misinformation alert" : "No immediate high-risk alert",
        detail:
          score.trustScore < 45
            ? "Low corroboration or high-risk language suggests the claim should be labeled and rechecked."
            : "Current evidence is sufficient for a transparent context label, but citations should remain visible."
      },
      {
        severity: score.confidence < 55 ? "medium" : "low",
        title: "Evidence coverage",
        detail:
          score.confidence < 55
            ? "The retrieval layer found limited direct matches. Add a source URL or check primary agencies."
            : "The retrieval layer found enough evidence for an initial decision."
      }
    ],
    graph,
    personalization: {
      persona: input.persona,
      nextActions: personaActions(input.persona, score.trustScore)
    },
    pipeline: [
      "Input normalization",
      "URL scraping and parsing",
      "GDELT + Wikipedia retrieval",
      "RAG snippet ranking",
      "Graph credibility scoring",
      "Localized explainability output"
    ],
    debug: {
      tokenCount: tokenize(input.claim).length,
      retrievedDocuments: evidenceDocs.length
    }
  };
}
