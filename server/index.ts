import cors from "cors";
import express from "express";
import { z } from "zod";
import { analyzeClaim } from "./services/analyzer";

const app = express();
const port = Number(process.env.PORT || 8787);

app.use(cors());
app.use(express.json({ limit: "1mb" }));

const analyzeSchema = z.object({
  claim: z.string().min(8).max(5000),
  url: z.string().url().optional().or(z.literal("")),
  locale: z.enum(["en", "bn"]).default("en"),
  persona: z.enum(["journalist", "educator", "moderator", "public"]).default("public")
});

app.get("/api/health", (_req, res) => {
  res.json({
    ok: true,
    service: "truthlens-ai",
    freeApis: ["GDELT DOC 2.0", "Wikipedia REST", "optional local Ollama"]
  });
});

app.post("/api/analyze", async (req, res) => {
  const parsed = analyzeSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid request", details: parsed.error.flatten() });
    return;
  }

  try {
    const result = await analyzeClaim({
      ...parsed.data,
      url: parsed.data.url || undefined
    });
    res.json(result);
  } catch (error) {
    res.status(500).json({
      error: "Analysis failed",
      detail: error instanceof Error ? error.message : "Unknown error"
    });
  }
});

app.listen(port, () => {
  console.log(`TruthLens API listening on http://localhost:${port}`);
});
