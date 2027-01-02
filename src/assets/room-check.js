(() => {
  "use strict";
  // Retired address -> current page. The build reads this list and writes one page per address.
  const moved = {
    "/reservation/": "/rooms/register/",
    "/activities/": "/about/",
    "/transparency/": "/about/",
    "/partnership/": "/consultation/",
    "/programs/": "/homeshare/",
    "/resources/": "/guide/",
    "/privacy/": "/reservation/privacy/",
    "/guide/living-rules/": "/homeshare/",
    "/guide/youth-housing-checklist/": "/homeshare/",
    "/programs/housing-research/": "/homeshare/",
    "/research/housing-coexistence/": "/homeshare/",
    "/resources/conversation-practice/": "/homeshare/",
    "/resources/family-checklist/": "/guide/for-family/",
    "/resources/consultation-preparation/": "/homeshare/",
    "/resources/shared-living-rules/": "/homeshare/",
    "/resources/community-session-kit/": "/homeshare/",
    "/resources/korean-housing-culture/": "/homeshare/",
    "/activities/buramsan-housing-survey/": "/about/",
    "/activities/senior-center-counseling/": "/about/",
    "/activities/senior-digital-education/": "/about/",
    "/activities/vacant-room-consultation/": "/about/",
    "/activities/gongneung-consultation-september/": "/about/",
    "/activities/gyeongchun-line-field-counseling/": "/about/",
    "/activities/senior-center-living-consultation/": "/about/",
    "/activities/2026-07-18-consultation-july/": "/about/"
  };
  const target = new URL(window.location.href);
  const originalPath = target.pathname;
  if (target.pathname === "/" && target.searchParams.get("diagnosis") === "1") {
    target.searchParams.delete("diagnosis");
    target.pathname = "/reservation/";
  }
  if (target.pathname === "/reservation/" && target.searchParams.get("consultation") === "quick") {
    target.searchParams.delete("consultation");
    target.pathname = "/consultation/";
  }
  const oldPath = target.pathname.replace(/index\.html$/, "");
  if (moved[oldPath]) target.pathname = moved[oldPath];
  if (target.pathname === originalPath) return;
  window.hanjibungRedirecting = true;
  // A browser redirect may replace the external referrer with our own address.
  if (!/^[ABC]$/.test(target.searchParams.get("headline_preview") || "")) {
    try {
      const source = new URL(document.referrer);
      if (["https:", "http:"].includes(source.protocol) && source.origin !== target.origin) {
        window.sessionStorage.setItem("hanjibung.redirect-referrer.v1", JSON.stringify({
          origin: source.origin, path: target.pathname, at: Date.now(),
        }));
      }
    } catch { /* A direct visit or blocked storage still redirects. */ }
  }
  window.location.replace(target.href);
})();
