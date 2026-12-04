// E2E check of the УКУ homepage (key scenarios from ux/demo-home.md). Uses the studio Playwright in ~/.veon/tools.
// Usage: node tests/e2e/home.check.mjs <url>   e.g. http://localhost:4321/ or file:///…/dist/index.html
import { createRequire } from "node:module";
import { homedir } from "node:os";
import { join } from "node:path";
const require = createRequire(join(homedir(), ".veon", "tools", "package.json"));
const { chromium } = require("playwright");

const url = process.argv[2] ?? "http://localhost:4321/";
const chromePath = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const browser = await chromium.launch({ executablePath: process.platform === "win32" ? chromePath : undefined });
const results = [];
const ok = (name, pass, info = "") => { results.push({ name, pass, info }); };

// 1. No horizontal scroll and key elements inside the viewport
for (const w of [320, 375, 390, 768, 1024, 1280, 1440]) {
  const page = await browser.newPage({ viewport: { width: w, height: 844 } });
  await page.goto(url, { waitUntil: "load" });
  const r = await page.evaluate(() => {
    const sw = document.documentElement.scrollWidth, cw = document.documentElement.clientWidth;
    const out = [];
    for (const el of document.querySelectorAll("a, button, h1, h2, h3, p, li, [role=link], dt, dd, figure")) {
      const b = el.getBoundingClientRect(), cs = getComputedStyle(el);
      if (!b.width || cs.visibility === "hidden" || el.closest(".visually-hidden, .future-link__note")) continue;
      if (b.right > cw + 1 || b.left < -1) out.push(`${el.tagName}.${el.className}`.slice(0, 60) + ` ${Math.round(b.left)}..${Math.round(b.right)}`);
    }
    return { sw, cw, out: out.slice(0, 5) };
  });
  ok(`no horizontal overflow at ${w}`, r.sw <= r.cw && r.out.length === 0, r.out.join("; "));
  // first-screen CTA visible
  const vis = await page.evaluate(() => {
    const h1 = document.querySelector("h1").getBoundingClientRect();
    const tg = document.querySelector(".hero__tg").getBoundingClientRect();
    return { h1: h1.bottom <= innerHeight, tg: tg.bottom <= innerHeight };
  });
  ok(`H1 and Telegram CTA in first screen at ${w}x844`, vis.h1 && vis.tg);
  await page.close();
}

