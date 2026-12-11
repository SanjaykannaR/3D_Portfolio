export const DEFAULT_CONTENT = {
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
        summary:
          "Modernized portal with client-side exam proctoring, multilingual Gemini AI chatbot, and 100+ automated tests.",
        link: "https://github.com/SanjaykannaR",
        linkLabel: "GitHub ↗",
      },
      {
        title: "AutoMart Platform",
        tech: "Node.js · TypeScript · Prisma · Redis · MCP",
        summary:
          "Eight-service auto parts backend with text/image/voice search, 5-tool MCP server, and Playwright E2E tests.",
        link: "https://github.com/SanjaykannaR",
        linkLabel: "GitHub ↗",
      },
      {
        title: "Vantaigo HRMS & CRM",
        tech: "React 19 · Vite · Express 5 · MongoDB",
        summary:
          "Full-stack company platform with JWT admin dashboard, HRMS attendance tracking, and authenticated CRM downloads.",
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
  segments: [
    { t: [0.0, 7.2], h: 0.55 },
    { t: [7.2, 7.2], h: 0.35, id: "intro" },
    { t: [7.2, 13.5], h: 0.55 },
    { t: [13.5, 13.5], h: 0.35, id: "about" },
    { t: [13.5, 28.5], h: 0.9 },
    { t: [28.5, 28.5], h: 0.45, id: "work" },
    { t: [28.5, 37.5], h: 0.65 },
    { t: [37.5, 37.5], h: 0.35, id: "skills" },
    { t: [37.5, 42.5], h: 0.5 },
    { t: [42.5, 42.5], h: 0.4, id: "resume" },
    { t: [42.5, 45.3], h: 0.4 },
    { t: [45.3, 45.3], h: 0.7, id: "contact" },
  ],
  windows: {
    intro: [4.2, 5.4, 7.8, 8.8],
    about: [11.8, 12.6, 14.0, 14.9],
    work: [26.2, 27.2, 30.2, 31.2],
    skills: [33.4, 34.8, 38.0, 39.0],
    resume: [40.4, 41.8, 43.2, 43.9],
    contact: [44.2, 44.9, 46.5, 46.5],
  },
  gestures: {
    resumeDrop: [40.5, 42.0],
    contactFrame: [44.3, 45.3],
  },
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
  mobileFocusX: [
    { t: 0.0, x: 50 },
    { t: 31.5, x: 50 },
    { t: 36.0, x: 44 },
    { t: 46.5, x: 44 },
  ],
  contactBox: {
    desktop: { x: 335, y: 95, w: 230, h: 825, rx: 18 },
    mobile: { x: 55, y: 65, w: 890, h: 520, rx: 28 },
  },
};

function str(val, fallback = "", max = 500) {
  if (typeof val !== "string") return fallback;
  return val.trim().slice(0, max);
}

function safeHex(val, fallback) {
  return typeof val === "string" && /^#[0-9a-fA-F]{3,8}$/.test(val.trim())
    ? val.trim()
    : fallback;
}

function safeUrl(val, fallback = "#") {
  if (typeof val !== "string") return fallback;
  const s = val.trim();
  if (!s) return fallback;
  if (s.startsWith("https://") || s.startsWith("http://") || s.startsWith("media/") || s.startsWith("/")) {
    return s.slice(0, 600);
  }
  return fallback;
}

function numWindow(arr, fallback) {
  if (!Array.isArray(arr) || arr.length !== fallback.length) return [...fallback];
  const parsed = arr.map((n, i) => (Number.isFinite(Number(n)) ? Number(n) : fallback[i]));
  return parsed;
}

/**
 * Validates and normalizes incoming CMS content against DEFAULT_CONTENT so
 * partial saves or invalid fields can never break the scroll-driven frontend.
 */
