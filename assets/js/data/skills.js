/* Vantera — Skills directory.
   Adding a skill records study or use; it is NOT an expertise claim.
   Use learningStatus to distinguish "Exploring" / "Learning" / "Practising" / "Proficient".
   Empty by default.

  Record schema:
  {
    id: "unique-id",
    name: "Skill name",
    category: "Technology",      // unlimited categories
    proficiency: "Learning",     // Exploring | Learning | Practising | Proficient — self-described, never automatic
    learningStatus: "In progress", // Exploring | In progress | Ongoing | Established
    description: "Context on how this skill is being developed or used",
    relatedProjects: ["project-slug"],
    relatedCertificates: ["achievement-id"],
    relatedExplorations: ["domain-slug"],
    published: true,
  }
*/
window.VANTERA_DATA = window.VANTERA_DATA || {};

window.VANTERA_DATA.skills = [];
