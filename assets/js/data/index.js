/* Vantera — Data facade.
   Single access point for every page and component. When a backend is introduced later,
   this is the only file that needs to change from static arrays to fetched records. */
window.VANTERA_DATA = window.VANTERA_DATA || {};

(function () {
  const d = window.VANTERA_DATA;

  const isPublished = (r) => !r || r.published !== false;

  const byDateDesc = (a, b) => String(b.date || b.issueDate || b.startDate || "").localeCompare(String(a.date || a.issueDate || a.startDate || ""));

  d.get = {
    profile: () => d.profile || {},
    navigation: () => d.navigation || { primary: [], secondary: [] },
    taxonomies: () => d.taxonomies || {},
    projects: () => (d.projects || []).filter(isPublished),
    project: (slug) => (d.projects || []).filter(isPublished).find((p) => p.slug === slug) || null,
    achievements: () => (d.achievements || []).filter(isPublished).sort(byDateDesc),
    experience: () => (d.experience || []).filter(isPublished).sort(byDateDesc),
    skills: () => (d.skills || []).filter(isPublished),
    learning: () => (d.learning || []).filter(isPublished).sort(byDateDesc),
    explorations: () => (d.explorations || []).filter(isPublished),
    exploration: (slug) => (d.explorations || []).filter(isPublished).find((e) => e.slug === slug) || null,
    timeline: () => (d.timeline || []).filter(isPublished).sort(byDateDesc),
  };

  /* Derive a unified chronological feed without duplicating records. */
  d.get.journey = function () {
    const items = [
      ...d.get.timeline().map((r) => ({ ...r, type: r.type || "Personal", link: r.link || "" })),
      ...d.get.projects().map((r) => ({
        id: "project-" + r.slug,
        title: r.title,
        type: "Projects",
        date: r.date || "",
        description: r.summary || "",
        link: "/projects/" + encodeURIComponent(r.slug) + "/",
        linkLabel: "View project",
      })),
      ...d.get.achievements().map((r) => ({
        id: "achievement-" + (r.id || r.title),
        title: r.title,
        type: /award|competition|recognition/i.test(r.type || "") ? "Awards" : "Certificates",
        date: r.issueDate || "",
        description: r.issuer || r.description || "",
        link: "/achievements/#" + (r.id || ""),
        linkLabel: "View achievement",
      })),
      ...d.get.experience().map((r) => ({
        id: "experience-" + (r.id || r.role),
        title: r.role + (r.organisation ? " · " + r.organisation : ""),
        type: "Employment",
        date: r.startDate || "",
        description: r.description || "",
        link: "/experience/#" + (r.id || ""),
        linkLabel: "View experience",
      })),
      ...d.get.learning().map((r) => ({
        id: "learning-" + (r.id || r.topic),
        title: r.topic,
        type: "Education",
        date: r.startDate || "",
        description: r.source || r.notes || "",
        link: "/learning/#" + (r.id || ""),
        linkLabel: "View learning record",
      })),
    ];
    return items.sort(byDateDesc);
  };
})();