// 2. Links: only anchors, tel:, mailto:, t.me and confirmed socials; nothing to the client's domains
{
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.goto(url, { waitUntil: "load" });
  const links = await page.$$eval("a[href]", (as) => as.map((a) => a.getAttribute("href")));
  const allowed = /^(#[a-z]|tel:\+380|mailto:info@ucu\.edu\.ua$|https:\/\/t\.me\/UCUadmission$|https:\/\/www\.(instagram\.com\/ucu_official\/|facebook\.com\/(UkrainianCatholicUniversity|UCUadmission)|youtube\.com\/channel\/UCtlA4CoiCUYd4cdD1681IWw)$)/;
  const bad = links.filter((h) => !allowed.test(h) || h === "#");
  ok("all links allowed (anchors, tel, mailto, t.me, confirmed socials)", bad.length === 0, bad.join(", "));
  const anchors = links.filter((h) => h.startsWith("#"));
  const missing = [];
  for (const a of anchors) if (!(await page.$(a))) missing.push(a);
  ok("every anchor has a target", missing.length === 0, missing.join(", "));
  const h1 = await page.$eval("h1", (e) => e.textContent.replace(/\s+/g, " ").trim());
  ok("H1 text matches veon-concept", h1 === "Український католицький університет", h1);
  const ids = await page.$$eval("main > section, main > div > section", (s) => s.map((x) => x.id));
  ok("section ids in concept order", ids.join(",") === "hero,programy,vartist,chomu,vstup,kampus,novyny,pidtrymka,kontakty", ids.join(","));
  const h1count = await page.$$eval("h1", (x) => x.length);
  ok("exactly one h1", h1count === 1);
  const recs = await page.$$eval("[data-rec]", (x) => [...new Set(x.flatMap((e) => e.dataset.rec.split(",")))].sort());
  ok("data-rec present", recs.length > 0, recs.join(","));

  // FutureLink: aria-disabled, note on focus
  const fl = page.locator(".future-link").first();
  await page.keyboard.press("Tab");
  await fl.focus();
  await page.waitForTimeout(350);
  const note = await fl.locator(".future-link__note").evaluate((n) => getComputedStyle(n).opacity);
  const fattr = await fl.getAttribute("aria-disabled");
  ok("FutureLink: aria-disabled and note on focus", fattr === "true" && note === "1", `opacity ${note}`);

  // Tabs
  await page.click("#tab-mahistratura");
  await page.waitForTimeout(300);
  const tabState = await page.evaluate(() => ({
    sel: document.querySelector("#tab-mahistratura").getAttribute("aria-selected"),
    vis: getComputedStyle(document.querySelector("#panel-mahistratura")).display !== "none",
    hid: getComputedStyle(document.querySelector("#panel-bakalavrat")).display === "none",
    rows: [...document.querySelectorAll("#toc-masters .toc__row")].filter((r) => getComputedStyle(r).display !== "none").length,
  }));
  ok("tabs switch to Магістратура", tabState.sel === "true" && tabState.vis && tabState.hid, JSON.stringify(tabState));
  await page.click("[data-more]");
  const rowsAfter = await page.$$eval("#toc-masters .toc__row", (r) => r.filter((x) => getComputedStyle(x).display !== "none").length);
  ok("show all masters (8 → 17)", tabState.rows === 8 && rowsAfter === 17, `${tabState.rows} → ${rowsAfter}`);
  await page.keyboard.press("Tab");
  // anchor navigation
  await page.click('.nav__link[href="#vartist"]');
  await page.waitForTimeout(900);
  const top = await page.$eval("#vartist", (e) => e.getBoundingClientRect().top);
  ok("menu anchor scrolls to #vartist below the header", top >= 60 && top < 140, `top ${Math.round(top)}`);
  await page.close();
}

// 3. Mobile menu and bottom bar
{
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  await page.goto(url, { waitUntil: "load" });
  const btn = page.locator("[data-menu-btn]");
  const box = await btn.boundingBox();
  ok("menu button ≥ 44×44", box.width >= 44 && box.height >= 44, `${Math.round(box.width)}x${Math.round(box.height)}`);
  await btn.click();
  const open = await page.evaluate(() => document.querySelector("[data-nav]").classList.contains("is-open") && document.querySelector("[data-menu-btn]").getAttribute("aria-expanded") === "true");
  ok("mobile menu opens", open);
  await page.click('[data-nav] a[href="#kontakty"]');
  await page.waitForTimeout(2500);
  const closed = await page.evaluate(() => !document.querySelector("[data-nav]").classList.contains("is-open"));
  const kt = await page.$eval("#kontakty", (e) => Math.round(e.getBoundingClientRect().top));
  const atEnd = await page.evaluate(() => Math.ceil(scrollY + innerHeight) >= document.documentElement.scrollHeight - 2);
  ok("menu closes and goes to #kontakty", closed && (kt < 120 || atEnd), `top ${kt}, at page end ${atEnd}`);
  const bar = await page.evaluate(() => { const b = document.querySelector("[data-bar]"); return b.classList.contains("is-shown") && b.getBoundingClientRect().bottom <= innerHeight + 1; });
  ok("bottom bar shown after the first screen", bar);
  await page.close();
}

// 4. Reduced motion and no JS
{
  const ctx = await browser.newContext({ reducedMotion: "reduce", viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  await page.goto(url, { waitUntil: "load" });
  const hidden = await page.$$eval("[data-reveal]", (els) => els.filter((e) => getComputedStyle(e).opacity !== "1").length);
  ok("reduced motion: all content visible", hidden === 0, `${hidden} hidden`);
  await ctx.close();
  const ctx2 = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 390, height: 844 } });
  const p2 = await ctx2.newPage();
  await p2.goto(url, { waitUntil: "load" });
  const st = await p2.evaluate(() => ({
    reveal: [...document.querySelectorAll("[data-reveal]")].filter((e) => getComputedStyle(e).opacity !== "1").length,
    panels: [...document.querySelectorAll("[role=tabpanel]")].filter((e) => getComputedStyle(e).display === "none").length,
    rows: [...document.querySelectorAll("#toc-masters .toc__row")].filter((r) => getComputedStyle(r).display !== "none").length,
    sw: document.documentElement.scrollWidth <= document.documentElement.clientWidth,
  }));
  ok("no JS: content, all levels and all 17 masters visible", st.reveal === 0 && st.panels === 0 && st.rows === 17 && st.sw, JSON.stringify(st));
  await ctx2.close();
}

await browser.close();
let fail = 0;
for (const r of results) { if (!r.pass) fail++; console.log(`${r.pass ? "PASS" : "FAIL"}  ${r.name}${r.info ? "  — " + r.info : ""}`); }
console.log(`RESULT: ${fail ? "FAIL" : "PASS"} (${results.length - fail}/${results.length})`);
process.exit(fail ? 1 : 0);
