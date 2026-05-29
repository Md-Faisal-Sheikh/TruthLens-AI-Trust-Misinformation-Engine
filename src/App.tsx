import { useMemo, useState } from "react";
import {
  AlertTriangle,
  BarChart3,
  CheckCircle2,
  CircleGauge,
  FileSearch,
  Globe2,
  Languages,
  Link2,
  Loader2,
  Network,
  ShieldCheck,
  Sparkles
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Select } from "@/components/ui/select";
import { Tabs } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { MediaInspector } from "@/components/MediaInspector";
import { ScoreRing } from "@/components/ScoreRing";
import { TrustGraph } from "@/components/TrustGraph";
import { copy, t, type Locale } from "@/lib/i18n";
import type { AnalysisResult, Persona } from "@/types";

const sampleClaim =
  "A viral Facebook post claims a cyclone warning has been issued for coastal Bangladesh today and schools are closed nationwide.";

function verdictVariant(score: number) {
  if (score >= 72) return "success";
  if (score >= 45) return "warning";
  return "danger";
}

export default function App() {
  const [locale, setLocale] = useState<Locale>("en");
  const [persona, setPersona] = useState<Persona>("journalist");
  const [claim, setClaim] = useState(sampleClaim);
  const [url, setUrl] = useState("");
  const [activeTab, setActiveTab] = useState("evidence");
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const dictionary = copy[locale];
  const scoreColor = useMemo(() => {
    if (!result) return "bg-muted";
    if (result.trustScore >= 72) return "bg-emerald-600";
    if (result.trustScore >= 45) return "bg-amber-500";
    return "bg-rose-600";
  }, [result]);

  async function analyze() {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ claim, url, locale, persona })
      });
      if (!response.ok) throw new Error(`API returned ${response.status}`);
      setResult((await response.json()) as AnalysisResult);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Analysis failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen">
      <section className="border-b bg-card">
        <div className="container flex flex-col gap-5 py-5 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-7 w-7 text-primary" />
              <h1 className="text-2xl font-bold tracking-normal">{dictionary.appName}</h1>
            </div>
            <p className="mt-1 text-sm text-muted-foreground">{dictionary.subtitle}</p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2 rounded-md border px-3 py-2">
              <Languages className="h-4 w-4 text-muted-foreground" />
              <Select value={locale} onChange={(event) => setLocale(event.target.value as Locale)}>
                <option value="en">English</option>
                <option value="bn">বাংলা</option>
              </Select>
            </div>
            <div className="flex items-center gap-2 rounded-md border px-3 py-2">
              <Globe2 className="h-4 w-4 text-muted-foreground" />
              <Select value={persona} onChange={(event) => setPersona(event.target.value as Persona)}>
                <option value="journalist">{dictionary.journalist}</option>
                <option value="educator">{dictionary.educator}</option>
                <option value="moderator">{dictionary.moderator}</option>
                <option value="public">{dictionary.public}</option>
              </Select>
            </div>
          </div>
        </div>
      </section>

      <div className="container grid gap-5 py-5 xl:grid-cols-[420px_1fr]">
        <section className="space-y-5">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileSearch className="h-4 w-4" />
                Claim workspace
              </CardTitle>
              <CardDescription>RAG, scraping, graph reasoning, and explainable scoring in one flow.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="claim">Claim</Label>
                <Textarea
                  id="claim"
                  placeholder={t(locale, "claimPlaceholder")}
                  value={claim}
                  onChange={(event) => setClaim(event.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="url">Source URL</Label>
                <div className="relative">
                  <Link2 className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="url"
                    className="pl-9"
                    placeholder={t(locale, "urlPlaceholder")}
                    value={url}
                    onChange={(event) => setUrl(event.target.value)}
                  />
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                <Button onClick={analyze} disabled={loading || claim.trim().length < 8}>
                  {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
                  {loading ? t(locale, "analyzing") : t(locale, "analyze")}
                </Button>
                <Button variant="outline" onClick={() => setClaim(sampleClaim)}>
                  {t(locale, "sample")}
                </Button>
              </div>
              {error && (
                <div className="rounded-md border border-rose-200 bg-rose-50 p-3 text-sm text-rose-900">
                  {error}
                </div>
              )}
            </CardContent>
          </Card>

          <MediaInspector title={t(locale, "deepfake")} uploadLabel={t(locale, "upload")} />
        </section>

        <section className="space-y-5">
          <div className="grid gap-5 lg:grid-cols-[280px_1fr]">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <CircleGauge className="h-4 w-4" />
                  {t(locale, "trustScore")}
                </CardTitle>
                <CardDescription>Graph credibility, corroboration, and risk signals.</CardDescription>
              </CardHeader>
              <CardContent className="flex flex-col items-center gap-4">
                {result ? (
                  <>
                    <ScoreRing score={result.trustScore} label={t(locale, "trustScore")} />
                    <Badge variant={verdictVariant(result.trustScore)}>{result.verdict}</Badge>
                    <div className="w-full space-y-2">
                      <div className="flex justify-between text-sm">
                        <span>Confidence</span>
                        <span>{Math.round(result.confidence)}%</span>
                      </div>
                      <Progress value={result.confidence} />
                    </div>
                    <div className="text-center text-xs text-muted-foreground">
                      Response latency: {result.latencyMs}ms
                    </div>
                  </>
                ) : (
                  <p className="text-sm text-muted-foreground">{t(locale, "noResult")}</p>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BarChart3 className="h-4 w-4" />
                  {t(locale, "explainability")}
                </CardTitle>
                <CardDescription>Transparent factors instead of black-box scoring.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {result ? (
                  <>
                    <p className="text-sm leading-6">{locale === "bn" ? result.localizedSummary : result.summary}</p>
                    <div className="grid gap-3 sm:grid-cols-2">
                      {result.signals.map((signal) => (
                        <div key={signal.label} className="rounded-md border p-3">
                          <div className="flex items-center justify-between text-sm font-medium">
                            <span>{signal.label}</span>
                            <span>{Math.round(signal.value)}%</span>
                          </div>
                          <Progress value={signal.value} className={`mt-2 ${signal.value < 45 ? scoreColor : ""}`} />
                          <p className="mt-2 text-xs text-muted-foreground">{signal.reason}</p>
                        </div>
                      ))}
                    </div>
                  </>
                ) : (
                  <div className="grid min-h-52 place-items-center rounded-lg border border-dashed text-sm text-muted-foreground">
                    {t(locale, "noResult")}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader className="gap-4 lg:flex-row lg:items-center lg:justify-between">
              <div>
                <CardTitle>Investigation console</CardTitle>
                <CardDescription>Citations, graph reasoning, alerts, and next best actions.</CardDescription>
              </div>
              <Tabs
                value={activeTab}
                onChange={setActiveTab}
                items={[
                  { value: "evidence", label: t(locale, "evidence") },
                  { value: "graph", label: t(locale, "graph") },
                  { value: "alerts", label: t(locale, "alerts") }
                ]}
              />
            </CardHeader>
            <CardContent>
              {!result && (
                <div className="grid min-h-80 place-items-center rounded-lg border border-dashed text-sm text-muted-foreground">
                  {t(locale, "noResult")}
                </div>
              )}

              {result && activeTab === "evidence" && (
                <div className="space-y-3">
                  {result.citations.map((citation) => (
                    <a
                      key={citation.url}
                      href={citation.url}
                      target="_blank"
                      rel="noreferrer"
                      className="block rounded-md border bg-card p-4 transition-colors hover:bg-muted/60"
                    >
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge variant={citation.stance === "supports" ? "success" : citation.stance === "contradicts" ? "danger" : "secondary"}>
                          {citation.stance}
                        </Badge>
                        <span className="text-xs text-muted-foreground">
                          {citation.source} · credibility {Math.round(citation.credibility)}%
                        </span>
                      </div>
                      <h3 className="mt-2 font-semibold">{citation.title}</h3>
                      <p className="mt-1 text-sm text-muted-foreground">{citation.snippet}</p>
                    </a>
                  ))}
                </div>
              )}

              {result && activeTab === "graph" && (
                <TrustGraph nodes={result.graph.nodes} edges={result.graph.edges} />
              )}

              {result && activeTab === "alerts" && (
                <div className="grid gap-4 lg:grid-cols-2">
                  <div className="space-y-3">
                    {result.alerts.map((alert) => (
                      <div key={alert.title} className="rounded-md border p-4">
                        <div className="flex items-center gap-2 font-semibold">
                          {alert.severity === "high" ? (
                            <AlertTriangle className="h-4 w-4 text-rose-600" />
                          ) : (
                            <CheckCircle2 className="h-4 w-4 text-emerald-700" />
                          )}
                          {alert.title}
                        </div>
                        <p className="mt-1 text-sm text-muted-foreground">{alert.detail}</p>
                      </div>
                    ))}
                  </div>
                  <div className="rounded-md border p-4">
                    <div className="mb-3 flex items-center gap-2 font-semibold">
                      <Network className="h-4 w-4" />
                      {t(locale, "personalization")}
                    </div>
                    <div className="space-y-2">
                      {result.personalization.nextActions.map((action) => (
                        <div key={action} className="rounded-md bg-muted p-3 text-sm">
                          {action}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </section>
      </div>
    </main>
  );
}
