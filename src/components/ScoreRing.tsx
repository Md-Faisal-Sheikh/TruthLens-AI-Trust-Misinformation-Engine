import type { CSSProperties } from "react";
import { formatPercent } from "@/lib/utils";

export function ScoreRing({ score, label }: { score: number; label: string }) {
  const color = score >= 72 ? "#0f8f6f" : score >= 45 ? "#d5960b" : "#d9344e";

  return (
    <div
      className="score-ring grid aspect-square w-36 place-items-center rounded-full"
      style={{ "--score": score, "--ring-color": color } as CSSProperties}
      aria-label={`${label}: ${formatPercent(score)}`}
    >
      <div className="grid aspect-square w-24 place-items-center rounded-full bg-card text-center">
        <div>
          <div className="text-3xl font-bold">{formatPercent(score)}</div>
          <div className="mt-1 text-xs text-muted-foreground">{label}</div>
        </div>
      </div>
    </div>
  );
}
