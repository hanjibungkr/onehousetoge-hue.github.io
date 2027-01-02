// 2026-12-31 새 홈페이지. 화면 HTML은 여기서 미리 만들어 두므로 검색 로봇과 자바스크립트가 꺼진 창에서도 글이 보인다.
import vm from "node:vm";
import { readFileSync } from "node:fs";
import { inquiries } from "../config/inquiries.mjs";
import { site } from "../config/site.mjs";
import { stories, pictures, questions } from "../renewal/guide-data.mjs";
import { faqView, rentFaqSchema } from "./rent-faq.mjs";
import { absolute, escapeHtml, organizationSchema, pageHead } from "./template.mjs";
import { applyScriptUrl, assetText, legacyEntryScript, renewalUrl, answersUrl } from "./static-assets.mjs";

const text = (file) => readFileSync(new URL(`../renewal/${file}`, import.meta.url), "utf8");
const phoneDigits = site.phone.replaceAll("-", "");

const guides = (() => {
  const context = { window: {} };
  vm.createContext(context);
  for (const file of ["jobs-content.js", "guides.js"]) vm.runInContext(text(file), context);
  return context.window.HJ_GUIDES;
})();
const guideOf = (id) => guides.items.find((item) => item.id === id);
const pathOf = (id) => guideOf(id).path;

const data = {
  kakao: site.kakaoChatUrl, phone: site.phone, ask: inquiries.aiSearch, endpoint: inquiries.endpoint, notify: inquiries.notify,
  consentVersion: inquiries.consentVersion, registrationVersion: inquiries.registrationVersion,
};

// 브라우저와 같은 코드로 첫 화면 모습을 만든다
function firstDraw(view, scripts, id) {
  const nodes = {};
  const node = () => ({ innerHTML: "", style: {}, dataset: {}, addEventListener() {}, setAttribute() {}, querySelector: () => node(), querySelectorAll: () => [], classList: { toggle() {}, contains: () => false } });
  const document = { body: { dataset: { ...data, view } }, addEventListener() {}, createElement: node, querySelector: () => null, getElementById: (key) => (key === id ? (nodes[key] ||= node()) : null) };
  const context = { document, location: { hash: "", pathname: "/", search: "" }, sessionStorage: { getItem: () => null }, matchMedia: () => ({ matches: false }), addEventListener() {}, URL };
  context.window = context;
  vm.createContext(context);
  for (const file of scripts.filter((name) => name !== "answers.js")) vm.runInContext(assetText(`renewal/${file}`), context);
  return nodes[id].innerHTML;
}

const nav = [["/#about", "한지붕 소개"], ["/#how", "이용 방법"], ["/guide/", "어르신 생활 정보"], ["/consultation/", "상담 신청"], ["/rooms/register/", "방 등록하기"]];

function page({ route, view, title, description, body, scripts = [], jsonLd = [], indexable = true, section = route, type, preload = "" }) {
  const attributes = Object.entries({ view, ...data }).filter(([, value]) => value)
    .map(([key, value]) => ` data-${key.replace(/[A-Z]/g, (c) => "-" + c.toLowerCase())}="${escapeHtml(value)}"`).join("");
  const links = nav.map(([href, label]) => `<a${href === "/rooms/register/" ? ' class="nav-register"' : ""} href="${href}"${href === section ? ' aria-current="page"' : ""}>${label}</a>`).join("");
  const head = pageHead({ documentTitle: title, title, description, path: route, type, robots: indexable ? "index,follow" : "noindex,follow", jsonLd: [organizationSchema, ...jsonLd], stylesheet: renewalUrl("renewal.css"), themeColor: "#1f6be5" });
  const tags = ["common.js", ...scripts].map((file) => file === "apply.js" ? `<script type="module" src="${applyScriptUrl}"></script>` : `<script src="${file === "answers.js" ? answersUrl : renewalUrl(file)}" defer></script>`).join("");
  return { route, indexable, html: `<!doctype html><html lang="ko"><head>${head}${preload}${route === "/" ? legacyEntryScript : ""}</head><body class="wd" data-r="2"${attributes}>
<a class="skip" href="#main">본문 바로가기</a>
<header class="site-header"><div class="wrap header-inner"><a class="wordmark" href="/" aria-label="한지붕 첫 화면">한<span>지붕</span></a><button type="button" class="menu-toggle" aria-expanded="false" aria-controls="main-nav">메뉴</button><nav class="main-nav" id="main-nav" aria-label="주 메뉴">${links}</nav></div></header>
<main id="main" tabindex="-1">${body}</main>
<footer class="site-footer"><div class="wrap footer-inner"><div><p class="footer-name">한지붕</p><p class="footer-meta">비영리단체 한지붕 · ${site.address}<br>대표 ${site.representative} · 고유번호 ${site.registrationNumber} · ${site.foundedAtLabel} 창립<br>전화 <a href="tel:${phoneDigits}">${site.phone}</a> · 이메일 <a href="${site.emailHref}">${site.email}</a><br>© 2026 hanjibung. All rights reserved.</p></div><div class="footer-links"><a href="/consultation/">상담 신청</a><a href="/rooms/register/">방 등록하기</a><a href="/faq/">자주 묻는 질문</a><a href="/reservation/privacy/">개인정보 처리방침</a></div></div></footer>
${tags}</body></html>` };
}

