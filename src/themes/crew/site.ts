/**
 * CREW — Jahid Hasan's portfolio configuration & defaults when dashboard values aren't provided.
 */
export const SITE = {
  name: ["JAHID", "HASAN."],
  hello: "Hello, I'm",
  role: "Full-Stack Developer / Interactive Web Engineer",
  title: "Jahid Hasan — Full-Stack Developer & Interactive Web Engineer",
  description: "Full-stack developer and interactive web engineer building fast, animated, and scalable web experiences with React, Next.js, and GSAP.",
  logo: "jh/",
  nav: [
    { label: "Home", href: "/" },
    { label: "Work", href: "/projects" },
    { label: "About", href: "/about" },
    { label: "Skills", href: "/skills" },
    { label: "Journal", href: "/blogs" },
    { label: "Contact", href: "/contact" },
  ],
  talk: "Let's talk",
  intro: "I design and develop animated, fast, and scalable web experiences using React, Next.js, and GSAP — from first line of code to production launch.",
  primary: { label: "View selected work", href: "/projects" },
  secondary: { label: "Discuss a project", href: "/contact" },
  /** the file name shown in the hero's toolbar, like a design file */
  file: "jahid-hasan / portfolio-2026",
  stats: [
    { value: 3, suffix: "+", label: "Years experience" },
    { value: 30, suffix: "+", label: "Products delivered" },
    { value: 15, suffix: "+", label: "Clients served", pad: true },
  ],
  available: "Available — Worldwide",
  coords: "23.8103° N, 90.4125° E — Dhaka, BD",
  version: "© 2026 — v4.2",
  /**
   * Personal portraits from public/
   */
  portrait: "/jahid-hero-professional.png",
  aboutPhoto: "/jahid-about-professional.png",
  contactPhoto: "/jahid-contact-editorial.png",
  footerPhoto: "/jahid-footer-mark.png",
  /** how many agent cursors build the page, and how many layers the status counts */
  agents: 24,
  layers: 284,
};

/** Services shown on the Landing Page */
export const SERVICES = [
  {
    n: "01",
    title: "Interactive Frontend & Motion",
    text: "High-craft web interfaces built with React, Next.js, TypeScript, and GSAP — smooth scroll choreography, micro-interactions, and responsive layouts that feel alive.",
    out: "React · Next.js · GSAP · Tailwind CSS",
  },
  {
    n: "02",
    title: "Full-Stack Web Applications",
    text: "End-to-end product engineering from database schema and REST/GraphQL APIs to authentication, dashboards, and real-time workflows.",
    out: "Next.js · Supabase · Node.js · PostgreSQL",
  },
  {
    n: "03",
    title: "Backend & Enterprise CMS",
    text: "Scalable server architectures, custom CMS platforms, and enterprise portals engineered for banking, healthcare, education, and e-commerce.",
    out: "PHP · Laravel · Yii2 · MySQL · WordPress",
  },
  {
    n: "04",
    title: "Performance, SEO & Launch",
    text: "Core Web Vitals optimization, technical SEO, structured schema markup, security hardening, and production deployment.",
    out: "Lighthouse 95+ · Schema.org · CI/CD",
  },
];

/** Why Choose Me principles shown on the About Page */
export const WHY_CHOOSE_ME = [
  {
    n: "01",
    title: "Full Ownership",
    text: "From brief to production and beyond — I take responsibility for the outcome, not just closing tickets.",
    out: "End-to-end accountability",
  },
  {
    n: "02",
    title: "Systems Thinking",
    text: "Architecture built to be legible, understood, and extended by the next engineer — not just the first one.",
    out: "Clean boundaries · Maintainable code",
  },
  {
    n: "03",
    title: "Clear Communication",
    text: "Trade-offs, timelines, and blockers surfaced early so product decisions are made with complete context.",
    out: "Proactive updates · Zero surprises",
  },
  {
    n: "04",
    title: "Product Sense",
    text: "Engineering guided by what the user and business need to accomplish, rather than framework hype.",
    out: "Outcome-first engineering",
  },
  {
    n: "05",
    title: "Speed with Stability",
    text: "Fast, pragmatic iteration without trading away type safety, performance budgets, or security.",
    out: "Rapid delivery · Production-grade",
  },
  {
    n: "06",
    title: "Post-Launch Support",
    text: "I stay through deployment, monitor real-world usage, and support what ships through the hard parts.",
    out: "Launch · Handover · Iteration",
  },
];

export const CONTACT = {
  big: ["Let's build", "something."],
  email: "jahid.bubtcse29@gmail.com",
  location: "Dhaka, Bangladesh",
  zone: "Asia/Dhaka",
  github: "https://github.com/jhasan018",
  linkedin: "https://www.linkedin.com/in/jhasan14152/",
};
