/* Vantera — Shared UI renderers & interactive components.
   Everything reads from window.VANTERA_DATA; presentation is never the source of truth. */
(() => {
  "use strict";

  const D = window.VANTERA_DATA || {};
  const U = window.VANTERA_URL || { href: (p) => p, asset: (p) => p, esc: (s) => String(s ?? "") };
  const esc = (v) => U.esc(v);
  const href = U.href;
  const asset = U.asset;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));

    const safeUrl = (u) => {
    const s = String(u || "").trim();
    return /^https?:\/\/\S+$/i.test(s) ? s : "";
  };
  const fmtDate = (s) => {
    const v = String(s || "").trim();
    if (!v) return "";
    const m = /^(\d{4})-(\d{2})$/.exec(v);
    if (m) {
      const dt = new Date(Date.UTC(+m[1], +m[2] - 1, 1));
      return dt.toLocaleDateString("en-US", { month: "long", year: "numeric", timeZone: "UTC" });
    }
    if (/^\d{4}$/.test(v)) return v;
    return v;
  };
  const dateRange = (a, b) => {
    const start = fmtDate(a);
    const end = !b || /^present$/i.test(b) ? "Present" : fmtDate(b);
    if (!start) return end;
    if (!end) return start;
    if (start === end) return start;
    return `${start} — ${end}`;
  };
  /* Links may be authored as [{label,url}] or as {label: url}; both are accepted. */
  const linkList = (links) =>
    (Array.isArray(links)
      ? links
      : Object.entries(links || {}).map(([label, url]) => ({ label, url }))
    ).filter((l) => l && safeUrl(l.url));
  const linksTo = (id, arr) => (arr || []).some((x) => x === id || (x && x.id === id));
  const tag = (text, cls = "tag") => `<span class="${cls}">${esc(text)}</span>`;
  const tags = (arr, cls = "tag") =>
    (arr || []).filter(Boolean).length
      ? `<ul class="tag-list">${(arr || []).filter(Boolean).map((t) => `<li><span class="${cls}">${esc(t)}</span></li>`).join("")}</ul>`
      : "";

  /* ---------- Tasteful empty state (never fake content) ---------- */
  function emptyState(title, message) {
    return (
      `<div class="empty-state" role="status">` +
        `<span class="empty-state__mark" aria-hidden="true"></span>` +
        `<p class="empty-state__title">${esc(title)}</p>` +
        (message ? `<p class="empty-state__text">${esc(message)}</p>` : "") +
      `</div>`
    );
  }

  function fillEmptyStates() {
    $$("[data-empty]").forEach((el) => {
      const items = el.dataset.empty;
      const count = Array.isArray(D.get[items]) ? D.get[items]().length : 0;
      if (count) return;
      el.innerHTML = emptyState(el.dataset.emptyTitle || "Nothing published here yet", el.dataset.emptyText || "");
    });
  }

  /* ---------- Section header ---------- */
  function sectionHead({ eyebrow, title, text, id, action }) {
    return (
      `<div class="section-head reveal">` +
        `<div>` +
          (eyebrow ? `<p class="eyebrow">${esc(eyebrow)}</p>` : "") +
          `<h2 class="h2"${id ? ` id="${esc(id)}"` : ""}>${esc(title)}</h2>` +
        `</div>` +
        (text || action
          ? `<div class="section-head__aside">` +
              (text ? `<p class="section-head__text">${esc(text)}</p>` : "") +
              (action ? `<a class="link-arrow" href="${href(action.href)}">${esc(action.label)}<svg aria-hidden="true"><use href="#i-arrow"/></svg></a>` : "") +
            `</div>`
          : "") +
      `</div>`
    );
  }

  /* ---------- Cards ---------- */
  function projectCard(p, featured = false) {
    const image = p.image
      ? `<div class="project-card__media"><img src="${asset(p.image)}" alt="${esc(p.imageAlt || p.title)}" loading="lazy" decoding="async"></div>`
      : `<div class="project-card__media project-card__media--placeholder" aria-hidden="true"><span>${esc((p.title || "V").slice(0, 1))}</span></div>`;
    return (
      `<article class="project-card${featured ? " project-card--featured" : ""} reveal" data-filter-item data-filter-values="${esc(p.category || "Other")}">` +
        `<a class="project-card__link" href="${href("/projects/" + p.slug + "/")}">` +
          image +
          `<div class="project-card__body">` +
            `<div class="project-card__meta"><span class="tag tag--accent">${esc(p.category || "Project")}</span>${p.date ? `<time datetime="${esc(p.date)}">${esc(fmtDate(p.date))}</time>` : ""}</div>` +
            `<h3 class="project-card__title">${esc(p.title)}</h3>` +
            (p.summary ? `<p class="project-card__summary">${esc(p.summary)}</p>` : "") +
            `<span class="project-card__more">View project <svg aria-hidden="true"><use href="#i-arrow"/></svg></span>` +
          `</div>` +
        `</a>` +
      `</article>`
    );
  }

  function achievementCard(a, withLightbox = true) {
    const img = a.image
      ? withLightbox
        ? `<button class="achievement-card__image" type="button" data-lightbox-src="${asset(a.image)}" data-lightbox-caption="${esc(a.title + (a.issuer ? " · " + a.issuer : ""))}" aria-label="Open full-screen image of ${esc(a.title)}">` +
            `<img src="${asset(a.image)}" alt="${esc(a.imageAlt || a.title)}" loading="lazy" decoding="async"></button>`
        : `<div class="achievement-card__image"><img src="${asset(a.image)}" alt="${esc(a.imageAlt || a.title)}" loading="lazy" decoding="async"></div>`
      : "";
    return (
      `<article class="achievement-card reveal" data-filter-item data-filter-values="${esc(a.type || "Other")}"${a.id ? ` id="${esc(a.id)}"` : ""}>` +
        img +
        `<div class="achievement-card__body">` +
          `<p class="achievement-card__meta">${esc(a.type || "Achievement")}${a.issueDate ? ` &middot; <time datetime="${esc(a.issueDate)}">${esc(fmtDate(a.issueDate))}</time>` : ""}</p>` +
          `<h3 class="achievement-card__title">${esc(a.title)}</h3>` +
          (a.issuer ? `<p class="achievement-card__issuer">${esc(a.issuer)}</p>` : "") +
          (a.description ? `<p class="achievement-card__desc">${esc(a.description)}</p>` : "") +
          (a.verificationUrl && safeUrl(a.verificationUrl)
            ? `<a class="link-arrow link-arrow--sm" href="${esc(safeUrl(a.verificationUrl))}" target="_blank" rel="noopener noreferrer">Verify credential <svg aria-hidden="true"><use href="#i-arrow-ur"/></svg></a>`
            : "") +
        `</div>` +
      `</article>`
    );
  }

  function experienceRow(x) {
    return (
      `<article class="experience-row reveal"${x.id ? ` id="${esc(x.id)}"` : ""}>` +
        `<div class="experience-row__date"><time>${esc(dateRange(x.startDate, x.endDate))}</time>${x.type ? `<span class="tag">${esc(x.type)}</span>` : ""}</div>` +
        `<div class="experience-row__body">` +
          `<h3 class="experience-row__role">${esc(x.role || "Role to be added")}</h3>` +
          (x.organisation ? `<p class="experience-row__org">${esc(x.organisation)}</p>` : "") +
          (x.location ? `<p class="experience-row__loc">${esc(x.location)}</p>` : "") +
          (x.description ? `<p class="experience-row__desc">${esc(x.description)}</p>` : "") +
          (x.responsibilities && x.responsibilities.length
            ? `<ul class="bullet-list">${x.responsibilities.map((r) => `<li>${esc(r)}</li>`).join("")}</ul>`
            : "") +
          tags(x.skills) +
          (linkList(x.links).length
            ? `<div class="record-links">${linkList(x.links).map((l) => `<a class="link-arrow link-arrow--sm" href="${esc(safeUrl(l.url))}" target="_blank" rel="noopener noreferrer">${esc(l.label || "Link")} <svg aria-hidden="true"><use href="#i-arrow-ur"/></svg></a>`).join("")}</div>`
            : "") +
        `</div>` +
      `</article>`
    );
  }

  function learningRow(r) {
    return (
      `<article class="record-row reveal" data-filter-item data-filter-values="${esc(r.sourceType || "Other")}"${r.id ? ` id="${esc(r.id)}"` : ""}>` +
        `<div class="record-row__meta">` +
          (r.status ? `<span class="status status--${esc(String(r.status).toLowerCase().replace(/\s+/g, "-"))}">${esc(r.status)}</span>` : "") +
          (r.sourceType ? `<span class="tag">${esc(r.sourceType)}</span>` : "") +
          (r.startDate || r.completionDate ? `<time>${esc(dateRange(r.startDate, r.completionDate))}</time>` : "") +
        `</div>` +
        `<div class="record-row__body">` +
          `<h3 class="record-row__title">${esc(r.topic)}</h3>` +
          (r.domain ? `<p class="record-row__sub">${esc(r.domain)}</p>` : "") +
          (r.source ? `<p class="record-row__desc">${esc(r.source)}</p>` : "") +
          (r.notes ? `<p class="record-row__desc">${esc(r.notes)}</p>` : "") +
          tags(r.skills) +
          recordCrossLinks(r) +
        `</div>` +
      `</article>`
    );
  }

  function recordCrossLinks(r) {
    const out = [];
    (r.relatedProjects || []).forEach((slug) => {
      const p = D.get.project(slug);
      if (p) out.push(`<a class="link-arrow link-arrow--sm" href="${href("/projects/" + encodeURIComponent(p.slug) + "/")}">${esc(p.title)} <svg aria-hidden="true"><use href="#i-arrow"/></svg></a>`);
    });
    (r.relatedCertificate || []).length && (Array.isArray(r.relatedCertificate) ? r.relatedCertificate : [r.relatedCertificate]).forEach((id) => {
      const a = (D.get.achievements() || []).find((x) => x.id === id);
      if (a) out.push(`<a class="link-arrow link-arrow--sm" href="${href("/achievements/#" + encodeURIComponent(id))}">${esc(a.title)} <svg aria-hidden="true"><use href="#i-arrow"/></svg></a>`);
    });
    return out.length ? `<div class="record-links">${out.join("")}</div>` : "";
  }

  /* ---------- Interactive: category / group filters ---------- */
  function initFilters() {
    $$("[data-filter-group]").forEach((group) => {
      const items = $$(group.dataset.filterGroup);
      const buttons = $$("[data-filter]", group);
      if (!items.length || !buttons.length) return;
      buttons.forEach((btn) => {
        btn.addEventListener("click", () => {
          const value = btn.dataset.filter;
          buttons.forEach((b) => {
            const active = b === btn;
            b.classList.toggle("is-active", active);
            b.setAttribute("aria-pressed", String(active));
          });
          let shown = 0;
          items.forEach((el) => {
            const match = value === "*" || (el.dataset.filterValues || "").split("|").includes(value);
            el.hidden = !match;
            if (match) shown++;
          });
          const status = $("[data-filter-status]", group.parentElement);
          if (status) status.textContent = `${shown} of ${items.length} shown`;
        });
      });
    });
  }

  /* ---------- Interactive: certificate fullscreen lightbox ---------- */
  function initLightbox() {
    const dialog = $("[data-lightbox]");
    if (!dialog) return;
    const img = $("[data-lightbox-img]", dialog);
    const caption = $("[data-lightbox-caption]", dialog);
    const closeBtn = $("[data-lightbox-close]", dialog);
    let lastFocus = null;

    function open(src, text, trigger) {
      if (!src) return;
      lastFocus = trigger || document.activeElement;
      img.src = src;
      img.alt = text || "Certificate image";
      caption.textContent = text || "";
      dialog.hidden = false;
      requestAnimationFrame(() => dialog.classList.add("is-open"));
      document.documentElement.style.overflow = "hidden";
      closeBtn.focus();
    }
    function close() {
      dialog.classList.remove("is-open");
      document.documentElement.style.overflow = "";
      setTimeout(() => { if (!dialog.classList.contains("is-open")) dialog.hidden = true; }, 250);
      if (lastFocus && lastFocus.focus) lastFocus.focus();
    }

    document.addEventListener("click", (e) => {
      const trigger = e.target.closest("[data-lightbox-src]");
      if (trigger) { open(trigger.dataset.lightboxSrc, trigger.dataset.lightboxCaption, trigger); return; }
      if (e.target === dialog || e.target.closest("[data-lightbox-close]")) close();
    });
    document.addEventListener("keydown", (e) => {
      if (dialog.hidden) return;
      if (e.key === "Escape") close();
      if (e.key === "Tab") {
        e.preventDefault();
        closeBtn.focus();
      }
    });
  }

  /* ---------- Public helpers ---------- */
  window.VANTERA_UI = {
    esc, fmtDate, dateRange, safeUrl, linkList, href, asset,
    emptyState, sectionHead, projectCard, achievementCard, experienceRow, learningRow, tags,
    initFilters, initLightbox, fillEmptyStates,
  };
})();
