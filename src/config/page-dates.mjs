import { answers } from "../content/host/faq.mjs";

// Explicit editorial dates. Never derive lastmod from build time.
// Update only the routes whose content changed; technical rebuilds do not reset dates.
export const pageDates = Object.freeze({
  "/": "2026-12-31",
  "/about/": "2026-12-02",
  "/how-it-works/": "2026-12-01",
  "/consultation/": "2026-12-31",
  "/rooms/register/": "2026-12-31",
  "/reservation/": "2026-11-21",
  "/reservation/privacy/": "2026-12-31",
  "/faq/": answers.updated,
  "/guide/": "2026-12-31",
  "/guide/senior-jobs/": "2026-12-30",
  "/guide/retirement-living-cost/": "2026-12-30",
  "/guide/for-family/": "2026-12-30",
  "/area/gongneung/": "2026-12-30",
  "/homeshare/": "2026-12-30",
});
