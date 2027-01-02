/* Vantera — owner profile & editable copy.
   Only the owner's name is stated as fact. All other fields are empty or clearly marked
   placeholders until real information is supplied. */
window.VANTERA_DATA = window.VANTERA_DATA || {};

window.VANTERA_DATA.profile = {
  name: "Rohit Saha",
  brand: "VANTERA",
  role: "", // intentionally unset: not tied to one profession
  headline: "Curious Mind. Multiple Disciplines. A Journey of Continuous Creation.",
  intro:
    "A personal space documenting ideas, learning, projects, achievements and professional growth across different disciplines.",
  /* About page sections — editable placeholders, never presented as factual biography. */
  about: {
    introduction: {
      heading: "Introduction",
      body: "",
      placeholder:
        "A personal introduction will appear here once written. VANTERA is the digital home of Rohit Saha — a space for work, learning and growth across disciplines.",
    },
    approach: {
      heading: "Approach to Learning",
      body: "",
      placeholder:
        "Notes on how ideas are explored, studied and turned into practice will be added here.",
    },
    creation: {
      heading: "Approach to Building",
      body: "",
      placeholder:
        "Notes on the process behind projects, experiments and creations will be added here.",
    },
    philosophy: {
      heading: "Professional Philosophy",
      body: "",
      placeholder:
        "A statement of working principles and professional outlook will be added here.",
    },
  },
  /* Contact channels — no invented details. Add real values when available. */
  contact: {
    whatsapp: "",
    phone: "",
    email: "",
    linkedin: "",
    github: "",
    other: [], // [{ label: "", url: "" }]
    note: "Contact details will be published here when available.",
  },
  /* Social / verification links shown in the footer, if any. */
  links: [],
};
