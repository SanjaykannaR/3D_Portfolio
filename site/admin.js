const loginView = document.getElementById("login-view");
const appView = document.getElementById("app-view");
const loginForm = document.getElementById("login-form");
const clerkSignInEl = document.getElementById("clerk-sign-in");
const passwordInput = document.getElementById("password-input");
const loginError = document.getElementById("login-error");
const devHint = document.getElementById("dev-hint");
const wrongAccountBtn = document.getElementById("wrong-account-btn");
const storagePill = document.getElementById("storage-pill");
const authPill = document.getElementById("auth-pill");
const dirtyPill = document.getElementById("dirty-pill");
const editorPane = document.getElementById("editor-pane");
const saveBtn = document.getElementById("save-btn");
const resetBtn = document.getElementById("reset-btn");
const exportBtn = document.getElementById("export-btn");
const logoutBtn = document.getElementById("logout-btn");
const toastEl = document.getElementById("toast");
const tabButtons = Array.from(document.querySelectorAll(".tab-btn"));

let state = null;
let revisions = [];
let sessionMeta = {};
let clerkInstance = null;
let activeTab = "brand";
let dirty = false;
let toastTimer = null;

function esc(val) {
  return String(val ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function showToast(msg, isError = false) {
  clearTimeout(toastTimer);
  toastEl.textContent = msg;
  toastEl.classList.toggle("toast--err", isError);
  toastEl.classList.remove("is-hidden");
  toastTimer = setTimeout(() => toastEl.classList.add("is-hidden"), 3400);
}

function setDirty(flag) {
  dirty = flag;
  dirtyPill.classList.toggle("is-hidden", !flag);
}

function updateHeaderPills() {
  const mode = sessionMeta.storageMode;
  storagePill.className = "pill";
  if (mode === "neon-postgres") {
    storagePill.textContent = "Neon Postgres Connected";
    storagePill.classList.add("pill--ok");
  } else if (mode === "local-file") {
    storagePill.textContent = "Local JSON Mode";
    storagePill.classList.add("pill--warn");
  } else {
    storagePill.textContent = "Storage Unconfigured";
    storagePill.classList.add("pill--warn");
  }

  authPill.className = "pill";
  if (sessionMeta.authMode === "clerk") {
    const email = clerkInstance?.user?.primaryEmailAddress?.emailAddress || sessionMeta.allowedEmail;
    authPill.textContent = `Clerk · ${email}`;
    authPill.classList.add("pill--ok");
  } else {
    authPill.textContent = "Local Dev Auth";
  }
}

async function getAuthHeaders() {
  if (clerkInstance?.session) {
    const token = await clerkInstance.session.getToken();
    if (token) return { Authorization: `Bearer ${token}` };
  }
  return {};
}

async function apiJson(url, opts = {}) {
  const authHeaders = await getAuthHeaders();
  const res = await fetch(url, {
    headers: {
      "Content-Type": "application/json",
      ...authHeaders,
      ...(opts.headers || {}),
    },
    ...opts,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data.error || `Request failed (${res.status})`);
    err.status = res.status;
    throw err;
  }
  return data;
}

function loadClerkScript(publishableKey) {
  return new Promise((resolve, reject) => {
    if (window.Clerk) return resolve(window.Clerk);
    const script = document.createElement("script");
    script.async = true;
    script.crossOrigin = "anonymous";
    script.dataset.clerkPublishableKey = publishableKey;
    script.src = "https://cdn.jsdelivr.net/npm/@clerk/clerk-js@5/dist/clerk.browser.js";
    script.onload = () => resolve(window.Clerk);
    script.onerror = () => reject(new Error("Failed to load Clerk authentication SDK"));
    document.head.appendChild(script);
  });
}

async function initClerkFlow() {
  const ClerkCtor = await loadClerkScript(sessionMeta.publishableKey);
  clerkInstance = window.Clerk || ClerkCtor;
  await clerkInstance.load();

  if (clerkInstance.user) {
    try {
      await enterDashboard();
    } catch (err) {
      loginView.classList.remove("is-hidden");
      appView.classList.add("is-hidden");
      loginError.textContent = err.message;
      loginError.classList.remove("is-hidden");
      wrongAccountBtn.classList.remove("is-hidden");
    }
    return;
  }

  loginView.classList.remove("is-hidden");
  appView.classList.add("is-hidden");
  clerkInstance.mountSignIn(clerkSignInEl, {
    appearance: {
      variables: {
        colorPrimary: "#ff9a4d",
        colorBackground: "#161412",
        colorText: "#f5efe7",
        colorTextSecondary: "#a39b91",
        colorNeutral: "#f5efe7",
        colorInputBackground: "#1f1c19",
        colorInputText: "#f5efe7",
      },
      elements: {
        cardBox: { boxShadow: "none", width: "100%" },
        card: { backgroundColor: "#161412", border: "1px solid rgba(255,255,255,0.1)" },
        socialButtonsBlockButton: {
          backgroundColor: "#211e1b",
          border: "1px solid rgba(255,255,255,0.18)",
          color: "#f5efe7",
        },
        socialButtonsBlockButtonText: { color: "#f5efe7" },
        formButtonPrimary: { color: "#110d09", fontWeight: "600" },
      },
    },
  });

  clerkInstance.addListener(async ({ user }) => {
    if (user && appView.classList.contains("is-hidden")) {
      try {
        clerkInstance.unmountSignIn(clerkSignInEl);
        await enterDashboard();
      } catch (err) {
        loginError.textContent = err.message;
        loginError.classList.remove("is-hidden");
        wrongAccountBtn.classList.remove("is-hidden");
      }
    }
  });
}

wrongAccountBtn.addEventListener("click", async () => {
  if (clerkInstance) {
    await clerkInstance.signOut();
    window.location.reload();
  }
});

async function boot() {
  try {
    sessionMeta = await apiJson("/api/admin/session");

    if (sessionMeta.authMode === "clerk" && sessionMeta.publishableKey) {
      await initClerkFlow();
      return;
    }

    if (sessionMeta.authMode === "unconfigured") {
      loginView.classList.remove("is-hidden");
      loginError.textContent =
        "Clerk Auth is not configured yet. Connect Clerk on Vercel (CLERK_SECRET_KEY & NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY).";
      loginError.classList.remove("is-hidden");
      return;
    }

    // Local offline fallback
    loginForm.classList.remove("is-hidden");
    if (sessionMeta.devDefaultPassword) {
      devHint.textContent =
        "Local offline mode: default passcode is admin1234. Production uses Clerk + Neon Postgres.";
      devHint.classList.remove("is-hidden");
    }

    if (sessionMeta.authenticated) {
      await enterDashboard();
    } else {
      loginView.classList.remove("is-hidden");
      appView.classList.add("is-hidden");
    }
  } catch (err) {
    loginView.classList.remove("is-hidden");
    loginError.textContent = err.message;
    loginError.classList.remove("is-hidden");
  }
}

async function enterDashboard() {
  const data = await apiJson("/api/admin/content");
  state = data.content;
  revisions = Array.isArray(data.revisions) ? data.revisions : [];
  sessionMeta.storageMode = data.storageMode;
  updateHeaderPills();
  setDirty(false);
  loginError.classList.add("is-hidden");
  wrongAccountBtn.classList.add("is-hidden");
  loginView.classList.add("is-hidden");
  appView.classList.remove("is-hidden");
  renderTab();
}

loginForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  loginError.classList.add("is-hidden");
  const btn = document.getElementById("login-btn");
  btn.disabled = true;
  btn.textContent = "Signing in…";
  try {
    await apiJson("/api/admin/login", {
      method: "POST",
      body: JSON.stringify({ password: passwordInput.value }),
    });
    passwordInput.value = "";
    await enterDashboard();
  } catch (err) {
    loginError.textContent = err.message;
    loginError.classList.remove("is-hidden");
  } finally {
    btn.disabled = false;
    btn.textContent = "Sign In";
  }
});

