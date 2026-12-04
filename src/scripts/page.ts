// Page behaviour: compact header, mobile menu, mobile action bar, rubric fill (effect 2),
// programme level tabs (effect 3) and "show all" for the master list. Everything works without it:
// content is visible, the nav is a plain list, all programme levels are shown one under another.

const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
const desktop = window.matchMedia("(min-width: 1024px)");

/* ---------- Header: compact after the first screen; mobile bar appears ---------- */
const header = document.querySelector<HTMLElement>("[data-header]");
const hero = document.querySelector<HTMLElement>("[data-hero]");
const bar = document.querySelector<HTMLElement>("[data-bar]");
if (hero && "IntersectionObserver" in window) {
  const io = new IntersectionObserver(([entry]) => {
    const past = !entry.isIntersecting;
    header?.classList.toggle("is-compact", past);
    bar?.classList.toggle("is-shown", past);
  }, { rootMargin: "-120px 0px 0px 0px" });
  io.observe(hero);
} else {
  bar?.classList.add("is-shown");
}

/* ---------- Mobile menu ---------- */
const menuBtn = document.querySelector<HTMLButtonElement>("[data-menu-btn]");
const navEl = document.querySelector<HTMLElement>("[data-nav]");
function setMenu(open: boolean): void {
  if (!menuBtn || !navEl) return;
  menuBtn.setAttribute("aria-expanded", String(open));
  navEl.classList.toggle("is-open", open);
  document.documentElement.classList.toggle("menu-open", open);
}
menuBtn?.addEventListener("click", () => setMenu(menuBtn.getAttribute("aria-expanded") !== "true"));
navEl?.addEventListener("click", (e) => {
  if ((e.target as HTMLElement).closest("a")) setMenu(false);
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && menuBtn?.getAttribute("aria-expanded") === "true") {
    setMenu(false);
    menuBtn.focus();
  }
});
desktop.addEventListener("change", () => setMenu(false));

/* ---------- Effect 2: rubric line fills with reading progress (desktop only) ---------- */
const rubric = document.querySelector<HTMLElement>("[data-rubric]");
let ticking = false;
function paintRubric(): void {
  ticking = false;
  if (!rubric) return;
  if (reduce.matches || !desktop.matches) { rubric.style.removeProperty("--rubric-p"); return; }
  const r = rubric.getBoundingClientRect();
  const view = window.innerHeight * 0.6;
  const p = Math.min(1, Math.max(0, (view - r.top) / r.height));
  rubric.style.setProperty("--rubric-p", p.toFixed(4));
}
function onScroll(): void {
  if (!ticking) { ticking = true; requestAnimationFrame(paintRubric); }
}
if (rubric) {
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll, { passive: true });
  paintRubric();
}

/* ---------- Effect 3: programme levels as tabs ---------- */
const tabsRoot = document.querySelector<HTMLElement>("[data-tabs]");
if (tabsRoot) {
  const tabs = Array.from(tabsRoot.querySelectorAll<HTMLButtonElement>("[role='tab']"));
  const panels = Array.from(tabsRoot.querySelectorAll<HTMLElement>("[role='tabpanel']"));
  tabsRoot.classList.add("is-tabs");
  const select = (i: number, focus = false): void => {
    tabs.forEach((t, k) => {
      const on = k === i;
      t.setAttribute("aria-selected", String(on));
      t.tabIndex = on ? 0 : -1;
      panels[k]?.classList.toggle("is-active", on);
      panels[k]?.setAttribute("aria-hidden", String(!on));
      if (panels[k]) panels[k].inert = !on;
    });
    if (focus) tabs[i]?.focus();
  };
  tabs.forEach((t, i) => {
    t.addEventListener("click", () => select(i));
    t.addEventListener("keydown", (e) => {
      const n = tabs.length;
      if (e.key === "ArrowRight") { e.preventDefault(); select((i + 1) % n, true); }
      if (e.key === "ArrowLeft") { e.preventDefault(); select((i - 1 + n) % n, true); }
      if (e.key === "Home") { e.preventDefault(); select(0, true); }
      if (e.key === "End") { e.preventDefault(); select(n - 1, true); }
    });
  });
  select(0);
}

/* ---------- Show all master programmes ---------- */
document.querySelectorAll<HTMLButtonElement>("[data-more]").forEach((btn) => {
  const list = document.getElementById(btn.getAttribute("aria-controls") ?? "");
  if (!list) return;
  list.classList.add("is-collapsed");
  btn.hidden = false;
  btn.addEventListener("click", () => {
    const open = btn.getAttribute("aria-expanded") === "true";
    btn.setAttribute("aria-expanded", String(!open));
    list.classList.toggle("is-collapsed", open);
    const label = btn.querySelector("[data-more-label]");
    if (label) label.textContent = open ? "Показати всі програми" : "Згорнути список";
  });
});
