/* Vantera — primary route definitions (single source of truth for header, footer, sitemap nav). */
window.VANTERA_DATA = window.VANTERA_DATA || {};

window.VANTERA_DATA.navigation = {
  primary: [
    { label: "Home", href: "/" },
    { label: "Projects", href: "/projects/" },
    { label: "Experience", href: "/experience/" },
    { label: "Achievements", href: "/achievements/" },
    { label: "Skills", href: "/skills/" },
    { label: "Learning", href: "/learning/" },
    { label: "Explorations", href: "/explorations/" },
    { label: "About", href: "/about/" },
    { label: "Contact", href: "/contact/" },
  ],
  /* Ordered for mobile menu and footer: primary routes plus the chronological journey. */
  secondary: [
    { label: "Journey Timeline", href: "/about/#timeline" },
  ],
};