logoutBtn.addEventListener("click", async () => {
  if (clerkInstance) {
    await clerkInstance.signOut();
    window.location.reload();
    return;
  }
  await apiJson("/api/admin/logout", { method: "POST" });
  state = null;
  appView.classList.add("is-hidden");
  loginView.classList.remove("is-hidden");
});

saveBtn.addEventListener("click", async () => {
  if (!state) return;
  saveBtn.disabled = true;
  saveBtn.textContent = "Saving…";
  try {
    const res = await apiJson("/api/admin/content", {
      method: "PUT",
      body: JSON.stringify({ ...state, _summary: `Edited ${activeTab}` }),
    });
    state = res.content;
    revisions = Array.isArray(res.revisions) ? res.revisions : revisions;
    setDirty(false);
    renderTab();
    showToast("Changes saved live!");
  } catch (err) {
    showToast(err.message, true);
  } finally {
    saveBtn.disabled = false;
    saveBtn.textContent = "Save Changes";
  }
});

resetBtn.addEventListener("click", async () => {
  if (!confirm("Reset all portfolio content back to the original resume defaults?")) return;
  try {
    const res = await apiJson("/api/admin/content", { method: "DELETE" });
    state = res.content;
    revisions = Array.isArray(res.revisions) ? res.revisions : [];
    setDirty(false);
    renderTab();
    showToast("Reset to defaults.");
  } catch (err) {
    showToast(err.message, true);
  }
});

