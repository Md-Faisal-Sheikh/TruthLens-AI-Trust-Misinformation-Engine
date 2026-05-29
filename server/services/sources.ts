import * as cheerio from "cheerio";
import { trustedSourceFixtures } from "../fixtures/trustedSources";
import type { AnalyzeInput, EvidenceDocument } from "../types";
import { idFor } from "./text";

const USER_AGENT = "TruthLensAI/1.0 educational Buildfest prototype";

function normalizeDomain(url: string) {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return "unknown";
  }
}

async function fetchJson<T>(url: string): Promise<T | null> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 6500);
  try {
    const response = await fetch(url, {
      headers: { "User-Agent": USER_AGENT, Accept: "application/json" },
      signal: controller.signal
    });
    if (!response.ok) return null;
    return (await response.json()) as T;
  } catch {
    return null;
  } finally {
    clearTimeout(timeout);
  }
}

export async function scrapeUrl(url: string): Promise<EvidenceDocument | null> {
  if (!url?.startsWith("http")) return null;
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 7000);

  try {
    const response = await fetch(url, {
      headers: { "User-Agent": USER_AGENT, Accept: "text/html" },
      signal: controller.signal
    });
    if (!response.ok) return null;
    const html = await response.text();
    const $ = cheerio.load(html);
    $("script,style,noscript,svg,iframe").remove();
    const title = $("meta[property='og:title']").attr("content") || $("title").text() || url;
    const paragraphs = $("article p, main p, p")
      .map((_, el) => $(el).text().trim())
      .get()
      .filter((line) => line.length > 40)
      .slice(0, 18)
      .join(" ");

    return {
      id: idFor(url),
      title: title.trim(),
      url,
      source: normalizeDomain(url),
      text: paragraphs || $("body").text().replace(/\s+/g, " ").slice(0, 2000),
      language: "unknown",
      origin: "scraped"
    };
  } catch {
    return null;
  } finally {
    clearTimeout(timeout);
  }
}

interface GdeltArticle {
  title?: string;
  url?: string;
  domain?: string;
  seendate?: string;
  sourcecountry?: string;
  language?: string;
}

export async function searchGdelt(claim: string): Promise<EvidenceDocument[]> {
  const query = encodeURIComponent(claim.split(/\s+/).slice(0, 12).join(" "));
  const url = `https://api.gdeltproject.org/api/v2/doc/doc?query=${query}&mode=artlist&format=json&maxrecords=8&sort=hybridrel`;
  const data = await fetchJson<{ articles?: GdeltArticle[] }>(url);

  return (data?.articles ?? [])
    .filter((article) => article.url && article.title)
    .map((article) => ({
      id: idFor(article.url!),
      title: article.title!,
      url: article.url!,
      source: article.domain || normalizeDomain(article.url!),
      publishedAt: article.seendate,
      text: `${article.title}. Source country: ${article.sourcecountry ?? "unknown"}. Language: ${article.language ?? "unknown"}.`,
      language: article.language === "Bengali" ? "bn" : "unknown",
      origin: "gdelt" as const
    }));
}

interface WikiPage {
  id: number;
  title: string;
  description?: string;
  excerpt?: string;
  key: string;
}

export async function searchWikipedia(claim: string, locale: AnalyzeInput["locale"]): Promise<EvidenceDocument[]> {
  const host = locale === "bn" ? "bn.wikipedia.org" : "en.wikipedia.org";
  const query = encodeURIComponent(claim.split(/\s+/).slice(0, 10).join(" "));
  const url = `https://${host}/w/rest.php/v1/search/page?q=${query}&limit=5`;
  const data = await fetchJson<{ pages?: WikiPage[] }>(url);

  return (data?.pages ?? []).map((page) => ({
    id: `wiki-${page.id}`,
    title: page.title,
    url: `https://${host}/wiki/${encodeURIComponent(page.key)}`,
    source: host,
    text: [page.title, page.description, page.excerpt].filter(Boolean).join(". "),
    language: locale,
    origin: "wikipedia" as const
  }));
}

export async function collectEvidence(input: AnalyzeInput): Promise<EvidenceDocument[]> {
  const [gdelt, wiki, scraped] = await Promise.all([
    searchGdelt(input.claim),
    searchWikipedia(input.claim, input.locale),
    input.url ? scrapeUrl(input.url) : Promise.resolve(null)
  ]);

  const docs = [...(scraped ? [scraped] : []), ...gdelt, ...wiki, ...trustedSourceFixtures];
  const seen = new Set<string>();
  return docs.filter((doc) => {
    const key = doc.url || doc.id;
    if (seen.has(key) || !doc.text) return false;
    seen.add(key);
    return true;
  });
}
