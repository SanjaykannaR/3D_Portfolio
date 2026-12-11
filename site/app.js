(function () {
  const C = window.CONFIG;
  if (!C) return;

  const isMobileQuery = window.matchMedia("(max-width: 760px)");

  // DOM refs
  const loaderEl = document.getElementById("loader");
  const loaderFill = document.getElementById("loader-fill");
  const loaderPct = document.getElementById("loader-pct");
  const loaderTrack = document.querySelector(".loader__track");
  const topbarName = document.getElementById("topbar-name");
  const progressBar = document.getElementById("scroll-progress");
  const scrollHint = document.getElementById("scroll-hint");
  const stepControls = document.getElementById("step-controls");
  const stepPrevBtn = document.getElementById("step-prev");
  const stepNextBtn = document.getElementById("step-next");
  const stepLabel = document.getElementById("step-label");
  const runway = document.getElementById("scroll-runway");
  const video = document.getElementById("film");
  const contactRect = document.getElementById("contact-rect");
  const navButtons = Array.from(document.querySelectorAll(".nav-btn"));

  const HOLD_ORDER = ["intro", "about", "work", "skills", "resume", "contact"];
  const HOLD_LABELS = {
    intro: "Home",
    about: "About",
    work: "Work",
    skills: "Skills",
    resume: "Résumé",
    contact: "Contact",
  };

  const sectionEls = {
    intro: document.getElementById("sec-intro"),
    about: document.getElementById("sec-about"),
    work: document.getElementById("sec-work"),
    skills: document.getElementById("sec-skills"),
    resume: document.getElementById("sec-resume"),
    contact: document.getElementById("sec-contact"),
  };

  let workCardEls = [];
  let skillChipEls = [];
  let segmentRanges = [];
  let totalScrollHeight = 0;

  let currentHead = 0;
  let targetTime = 0;
  let blobUrl = null;
  let loadedSourceType = null;
  let loaderDismissed = false;
  let rectLength = 0;
  let liveConfigPromise = Promise.resolve();
  let lastFrameAt = performance.now();
  let navAnimRaf = null;

  function mergeConfig(target, remote) {
    if (!remote || typeof remote !== "object") return;
    for (const [k, v] of Object.entries(remote)) {
      if (v && typeof v === "object" && !Array.isArray(v) && target[k] && typeof target[k] === "object") {
        mergeConfig(target[k], v);
      } else if (v !== undefined) {
        target[k] = v;
      }
    }
  }

  async function loadLiveConfig() {
    try {
      const fresh = window.location.search.includes("fresh=1");
      const url = fresh ? `/api/content?fresh=1&_=${Date.now()}` : "/api/content";
      const res = await fetch(url, { cache: fresh ? "no-store" : "default" });
      if (!res.ok) return;
      const remote = await res.json();
      mergeConfig(C, remote);
      applyTheme();
      hydrateContent();
      updateContactBoxGeometry();
      computeRunway();
    } catch {
      // Static-only fallback: keep defaults from config.js
    }
  }

  function applyTheme() {
    const root = document.documentElement.style;
    root.setProperty("--bg", C.theme.bg);
    root.setProperty("--text", C.theme.text);
    root.setProperty("--muted", C.theme.muted);
    root.setProperty("--accent", C.theme.accent);
    root.setProperty("--font-heading", `"${C.theme.headingFont}", Impact, sans-serif`);
    root.setProperty("--font-body", `"${C.theme.bodyFont}", system-ui, sans-serif`);

    const link = document.getElementById("google-fonts-link");
    if (link) {
      const h = encodeURIComponent(C.theme.headingFont);
      const b = encodeURIComponent(C.theme.bodyFont);
      link.href = `https://fonts.googleapis.com/css2?family=${h}&family=${b}:wght@300;400;500;600;700&display=swap`;
    }
  }

  function hydrateContent() {
    document.title = `${C.brand.name} — ${C.brand.role.split("·")[0].trim()}`;
    document.getElementById("loader-name").textContent = C.brand.name.toUpperCase();
    topbarName.textContent = C.brand.name.toUpperCase();

    // Intro
    document.getElementById("intro-line1").textContent = C.brand.firstLine;
    document.getElementById("intro-line2").textContent = C.brand.secondLine;
    document.getElementById("intro-role").textContent = C.brand.role;
    document.getElementById("intro-status").textContent = C.brand.status;

    // About
    document.getElementById("about-eyebrow").textContent = C.about.eyebrow;
    document.getElementById("about-title").textContent = C.about.title;
    document.getElementById("about-body").textContent = C.about.body;
    const statsEl = document.getElementById("about-stats");
    statsEl.innerHTML = C.about.stats
      .map(
        (s) => `
        <div class="stat-item">
          <div class="stat-item__val">${s.value}</div>
          <div class="stat-item__lbl">${s.label}</div>
        </div>`
      )
      .join("");

    // Work
    document.getElementById("work-eyebrow").textContent = C.work.eyebrow;
    document.getElementById("work-title").textContent = C.work.title;
    const workCardsEl = document.getElementById("work-cards");
    workCardsEl.innerHTML = C.work.projects
      .map(
        (p) => `
        <article class="work-card">
          <div class="work-card__top">
            <h3 class="work-card__title">${p.title}</h3>
            <a class="work-card__link" href="${p.link}" target="_blank" rel="noopener">${p.linkLabel}</a>
          </div>
          <p class="work-card__tech">${p.tech}</p>
          <p class="work-card__summary">${p.summary}</p>
        </article>`
      )
      .join("");
    workCardEls = Array.from(workCardsEl.querySelectorAll(".work-card"));

    // Skills
    document.getElementById("skills-eyebrow").textContent = C.skills.eyebrow;
    document.getElementById("skills-title").textContent = C.skills.title;
    const skillsGridEl = document.getElementById("skills-grid");
    skillsGridEl.innerHTML = C.skills.items
      .map((item) => `<span class="skill-chip">${item}</span>`)
      .join("");
    skillChipEls = Array.from(skillsGridEl.querySelectorAll(".skill-chip"));

    // Résumé
    document.getElementById("resume-eyebrow").textContent = C.resume.eyebrow;
    document.getElementById("resume-exp").innerHTML = C.resume.experience
      .map(
        (e) => `
        <div class="resume-row">
          <div class="resume-row__main">${e.role}</div>
          <div class="resume-row__sub">${e.org}</div>
        </div>`
      )
      .join("");
    document.getElementById("resume-edu").innerHTML = C.resume.education
      .map(
        (ed) => `
        <div class="resume-row">
          <div class="resume-row__main">${ed.degree}</div>
          <div class="resume-row__sub">${ed.school}</div>
        </div>`
      )
      .join("");
    const dlBtn = document.getElementById("resume-download");
    dlBtn.href = C.media.resume;
    dlBtn.textContent = C.resume.downloadLabel;

    // Contact
    document.getElementById("contact-eyebrow").textContent = C.contact.eyebrow;
    document.getElementById("contact-line1").textContent = C.contact.headlineLine1;
    document.getElementById("contact-line2").textContent = C.contact.headlineLine2;
    const emailEl = document.getElementById("contact-email");
    emailEl.textContent = C.contact.email;
    emailEl.href = `mailto:${C.contact.email}`;
    document.getElementById("contact-phone").textContent = C.contact.phone;
    document.getElementById("contact-socials").innerHTML = C.contact.socials
      .map(
        (s) =>
          `<a class="social-pill" href="${s.url}" target="_blank" rel="noopener">${s.label} ↗</a>`
      )
      .join("");
  }

  function updateContactBoxGeometry() {
    const mobile = isMobileQuery.matches;
    const box = mobile ? C.contactBox.mobile : C.contactBox.desktop;
    contactRect.setAttribute("x", String(box.x));
    contactRect.setAttribute("y", String(box.y));
    contactRect.setAttribute("width", String(box.w));
    contactRect.setAttribute("height", String(box.h));
    contactRect.setAttribute("rx", String(box.rx));
    rectLength = Math.ceil(contactRect.getTotalLength() || 2000);
    contactRect.style.strokeDasharray = String(rectLength);
  }

  function computeRunway() {
    const vh = window.innerHeight || 900;
    let cursor = 0;
    segmentRanges = C.segments.map((seg) => {
      const len = seg.h * vh;
      const start = cursor;
      const end = cursor + len;
      cursor = end;
      return { ...seg, start, end };
    });
    // Add extra 100vh so final HOLD reaches end of scrollY cleanly
    totalScrollHeight = cursor;
    runway.style.height = `${Math.round(cursor + vh)}px`;
  }

  function clamp01(v) {
    return v < 0 ? 0 : v > 1 ? 1 : v;
  }

  function smoothstep(a, b, x) {
    const t = clamp01((x - a) / (b - a));
    return t * t * (3 - 2 * t);
  }

  function sampleKeyframes(keyframes, t) {
    if (t <= keyframes[0].t) return keyframes[0].x;
    for (let i = 1; i < keyframes.length; i++) {
      if (t <= keyframes[i].t) {
        const a = keyframes[i - 1];
        const b = keyframes[i];
        const k = smoothstep(a.t, b.t, t);
        return a.x + (b.x - a.x) * k;
      }
    }
    return keyframes[keyframes.length - 1].x;
  }

  function windowProgress(win, t) {
    const [inStart, fullStart, fullEnd, outEnd] = win;
    if (t <= inStart || t >= outEnd) return 0;
    if (t < fullStart) return smoothstep(inStart, fullStart, t);
    if (t <= fullEnd) return 1;
    return 1 - smoothstep(fullEnd, outEnd, t);
  }

  function setLoaderProgress(pct) {
    const p = Math.max(0, Math.min(100, Math.round(pct)));
    loaderFill.style.width = `${p}%`;
    loaderPct.textContent = `${p}%`;
    if (loaderTrack) loaderTrack.setAttribute("aria-valuenow", String(p));
  }

  function dismissLoader() {
    if (loaderDismissed) return;
    loaderDismissed = true;
    setLoaderProgress(100);
    loaderEl.classList.add("is-done");
  }

  async function loadVideo() {
    const wantMobile = isMobileQuery.matches;
    const srcType = wantMobile ? "mobile" : "desktop";
    if (loadedSourceType === srcType) return;
    loadedSourceType = srcType;

    const url = wantMobile ? C.media.mobile : C.media.desktop;
    video.poster = C.media.poster;

    const fallbackTimer = setTimeout(dismissLoader, 15000);

    const finishWithSrc = (src) => {
      video.src = src;
      video.load();
      const onReady = async () => {
        clearTimeout(fallbackTimer);
        video.removeEventListener("loadeddata", onReady);
        await liveConfigPromise;
        dismissLoader();
      };
      video.addEventListener("loadeddata", onReady);
      if (video.readyState >= 2) onReady();
    };

    try {
      const res = await fetch(url);
      if (!res.ok || !res.body) throw new Error("Streaming unavailable");

      const total = Number(res.headers.get("content-length")) || 0;
      const reader = res.body.getReader();
      const chunks = [];
      let received = 0;

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        chunks.push(value);
        received += value.byteLength;
        if (total > 0) {
          setLoaderProgress((received / total) * 95);
        }
      }

      const blob = new Blob(chunks, { type: "video/mp4" });
      if (blobUrl) URL.revokeObjectURL(blobUrl);
      blobUrl = URL.createObjectURL(blob);
      setLoaderProgress(98);
      finishWithSrc(blobUrl);
    } catch (_err) {
      // Plain src fallback
      finishWithSrc(url);
    }
  }

  function setupIOSUnlock() {
    let unlocked = false;
    const unlock = () => {
      if (unlocked) return;
      unlocked = true;
      const p = video.play();
      if (p && typeof p.then === "function") {
        p.then(() => video.pause()).catch(() => {});
      }
      window.removeEventListener("touchstart", unlock);
    };
    window.addEventListener("touchstart", unlock, { passive: true });
  }

  function mapScrollToFilm() {
    const maxScroll = Math.max(1, totalScrollHeight);
    const y = Math.max(0, Math.min(maxScroll, window.scrollY));
    const ratio = y / maxScroll;

    progressBar.style.width = `${(ratio * 100).toFixed(2)}%`;
    if (y > 40) {
      scrollHint.classList.add("is-hidden");
      if (stepControls) stepControls.classList.add("is-visible");
    } else {
      scrollHint.classList.remove("is-hidden");
      if (stepControls) stepControls.classList.remove("is-visible");
    }

    let mappedTime = segmentRanges[0]?.t[0] ?? 0;
    let activeId = null;

    for (const seg of segmentRanges) {
      if (y <= seg.end || seg === segmentRanges[segmentRanges.length - 1]) {
        const frac = clamp01((y - seg.start) / Math.max(1, seg.end - seg.start));
        mappedTime = seg.t[0] + (seg.t[1] - seg.t[0]) * frac;
        if (seg.id) activeId = seg.id;
        break;
      }
    }

    targetTime = mappedTime;
    return activeId;
  }

  function updateVisuals(t, activeHoldId) {
    // Stage horizontal shift (desktop) and focus pan (mobile)
    if (!isMobileQuery.matches) {
      const shiftX = sampleKeyframes(C.stageShift, t);
      document.documentElement.style.setProperty("--stage-x", `${shiftX.toFixed(2)}vw`);
    } else {
      document.documentElement.style.setProperty("--stage-x", "0vw");
      const focusX = sampleKeyframes(C.mobileFocusX, t);
      document.documentElement.style.setProperty("--mobile-focus-x", `${focusX.toFixed(1)}%`);
    }

    // Section fades & active states
    let currentSectionForNav = activeHoldId;
    for (const [key, el] of Object.entries(sectionEls)) {
      const p = windowProgress(C.windows[key], t);
      el.style.setProperty("--sec-p", p.toFixed(4));
      el.classList.toggle("is-visible", p > 0.02);
      if (!currentSectionForNav && p > 0.45) {
        currentSectionForNav = key;
      }
    }

    if (currentSectionForNav) {
      navButtons.forEach((btn) => {
        btn.classList.toggle("is-active", btn.dataset.nav === currentSectionForNav);
      });
      const idx = HOLD_ORDER.indexOf(currentSectionForNav);
      if (stepLabel && idx !== -1) {
        stepLabel.textContent = HOLD_LABELS[currentSectionForNav] || currentSectionForNav;
        if (stepPrevBtn) stepPrevBtn.disabled = idx <= 0;
        if (stepNextBtn) stepNextBtn.disabled = idx >= HOLD_ORDER.length - 1;
      }
    }

    // Work staggered 3D card fly-in
    const workWin = C.windows.work;
    const workEntrySpan = workWin[1] - workWin[0];
    workCardEls.forEach((card, idx) => {
      const start = workWin[0] + idx * (workEntrySpan * 0.42);
      const end = start + workEntrySpan * 0.78;
      const enter = smoothstep(start, end, t);
      const exit = t > workWin[2] ? 1 - smoothstep(workWin[2], workWin[3], t) : 1;
      card.style.setProperty("--card-p", (enter * exit).toFixed(4));
    });

    // Skills staggered chips
    const skillsWin = C.windows.skills;
    const skillsSpan = Math.max(0.8, skillsWin[1] - skillsWin[0] + 1.2);
    skillChipEls.forEach((chip, idx) => {
      const step = skillsSpan / Math.max(1, skillChipEls.length);
      const start = skillsWin[0] + idx * step * 0.85;
      const end = start + 0.65;
      const enter = smoothstep(start, end, t);
      const exit = t > skillsWin[2] ? 1 - smoothstep(skillsWin[2], skillsWin[3], t) : 1;
      chip.style.setProperty("--chip-p", (enter * exit).toFixed(4));
    });

    // Résumé pull-down card sync
    const [dropStart, dropEnd] = C.gestures.resumeDrop;
    const dropP = smoothstep(dropStart, dropEnd, t);
    sectionEls.resume.style.setProperty("--drop-p", dropP.toFixed(4));

    // Contact SVG rounded frame stroke draw
    const [frameStart, frameEnd] = C.gestures.contactFrame;
    const frameP = smoothstep(frameStart, frameEnd, t);
    contactRect.style.opacity = frameP > 0.01 ? String(Math.min(1, frameP * 2)) : "0";
    contactRect.style.strokeDashoffset = String(Math.round(rectLength * (1 - frameP)));
  }

  function easeInOutCubic(x) {
    return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
  }

  function cancelNavScroll() {
    if (navAnimRaf !== null) {
      cancelAnimationFrame(navAnimRaf);
      navAnimRaf = null;
    }
  }

  function animateToSegment(id) {
    const seg = segmentRanges.find((s) => s.id === id);
    if (!seg) return;

    cancelNavScroll();
    const startY = window.scrollY;
    const targetY = (seg.start + seg.end) * 0.5;
    const filmDelta = Math.abs(seg.t[0] - currentHead);
    // Paced duration (~240ms per film second, 1.5s..3.6s) so every transition is watchable
    const duration = Math.max(1500, Math.min(3600, filmDelta * 240));
    const startAt = performance.now();

    const step = (now) => {
      const elapsed = now - startAt;
      const p = clamp01(elapsed / duration);
      window.scrollTo(0, startY + (targetY - startY) * easeInOutCubic(p));
      if (p < 1) {
        navAnimRaf = requestAnimationFrame(step);
      } else {
        navAnimRaf = null;
      }
    };

    navAnimRaf = requestAnimationFrame(step);
  }

  function tick(now) {
    const dt = Math.min(0.05, Math.max(0.001, (now - lastFrameAt) / 1000));
    lastFrameAt = now;

    const activeHoldId = mapScrollToFilm();
    const diff = targetTime - currentHead;
    // Frame-rate independent smooth easing + max playhead speed (5.5x) so fast wheel flicks never teleport
    const smoothStep = diff * (1 - Math.exp(-8.5 * dt));
    const maxStep = 5.5 * dt;
    const clampedStep =
      Math.abs(smoothStep) > maxStep ? Math.sign(smoothStep) * maxStep : smoothStep;

    currentHead += Math.abs(diff) < 0.004 ? diff : clampedStep;

    if (
      video.readyState >= 2 &&
      !video.seeking &&
      Math.abs(currentHead - video.currentTime) > 0.015
    ) {
      video.currentTime = currentHead;
    }

    updateVisuals(currentHead, activeHoldId);
    requestAnimationFrame(tick);
  }

  function setupNav() {
    const buttons = Array.from(document.querySelectorAll("[data-nav]"));
    buttons.forEach((btn) => {
      btn.addEventListener("click", () => {
        animateToSegment(btn.dataset.nav);
      });
    });

    const getCurrentHoldIndex = () => {
      const activeBtn = navButtons.find((b) => b.classList.contains("is-active"));
      const idx = HOLD_ORDER.indexOf(activeBtn?.dataset.nav || "intro");
      return idx === -1 ? 0 : idx;
    };

    stepPrevBtn?.addEventListener("click", () => {
      const idx = getCurrentHoldIndex();
      if (idx > 0) animateToSegment(HOLD_ORDER[idx - 1]);
    });

    stepNextBtn?.addEventListener("click", () => {
      const idx = getCurrentHoldIndex();
      if (idx < HOLD_ORDER.length - 1) animateToSegment(HOLD_ORDER[idx + 1]);
    });

    // Cancel paced nav animation immediately if the user scrolls manually
    window.addEventListener("wheel", cancelNavScroll, { passive: true });
    window.addEventListener("touchstart", cancelNavScroll, { passive: true });
  }

  // Boot
  applyTheme();
  hydrateContent();
  updateContactBoxGeometry();
  computeRunway();
  setupNav();
  setupIOSUnlock();
  liveConfigPromise = loadLiveConfig();
  loadVideo();

  window.addEventListener("resize", () => {
    computeRunway();
    updateContactBoxGeometry();
    loadVideo();
  });

  requestAnimationFrame(tick);
})();