exportBtn.addEventListener("click", () => {
  if (!state) return;
  const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "portfolio-content-backup.json";
  a.click();
  URL.revokeObjectURL(url);
});

tabButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    activeTab = btn.dataset.tab;
    tabButtons.forEach((b) => b.classList.toggle("is-active", b === btn));
    renderTab();
  });
});

function setByPath(pathStr, val) {
  const parts = pathStr.split(".");
  let obj = state;
  for (let i = 0; i < parts.length - 1; i++) {
    obj = obj[parts[i]];
  }
  obj[parts[parts.length - 1]] = val;
  setDirty(true);
}

function bindTextInputs() {
  editorPane.querySelectorAll("[data-bind]").forEach((el) => {
    el.addEventListener("input", () => {
      const val = el.dataset.type === "number" ? Number(el.value) : el.value;
      setByPath(el.dataset.bind, val);
      if (el.dataset.sync) {
        const peer = editorPane.querySelector(`[data-bind="${el.dataset.bind}"][data-sync-peer]`);
        if (peer && peer !== el && /^#[0-9a-fA-F]{6}$/.test(val)) {
          peer.value = val;
        }
      }
    });
  });
}

async function handleBlobUpload(file, targetBind, statusEl) {
  if (!file) return;
  statusEl.textContent = `Uploading ${file.name}…`;
  try {
    const { upload } = await import("https://esm.sh/@vercel/blob@1.1.1/client");
    const headers = await getAuthHeaders();
    const blob = await upload(file.name, file, {
      access: "public",
      handleUploadUrl: "/api/admin/upload",
      headers,
    });
    setByPath(targetBind, blob.url);
    renderTab();
    showToast(`Uploaded ${file.name}. Click Save Changes to publish.`);
  } catch (err) {
    statusEl.textContent = err.message;
    showToast(err.message, true);
  }
}

function renderBrandTab() {
  const { brand, theme } = state;
  return `
    <div class="panel">
      <h2 class="panel__title">Hero &amp; Identity</h2>
      <div class="grid-2">
        <label class="field"><span>Full Name (Top Bar &amp; Loader)</span>
          <input type="text" data-bind="brand.name" value="${esc(brand.name)}" />
        </label>
        <label class="field"><span>Status Pill</span>
          <input type="text" data-bind="brand.status" value="${esc(brand.status)}" />
        </label>
        <label class="field"><span>Intro Line 1 (White)</span>
          <input type="text" data-bind="brand.firstLine" value="${esc(brand.firstLine)}" />
        </label>
        <label class="field"><span>Intro Line 2 (Accent)</span>
          <input type="text" data-bind="brand.secondLine" value="${esc(brand.secondLine)}" />
        </label>
      </div>
      <label class="field"><span>Role / Subtitle</span>
        <input type="text" data-bind="brand.role" value="${esc(brand.role)}" />
      </label>
    </div>

    <div class="panel">
      <h2 class="panel__title">Typography &amp; Colors</h2>
      <div class="grid-2">
        <label class="field"><span>Heading Google Font</span>
          <input type="text" data-bind="theme.headingFont" value="${esc(theme.headingFont)}" />
        </label>
        <label class="field"><span>Body Google Font</span>
          <input type="text" data-bind="theme.bodyFont" value="${esc(theme.bodyFont)}" />
        </label>
      </div>
      <div class="grid-2">
        <label class="field"><span>Accent Color</span>
          <div class="color-row">
            <input type="color" data-bind="theme.accent" data-sync="1" data-sync-peer="1" value="${esc(theme.accent)}" />
            <input type="text" data-bind="theme.accent" data-sync="1" value="${esc(theme.accent)}" />
          </div>
        </label>
        <label class="field"><span>Primary Text Color</span>
          <div class="color-row">
            <input type="color" data-bind="theme.text" data-sync="1" data-sync-peer="1" value="${esc(theme.text)}" />
            <input type="text" data-bind="theme.text" data-sync="1" value="${esc(theme.text)}" />
          </div>
        </label>
      </div>
    </div>
  `;
}

