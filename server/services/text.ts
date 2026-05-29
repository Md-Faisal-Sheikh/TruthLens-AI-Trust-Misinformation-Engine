import crypto from "node:crypto";

const stopwords = new Set([
  "the",
  "and",
  "for",
  "that",
  "with",
  "this",
  "from",
  "are",
  "was",
  "were",
  "has",
  "have",
  "today",
  "claims",
  "claim",
  "about",
  "will",
  "into",
  "their",
  "there",
  "been",
  "একটি",
  "এবং",
  "হয়েছে",
  "দাবি",
  "আজ",
  "জন্য",
  "থেকে"
]);

export function idFor(input: string) {
  return crypto.createHash("sha1").update(input).digest("hex").slice(0, 12);
}

export function tokenize(text: string) {
  return text
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .split(/\s+/)
    .filter((token) => token.length > 2 && !stopwords.has(token));
}

export function overlapScore(a: string, b: string) {
  const left = new Set(tokenize(a));
  const right = new Set(tokenize(b));
  if (!left.size || !right.size) return 0;
  let overlap = 0;
  for (const token of left) {
    if (right.has(token)) overlap += 1;
  }
  return Math.round((overlap / Math.sqrt(left.size * right.size)) * 100);
}

export function bestSnippet(claim: string, text: string) {
  const sentences = text
    .replace(/\s+/g, " ")
    .split(/(?<=[.!?।])\s+/)
    .filter((sentence) => sentence.length > 30)
    .slice(0, 80);

  if (!sentences.length) return text.slice(0, 240);

  const ranked = sentences
    .map((sentence) => ({ sentence, score: overlapScore(claim, sentence) }))
    .sort((a, b) => b.score - a.score);

  return ranked[0].sentence.slice(0, 320);
}

export function extractEntities(text: string) {
  const words = text.match(/\b[A-Z][a-zA-Z]{2,}(?:\s+[A-Z][a-zA-Z]{2,}){0,2}\b/g) ?? [];
  const bangla = text.match(/[\u0980-\u09FF]{4,}(?:\s+[\u0980-\u09FF]{4,})?/g) ?? [];
  return Array.from(new Set([...words, ...bangla])).slice(0, 8);
}

export function sensationalRisk(text: string) {
  const markers = [
    "shocking",
    "breaking",
    "secret",
    "must share",
    "viral",
    "everyone",
    "never seen",
    "সবার আগে",
    "ভাইরাল",
    "শেয়ার করুন",
    "গোপন",
    "অবিশ্বাস্য"
  ];
  const lower = text.toLowerCase();
  const hits = markers.filter((marker) => lower.includes(marker)).length;
  const punctuation = (text.match(/[!?]{2,}/g) ?? []).length;
  return Math.min(100, hits * 22 + punctuation * 12);
}
