export type Locale = "en" | "bn";
export type Persona = "journalist" | "educator" | "moderator" | "public";
export type Stance = "supports" | "contradicts" | "context";

export interface AnalyzeInput {
  claim: string;
  url?: string;
  locale: Locale;
  persona: Persona;
}

export interface EvidenceDocument {
  id: string;
  title: string;
  url: string;
  source: string;
  publishedAt?: string;
  text: string;
  language: Locale | "unknown";
  origin: "gdelt" | "wikipedia" | "scraped" | "fixture";
}

export interface RankedEvidence extends EvidenceDocument {
  snippet: string;
  relevance: number;
  credibility: number;
  stance: Stance;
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