function renderAboutTab() {
  const { about } = state;
  const statsHtml = about.stats
    .map(
      (s, i) => `
      <div class="item-card">
        <div class="item-card__bar">
          <strong>Stat #${i + 1}</strong>
          ${
            about.stats.length > 1
              ? `<button type="button" class="btn btn--danger btn--sm" data-del-stat="${i}">Remove</button>`
              : ""
          }
        </div>
        <div class="grid-2">
          <label class="field"><span>Value</span>
            <input type="text" data-bind="about.stats.${i}.value" value="${esc(s.value)}" />
          </label>
          <label class="field"><span>Label</span>
            <input type="text" data-bind="about.stats.${i}.label" value="${esc(s.label)}" />
          </label>
        </div>
      </div>`
    )
    .join("");

  return `
    <div class="panel">
      <h2 class="panel__title">About Section</h2>
      <div class="grid-2">
        <label class="field"><span>Eyebrow</span>
          <input type="text" data-bind="about.eyebrow" value="${esc(about.eyebrow)}" />
        </label>
        <label class="field"><span>Headline</span>
          <input type="text" data-bind="about.title" value="${esc(about.title)}" />
        </label>
      </div>
      <label class="field"><span>Bio Paragraph</span>
        <textarea data-bind="about.body">${esc(about.body)}</textarea>
      </label>
    </div>
    <div class="panel">
      <div class="panel__head">
        <h2 class="panel__title">Highlight Stats</h2>
        <button type="button" id="add-stat-btn" class="btn btn--ghost btn--sm">+ Add Stat</button>
      </div>
      ${statsHtml}
    </div>
  `;
}

function renderWorkTab() {
  const { work } = state;
  const cards = work.projects
    .map(
      (p, i) => `
      <div class="item-card">
        <div class="item-card__bar">
          <strong>Project #${i + 1}: ${esc(p.title)}</strong>
          <div>
            <button type="button" class="btn btn--ghost btn--sm" data-move-proj="${i}:-1">↑</button>
            <button type="button" class="btn btn--ghost btn--sm" data-move-proj="${i}:1">↓</button>
            <button type="button" class="btn btn--danger btn--sm" data-del-proj="${i}">Delete</button>
          </div>
        </div>
        <div class="grid-2">
          <label class="field"><span>Project Title</span>
            <input type="text" data-bind="work.projects.${i}.title" value="${esc(p.title)}" />
          </label>
          <label class="field"><span>Tech Stack</span>
            <input type="text" data-bind="work.projects.${i}.tech" value="${esc(p.tech)}" />
          </label>
        </div>
        <label class="field"><span>One-Line Summary</span>
          <textarea data-bind="work.projects.${i}.summary">${esc(p.summary)}</textarea>
        </label>
        <div class="grid-2">
          <label class="field"><span>Link URL</span>
            <input type="url" data-bind="work.projects.${i}.link" value="${esc(p.link)}" />
          </label>
          <label class="field"><span>Link Label</span>
            <input type="text" data-bind="work.projects.${i}.linkLabel" value="${esc(p.linkLabel)}" />
          </label>
        </div>
      </div>`
    )
    .join("");

  return `
    <div class="panel">
      <div class="panel__head">
        <h2 class="panel__title">Work Section &amp; Projects</h2>
        <button type="button" id="add-proj-btn" class="btn btn--ghost btn--sm">+ Add Project</button>
      </div>
      <div class="grid-2">
        <label class="field"><span>Eyebrow</span>
          <input type="text" data-bind="work.eyebrow" value="${esc(work.eyebrow)}" />
        </label>
        <label class="field"><span>Section Title</span>
          <input type="text" data-bind="work.title" value="${esc(work.title)}" />
        </label>
      </div>
      ${cards}
    </div>
  `;
}

