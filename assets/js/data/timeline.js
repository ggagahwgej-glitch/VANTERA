/* Vantera — Chronological journey timeline.
   Optional curated milestones. When empty, the timeline view automatically assembles
   a chronological feed from published projects, achievements, experience and learning
   records — so a record never has to be duplicated by hand.
   Add an entry here only for milestones that do not belong to another collection.

  Record schema:
  {
    id: "unique-id",
    title: "Milestone title",
    type: "Education", // Education | Certificates | Projects | Employment | Awards | Skills | Business | Personal
    date: "2027-01",   // YYYY or YYYY-MM — used for chronological sorting
    description: "Short description",
    link: "/projects/slug/",
    published: true,
  }
*/
window.VANTERA_DATA = window.VANTERA_DATA || {};

window.VANTERA_DATA.timeline = [];
