import { useRef, useState } from "react";
import { ImageUp, ScanSearch } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import type { MediaCheckResult } from "@/types";

function analyzeImageData(data: ImageData, filename: string): MediaCheckResult {
  const pixels = data.data;
  let edgeEnergy = 0;
  let colorJumps = 0;
  let sampled = 0;

  for (let y = 0; y < data.height - 1; y += 4) {
    for (let x = 0; x < data.width - 1; x += 4) {
      const i = (y * data.width + x) * 4;
      const j = ((y + 1) * data.width + x + 1) * 4;
      const diff =
        Math.abs(pixels[i] - pixels[j]) +
        Math.abs(pixels[i + 1] - pixels[j + 1]) +
        Math.abs(pixels[i + 2] - pixels[j + 2]);
      edgeEnergy += diff;
      if (diff > 180) colorJumps += 1;
      sampled += 1;
    }
  }

  const normalizedEdge = Math.min(100, (edgeEnergy / Math.max(1, sampled)) / 2.1);
  const jumpRisk = Math.min(100, (colorJumps / Math.max(1, sampled)) * 850);
  const watermarkHint = /(ai|generated|midjourney|dall|stable|sora|watermark|synthetic)/i.test(filename) ? 72 : 18;
  const score = Math.round(normalizedEdge * 0.45 + jumpRisk * 0.35 + watermarkHint * 0.2);

  return {
    score,
    verdict:
      score >= 65
        ? "High manipulation risk"
        : score >= 38
          ? "Needs manual review"
          : "Low manipulation signal",
    findings: [
      {
        label: "Texture/edge anomaly",
        risk: Math.round(normalizedEdge),
        detail: "Measures abrupt local pixel changes often seen in composites or heavy generation artifacts."
      },
      {
        label: "Compression inconsistency",
        risk: Math.round(jumpRisk),
        detail: "Flags uneven color jumps that can appear after edits, screenshots, or repost chains."
      },
      {
        label: "Watermark/provenance hint",
        risk: watermarkHint,
        detail: "Checks filename and visible provenance hints. Use C2PA metadata in production."
      }
    ]
  };
}

export function MediaInspector({ title, uploadLabel }: { title: string; uploadLabel: string }) {
  const [result, setResult] = useState<MediaCheckResult | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  async function onFile(file: File) {
    const url = URL.createObjectURL(file);
    setPreview(url);
    const image = new Image();
    image.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = Math.min(512, image.width);
      canvas.height = Math.max(1, Math.round((canvas.width / image.width) * image.height));
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
      setResult(analyzeImageData(ctx.getImageData(0, 0, canvas.width, canvas.height), file.name));
    };
    image.src = url;
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <ScanSearch className="h-4 w-4" />
          {title}
        </CardTitle>
        <CardDescription>Local browser analysis, no paid API and no upload required.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <input
          ref={inputRef}
          className="hidden"
          type="file"
          accept="image/*"
          onChange={(event) => {
            const file = event.currentTarget.files?.[0];
            if (file) void onFile(file);
          }}
        />
        <Button variant="outline" onClick={() => inputRef.current?.click()}>
          <ImageUp className="h-4 w-4" />
          {uploadLabel}
        </Button>
        {preview && (
          <img
            className="max-h-64 w-full rounded-md border object-contain"
            src={preview}
            alt="Media preview"
          />
        )}
        {result && (
          <div className="space-y-3">
            <div>
              <div className="flex items-center justify-between text-sm">
                <span className="font-medium">{result.verdict}</span>
                <span>{result.score}%</span>
              </div>
              <Progress value={result.score} className="mt-2" />
            </div>
            {result.findings.map((finding) => (
              <div key={finding.label} className="rounded-md border p-3">
                <div className="flex items-center justify-between text-sm font-medium">
                  <span>{finding.label}</span>
                  <span>{finding.risk}%</span>
                </div>
                <p className="mt-1 text-xs text-muted-foreground">{finding.detail}</p>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