function renderSkillsTab() {
  const { skills } = state;
  const chips = skills.items
    .map(
      (s, i) => `
      <span class="chip">
        ${esc(s)}
        <button type="button" aria-label="Remove ${esc(s)}" data-del-skill="${i}">×</button>
      </span>`
    )
    .join("");

  return `
    <div class="panel">
      <h2 class="panel__title">Skills Section</h2>
      <div class="grid-2">
        <label class="field"><span>Eyebrow</span>
          <input type="text" data-bind="skills.eyebrow" value="${esc(skills.eyebrow)}" />
        </label>
        <label class="field"><span>Section Title</span>
          <input type="text" data-bind="skills.title" value="${esc(skills.title)}" />
        </label>
      </div>
      <div class="chip-editor">${chips}</div>
      <div class="inline-add">
        <input type="text" id="new-skill-input" placeholder="Add a skill (e.g. GraphQL)" />
        <button type="button" id="add-skill-btn" class="btn btn--primary">Add Skill</button>
      </div>
    </div>
  `;
}

function renderResumeTab() {
  const { resume, media } = state;
  const expHtml = resume.experience
    .map(
      (e, i) => `
      <div class="item-card">
        <div class="item-card__bar">
          <strong>Experience #${i + 1}</strong>
          <button type="button" class="btn btn--danger btn--sm" data-del-exp="${i}">Delete</button>
        </div>
        <div class="grid-2">
          <label class="field"><span>Role</span>
            <input type="text" data-bind="resume.experience.${i}.role" value="${esc(e.role)}" />
          </label>
          <label class="field"><span>Company &amp; Dates</span>
            <input type="text" data-bind="resume.experience.${i}.org" value="${esc(e.org)}" />
          </label>
        </div>
      </div>`
    )
    .join("");

  const eduHtml = resume.education
    .map(
      (ed, i) => `
      <div class="item-card">
        <div class="item-card__bar">
          <strong>Education #${i + 1}</strong>
          <button type="button" class="btn btn--danger btn--sm" data-del-edu="${i}">Delete</button>
        </div>
        <div class="grid-2">
          <label class="field"><span>Degree / Program</span>
            <input type="text" data-bind="resume.education.${i}.degree" value="${esc(ed.degree)}" />
          </label>
          <label class="field"><span>Institution &amp; Years</span>
            <input type="text" data-bind="resume.education.${i}.school" value="${esc(ed.school)}" />
          </label>
        </div>
      </div>`
    )
    .join("");

  return `
    <div class="panel">
      <h2 class="panel__title">Résumé PDF</h2>
      <div class="grid-2">
        <label class="field"><span>Eyebrow</span>
          <input type="text" data-bind="resume.eyebrow" value="${esc(resume.eyebrow)}" />
        </label>
        <label class="field"><span>Download Button Label</span>
          <input type="text" data-bind="resume.downloadLabel" value="${esc(resume.downloadLabel)}" />
        </label>
      </div>
      <label class="field"><span>Résumé PDF URL</span>
        <input type="text" data-bind="media.resume" value="${esc(media.resume)}" />
      </label>
      <div class="upload-row">
        <input type="file" id="resume-file-input" accept="application/pdf" class="is-hidden" />
        <button type="button" id="upload-resume-btn" class="btn btn--ghost">
          Upload New Résumé PDF (Vercel Blob)
        </button>
        <span id="upload-status" class="hint">${
          sessionMeta.blobConfigured
            ? "Vercel Blob ready for direct PDF uploads."
            : "Connect Vercel Blob in production for browser PDF uploads, or paste any PDF URL above."
        }</span>
      </div>
    </div>

    <div class="panel">
      <div class="panel__head">
        <h2 class="panel__title">Experience</h2>
        <button type="button" id="add-exp-btn" class="btn btn--ghost btn--sm">+ Add Experience</button>
      </div>
      ${expHtml}
    </div>

    <div class="panel">
      <div class="panel__head">
        <h2 class="panel__title">Education</h2>
        <button type="button" id="add-edu-btn" class="btn btn--ghost btn--sm">+ Add Education</button>
      </div>
      ${eduHtml}
    </div>
  `;
}

