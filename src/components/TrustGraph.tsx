import type { GraphEdge, GraphNode } from "@/types";

const nodeStyles: Record<GraphNode["type"], string> = {
  claim: "bg-teal-700 text-white",
  source: "bg-slate-800 text-white",
  evidence: "bg-emerald-100 text-emerald-950 border-emerald-200",
  risk: "bg-rose-100 text-rose-950 border-rose-200",
  entity: "bg-amber-100 text-amber-950 border-amber-200"
};

export function TrustGraph({ nodes, edges }: { nodes: GraphNode[]; edges: GraphEdge[] }) {
  const visibleNodes = nodes.slice(0, 9);
  const visibleEdges = edges.slice(0, 10);

  return (
    <div className="grid gap-4 lg:grid-cols-[1.1fr_0.9fr]">
      <div className="grid min-h-[280px] grid-cols-3 gap-3 rounded-lg border bg-muted/35 p-4">
        {visibleNodes.map((node) => (
          <div
            key={node.id}
            className={`flex min-h-20 items-center justify-center rounded-md border p-3 text-center text-xs font-semibold ${nodeStyles[node.type]}`}
          >
            <span className="line-clamp-3">{node.label}</span>
          </div>
        ))}
      </div>
      <div className="space-y-2">
        {visibleEdges.map((edge) => (
          <div key={`${edge.from}-${edge.to}-${edge.label}`} className="rounded-md border bg-card p-3 text-sm">
            <div className="font-medium">{edge.label}</div>
            <div className="mt-1 text-xs text-muted-foreground">
              Weight {Math.round(edge.weight)} · {edge.from} → {edge.to}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
