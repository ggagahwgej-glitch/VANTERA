/* Vantera — Projects.
   Empty by default; no fake projects. Copy a block and set published: true when ready.

  Record schema:
  {
    slug: "project-slug",          // required, unique, URL-safe -> /projects/project-slug/
    title: "Project title",        // required
    subtitle: "Short tagline",
    category: "Technology & AI",   // see VANTERA_DATA.taxonomies.projectCategories
    summary: "Short description",
    description: "Detailed description (paragraphs separated by \\n\\n)",
    image: "assets/images/projects/slug.webp",
    imageAlt: "Descriptive alt text",
    date: "2027-01",               // YYYY or YYYY-MM
    status: "In progress",         // Planned | In progress | Completed | Archived
    featured: false,
    published: true,
    tools: ["Tool"],
    skills: ["Skill name"],
    links: [
      { label: "Live website", url: "https://…" },
      { label: "GitHub", url: "https://…" },
      { label: "Case study", url: "https://…" },
    ],
    relatedExplorations: ["domain-slug"],
  }
*/
window.VANTERA_DATA = window.VANTERA_DATA || {};

window.VANTERA_DATA.projects = [];
