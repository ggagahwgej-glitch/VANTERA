/* Vantera — Shared site shell.
   Injects the consistent VANTERA header, mobile menu and footer on every route,
   and handles active navigation state. Brand mark is the untouched official asset. */
(() => {
  "use strict";

  const SITE = "https://vantera-mu.vercel.app";
  const LOGO = "assets/brand/logo.webp";
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
  const esc = (s) =>
    String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  /* Resolve a site-root path against the current page depth so the same markup
     works on "/", "/projects/" and "/projects/<slug>/". */
  const DEPTH = window.location.pathname.replace(/\/index\.html$/, "/").split("/").filter(Boolean).length;
  const prefix = "../".repeat(DEPTH);
  const asset = (p) => prefix + String(p).replace(/^\//, "");
  const href = (p) => (p === "/" ? prefix || "./" : prefix + String(p).replace(/^\//, ""));

  const brandMarkup = (cls, priority) =>
    `<a class="brand ${cls}" href="${href("/")}" aria-label="VANTERA — home">` +
      `<img class="brand__mark" src="${asset(LOGO)}" alt="VANTERA logo" width="272" height="320"${priority ? ' fetchpriority="high"' : ""}>` +
      `<span class="brand__name" aria-hidden="true">VANTERA</span>` +
    `</a>`;

  /* Helper used by page scripts and shell alike to normalise internal links. */
  window.VANTERA_URL = { asset, href, prefix, SITE, esc };

  function normaliseStaticLinks(root) {
    $$('a[href]', root).forEach((a) => {
      const raw = a.getAttribute("href");
      if (!raw || !raw.startsWith("/")) return;
      if (/^\/(?:assets|favicon|site\.webmanifest)/.test(raw)) return;
      a.setAttribute("href", href(raw));
    });
  }

  function renderHeader() {
    const host = $("[data-site-header]");
    if (!host) return;
    const nav = (window.VANTERA_DATA && window.VANTERA_DATA.navigation) || { primary: [], secondary: [] };
    const path = window.location.pathname.replace(/\/index\.html$/, "/").replace(/\/?$/, "/");
    const isActive = (url) => {
      const target = url === "/" ? "/" : url.replace(/\/?$/, "/");
      return target === "/" ? path === "/" : path === target || path.startsWith(target);
    };

    const primaryLinks = nav.primary
      .map((item) => `<a href="${href(item.href)}"${isActive(item.href) ? ' class="is-active" aria-current="page"' : ""}>${esc(item.label)}</a>`)
      .join("");

    const menuItems = [...nav.primary, ...(nav.secondary || [])]
      .filter((item, i, arr) => arr.findIndex((x) => x.href === item.href) === i)
      .map(
        (item, i) =>
          `<a href="${href(item.href)}" data-menu-link${isActive(item.href) ? ' aria-current="page"' : ""}><span>${String(i + 1).padStart(2, "0")}</span>${esc(item.label)}</a>`
      )
      .join("");

    host.innerHTML =
      `<header class="nav" data-nav>` +
        `<div class="nav__progress" aria-hidden="true"><span data-progress></span></div>` +
        `<div class="container nav__inner">` +
          brandMarkup("nav__brand", true) +
          `<nav class="nav__links" aria-label="Primary">${primaryLinks}</nav>` +
          `<button class="nav__toggle" type="button" aria-expanded="false" aria-controls="menu" data-menu-toggle>` +
            `<span class="sr-only">Open menu</span>` +
            `<span class="nav__toggle-lines" aria-hidden="true"><i></i><i></i></span>` +
          `</button>` +
        `</div>` +
      `</header>` +
      `<div class="menu" id="menu" data-menu hidden>` +
        `<div class="menu__backdrop" data-menu-close></div>` +
        `<div class="menu__panel" role="dialog" aria-modal="true" aria-label="Site menu">` +
          `<nav class="menu__links" aria-label="Mobile">${menuItems}</nav>` +
          `<div class="menu__foot"><p class="menu__tagline">VANTERA &middot; The evolving journey of Rohit Saha</p></div>` +
        `</div>` +
      `</div>`;
  }

  function renderFooter() {
    const host = $("[data-site-footer]");
    if (!host) return;
    const nav = (window.VANTERA_DATA && window.VANTERA_DATA.navigation) || { primary: [] };
    const profile = (window.VANTERA_DATA && window.VANTERA_DATA.profile) || {};
    const cols = [nav.primary.slice(0, 5), nav.primary.slice(5)];
    const year = new Date().getFullYear();

    host.innerHTML =
      `<footer class="footer">` +
        `<div class="container footer__top-grid">` +
          `<div class="footer__identity">` +
            brandMarkup("footer__brand", false) +
            `<p class="footer__note">${esc(profile.intro || "A personal archive of ideas, learning, projects and growth across disciplines.")}</p>` +
          `</div>` +
          cols
            .filter((c) => c.length)
            .map(
              (col) =>
                `<div class="footer__col"><p class="footer__label">Explore</p><ul>` +
                col.map((i) => `<li><a href="${href(i.href)}">${esc(i.label)}</a></li>`).join("") +
                `</ul></div>`
            )
            .join("") +
        `</div>` +
        `<div class="container footer__bottom">` +
          `<p>&copy; ${year} ${esc(profile.name || "Rohit Saha")} &middot; VANTERA</p>` +
          `<a class="footer__top" href="#top">Back to top <svg aria-hidden="true"><use href="#i-arrow-ur"/></svg></a>` +
        `</div>` +
      `</footer>`;
  }

  /* Normalise internal links injected from data modules on nested detail pages. */
  function normaliseDataLinks(root) {
    $$('a[href^="/"]', root).forEach((a) => {
      const raw = a.getAttribute("href");
      if (/^\/(?:assets|favicon)/.test(raw)) return;
      a.setAttribute("href", href(raw));
    });
  }

  renderHeader();
  renderFooter();
  normaliseDataLinks(document);
  normaliseStaticLinks(document);
})();