function renderContactTab() {
  const { contact } = state;
  const socialsHtml = contact.socials
    .map(
      (s, i) => `
      <div class="item-card">
        <div class="item-card__bar">
          <strong>Link #${i + 1}</strong>
          <button type="button" class="btn btn--danger btn--sm" data-del-soc="${i}">Delete</button>
        </div>
        <div class="grid-2">
          <label class="field"><span>Label</span>
            <input type="text" data-bind="contact.socials.${i}.label" value="${esc(s.label)}" />
          </label>
          <label class="field"><span>URL</span>
            <input type="url" data-bind="contact.socials.${i}.url" value="${esc(s.url)}" />
          </label>
        </div>
      </div>`
    )
    .join("");

  return `
    <div class="panel">
      <h2 class="panel__title">Contact Details</h2>
      <div class="grid-3">
        <label class="field"><span>Eyebrow</span>
          <input type="text" data-bind="contact.eyebrow" value="${esc(contact.eyebrow)}" />
        </label>
        <label class="field"><span>Headline Line 1</span>
          <input type="text" data-bind="contact.headlineLine1" value="${esc(contact.headlineLine1)}" />
        </label>
        <label class="field"><span>Headline Line 2 (Accent)</span>
          <input type="text" data-bind="contact.headlineLine2" value="${esc(contact.headlineLine2)}" />
        </label>
      </div>
      <div class="grid-2">
        <label class="field"><span>Email Address</span>
          <input type="email" data-bind="contact.email" value="${esc(contact.email)}" />
        </label>
        <label class="field"><span>Phone Number</span>
          <input type="text" data-bind="contact.phone" value="${esc(contact.phone)}" />
        </label>
      </div>
    </div>

    <div class="panel">
      <div class="panel__head">
        <h2 class="panel__title">Social Links</h2>
        <button type="button" id="add-soc-btn" class="btn btn--ghost btn--sm">+ Add Link</button>
      </div>
      ${socialsHtml}
    </div>
  `;
}

function renderTimingsTab() {
  const { windows } = state;
  const rows = Object.entries(windows)
    .map(
      ([key, arr]) => `
      <div class="item-card">
        <strong>${esc(key.toUpperCase())} Window (film seconds)</strong>
        <div class="grid-2">
          <label class="field"><span>Fade In Start (s)</span>
            <input type="number" step="0.1" data-type="number" data-bind="windows.${key}.0" value="${arr[0]}" />
          </label>
          <label class="field"><span>Fully Visible (s)</span>
            <input type="number" step="0.1" data-type="number" data-bind="windows.${key}.1" value="${arr[1]}" />
          </label>
          <label class="field"><span>Start Fade Out (s)</span>
            <input type="number" step="0.1" data-type="number" data-bind="windows.${key}.2" value="${arr[2]}" />
          </label>
          <label class="field"><span>Fade Out End (s)</span>
            <input type="number" step="0.1" data-type="number" data-bind="windows.${key}.3" value="${arr[3]}" />
          </label>
        </div>
      </div>`
    )
    .join("");

  return `
    <div class="panel">
      <h2 class="panel__title">Calibrated Film Windows (Advanced)</h2>
      <p class="hint">
        These timestamps were calibrated directly from your stitched 46.4s film. Adjust only if you swap in a different video.
      </p>
      ${rows}
    </div>
  `;
}

function renderRevisionsTab() {
  const items = revisions.length
    ? revisions
        .map(
          (r) => `
        <div class="item-card">
          <div class="item-card__bar">
            <div>
              <strong>Revision #${r.id} — ${esc(r.summary)}</strong>
              <p class="hint">${esc(r.created_by || "admin")} · ${new Date(r.created_at).toLocaleString()}</p>
            </div>
            <button type="button" class="btn btn--ghost btn--sm" data-restore-rev="${r.id}">
              Restore
            </button>
          </div>
        </div>`
        )
        .join("")
    : `<p class="hint">No saved revisions yet. Click <strong>Save Changes</strong> to create your first snapshot in Postgres.</p>`;

  return `
    <div class="panel">
      <h2 class="panel__title">Revision History &amp; Rollback (Neon Postgres)</h2>
      <p class="hint">Every save creates a snapshot so you can roll back to any previous version with one click.</p>
      ${items}
    </div>
  `;
}

function renderTab() {
  if (!state) return;
  const renderers = {
    brand: renderBrandTab,
    about: renderAboutTab,
    work: renderWorkTab,
    skills: renderSkillsTab,
    resume: renderResumeTab,
    contact: renderContactTab,
    timings: renderTimingsTab,
    revisions: renderRevisionsTab,
  };
  editorPane.innerHTML = (renderers[activeTab] || renderBrandTab)();
  bindTextInputs();
  bindTabActions();
}