function details(guide) {
  const e = escapeHtml;
  const sections = guide.sections.map((c) => [
    c.h ? `<h3>${e(c.h)}</h3>` : "",
    ...(c.p || []).map((p) => `<p>${e(p)}</p>`),
    ...(c.table ? c.table.rows.map((r) => `<p>${e(`${r[0]}: ${r.slice(1).map((v, i) => `${c.table.head[i + 1]} ${v}`).join(", ")}.`)}</p>`) : []),
    c.list ? `<${c.ordered ? "ol" : "ul"}>${c.list.map((x) => `<li>${e(x)}</li>`).join("")}</${c.ordered ? "ol" : "ul"}>` : "",
  ].join("")).join("");
  return `<details class="ib-more"><summary>더 자세히 읽기</summary>${sections}${guide.updated ? `<p>최근 확인: ${e(guide.updated)}</p>` : ""}<h3>참고한 자료</h3>${guide.sources.map((s) => `<p><a href="${e(s.url)}" target="_blank" rel="noopener noreferrer">${e(s.name)} (새 창)</a></p>`).join("")}</details>`;
}

const plain = (html) => html.replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();

function guideHome() {
  const cuts = stories.slice(0, 4).map((s, n) => `<a class="ib-cut" href="${pathOf(s.id)}"><span class="ib-pan"><img src="${pictures[n]}" width="1400" height="1050" alt="${s.alt}"></span><span class="ib-t">${s.t}</span></a>`).join("");
  return `<div id="view-guide" data-view="guide"><div id="ilbo" data-d="1"><div class="ib-head"><h1 id="jobs-title" class="route-heading ib-title" tabindex="-1">어르신 <mark>생활 정보</mark></h1><p>궁금한 그림을 눌러 보세요.</p></div><div class="ib-cuts">${cuts}</div>${data.ask ? askUnder() : ""}</div></div>`;
}
// 글을 읽는 동안 따라다니는 AI 검색 칸. 좁은 화면은 아래 한 줄, 넓은 화면은 글 오른쪽에 보인다
function askBox(id) {
  const helper = renewalUrl("guide-helper.webp");
  return `<aside id="ask" aria-label="한지붕 AI 안내"><img class="ak-p" src="${helper}" width="300" height="320" alt=""><p class="ak-t"><small>한지붕 AI 안내</small>궁금한 것을<br>물어보세요</p><form data-s novalidate role="search"><span class="ak-f" style="background-image:url(${helper})" aria-hidden="true"></span><textarea rows="1" maxlength="200" enterkeyhint="search" autocomplete="off" aria-label="궁금한 것" placeholder="궁금한 것을 물어보세요"></textarea><button>AI 검색</button></form><div class="ak-e">${questions[id].map((q) => `<button type="button" data-q>${q}</button>`).join("")}</div></aside>`;
}

// 네 컷 아래에 가만히 두는 검색 칸. 그림을 고르는 데 방해되지 않게 따라다니지 않는다
function askUnder() {
  return `<section id="ask-in" aria-label="한지붕 AI 안내"><img src="${renewalUrl("guide-helper.webp")}" width="300" height="320" alt="" loading="lazy"><div><h2>찾는 내용이 없으신가요?</h2><form data-s novalidate role="search"><textarea rows="1" maxlength="200" enterkeyhint="search" autocomplete="off" aria-label="궁금한 것" placeholder="궁금한 것을 물어보세요"></textarea><button>AI 검색</button></form></div></section>`;
}

function guideStory(s) {
  const i = stories.indexOf(s), n = stories[(i + 1) % 4], guide = guideOf(s.id);
  return `<div id="view-guide" data-view="guide"><div id="ilbo" data-d="1"><article><div class="ib-band"><div class="ib-top"><a href="/guide/">← 네 컷으로</a><button type="button" data-big>글자 더 크게</button></div><div class="ib-mast"><span class="ib-name">한지붕일보</span><small>2026년 12월 30일 수요일 · 비영리단체 한지붕이 만드는 어르신 생활 소식지</small></div></div><div class="ib-pap"><h1 id="jobs-title" class="route-heading ib-h" tabindex="-1">${s.h}</h1><figure><img src="${pictures[s.pic ?? i]}" width="1400" height="1050" alt="${s.alt}"></figure><div class="ib-x">${s.x.map((p) => `<p>${p}</p>`).join("")}</div>${details(guide)}${s.also ? `<a class="ib-link" href="${pathOf(s.also)}">부모님 댁이라면, 자녀가 볼 글</a>` : ""}<a class="ib-next" href="${n && pathOf(n.id)}"><small>다음 기사</small><span class="ib-t">${n.t.replace("<br>", " ")}</span></a><div class="ib-ad"><span class="ib-t">빈방 있으십니까?</span><a href="/rooms/register/">방 등록하기</a></div></div></article></div></div>`;
}

