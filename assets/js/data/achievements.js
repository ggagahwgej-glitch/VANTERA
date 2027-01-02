/* Vantera — Certificates, awards, recognitions & other accomplishments.
   Empty by default; no fake certificates or achievements.

  Record schema:
  {
    id: "unique-id",
    title: "Certificate or award title",
    type: "Course certificate", // Course certificate | Academic certificate | Professional certificate | Award | Competition | Recognition | Other
    issuer: "Issuing organisation",
    issueDate: "2027-01",        // YYYY or YYYY-MM
    description: "Short description",
    category: "Technology",      // free-form domain/category
    image: "assets/images/achievements/certificate.webp",
    imageAlt: "Certificate image description",
    verificationUrl: "https://…",
    relatedSkills: ["Skill name"],
    relatedExplorations: ["domain-slug"],
    featured: false,
    published: true,
  }
*/
window.VANTERA_DATA = window.VANTERA_DATA || {};

window.VANTERA_DATA.achievements = [];
