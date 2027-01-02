/* Vantera — Professional experience.
   Employment, internships, freelance, ventures, collaborations, research and volunteering.
   Empty by default; no invented roles or organisations.

  Record schema:
  {
    id: "unique-id",
    organisation: "Organisation name",
    role: "Position or role",
    type: "Employment", // Employment | Internship | Freelance | Business venture | Collaboration | Research | Volunteering
    startDate: "2027-01",       // YYYY or YYYY-MM
    endDate: "Present" | "2027-06" | "",
    location: "City, Country",
    description: "Overview of the role",
    responsibilities: ["Responsibility"],
    skills: ["Skill developed"],
    links: [{ label: "Organisation", url: "https://…" }],
    published: true,
  }
*/
window.VANTERA_DATA = window.VANTERA_DATA || {};

window.VANTERA_DATA.experience = [];
