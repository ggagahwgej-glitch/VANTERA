# VANTERA

The personal digital identity, portfolio, achievement archive and knowledge repository of **Rohit Saha**.

VANTERA is not an agency site and not a single landing page. It is a complete, interconnected multi-page platform for documenting a multidisciplinary journey — projects, certificates, professional experience, skills, learning, and fields of exploration that can keep expanding for years.

Plain HTML, CSS and vanilla JavaScript — **no framework, no build step, no runtime dependencies**.

**Live site:** <https://vantera-mu.vercel.app/>

## Routes

| Route | Purpose |
|---|---|
| `/` | Hero, featured projects, recent achievements, current learning, experience, skills, explorations, timeline, personal introduction |
| `/projects/` | All projects with working category filtering |
| `/projects/<slug>/` | Individual project detail (one static template, one rewrite rule) |
| `/experience/` | Employment, internships, freelance, ventures, collaborations, research, volunteering |
| `/achievements/` | Certificates, awards, competitions and recognitions, with a fullscreen image lightbox |
| `/skills/` | Skills grouped into unlimited categories, with self-described proficiency |
| `/learning/` | Books, courses, college, self-study, papers, platforms and practical projects |
| `/explorations/` | Disciplines being explored, each linked to its related records |
| `/about/` | Personal introduction, approach, philosophy and journey timeline |
| `/contact/` | Contact channels as placeholders until real details are supplied |

Every page is a real route directory with its own `<title>`, description, canonical URL and Open Graph metadata. The header, navigation, mobile menu and footer are injected from one place (`assets/js/shell.js`) so the shell can never drift between pages.

## Content lives in data modules, never in the HTML

All records live in `assets/js/data/`. HTML files contain structure and mount points only (`data-project-grid`, `data-home-featured`, …); presentation and content stay separate, and no record is ever duplicated across pages.

```
assets/js/data/
  navigation.js    primary + secondary navigation
  profile.js       name, headline, intro, about sections, contact channels
  projects.js      slug, title, category, summary, description, tools, skills, links
  achievements.js  title, type, issuer, issueDate, image, verification URL
  experience.js    organisation, role, dates, responsibilities, skills, links
  skills.js        name, category, proficiency, learning status, description
  learning.js      topic, domain, source, dates, status, notes, related records
  explorations.js  domain slug, title, summary, status, related records
  timeline.js      curated milestones that are not already derived from records
  taxonomies.js    category vocabularies (free-form, extendable)
  index.js         the only access point: VANTERA_DATA.get.*
```

Each file documents its own record schema at the top. Add a record by copying the schema comment into the array and setting `published: true`; nothing else needs editing. Set `published: false` (or omit it as the default is published) to keep a record hidden without deleting it.

`assets/js/data/index.js` is the single facade every page reads through. That is the one file to change when the content layer moves to Supabase or a private admin dashboard — no page or component needs to know where the records come from.

**Timeline without duplication:** the journey feed is derived from published projects, achievements, experience and learning records plus curated `timeline.js` milestones, then sorted chronologically.

## Design system

Light luxury editorial: warm ivory background (`#f8f5ef`), deep charcoal text, muted warm grey secondary text, restrained champagne gold accents (`#a67c3d`), soft white cards, hairline borders. Self-hosted Instrument Serif (display), Manrope (UI/body) and JetBrains Mono (labels, dates) — no external font or script requests.

The official VANTERA emblem is used exactly as supplied, on the dark plinth it was designed for. Layouts vary deliberately — editorial grids, timelines, record rows, grouped skill columns, exploration cards — so pages do not read as one repeated card template. Motion is limited to gentle reveal-on-scroll and is fully disabled under `prefers-reduced-motion`.

## Brand identity protection

The official emblem is preserved **byte-for-byte** in `assets/brand/`:

| File | Role |
|---|---|
| `assets/brand/vantera-logo-transparent.png` | Master (1125 × 1322, transparent) |
| `assets/brand/logo.webp` | Header, hero and footer brand lockup (`272 × 320`) |
| `assets/brand/logo.png` | Structured data and general use |
| `favicon.ico`, `assets/brand/favicon-32.png` | Browser tab icons |
| `assets/brand/apple-touch-icon.png`, `icon-192.png`, `icon-512.png` | Home-screen and app icons |
| `assets/brand/og-vantera.jpg` | Current social share image (rendered from the master) |
| `assets/brand/og-image.jpg` | Legacy share image, preserved untouched but no longer referenced |

Do not regenerate or replace these files unless the brand owner supplies a new master. `tools/og/render.py` composes the share image from the untouched master; `tools/og/og.html` is the equivalent editable HTML source.

## Local preview

```bash
python3 dev-server.py 8080     # http://localhost:8080
```

`dev-server.py` emulates Vercel's `cleanUrls` and the `/projects/<slug>` rewrite, so `/projects/` and `/projects/any-slug/` both resolve exactly as they do in production. `python3 -m http.server` also works but will not serve clean URLs or project detail pages.

## Deployment

Static site — deploy the repository root with **no build command**. `vercel.json` provides:

- `cleanUrls: true`
- rewrites: `/projects/project-slug` → template, `/projects/:slug` → template
- long-lived immutable caching for fonts, brand assets and CSS/JS
- security headers (`X-Content-Type-Options`, `Referrer-Policy`, frame and permissions policy)

`.vercelignore` excludes `tools/`, `.github/` and local tooling from the upload.

## Tooling

```
tools/
  og/render.py       Compose assets/brand/og-vantera.jpg from the brand master (needs Pillow)
  og/og.html         Editable HTML source for the share image
  brand/build.mjs    Regenerate logo sizes and icons from the master logo
  capture/           Screenshot-capture tooling (targets.json is intentionally empty)
```

## Current content state

No personal records have been invented. Projects, achievements, experience, skills, learning records and contact details are empty and render tasteful empty states until the owner supplies real information. The eleven explorations domains are open placeholders — examples, not limits — and `profile.js` holds only the owner-supplied name, headline, introduction and clearly labelled placeholders.
