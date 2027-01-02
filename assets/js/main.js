/* ==========================================================================
   VANTERA — Interaction infrastructure & page hydration
   ========================================================================== */
(() => {
  "use strict";

  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const mqReduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  const UI = window.VANTERA_UI;
  const D = window.VANTERA_DATA;

  const debounce = (fn, ms) => {
    let t;
    return (...args) => { clearTimeout(t); t = setTimeout(() => fn(...args), ms); };
  };
  const setVar = (el, name, value) => {
    const memo = el._v || (el._v = {});
    if (memo[name] === value) return;
    memo[name] = value;
    el.style.setProperty(name, value);
  };

  /* ---------- Reveal animations ---------- */
  const reveals = $$(".reveal");
  if (reveals.length) {
    if (mqReduce.matches || !("IntersectionObserver" in window)) {
      reveals.forEach((el) => el.classList.add("is-in"));
    } else {
      const io = new IntersectionObserver((entries) => {
        entries.forEach((en) => {
          if (!en.isIntersecting) return;
          const el = en.target;
          const step = parseFloat(el.style.getPropertyValue("--stagger")) || 0;
          setTimeout(() => el.classList.add("is-in"), step * 90);
          io.unobserve(el);
        });
      }, { rootMargin: "0px 0px -4% 0px", threshold: 0.05 });
      reveals.forEach((el) => io.observe(el));
    }
  }

  /* ---------- Pause decorative loops off-screen ---------- */
  if ("IntersectionObserver" in window) {
    const zoneIO = new IntersectionObserver(
      (entries) => entries.forEach((en) => en.target.classList.toggle("is-offscreen", !en.isIntersecting)),
      { rootMargin: "120px 0px" }
    );
    $$("[data-decoration-zone]").forEach((el) => zoneIO.observe(el));
  }

  /* ---------- Navigation: scroll state + progress ---------- */
  const nav = $("[data-nav]");
  const progressBar = $("[data-progress]");
  let ticking = false;
  let menuOpen = false;

  const update = () => {
    const y = window.scrollY;
    const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    if (nav) nav.classList.toggle("is-scrolled", y > 24);
    if (progressBar) setVar(progressBar, "--progress", String(clamp(y / max, 0, 1)));
    ticking = false;
  };
  const requestUpdate = () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(update);
  };
  window.addEventListener("scroll", requestUpdate, { passive: true });
  window.addEventListener("resize", debounce(requestUpdate, 150));
  window.addEventListener("load", requestUpdate);
  update();

  /* ---------- Accessible mobile menu ---------- */
  const menu = $("[data-menu]");
  const toggle = $("[data-menu-toggle]");
  if (menu && toggle) {
    const mainEl = $("#main");
    const footerEl = $(".footer");
    const setInert = (on) => [mainEl, footerEl].forEach((el) => el && (el.inert = on));

    const openMenu = () => {
      menuOpen = true;
      menu.hidden = false;
      nav && nav.classList.add("is-menu");
      document.documentElement.style.overflow = "hidden";
      setInert(true);
      toggle.setAttribute("aria-expanded", "true");
      requestAnimationFrame(() => menu.classList.add("is-open"));
      $$("a, button", menu).filter((el) => el.offsetParent !== null)[0]?.focus();
    };
    const closeMenu = (restoreFocus = true) => {
      menuOpen = false;
      menu.classList.remove("is-open");
      nav && nav.classList.remove("is-menu");
      document.documentElement.style.overflow = "";
      setInert(false);
      toggle.setAttribute("aria-expanded", "false");
      if (restoreFocus) toggle.focus();
      setTimeout(() => { if (!menuOpen) menu.hidden = true; }, 700);
    };

    toggle.addEventListener("click", () => (menuOpen ? closeMenu() : openMenu()));
    $$("[data-menu-close]", menu).forEach((el) => el.addEventListener("click", () => closeMenu()));
    $$("[data-menu-link]", menu).forEach((a) => a.addEventListener("click", () => closeMenu(false)));
    document.addEventListener("keydown", (e) => {
      if (!menuOpen) return;
      if (e.key === "Escape") closeMenu();
      if (e.key !== "Tab") return;
      const focusables = [toggle, ...$$("a, button", menu)].filter((el) => el.offsetParent !== null);
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    });
    window.matchMedia("(min-width: 1180px)").addEventListener("change", (e) => e.matches && closeMenu(false));
  }

  /* ---------- Page hydration from data modules ---------- */
  if (UI && D && D.get) {
    UI.fillEmptyStates();
    hydrate();
    UI.initFilters();
    UI.initLightbox();
  }

  function hydrate() {
    const page = document.body.dataset.page;
    const get = D.get;
    const esc = UI.esc.bind(UI);
    const fmtDate = UI.fmtDate.bind(UI);
    const dateRange = UI.dateRange.bind(UI);
    const sectionHead = UI.sectionHead.bind(UI);
    const href = UI.href;
    const asset = UI.asset;
    const tags = UI.tags.bind(UI);
    const emptyState = UI.emptyState.bind(UI);
    const projectCard = UI.projectCard.bind(UI);
    const achievementCard = UI.achievementCard.bind(UI);
    const tag = (t) => `<span class="tag">${esc(t)}</span>`;
    const experienceRow = UI.experienceRow.bind(UI);
    const learningRow = UI.learningRow.bind(UI);

    /* Normalise root-relative links injected by data renderers */
    $$('a[href^="/"]', document).forEach((a) => {
      const raw = a.getAttribute("href");
      if (!/^\/(?:assets|favicon|site\.webmanifest)/.test(raw)) a.setAttribute("href", href(raw));
    });

    /* HOMEPAGE */
    if (page === "home") {
      const projects = get.projects();
      const achievements = get.achievements();
      const learning = get.learning();
      const experience = get.experience();
      const skills = get.skills();
      const explorations = get.explorations();

      mount("[data-home-featured]", projects.filter((p) => p.featured).slice(0, 3), (list) =>
        list.length
          ? `<div class="editorial-grid editorial-grid--3">${list.map((p) => projectCard(p, true)).join("")}</div>`
          : emptyState("Featured projects will appear here", "Add published projects with featured: true to highlight them on the homepage.")
      );
      mount("[data-home-achievements]", achievements.slice(0, 3), (list) =>
        list.length
          ? `<div class="editorial-grid editorial-grid--3">${list.map((a) => achievementCard(a, true)).join("")}</div>`
          : emptyState("Recent achievements will appear here", "Certificates, awards and recognitions will be listed as they are added.")
      );
      mount("[data-home-learning]", learning.slice(0, 3), (list) =>
        list.length
          ? `<div class="record-stack">${list.map(learningRow).join("")}</div>`
          : emptyState("Current learning will appear here", "Ongoing study, courses and self-directed research will be documented here.")
      );
      mount("[data-home-experience]", experience.slice(0, 3), (list) =>
        list.length
          ? `<div class="experience-list">${list.map(experienceRow).join("")}</div>`
          : emptyState("Professional experience will appear here", "Roles, internships, ventures and collaborations will be added as they happen.")
      );
      mount("[data-home-skills]", skills.slice(0, 12), (list) =>
        list.length
          ? `<ul class="tag-list tag-list--large">${list.map((s) => `<li><a class="tag" href="${href("/skills/")}">${esc(s.name)}</a></li>`).join("")}</ul>`
          : emptyState("Skills overview will appear here", "Skills are recorded with their learning status — no automatic expertise claims.")
      );
      mount("[data-home-explorations]", explorations, (list) =>
        list.length
          ? `<ul class="exploration-pills">${list.map((e) => `<li><a href="${href("/explorations/#" + encodeURIComponent(e.slug))}" class="exploration-pill">${esc(e.title)}</a></li>`).join("")}</ul>`
          : emptyState("Fields of interest will appear here", "New disciplines can be added at any time.")
      );
      mount("[data-home-timeline]", get.journey().slice(0, 6), timelineList);
    }

    /* PROJECTS */
    if (page === "projects") {
      const list = get.projects();
      const cats = [...new Set(list.map((p) => p.category || "Other"))];
      const filterBar = $("[data-project-filters]");
      if (filterBar) {
        filterBar.innerHTML = cats.length > 1
          ? `<div class="filter-bar" data-filter-group="[data-project-grid] [data-filter-item]" role="group" aria-label="Filter projects by category">` +
              `<button type="button" class="filter is-active" data-filter="*" aria-pressed="true">All <span>${list.length}</span></button>` +
              cats.map((c) => `<button type="button" class="filter" data-filter="${esc(c)}" aria-pressed="false">${esc(c)} <span>${list.filter((p) => (p.category || "Other") === c).length}</span></button>`).join("") +
            `</div><p class="filter-status" data-filter-status aria-live="polite">${list.length} of ${list.length} shown</p>`
          : "";
      }
      mount("[data-project-grid]", list, (items) =>
        items.length
          ? `<div class="editorial-grid editorial-grid--2">${items.map((p) => projectCard(p)).join("")}</div>`
          : emptyState("Projects will be published here", "Real projects, experiments and case studies will appear here as they are completed and documented.")
      , "data-category");
    }

    /* PROJECT DETAIL */
    if (page === "project-detail") {
      const slug = decodeURIComponent((window.location.pathname.match(/\/projects\/([^/]+)/) || [])[1] || "");
      const p = get.project(slug);
      const host = $("[data-project-detail]");
      if (host) {
        if (!p) {
          document.title = "Project not found | VANTERA";
          host.innerHTML = emptyState("Project not found", "This project may be unpublished or the address may be incorrect.");
        } else {
          document.title = `${p.title} | VANTERA`;
          const desc = p.description || p.summary || "";
          /* Per-project metadata: the template is shared, so canonical and social tags
             are resolved to the requested slug. */
          const canonicalUrl = (window.VANTERA_URL.SITE || window.location.origin) + window.location.pathname;
          const setMeta = (selector, attr, value) => {
            const el = $(selector);
            if (el) el.setAttribute(attr, value);
          };
          setMeta('link[rel="canonical"]', "href", canonicalUrl);
          setMeta('meta[property="og:url"]', "content", canonicalUrl);
          setMeta('meta[property="og:title"]', "content", `${p.title} | VANTERA`);
          setMeta('meta[property="og:description"]', "content", desc || "A project in the VANTERA archive of Rohit Saha.");
          setMeta('meta[name="twitter:title"]', "content", `${p.title} | VANTERA`);
          setMeta('meta[name="twitter:description"]', "content", desc || "A project in the VANTERA archive of Rohit Saha.");
          setMeta('meta[name="description"]', "content", desc || "A project in the VANTERA archive of Rohit Saha.");
          if (p.image) setMeta('meta[property="og:image"]', "content", (window.VANTERA_URL.SITE || window.location.origin) + "/" + String(p.image).replace(/^\//, ""));
          const links = UI.linkList(p.links);
          const related = p.relatedExplorations || [];
          host.innerHTML =
            `<article class="detail-article">` +
              `<nav class="breadcrumb" aria-label="Breadcrumb"><a href="${href("/projects/")}">Projects</a><span aria-hidden="true">/</span><span>${esc(p.title)}</span></nav>` +
              `<header class="detail-header reveal">` +
                `<div class="detail-header__meta">${p.category ? `<span class="tag tag--accent">${esc(p.category)}</span>` : ""}${p.status ? tag(p.status) : ""}${p.date ? `<time datetime="${esc(p.date)}">${esc(fmtDate(p.date))}</time>` : ""}</div>` +
                `<h1 class="page-title">${esc(p.title)}</h1>` +
                (p.subtitle ? `<p class="detail-header__subtitle">${esc(p.subtitle)}</p>` : "") +
                (p.summary ? `<p class="lead">${esc(p.summary)}</p>` : "") +
              `</header>` +
              (p.image
                ? `<figure class="detail-figure reveal"><img src="${asset(p.image)}" alt="${esc(p.imageAlt || p.title)}" loading="lazy">${p.imageAlt ? `<figcaption>${esc(p.imageAlt)}</figcaption>` : ""}</figure>`
                : "") +
              (desc
                ? `<div class="prose reveal">${desc.split(/\n{2,}/).map((para) => `<p>${esc(para)}</p>`).join("")}</div>`
                : `<div class="reveal">${emptyState("Detailed notes to be added", "A fuller write-up will appear here when the project is documented.")}</div>`) +
              (links.length
                ? `<div class="detail-links reveal">${links.map((l) => `<a class="btn btn--dark" href="${esc(UI.safeUrl(l.url))}" target="_blank" rel="noopener noreferrer">${esc(l.label || "External link")} <svg class="btn__icon" aria-hidden="true"><use href="#i-arrow-ur"/></svg></a>`).join("")}</div>`
                : "") +
              `<div class="detail-facts reveal">` +
                (p.tools && p.tools.length ? `<div><h2 class="fact-title">Tools &amp; technologies</h2>${tags(p.tools)}</div>` : "") +
                (p.skills && p.skills.length ? `<div><h2 class="fact-title">Skills used</h2>${tags(p.skills)}</div>` : "") +
                (related.length ? `<div><h2 class="fact-title">Related explorations</h2><ul class="tag-list">${related.map((slug) => { const e = get.exploration(slug); return e ? `<li><a class="tag" href="${href("/explorations/#" + encodeURIComponent(e.slug))}">${esc(e.title)}</a></li>` : ""; }).join("")}</ul></div>` : "") +
              `</div>` +
            `</article>`;
        }
      }
    }

    /* ACHIEVEMENTS */
    if (page === "achievements") {
      const list = get.achievements();
      const types = [...new Set(list.map((a) => a.type || "Other"))];
      const bar = $("[data-achievement-filters]");
      if (bar) {
        bar.innerHTML = types.length > 1
          ? `<div class="filter-bar" data-filter-group="[data-achievement-grid] [data-filter-item]" role="group" aria-label="Filter achievements by type">` +
              `<button type="button" class="filter is-active" data-filter="*" aria-pressed="true">All <span>${list.length}</span></button>` +
              types.map((t) => `<button type="button" class="filter" data-filter="${esc(t)}" aria-pressed="false">${esc(t)} <span>${list.filter((a) => (a.type || "Other") === t).length}</span></button>`).join("") +
            `</div><p class="filter-status" data-filter-status aria-live="polite">${list.length} of ${list.length} shown</p>`
          : "";
      }
      mount("[data-achievement-grid]", list, (items) =>
        items.length
          ? `<div class="editorial-grid editorial-grid--3">${items.map((a) => achievementCard(a, true)).join("")}</div>`
          : emptyState("Certificates & achievements will be archived here", "Course, academic and professional certificates, awards and recognitions will appear as they are earned and added.", "Click any certificate image to view it full-screen.")
      , "data-type");
    }

    /* EXPERIENCE */
    if (page === "experience") {
      const list = get.experience();
      mount("[data-experience-list]", list, (items) =>
        items.length
          ? `<div class="experience-list">${items.map(experienceRow).join("")}</div>`
          : emptyState("Experience will be recorded here", "Employment, internships, freelance work, ventures, research and collaborations will be listed chronologically once supplied.")
      );
    }

    /* SKILLS */
    if (page === "skills") {
      const list = get.skills();
      const cats = [...new Set(list.map((s) => s.category || "General"))];
      const bar = $("[data-skill-filters]");
      if (bar) {
        bar.innerHTML = cats.length > 1
          ? `<div class="filter-bar" data-filter-group="[data-skill-groups] [data-filter-item]" role="group" aria-label="Filter skills by category">` +
              `<button type="button" class="filter is-active" data-filter="*" aria-pressed="true">All</button>` +
              cats.map((c) => `<button type="button" class="filter" data-filter="${esc(c)}" aria-pressed="false">${esc(c)}</button>`).join("") +
            `</div>`
          : "";
      }
      mount("[data-skill-groups]", list, (items) => {
        const groups = cats.map((c) => ({ category: c, entries: items.filter((s) => (s.category || "General") === c) })).filter((g) => g.entries.length);
        return groups.length
          ? `<div class="skill-groups">${groups.map((g) =>
              `<section class="skill-group reveal" data-filter-item data-filter-values="${esc(g.category)}">` +
                `<h2 class="skill-group__title">${esc(g.category)}</h2>` +
                `<div class="skill-grid">${g.entries.map((s) => skillCard(s)).join("")}</div>` +
              `</section>`).join("")}</div>`
          : emptyState("Skills directory will grow here", "Skills are listed with context and learning status. Adding a skill never automatically claims expertise.");
      });
    }

    /* LEARNING */
    if (page === "learning") {
      const list = get.learning();
      const sources = [...new Set(list.map((r) => r.sourceType || "Other"))];
      const bar = $("[data-learning-filters]");
      if (bar) {
        bar.innerHTML = sources.length > 1
          ? `<div class="filter-bar" data-filter-group="[data-learning-list] [data-filter-item]" role="group" aria-label="Filter learning records by source">` +
              `<button type="button" class="filter is-active" data-filter="*" aria-pressed="true">All</button>` +
              sources.map((s) => `<button type="button" class="filter" data-filter="${esc(s)}" aria-pressed="false">${esc(s)}</button>`).join("") +
            `</div><p class="filter-status" data-filter-status aria-live="polite">${list.length} of ${list.length} shown</p>`
          : "";
      }
      mount("[data-learning-list]", list, (items) =>
        items.length
          ? `<div class="record-stack">${items.map(learningRow).join("")}</div>`
          : emptyState("The learning archive begins here", "Books, courses, research papers, self-study and lessons from practical work will be recorded over time.")
      , "data-source");
    }

    /* EXPLORATIONS */
    if (page === "explorations") {
      const list = get.explorations();
      mount("[data-explorations-grid]", list, (items) =>
        items.length
          ? `<div class="exploration-grid">${items.map((e) => explorationCard(e, get)).join("")}</div>`
          : emptyState("Fields of exploration can be added freely", "This space is designed for disciplines not yet imagined.")
      );
    }

    /* TIMELINE */
    if (page === "timeline") {
      const journey = get.journey();
      mount("[data-journey-timeline]", journey, timelineList);
    }

    /* ABOUT */
    if (page === "about") {
      const about = get.profile().about || {};
      ["introduction", "approach", "creation", "philosophy"].forEach((key) => {
        mount(`[data-about-${key}]`, about[key] && about[key].body ? [about[key].body] : [], (items) => `<p class="lead">${esc(items[0])}</p>`,
          null, about[key] && about[key].placeholder);
      });
      mount("[data-about-timeline]", get.journey().slice(0, 8), timelineList);
    }

    /* CONTACT */
    if (page === "contact") {
      const c = get.profile().contact || {};
      const channels = [
        { label: "Email", value: c.email, url: c.email ? "mailto:" + c.email : "", icon: "#i-mail" },
        { label: "Phone", value: c.phone, url: c.phone ? "tel:" + c.phone.replace(/\s+/g, "") : "", icon: "#i-phone" },
        { label: "WhatsApp", value: c.whatsapp, url: c.whatsapp ? "https://wa.me/" + c.whatsapp.replace(/\D/g, "") : "", icon: "#i-chat" },
        { label: "LinkedIn", value: c.linkedin, url: c.linkedin, icon: "#i-arrow-ur" },
        { label: "GitHub", value: c.github, url: c.github, icon: "#i-arrow-ur" },
        ...(c.other || []).map((o) => ({ label: o.label || "Link", value: o.url, url: o.url, icon: "#i-arrow-ur" })),
      ].filter((ch) => ch.value && (ch.url || ch.label === "Email" || ch.label === "Phone"));
      mount("[data-contact-channels]", channels, (items) =>
        `<ul class="contact-list">${items.map((ch) => {
          const isExternal = /^https?:\/\//i.test(ch.url || "");
          const hrefVal = ch.url || "#";
          const display = /^https?:\/\//i.test(ch.value) ? ch.value.replace(/^https?:\/\//, "").replace(/\/$/, "") : ch.value;
          return `<li><a class="contact-row" href="${esc(hrefVal)}"${isExternal ? ' target="_blank" rel="noopener noreferrer"' : ""}>` +
            `<span class="contact-row__label">${esc(ch.label)}</span><span class="contact-row__value">${esc(display)}</span>` +
            `<svg class="contact-row__icon" aria-hidden="true"><use href="${ch.icon}"/></svg></a></li>`;
        }).join("")}</ul>`,
        null,
        c.note || "Contact details will be published here when available."
      );
    }
  }

  function mount(selector, items, renderer, dataAttr, placeholder) {
    const host = $(selector);
    if (!host) return;
    if (!items || !items.length) {
      host.innerHTML = UI.emptyState(host.dataset.emptyTitle || "Content to be added", placeholder || host.dataset.emptyText || "");
      return;
    }
    host.innerHTML = renderer(items);
  }

  function skillCard(s) {
    const esc = UI.esc;
    const status = s.proficiency || s.learningStatus || "";
    return (
      `<article class="skill-card reveal">` +
        `<div class="skill-card__top"><h3 class="skill-card__name">${esc(s.name)}</h3>${status ? `<span class="status status--${esc(status.toLowerCase().replace(/\s+/g, "-"))}">${esc(status)}</span>` : ""}</div>` +
        (s.description ? `<p class="skill-card__desc">${esc(s.description)}</p>` : "") +
      `</article>`
    );
  }

  function explorationCard(e, get) {
    const esc = UI.esc;
    const counts = [
      { label: "Projects", n: (get.projects() || []).filter((p) => (p.relatedExplorations || []).includes(e.slug)).length },
      { label: "Learning", n: (get.learning() || []).filter((r) => (r.relatedExplorations || []).includes(e.slug)).length },
      { label: "Skills", n: (get.skills() || []).filter((s) => (s.relatedExplorations || []).includes(e.slug)).length },
      { label: "Achievements", n: (get.achievements() || []).filter((a) => (a.relatedExplorations || []).includes(e.slug)).length },
    ];
    return (
      `<article class="exploration-card reveal" id="${esc(e.slug)}">` +
        `<div class="exploration-card__head"><h3 class="exploration-card__title">${esc(e.title)}</h3>${e.status ? `<span class="tag">${esc(e.status)}</span>` : ""}</div>` +
        (e.summary ? `<p class="exploration-card__summary">${esc(e.summary)}</p>` : "") +
        `<ul class="exploration-card__counts">${counts.map((c) => `<li><strong>${c.n}</strong> ${c.label}</li>`).join("")}</ul>` +
      `</article>`
    );
  }

  function timelineList(items) {
    const esc = UI.esc;
    if (!items || !items.length) {
      return UI.emptyState("The journey timeline will appear here", "Milestones are assembled automatically from published records — no manual duplication needed.");
    }
    return (
      `<ol class="timeline-list">${items.map((m) =>
        `<li class="timeline-item reveal">` +
          `<div class="timeline-item__marker" aria-hidden="true"></div>` +
          `<div class="timeline-item__content">` +
            `<p class="timeline-item__meta">${m.date ? `<time datetime="${esc(m.date)}">${esc(UI.fmtDate(m.date))}</time>` : ""}<span class="tag">${esc(m.type || "Milestone")}</span></p>` +
            `<h3 class="timeline-item__title">${esc(m.title)}</h3>` +
            (m.description ? `<p class="timeline-item__desc">${esc(m.description)}</p>` : "") +
            (m.link ? `<a class="link-arrow link-arrow--sm" href="${UI.href(m.link)}">${esc(m.linkLabel || "Explore")} <svg aria-hidden="true"><use href="#i-arrow"/></svg></a>` : "") +
          `</div>` +
        `</li>`).join("")}</ol>`
    );
  }
})();
