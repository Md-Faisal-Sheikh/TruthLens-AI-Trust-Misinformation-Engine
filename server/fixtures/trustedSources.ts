import type { EvidenceDocument } from "../types";

export const trustedSourceFixtures: EvidenceDocument[] = [
  {
    id: "fixture-bmd-cyclone",
    title: "Bangladesh Meteorological Department cyclone bulletins",
    url: "https://live.bmd.gov.bd/",
    source: "bmd.gov.bd",
    text:
      "Bangladesh Meteorological Department publishes official cyclone warnings, maritime signals, heavy rain alerts, and weather bulletins for coastal Bangladesh. School closure claims require confirmation from the education ministry or local district administration.",
    language: "en",
    origin: "fixture"
  },
  {
    id: "fixture-who-infodemic",
    title: "WHO infodemic management guidance",
    url: "https://www.who.int/health-topics/infodemic",
    source: "who.int",
    text:
      "Infodemic management emphasizes listening to community concerns, verifying information with credible sources, responding transparently, and reducing harm from false or misleading health information.",
    language: "en",
    origin: "fixture"
  },
  {
    id: "fixture-bn-media-literacy",
    title: "ডিজিটাল তথ্য যাচাই নির্দেশনা",
    url: "https://bangladesh.gov.bd/",
    source: "bangladesh.gov.bd",
    text:
      "ভাইরাল পোস্ট যাচাইয়ের ক্ষেত্রে অফিসিয়াল উৎস, প্রকাশের তারিখ, ছবির উৎস, ভাষার অতিরঞ্জন এবং একাধিক নির্ভরযোগ্য সংবাদমাধ্যমে মিল আছে কি না তা পরীক্ষা করা জরুরি।",
    language: "bn",
    origin: "fixture"
  },
  {
    id: "fixture-platform-policy",
    title: "Platform misinformation moderation checklist",
    url: "https://transparency.fb.com/policies/community-standards/",
    source: "platform-policy",
    text:
      "High-risk misinformation workflows should prioritize transparent labels, source context, virality monitoring, appeal paths, and proportionate enforcement rather than opaque takedowns.",
    language: "en",
    origin: "fixture"
  }
];
