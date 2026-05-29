export type Persona = "journalist" | "educator" | "moderator" | "public";
export type Locale = "en" | "bn";

export interface Citation {
  title: string;
  url: string;
  source: string;
  publishedAt?: string;
  snippet: string;
  stance: "supports" | "contradicts" | "context";
  credibility: number;
}

export interface GraphNode {
  id: string;
  label: string;
  type: "claim" | "source" | "evidence" | "risk" | "entity";
  score?: number;
}

export interface GraphEdge {
  from: string;
  to: string;
  label: string;
  weight: number;
}

export interface AnalysisResult {
  id: string;
  verdict: string;
  trustScore: number;
  confidence: number;
  latencyMs: number;
  claim: string;
  summary: string;
  localizedSummary?: string;
  signals: Array<{ label: string; value: number; reason: string }>;
  citations: Citation[];
  alerts: Array<{ severity: "low" | "medium" | "high"; title: string; detail: string }>;
  graph: {
    nodes: GraphNode[];
    edges: GraphEdge[];
  };
  personalization: {
    persona: Persona;
    nextActions: string[];
  };
  pipeline: string[];
}

export interface MediaCheckResult {
  score: number;
  verdict: string;
  findings: Array<{ label: string; risk: number; detail: string }>;
}