export function renewalPages() {
  const search = ["rent-data.js", "ai-read.js", "answers.js", "search.js"];
  const draw = (view, id) => firstDraw(view, ["common.js", ...search], id);
  const home = text("home.html")
    .replace("${search}", () => draw("home", "hero-search")).replace("${kakao}", site.kakaoChatUrl)
    .replace("${tel}", `tel:${phoneDigits}`).replace("${phone}", site.phone);
  const crumbs = (label, route) => ({ "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [["홈", "/"], ["어르신 생활 정보", "/guide/"], [label, route]].map(([name, item], i) => ({ "@type": "ListItem", position: i + 1, name, item: absolute(item) })) });
  return [
    page({ route: "/", view: "home", title: "어르신 빈방과 대학생을 잇는 한지붕 | 비영리", description: "비영리단체 한지붕은 서울 노원구 공릉동에서 어르신 댁의 빈방과 대학생을 잇습니다. 방 준비부터 만남, 생활 규칙까지 매니저가 함께합니다.",
      body: `<div id="view-home" data-view="home">${home}</div>`, scripts: [...search, "home.js"],
      jsonLd: [{ "@context": "https://schema.org", "@type": "WebSite", name: site.name, alternateName: site.englishName, url: absolute("/") }] }),
    page({ route: "/rooms/register/", view: "register", title: "빈방 등록하기 | 비영리단체 한지붕", description: "동네와 집, 빈방 모습을 세 단계로 고르고 전화번호를 남기시면 한지붕 매니저가 방에 맞는 월세를 전화로 알려 드립니다.",
      body: `<div id="view-register" data-view="register"><div id="reg" class="hj">${draw("register", "reg")}</div></div>`, scripts: [...search, "apply.js"] }),
    page({ route: "/consultation/", view: "consult", title: "카카오톡·전화 상담 | 비영리단체 한지붕", description: "빈방에 대학생과 함께 사는 일이 궁금하시면 카카오톡이나 전화로 물어보세요. 매일 오전 10시부터 오후 6시까지 한지붕 매니저가 상담합니다.",
      body: `<div id="view-consult" data-view="consult"><div id="talk">${firstDraw("consult", ["common.js", "consult.js"], "talk")}</div></div>`, scripts: ["consult.js", "apply.js"] }),
    page({ route: "/search/", view: "search", title: "검색 | 비영리단체 한지붕", description: "빈방 월세와 어르신 생활 정보를 찾아봅니다.", indexable: false,
      body: `<div id="view-search" data-view="search"><div id="find" class="hj">${draw("search", "find")}</div></div>`, scripts: search }),
    page({ route: "/faq/", view: "faq", title: "집주인이 자주 묻는 질문 | 비영리단체 한지붕", description: "빈방에 대학생을 들일 때 집주인이 자주 묻는 준비, 공동생활, 계약과 정산, 월세 수입 세금 질문에 답합니다.",
      body: `<div id="view-faq" data-view="faq">${faqView(draw("faq", "hero-search"))}</div>`, scripts: [...search, "faq.js"], jsonLd: [rentFaqSchema] }),
    page({ route: "/guide/", view: "guide", title: "어르신 생활 정보 | 한지붕", description: "노인 일자리 활동비, 노후 생활비, 우리 동네 월세, 대학생과 한집살이를 네 컷 그림과 쉬운 글로 정리했습니다.", body: guideHome(), scripts: data.ask ? ["guide-ask.js"] : [] }),
    ...stories.map((s) => {
      const guide = guideOf(s.id), route = guide.path, description = plain(`${s.x[0]} ${s.x[1]}`).slice(0, 150);
      return page({ route, view: "guide", section: "/guide/", type: "article", title: guide.seo, description, body: guideStory(s) + (data.ask ? askBox(s.id) : ""), scripts: data.ask ? ["guide-ask.js"] : [], jsonLd: [
        { "@context": "https://schema.org", "@type": "Article", headline: s.h, description, image: absolute(pictures[s.pic ?? stories.indexOf(s)]), datePublished: "2026-12-31", dateModified: "2026-12-31", inLanguage: "ko", mainEntityOfPage: absolute(route), author: { "@type": "Organization", name: site.name, url: absolute("/") }, publisher: { "@type": "Organization", name: site.name } },
        crumbs(s.h, route)] });
    }),
  ];
}