export function sanitizeContent(input) {
  if (!input || typeof input !== "object" || Array.isArray(input)) {
    throw new Error("Content payload must be a JSON object");
  }

  const d = DEFAULT_CONTENT;
  const srcBrand = input.brand || {};
  const srcTheme = input.theme || {};
  const srcMedia = input.media || {};
  const srcAbout = input.about || {};
  const srcWork = input.work || {};
  const srcSkills = input.skills || {};
  const srcResume = input.resume || {};
  const srcContact = input.contact || {};

  const stats = Array.isArray(srcAbout.stats) && srcAbout.stats.length > 0
    ? srcAbout.stats.slice(0, 6).map((s, i) => ({
        value: str(s?.value, d.about.stats[i]?.value || "—", 40),
        label: str(s?.label, d.about.stats[i]?.label || "Stat", 80),
      }))
    : d.about.stats;

  const projects = Array.isArray(srcWork.projects)
    ? srcWork.projects.slice(0, 12).map((p) => ({
        title: str(p?.title, "Untitled Project", 100),
        tech: str(p?.tech, "", 160),
        summary: str(p?.summary, "", 400),
        link: safeUrl(p?.link, "#"),
        linkLabel: str(p?.linkLabel, "View ↗", 40),
      }))
    : d.work.projects;

  const skillItems = Array.isArray(srcSkills.items)
    ? srcSkills.items.map((x) => str(x, "", 60)).filter(Boolean).slice(0, 30)
    : d.skills.items;

  const experience = Array.isArray(srcResume.experience)
    ? srcResume.experience.slice(0, 12).map((e) => ({
        role: str(e?.role, "Role", 120),
        org: str(e?.org, "", 160),
      }))
    : d.resume.experience;

  const education = Array.isArray(srcResume.education)
    ? srcResume.education.slice(0, 12).map((ed) => ({
        degree: str(ed?.degree, "Degree", 120),
        school: str(ed?.school, "", 160),
      }))
    : d.resume.education;

  const socials = Array.isArray(srcContact.socials)
    ? srcContact.socials.slice(0, 10).map((s) => ({
        label: str(s?.label, "Link", 40),
        url: safeUrl(s?.url, "#"),
      }))
    : d.contact.socials;

  const segments = Array.isArray(input.segments) && input.segments.length >= 2
    ? input.segments.map((seg, i) => {
        const fb = d.segments[i] || { t: [0, 0], h: 1 };
        const t0 = Number.isFinite(Number(seg?.t?.[0])) ? Number(seg.t[0]) : fb.t[0];
        const t1 = Number.isFinite(Number(seg?.t?.[1])) ? Number(seg.t[1]) : fb.t[1];
        const h = Number.isFinite(Number(seg?.h)) && Number(seg.h) > 0.1 ? Number(seg.h) : fb.h;
        const out = { t: [t0, t1], h };
        if (typeof seg?.id === "string" && seg.id.trim()) out.id = seg.id.trim();
        return out;
      })
    : d.segments;

  const srcWin = input.windows || {};
  const srcGes = input.gestures || {};

  return {
    brand: {
      name: str(srcBrand.name, d.brand.name, 80),
      firstLine: str(srcBrand.firstLine, d.brand.firstLine, 40),
      secondLine: str(srcBrand.secondLine, d.brand.secondLine, 40),
      role: str(srcBrand.role, d.brand.role, 140),
      status: str(srcBrand.status, d.brand.status, 120),
    },
    theme: {
      headingFont: str(srcTheme.headingFont, d.theme.headingFont, 60),
      bodyFont: str(srcTheme.bodyFont, d.theme.bodyFont, 60),
      accent: safeHex(srcTheme.accent, d.theme.accent),
      bg: safeHex(srcTheme.bg, d.theme.bg),
      text: safeHex(srcTheme.text, d.theme.text),
      muted: safeHex(srcTheme.muted, d.theme.muted),
    },
    media: {
      desktop: safeUrl(srcMedia.desktop, d.media.desktop),
      mobile: safeUrl(srcMedia.mobile, d.media.mobile),
      poster: safeUrl(srcMedia.poster, d.media.poster),
      resume: safeUrl(srcMedia.resume, d.media.resume),
    },
    about: {
      eyebrow: str(srcAbout.eyebrow, d.about.eyebrow, 40),
      title: str(srcAbout.title, d.about.title, 120),
      body: str(srcAbout.body, d.about.body, 800),
      stats,
    },
    work: {
      eyebrow: str(srcWork.eyebrow, d.work.eyebrow, 40),
      title: str(srcWork.title, d.work.title, 80),
      projects,
    },
    skills: {
      eyebrow: str(srcSkills.eyebrow, d.skills.eyebrow, 40),
      title: str(srcSkills.title, d.skills.title, 80),
      items: skillItems,
    },
    resume: {
      eyebrow: str(srcResume.eyebrow, d.resume.eyebrow, 40),
      experience,
      education,
      downloadLabel: str(srcResume.downloadLabel, d.resume.downloadLabel, 60),
    },
    contact: {
      eyebrow: str(srcContact.eyebrow, d.contact.eyebrow, 40),
      headlineLine1: str(srcContact.headlineLine1, d.contact.headlineLine1, 60),
      headlineLine2: str(srcContact.headlineLine2, d.contact.headlineLine2, 60),
      email: str(srcContact.email, d.contact.email, 120),
      phone: str(srcContact.phone, d.contact.phone, 40),
      socials,
    },
    segments,
    windows: {
      intro: numWindow(srcWin.intro, d.windows.intro),
      about: numWindow(srcWin.about, d.windows.about),
      work: numWindow(srcWin.work, d.windows.work),
      skills: numWindow(srcWin.skills, d.windows.skills),
      resume: numWindow(srcWin.resume, d.windows.resume),
      contact: numWindow(srcWin.contact, d.windows.contact),
    },
    gestures: {
      resumeDrop: numWindow(srcGes.resumeDrop, d.gestures.resumeDrop),
      contactFrame: numWindow(srcGes.contactFrame, d.gestures.contactFrame),
    },
    stageShift: Array.isArray(input.stageShift) && input.stageShift.length >= 2
      ? input.stageShift
      : d.stageShift,
    mobileFocusX: Array.isArray(input.mobileFocusX) && input.mobileFocusX.length >= 2
      ? input.mobileFocusX
      : d.mobileFocusX,
    contactBox: input.contactBox && input.contactBox.desktop && input.contactBox.mobile
      ? input.contactBox
      : d.contactBox,
  };
}
