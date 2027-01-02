/* Vantera — Learning journey & knowledge archive.
   Empty by default; no invented courses, books or study records.

  Record schema:
  {
    id: "unique-id",
    topic: "Topic or subject",
    domain: "Artificial Intelligence",
    sourceType: "Online course", // Book | Online course | College | Self-study | Research paper | Online platform | Practical project | Other
    source: "Source or institution name",
    startDate: "2027-01",
    completionDate: "2027-03" | "",
    status: "In progress", // Planned | In progress | Completed | Paused
    notes: "Notes, takeaways or reflection",
    skills: ["Skill acquired"],
    relatedCertificate: "achievement-id",
    relatedExplorations: ["domain-slug"],
    relatedProjects: ["project-slug"],
    published: true,
  }
*/
window.VANTERA_DATA = window.VANTERA_DATA || {};

window.VANTERA_DATA.learning = [];
