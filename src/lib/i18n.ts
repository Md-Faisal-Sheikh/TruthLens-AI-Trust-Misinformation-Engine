export type Locale = "en" | "bn";

export const copy = {
  en: {
    appName: "TruthLens AI",
    subtitle: "Trust & Misinformation Engine",
    claimPlaceholder: "Paste a claim, caption, social post, or news paragraph to verify...",
    urlPlaceholder: "Optional source URL to scrape and compare",
    analyze: "Analyze claim",
    analyzing: "Analyzing",
    verdict: "Verdict",
    trustScore: "Trust score",
    evidence: "Evidence",
    graph: "Trust graph",
    media: "Media check",
    alerts: "Alerts",
    explainability: "Explainability",
    citations: "Citations",
    personalization: "Personalization",
    sample: "Load sample",
    noResult: "Run an analysis to see transparent scoring.",
    deepfake: "Image authenticity check",
    upload: "Upload image",
    role: "Audience",
    journalist: "Journalist",
    educator: "Educator",
    moderator: "Platform moderator",
    public: "Public user"
  },
  bn: {
    appName: "ট্রুথলেন্স এআই",
    subtitle: "বিশ্বাস ও ভুল তথ্য শনাক্তকরণ ইঞ্জিন",
    claimPlaceholder: "যাচাই করার জন্য দাবি, ক্যাপশন, সামাজিক পোস্ট বা খবরের লেখা দিন...",
    urlPlaceholder: "ঐচ্ছিক সোর্স URL, স্ক্র্যাপ করে তুলনা করা হবে",
    analyze: "দাবি বিশ্লেষণ করুন",
    analyzing: "বিশ্লেষণ চলছে",
    verdict: "রায়",
    trustScore: "বিশ্বাস স্কোর",
    evidence: "প্রমাণ",
    graph: "বিশ্বাস গ্রাফ",
    media: "মিডিয়া পরীক্ষা",
    alerts: "সতর্কতা",
    explainability: "ব্যাখ্যাযোগ্যতা",
    citations: "উদ্ধৃতি",
    personalization: "ব্যক্তিগতকরণ",
    sample: "নমুনা নিন",
    noResult: "স্বচ্ছ স্কোরিং দেখতে একটি বিশ্লেষণ চালান।",
    deepfake: "ছবির সত্যতা পরীক্ষা",
    upload: "ছবি আপলোড করুন",
    role: "ব্যবহারকারী",
    journalist: "সাংবাদিক",
    educator: "শিক্ষক",
    moderator: "প্ল্যাটফর্ম মডারেটর",
    public: "সাধারণ ব্যবহারকারী"
  }
} satisfies Record<Locale, Record<string, string>>;

export function t(locale: Locale, key: keyof typeof copy.en) {
  return copy[locale][key] ?? copy.en[key];
}
