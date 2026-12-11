window.CONFIG = {
  brand: {
    name: "R. Sanjay Kanna",
    firstLine: "R. SANJAY",
    secondLine: "KANNA",
    role: "Full-Stack Developer · React, Next.js & Node.js",
    status: "India · Open to Full-Stack Roles",
  },
  theme: {
    headingFont: "Anton",
    bodyFont: "Inter",
    accent: "#ff9a4d",
    bg: "#000000",
    text: "#f5efe7",
    muted: "#a39b91",
  },
  media: {
    desktop: "media/film.mp4",
    mobile: "media/film_mobile.mp4",
    poster: "media/poster.jpg",
    resume: "media/resume.pdf",
  },
  about: {
    eyebrow: "01 — ABOUT",
    title: "Design-led full-stack engineering.",
    body: "Full-Stack Developer with hands-on experience building React, Next.js, Node.js, Express, and modern database applications with AI integrations, automated testing, and CI/CD. Backed by five years of professional graphic design experience for crisp, user-focused interfaces.",
    stats: [
      { value: "5+ yrs", label: "Graphic & UI Design" },
      { value: "100+", label: "Automated Tests Built" },
      { value: "8-Service", label: "Microservices & MCP" },
    ],
  },
  work: {
    eyebrow: "02 — WORK",
    title: "Selected Projects",
    projects: [
      {
        title: "Puducherry RTO Portal",
        tech: "Next.js · Express · Prisma · SQLite · Gemini AI",
        summary: "Modernized portal with client-side exam proctoring, multilingual Gemini AI chatbot, and 100+ automated tests.",
        link: "https://github.com/SanjaykannaR",
        linkLabel: "GitHub ↗",
      },
      {
        title: "AutoMart Platform",
        tech: "Node.js · TypeScript · Prisma · Redis · MCP",
        summary: "Eight-service auto parts backend with text/image/voice search, 5-tool MCP server, and Playwright E2E tests.",
        link: "https://github.com/SanjaykannaR",
        linkLabel: "GitHub ↗",
      },
      {
        title: "Vantaigo HRMS & CRM",
        tech: "React 19 · Vite · Express 5 · MongoDB",
        summary: "Full-stack company platform with JWT admin dashboard, HRMS attendance tracking, and authenticated CRM downloads.",
        link: "https://github.com/SanjaykannaR",
        linkLabel: "GitHub ↗",
      },
    ],
  },
  skills: {
    eyebrow: "03 — SKILLS",
    title: "Core Stack",
    items: [
      "React",
      "Next.js",
      "TypeScript",
      "Node.js",
      "Express.js",
      "MongoDB",
      "PostgreSQL",
      "Prisma",
      "Redis",
      "Playwright",
      "Docker",
      "Figma & AI",
    ],
  },
  resume: {
    eyebrow: "04 — RÉSUMÉ",
    experience: [
      {
        role: "Freelance Web Developer",
        org: "Vantaigo (Contract) · Mar 2026 – Apr 2026",
      },
      {
        role: "Senior Graphic Designer",
        org: "Agilemania Private Limited · Jun 2021 – Nov 2026",
      },
    ],
    education: [
      {
        degree: "BCA (Distance Education)",
        school: "Bharathidasan University · Expected 2027",
      },
      {
        degree: "Diploma, Modern Office Practice",
        school: "Motilal Nehru Govt. Polytechnic · 2016 – 2019",
      },
    ],
    downloadLabel: "Download résumé ↓",
  },
  contact: {
    eyebrow: "05 — CONTACT",
    headlineLine1: "LET'S BUILD SOMETHING",
    headlineLine2: "TOGETHER.",
    email: "sanjaykanna75@gmail.com",
    phone: "+91 6369092239",
    socials: [
      { label: "LinkedIn", url: "https://linkedin.com/in/sanjay-kanna" },
      { label: "GitHub", url: "https://github.com/SanjaykannaR" },
      { label: "Portfolio", url: "https://my-portfolio-sanjaykanna.vercel.app" },
    ],
  },
  // Scroll segments: from === to is a HOLD where the video pauses while a section is read
  segments: [
    { t: [0.0, 7.2], h: 0.55 },                   // Back-to-front turn
    { t: [7.2, 7.2], h: 0.35, id: "intro" },      // HOLD: Intro
    { t: [7.2, 13.5], h: 0.55 },                  // Two steps to close-up
    { t: [13.5, 13.5], h: 0.35, id: "about" },    // HOLD: About
    { t: [13.5, 28.5], h: 0.90 },                 // Pull back, sit, desk slides in, typing
    { t: [28.5, 28.5], h: 0.45, id: "work" },     // HOLD: Work
    { t: [28.5, 37.5], h: 0.65 },                 // Stand & walk left
    { t: [37.5, 37.5], h: 0.35, id: "skills" },   // HOLD: Skills
    { t: [37.5, 42.5], h: 0.50 },                 // Raise hands & pull down invisible screen
    { t: [42.5, 42.5], h: 0.40, id: "resume" },   // HOLD: Résumé
    { t: [42.5, 45.3], h: 0.40 },                 // Lower hands & wave hello
    { t: [45.3, 45.3], h: 0.70, id: "contact" },  // HOLD: Contact (frozen mid-wave)
  ],
  // Film-time windows [fadeInStart, fullStart, fullEnd, fadeOutEnd]
  windows: {
    intro: [4.2, 5.4, 7.8, 8.8],
    about: [11.8, 12.6, 14.0, 14.9],
    work: [26.2, 27.2, 30.2, 31.2],
    skills: [33.4, 34.8, 38.0, 39.0],
    resume: [40.4, 41.8, 43.2, 43.9],
    contact: [44.2, 44.9, 46.5, 46.5],
  },
  // Continuous animation windows synced to exact body gestures
  gestures: {
    resumeDrop: [40.5, 42.0],   // Pull-down hands motion
    contactFrame: [44.3, 45.3], // SVG frame draw as he waves
  },
  // Desktop horizontal stage shift (vw) over film time
  stageShift: [
    { t: 0.0, x: 18 },
    { t: 8.2, x: 18 },
    { t: 12.0, x: 16 },
    { t: 14.2, x: 16 },
    { t: 17.5, x: 0 },
    { t: 24.5, x: 0 },
    { t: 26.8, x: -16 },
    { t: 30.5, x: -16 },
    { t: 33.5, x: 0 },
    { t: 46.5, x: 0 },
  ],
  // Mobile horizontal focus point (% of video width) so character stays centered after walking left
  mobileFocusX: [
    { t: 0.0, x: 50 },
    { t: 31.5, x: 50 },
    { t: 36.0, x: 44 },
    { t: 46.5, x: 44 },
  ],
  // SVG rounded rectangle in video-stage coordinates (0-1000 viewBox)
  contactBox: {
    desktop: { x: 335, y: 95, w: 230, h: 825, rx: 18 },
    mobile: { x: 55, y: 65, w: 890, h: 520, rx: 28 },
  },
};