function bindTabActions() {
  document.getElementById("add-stat-btn")?.addEventListener("click", () => {
    state.about.stats.push({ value: "New", label: "Metric" });
    setDirty(true);
    renderTab();
  });
  editorPane.querySelectorAll("[data-del-stat]").forEach((b) =>
    b.addEventListener("click", () => {
      state.about.stats.splice(Number(b.dataset.delStat), 1);
      setDirty(true);
      renderTab();
    })
  );

  document.getElementById("add-proj-btn")?.addEventListener("click", () => {
    state.work.projects.push({
      title: "New Project",
      tech: "React · Node.js",
      summary: "Describe what you built and its impact.",
      link: "https://github.com/SanjaykannaR",
      linkLabel: "GitHub ↗",
    });
    setDirty(true);
    renderTab();
  });
  editorPane.querySelectorAll("[data-del-proj]").forEach((b) =>
    b.addEventListener("click", () => {
      state.work.projects.splice(Number(b.dataset.delProj), 1);
      setDirty(true);
      renderTab();
    })
  );
  editorPane.querySelectorAll("[data-move-proj]").forEach((b) =>
    b.addEventListener("click", () => {
      const [idxStr, dirStr] = b.dataset.moveProj.split(":");
      const idx = Number(idxStr);
      const next = idx + Number(dirStr);
      if (next < 0 || next >= state.work.projects.length) return;
      const [item] = state.work.projects.splice(idx, 1);
      state.work.projects.splice(next, 0, item);
      setDirty(true);
      renderTab();
    })
  );

  const addSkill = () => {
    const input = document.getElementById("new-skill-input");
    const val = input?.value.trim();
    if (!val) return;
    state.skills.items.push(val);
    setDirty(true);
    renderTab();
  };
  document.getElementById("add-skill-btn")?.addEventListener("click", addSkill);
  document.getElementById("new-skill-input")?.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      addSkill();
    }
  });
  editorPane.querySelectorAll("[data-del-skill]").forEach((b) =>
    b.addEventListener("click", () => {
      state.skills.items.splice(Number(b.dataset.delSkill), 1);
      setDirty(true);
      renderTab();
    })
  );

  document.getElementById("add-exp-btn")?.addEventListener("click", () => {
    state.resume.experience.push({ role: "New Role", org: "Company · Year" });
    setDirty(true);
    renderTab();
  });
  editorPane.querySelectorAll("[data-del-exp]").forEach((b) =>
    b.addEventListener("click", () => {
      state.resume.experience.splice(Number(b.dataset.delExp), 1);
      setDirty(true);
      renderTab();
    })
  );

  document.getElementById("add-edu-btn")?.addEventListener("click", () => {
    state.resume.education.push({ degree: "Degree", school: "Institution · Year" });
    setDirty(true);
    renderTab();
  });
  editorPane.querySelectorAll("[data-del-edu]").forEach((b) =>
    b.addEventListener("click", () => {
      state.resume.education.splice(Number(b.dataset.delEdu), 1);
      setDirty(true);
      renderTab();
    })
  );

  document.getElementById("add-soc-btn")?.addEventListener("click", () => {
    state.contact.socials.push({ label: "Website", url: "https://example.com" });
    setDirty(true);
    renderTab();
  });
  editorPane.querySelectorAll("[data-del-soc]").forEach((b) =>
    b.addEventListener("click", () => {
      state.contact.socials.splice(Number(b.dataset.delSoc), 1);
      setDirty(true);
      renderTab();
    })
  );

  const fileInput = document.getElementById("resume-file-input");
  const uploadBtn = document.getElementById("upload-resume-btn");
  const statusEl = document.getElementById("upload-status");
  if (fileInput && uploadBtn) {
    uploadBtn.addEventListener("click", () => fileInput.click());
    fileInput.addEventListener("change", () => {
      const file = fileInput.files?.[0];
      if (file) handleBlobUpload(file, "media.resume", statusEl);
    });
  }

  editorPane.querySelectorAll("[data-restore-rev]").forEach((b) =>
    b.addEventListener("click", async () => {
      const revId = Number(b.dataset.restoreRev);
      if (!confirm(`Restore revision #${revId}?`)) return;
      try {
        const res = await apiJson("/api/admin/revisions", {
          method: "POST",
          body: JSON.stringify({ id: revId }),
        });
        state = res.content;
        revisions = Array.isArray(res.revisions) ? res.revisions : revisions;
        setDirty(false);
        renderTab();
        showToast(`Restored revision #${revId}!`);
      } catch (err) {
        showToast(err.message, true);
      }
    })
  );
}

boot();
