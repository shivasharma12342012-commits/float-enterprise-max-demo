/* Float Enterprise Max — Interactive Demo Application
 * Zero-build, local-first demo showcasing:
 * - Warm editorial New Chat layout with Anthropic Serif responses
 * - Realistic streaming replies + collapsible Thinking trace + Abort/Stop
 * - Full 6-tab Enterprise Operations Hub (exact integer-paise GST math)
 * - Idle Purchase Popup (STRICTLY inactive + NO AI thinking/streaming/sending)
 *   with "Buy Float" (formal mailto: ₹21,00,000 forever) & "Not Now"
 */

(function () {
  "use strict";

  const BUY_EMAIL = "info.novaforge.2026@gmail.com";
  const BUY_SUBJECT = "Purchase Inquiry: Float Enterprise Max Perpetual License (₹21,00,000)";
  const BUY_BODY = [
    "Dear NovaForge Team,",
    "",
    "I hope this message finds you well.",
    "",
    "After exploring the Float Enterprise Max interactive demo, we would like to formally purchase a perpetual (lifetime, forever) license of Float Enterprise Max for our car rental company at the agreed one-time price of ₹21,00,000 (twenty-one lakh rupees).",
    "",
    "Please share the proforma GST invoice, software license certificate details, and onboarding schedule for our counter PCs and Branch LAN server.",
    "",
    "Company / Agency Name:",
    "City / Primary Hub:",
    "Approximate Fleet Size (Cars):",
    "Contact Phone / WhatsApp:",
    "",
    "Thank you, and we look forward to hearing from you.",
    "",
    "Warm regards,",
    "[Your Name]",
    "[Your Title / Company]"
  ].join("\n");

  const BUY_MAILTO =
    `mailto:${BUY_EMAIL}?subject=${encodeURIComponent(BUY_SUBJECT)}&body=${encodeURIComponent(BUY_BODY)}`;

  // Default 4 minutes (240,000 ms) of complete inactivity; supports ?idle=<seconds> (min 3s) for testing
  const urlParams = new URLSearchParams(window.location.search);
  const hasCustomIdle = urlParams.has("idle");
  const customIdleSec = Number(urlParams.get("idle"));
  const IDLE_TIMEOUT_MS =
    hasCustomIdle && Number.isFinite(customIdleSec) && customIdleSec >= 3
      ? customIdleSec * 1000
      : 4 * 60 * 1000;
  const SNOOZE_KEY = "floatDemo.buySnoozeUntil";

  const MODELS = [
    { id: "claude-sonnet-5-6", label: "Claude Sonnet 5.6", desc: "Anthropic · 1M ctx · Best speed & reasoning balance ($2/$10)" },
    { id: "claude-opus-5-6", label: "Claude Opus 5.6", desc: "Anthropic · 1M ctx · Deep agentic coding & contracts ($4/$20)" },
    { id: "claude-fable-5-2", label: "Claude Fable 5.2", desc: "Anthropic · 1M ctx · Long-horizon flagship reasoning ($8/$40)" },
    { id: "claude-haiku-5-5", label: "Claude Haiku 5.5", desc: "Anthropic · 1M ctx · Ultra-fast routing & triage ($0.10/$0.50)" },
    { id: "gpt-6.3-astra", label: "GPT-6.3 Astra (BYOK)", desc: "OpenAI · 1.1M ctx · Flagship deep reasoning ($8/$40)" },
    { id: "gpt-6.2-sol", label: "GPT-6.2 Sol (BYOK)", desc: "OpenAI · 1.05M ctx · Balanced fleet & GST workflows ($2/$10)" },
    { id: "gpt-6.1-terra", label: "GPT-6.1 Terra (BYOK)", desc: "OpenAI · 1.05M ctx · Fast visual & tool-use tier ($1/$5)" },
    { id: "gpt-6-luna", label: "GPT-6 Luna (BYOK)", desc: "OpenAI · 1.05M ctx · High-volume budget tier ($0.10/$0.50)" },
    { id: "gemini-4-carbon", label: "Gemini 4 Carbon (BYOK)", desc: "Google · 1.05M ctx · Flagship heavy reasoning ($4/$20)" },
    { id: "gemini-4-neon", label: "Gemini 4 Neon (BYOK)", desc: "Google · 1.05M ctx · Fast mid-tier reasoning ($3/$15)" },
    { id: "gemini-4-hydrogen", label: "Gemini 4 Hydrogen (BYOK)", desc: "Google · 1.05M ctx · Everyday coding & agents ($1.50/$7.50)" },
    { id: "gemini-3.8-flash", label: "Gemini 3.8 Flash (BYOK)", desc: "Google · 1M ctx · Fast multimodal workhorse ($1.50/$7.50)" },
    { id: "groq-gpt-oss-120b", label: "GPT-OSS 120B (Groq LPU)", desc: "Groq · 131K ctx · Ultra-fast open-weight LPU ($0.33/$0.71)" },
    { id: "openrouter-auto", label: "OpenRouter Auto (BYOK)", desc: "OpenRouter · Dynamic multi-provider routing" },
    { id: "ollama-local", label: "Ollama · Llama 3.1 8B (Offline)", desc: "100% local offline runtime on office PC" }
  ];

  const SLASH_COMMANDS = [
    { cmd: "/quote", desc: "Draft an instant GST quote for a rental booking", prompt: "Create an instant GST quote for an Innova Crysta from Mumbai Airport to Lonavala, 2 days, 520 km, chauffeur driven" },
    { cmd: "/fastag", desc: "Match delayed FASTag tolls & e-challans to bookings", prompt: "Match FASTag toll and e-challan ₹1,200 on MH-02-HV-4589 from 14 Oct at 16:42 to the exact booking and post to ledger" },
    { cmd: "/agreement", desc: "Generate a self-drive rental contract with KYC clauses", prompt: "Draft a self-drive rental agreement for Booking #FLT-2841 with KYC checklist, deposit terms, and signature block" },
    { cmd: "/gst", desc: "Compute exact 5% / 18% CGST+SGST invoice math", prompt: "Generate an immutable sequential GST invoice preview with 5% and 18% CGST + SGST math and TDS 194C check" },
    { cmd: "/branch", desc: "Compare multi-branch utilization and revenue", prompt: "Compare Mumbai, Delhi, and Bengaluru branch performance and utilization forecast for this quarter" },
    { cmd: "/handover", desc: "Build an outgoing vs incoming inspection sheet", prompt: "Create a handover and return inspection sheet for MH-02-HV-4589 (Toyota Innova Crysta)" },
    { cmd: "/ops", desc: "Open the 6-tab Enterprise Operations Hub", action: () => openOpsHub("fleet") },
    { cmd: "/audit", desc: "Inspect JSON before/after audit trail & MCP tools", action: () => openAuditDrawer() }
  ];

  const OPS_TABS = [
    ["fleet", "Fleet & Branches"],
    ["bookings", "Bookings & Late Fee"],
    ["customers", "Customers & DPDP"],
    ["money", "GST & FASTag"],
    ["workshop", "Workshop & Damage"],
    ["dashboard", "Owner Command"]
  ];

  const INITIAL_VEHICLES = [
    { plate: "MH-02-HV-4589", model: "Toyota Innova Crysta 2.4 ZX", branch: "Mumbai Airport", status: "rented", odo: 48210, fuel: "72%", alert: "OK" },
    { plate: "MH-01-DK-7712", model: "Maruti Ertiga ZXi+", branch: "Mumbai Airport", status: "available", odo: 31400, fuel: "100%", alert: "PUC due 11d" },
    { plate: "DL-01-TA-9204", model: "Toyota Hyryder Hybrid", branch: "Delhi IGI", status: "available", odo: 19840, fuel: "88%", alert: "OK" },
    { plate: "DL-03-CK-5530", model: "Mahindra XUV700 AX7", branch: "Delhi IGI", status: "in_workshop", odo: 62900, fuel: "40%", alert: "Insurance 6d" },
    { plate: "KA-01-AQ-3318", model: "Honda City ZX CVT", branch: "Bengaluru KIA", status: "reserved", odo: 24510, fuel: "95%", alert: "OK" },
    { plate: "KA-05-MJ-1940", model: "Hyundai Creta SX(O)", branch: "Bengaluru KIA", status: "available", odo: 15280, fuel: "90%", alert: "Permit 18d" }
  ];

  const INITIAL_BOOKINGS = [
    { id: "FLT-2841", customer: "Rohan Kulkarni", plate: "MH-02-HV-4589", branch: "Mumbai Airport", window: "14 Oct 09:00 → 16 Oct 18:00", amount: 14800, status: "picked_up", fastagPosted: false },
    { id: "FLT-2842", customer: "Meridian Logistics Pvt Ltd", plate: "DL-01-TA-9204", branch: "Delhi IGI", window: "16 Oct 06:30 → 18 Oct 22:00", amount: 19250, status: "confirmed", fastagPosted: false },
    { id: "FLT-2843", customer: "Ananya Deshmukh", plate: "KA-01-AQ-3318", branch: "Bengaluru KIA", window: "16 Oct 11:00 → 17 Oct 11:00", amount: 6400, status: "confirmed", fastagPosted: false },
    { id: "FLT-2839", customer: "Vikramaditya Rao", plate: "MH-01-DK-7712", branch: "Mumbai Airport", window: "11 Oct 08:00 → 13 Oct 20:00", amount: 11200, status: "closed", fastagPosted: true }
  ];

  const INITIAL_CUSTOMERS = [
    { id: "C-104", name: "Rohan Kulkarni", phone: "+91 98201 44120", dlExpiry: "2029-08-14", trips: 7, spend: 94200, consent: "Granted", erased: false },
    { id: "C-105", name: "Meridian Logistics Pvt Ltd", phone: "+91 11 4082 7710", dlExpiry: "Corporate Net-30", trips: 24, spend: 412800, consent: "Granted", erased: false },
    { id: "C-106", name: "Ananya Deshmukh", phone: "+91 99001 55391", dlExpiry: "2027-02-09", trips: 3, spend: 28600, consent: "Granted", erased: false }
  ];

  const INITIAL_INVOICES = [
    { number: "FLT/2026-27/00422", booking: "FLT-2839", customer: "Vikramaditya Rao", taxable: 9491.53, gstRate: 18, cgst: 854.24, sgst: 854.24, total: 11200, state: "Locked" },
    { number: "FLT/2026-27/00421", booking: "FLT-2837", customer: "Kite Consulting LLP", taxable: 24000.00, gstRate: 5, cgst: 600.00, sgst: 600.00, total: 25200, state: "Locked" },
    { number: "FLT/2026-27/00420", booking: "FLT-2835", customer: "Sandeep Nair", taxable: 7203.39, gstRate: 18, cgst: 648.31, sgst: 648.31, total: 8500, state: "Locked" }
  ];

  const INITIAL_AUDIT = [
    {
      time: "14 Oct 16:48",
      actor: "Shiva Sharma (owner)",
      action: "invoice.issue",
      target: "FLT/2026-27/00422",
      before: { status: "draft", invoice_no: null },
      after: { status: "locked", invoice_no: "FLT/2026-27/00422", total_paise: 1120000 }
    },
    {
      time: "14 Oct 15:12",
      actor: "Priya Menon (manager)",
      action: "booking.override_rate",
      target: "FLT-2841",
      before: { base_per_day: 4200 },
      after: { base_per_day: 3950, reason: "Corporate repeat customer" }
    }
  ];

  // State
  const state = {
    theme: loadStorage("floatDemo.theme", null) || "light",
    model: loadStorage("floatDemo.model", "claude-sonnet-5-6"),
    harnessOn: true,
    sidebarCollapsed: false,
    threads: loadStorage("floatDemo.threads", []),
    activeThreadId: null,
    attachments: [],
    vehicles: loadStorage("floatDemo.vehicles", INITIAL_VEHICLES),
    bookings: loadStorage("floatDemo.bookings", INITIAL_BOOKINGS),
    customers: loadStorage("floatDemo.customers", INITIAL_CUSTOMERS),
    invoices: loadStorage("floatDemo.invoices", INITIAL_INVOICES),
    audit: loadStorage("floatDemo.audit", INITIAL_AUDIT),
    activeOpsTab: "fleet",
    slashIndex: 0,
    slashMatches: [],

    // Strict AI busy flags (idle popup NEVER opens while any of these are true)
    aiThinking: false,
    aiStreaming: false,
    aiSending: false,
    abortRequested: false,
    activeTimers: [],

    // Idle popup state
    idleTimer: null,
    lastActivityAt: Date.now(),
    buySnoozeUntil: hasCustomIdle ? 0 : Number(loadStorage(SNOOZE_KEY, 0)) || 0,
    buyModalOpen: false,
    lastFocusedEl: null,
    recording: false,
    recognition: null
  };

  // DOM helpers
  const $ = (id) => document.getElementById(id);
  const esc = (s) =>
    String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  function loadStorage(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  function saveStorage(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      /* ignore quota errors in private mode */
    }
  }

  function formatINR(n) {
    const num = Number(n) || 0;
    return "₹" + num.toLocaleString("en-IN", { maximumFractionDigits: 2, minimumFractionDigits: num % 1 ? 2 : 0 });
  }

  // Exact integer-paise half-up rounding to avoid float drift in GST math
  function roundPaise(rupees) {
    return Math.round((Number(rupees) + Number.EPSILON) * 100);
  }

  let toastTimer = null;
  function toast(msg) {
    const el = $("toast");
    if (!el) return;
    el.textContent = msg;
    el.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { el.hidden = true; }, 3200);
  }

  function isAiBusy() {
    return state.aiThinking || state.aiStreaming || state.aiSending;
  }

  function updateStatusChip() {
    const dot = $("status-dot");
    const lbl = $("status-label");
    const sendBtn = $("send-btn");
    const busy = isAiBusy();
    if (dot) dot.classList.toggle("busy", busy);
    if (lbl) {
      if (state.aiThinking) lbl.textContent = "Model thinking…";
      else if (state.aiStreaming) lbl.textContent = "Streaming reply…";
      else if (state.aiSending) lbl.textContent = "Sending…";
      else lbl.textContent = "Local demo · 64 workers";
    }
    if (sendBtn) {
      sendBtn.classList.toggle("streaming", busy);
      sendBtn.setAttribute("aria-label", busy ? "Stop generating" : "Send message");
      if (busy) {
        sendBtn.disabled = false;
      } else {
        sendBtn.disabled = !$("chat-input").value.trim() && state.attachments.length === 0;
      }
    }
  }

  // ── Idle Purchase Popup Logic ──────────────────────────────────────────
  function clearIdleTimer() {
    if (state.idleTimer) {
      clearTimeout(state.idleTimer);
      state.idleTimer = null;
    }
  }

  function scheduleIdlePopup() {
    clearIdleTimer();
    if (state.buyModalOpen) return;
    if (isAiBusy()) return;
    const now = Date.now();
    const sinceActivity = now - state.lastActivityAt;
    const idleRemaining = Math.max(0, IDLE_TIMEOUT_MS - sinceActivity);
    const snoozeRemaining = Math.max(0, state.buySnoozeUntil - now);
    const delay = Math.max(idleRemaining, snoozeRemaining);
    if (delay <= 0) {
      // Never pop synchronously without a fresh check; guard with 1 full idle interval if stale
      state.lastActivityAt = now;
      state.idleTimer = setTimeout(scheduleIdlePopup, IDLE_TIMEOUT_MS);
      return;
    }
    state.idleTimer = setTimeout(() => {
      const checkNow = Date.now();
      const stillActive = checkNow - state.lastActivityAt < IDLE_TIMEOUT_MS - 50;
      const stillSnoozed = checkNow < state.buySnoozeUntil - 50;
      if (state.buyModalOpen || isAiBusy() || document.hidden || stillActive || stillSnoozed) {
        scheduleIdlePopup();
        return;
      }
      openBuyModal();
    }, delay);
  }

  function recordUserActivity() {
    state.lastActivityAt = Date.now();
    if (state.buyModalOpen) return;
    scheduleIdlePopup();
  }

  function openBuyModal() {
    clearIdleTimer();
    if (state.buyModalOpen) return;
    state.lastFocusedEl = document.activeElement;
    state.buyModalOpen = true;
    const scrim = $("buy-scrim");
    const buyLink = $("buy-float-btn");
    if (buyLink) buyLink.setAttribute("href", BUY_MAILTO);
    scrim.hidden = false;
    setTimeout(() => {
      if (buyLink) buyLink.focus();
    }, 30);
  }

  function closeBuyModal() {
    clearIdleTimer();
    const scrim = $("buy-scrim");
    scrim.hidden = true;
    state.buyModalOpen = false;
    const now = Date.now();
    state.lastActivityAt = now;
    state.buySnoozeUntil = now + IDLE_TIMEOUT_MS;
    if (!hasCustomIdle) saveStorage(SNOOZE_KEY, state.buySnoozeUntil);
    if (state.lastFocusedEl && typeof state.lastFocusedEl.focus === "function") {
      try { state.lastFocusedEl.focus(); } catch {}
    }
    scheduleIdlePopup();
  }

  function initIdleWatchers() {
    const events = [
      "mousemove", "mousedown", "pointerdown", "click",
      "keydown", "input", "scroll", "touchstart", "wheel"
    ];
    events.forEach((ev) => {
      window.addEventListener(ev, recordUserActivity, { passive: true, capture: true });
    });
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) clearIdleTimer();
      else scheduleIdlePopup();
    });
    scheduleIdlePopup();
  }

  // ── Theme & Greeting ───────────────────────────────────────────────────
  function applyTheme(theme) {
    state.theme = theme === "dark" ? "dark" : "light";
    document.documentElement.setAttribute("data-theme", state.theme);
    const meta = $("theme-color-meta");
    if (meta) meta.setAttribute("content", state.theme === "dark" ? "#1A1918" : "#FAF9F5");
    saveStorage("floatDemo.theme", state.theme);
  }

  function setGreeting() {
    const h = new Date().getHours();
    const text = h < 12 ? "Good morning, dispatch desk"
      : h < 17 ? "Good afternoon, dispatch desk"
      : "Good evening, dispatch desk";
    const el = $("greeting-title");
    if (el) el.textContent = text;
  }

  // ── Composer Docking ───────────────────────────────────────────────────
  function mountComposer(inThread) {
    const card = $("composer-card");
    const homeSlot = $("composer-home-slot");
    const dockSlot = $("composer-dock-slot");
    const dock = $("composer-dock");
    const empty = $("empty-state");
    const stream = $("thread-stream");
    if (!card || !homeSlot || !dockSlot || !dock) return;
    if (inThread) {
      dockSlot.appendChild(card);
      empty.hidden = true;
      stream.hidden = false;
      dock.hidden = false;
    } else {
      homeSlot.appendChild(card);
      empty.hidden = false;
      stream.hidden = true;
      dock.hidden = true;
    }
  }

  function resizeInput() {
    const inp = $("chat-input");
    inp.style.height = "auto";
    inp.style.height = Math.min(200, Math.max(44, inp.scrollHeight)) + "px";
  }

  // ── Model Picker ───────────────────────────────────────────────────────
  function renderModelMenu() {
    const menu = $("model-menu");
    const active = MODELS.find((m) => m.id === state.model) || MODELS[0];
    $("model-label").textContent = active.label;
    menu.innerHTML = MODELS.map((m) => `
      <button type="button" class="model-option ${m.id === active.id ? "selected" : ""}" role="menuitem" data-model="${esc(m.id)}">
        <strong>${esc(m.label)}</strong>
        <small>${esc(m.desc)}</small>
      </button>
    `).join("");
    menu.querySelectorAll(".model-option").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.model = btn.dataset.model;
        saveStorage("floatDemo.model", state.model);
        menu.hidden = true;
        $("model-btn").setAttribute("aria-expanded", "false");
        renderModelMenu();
        toast("Switched model to " + (MODELS.find((x) => x.id === state.model)?.label || state.model));
      });
    });
  }

  // ── Slash Command Menu ─────────────────────────────────────────────────
  function updateSlashMenu() {
    const val = $("chat-input").value;
    const pop = $("slash-popover");
    if (!val.startsWith("/")) {
      pop.hidden = true;
      state.slashMatches = [];
      return;
    }
    const q = val.trim().toLowerCase();
    const matches = SLASH_COMMANDS.filter((c) => c.cmd.startsWith(q));
    if (!matches.length || val.includes(" ")) {
      pop.hidden = true;
      state.slashMatches = [];
      return;
    }
    state.slashMatches = matches;
    state.slashIndex = Math.min(state.slashIndex, matches.length - 1);
    pop.innerHTML = matches.map((m, idx) => `
      <button type="button" class="slash-item ${idx === state.slashIndex ? "active" : ""}" role="option" data-idx="${idx}">
        <span class="slash-cmd">${esc(m.cmd)}</span>
        <span class="slash-desc">${esc(m.desc)}</span>
      </button>
    `).join("");
    pop.hidden = false;
    pop.querySelectorAll(".slash-item").forEach((btn) => {
      btn.addEventListener("click", () => runSlashCommand(matches[Number(btn.dataset.idx)]));
    });
  }

  function runSlashCommand(item) {
    if (!item) return;
    $("slash-popover").hidden = true;
    $("chat-input").value = "";
    resizeInput();
    if (item.action) {
      item.action();
      updateStatusChip();
      return;
    }
    sendMessage(item.prompt);
  }

  // ── Attachments ────────────────────────────────────────────────────────
  function renderAttachments() {
    const strip = $("attachment-strip");
    if (!state.attachments.length) {
      strip.hidden = true;
      strip.innerHTML = "";
      updateStatusChip();
      return;
    }
    strip.hidden = false;
    strip.innerHTML = state.attachments.map((a, idx) => `
      <span class="att-chip">
        <span>${esc(a.name)}</span>
        <button type="button" class="att-remove" aria-label="Remove ${esc(a.name)}" data-idx="${idx}">×</button>
      </span>
    `).join("");
    strip.querySelectorAll(".att-remove").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.attachments.splice(Number(btn.dataset.idx), 1);
        renderAttachments();
      });
    });
    updateStatusChip();
  }

  // ── Simulated Domain-Accurate Response Engine ──────────────────────────
  function buildSimulatedReply(prompt) {
    const p = prompt.toLowerCase();
    const modelObj = MODELS.find((m) => m.id === state.model) || MODELS[0];
    const isOffline = modelObj.id === "ollama-local";

    if (/fastag|challan|toll|4589/.test(p)) {
      return {
        thinking:
          "Querying local SQLite booking intervals for plate MH-02-HV-4589 around 14 Oct, 16:42 IST. Checked 1 active trip, zero overlaps. Verifying Ledger debit rules and Harness² numeric guardrails.",
        html: `
          <h3>FASTag &amp; e-challan match confirmed</h3>
          <p>Matched <strong>MH-02-HV-4589</strong> (Toyota Innova Crysta 2.4 ZX) at <code>14 Oct, 16:42 IST</code> directly to active booking <code>#FLT-2841</code> — <strong>Rohan Kulkarni</strong> (Mumbai Airport Hub).</p>
          <div class="ai-table-wrap"><table class="data-table">
            <thead><tr><th>Field</th><th>Matched value</th><th class="num">Amount</th></tr></thead>
            <tbody>
              <tr><td>Booking window</td><td>14 Oct 09:00 → 16 Oct 18:00</td><td class="num">₹14,800</td></tr>
              <tr><td>E-challan / Toll recovery</td><td>Mumbai–Pune Expressway Plaza</td><td class="num">₹1,200</td></tr>
              <tr><td><strong>Updated recoverable balance</strong></td><td>Posted to booking ledger</td><td class="num"><strong>₹16,000</strong></td></tr>
            </tbody>
          </table></div>
          <p>You can open the <strong>GST &amp; FASTag</strong> tab in the Enterprise Ops Hub to post this ₹1,200 charge with a before-and-after JSON audit record.</p>
        `,
        actions: [{ label: "Open FASTag matcher", ops: "money" }]
      };
    }

    if (/quote|innova|lonavala|tariff/.test(p)) {
      const base = 4200 * 2;
      const extraKm = 20 * 18;
      const driver = 500 * 2;
      const subtotal = base + extraKm + driver;
      const cgst = roundPaise(subtotal * 0.025) / 100;
      const sgst = cgst;
      const total = subtotal + cgst + sgst;
      return {
        thinking:
          "Running exact integer-paise tariff math (ROUND_HALF_UP): 2 days Innova Crysta @ ₹4,200/day, 500 km included + 20 extra km @ ₹18/km, chauffeur bata ₹500/day × 2. Applying 5% GST (2.5% CGST + 2.5% SGST) under SAC 9966.",
        html: `
          <h3>Instant GST rental quote</h3>
          <p>Itemized tariff for <strong>Toyota Innova Crysta 2.4 ZX</strong> (Mumbai Airport → Lonavala, 2 days, 520 km, chauffeur-driven). Calculated locally with exact decimal rounding.</p>
          <div class="ai-table-wrap"><table class="data-table">
            <thead><tr><th>Line item</th><th>Detail</th><th class="num">Amount</th></tr></thead>
            <tbody>
              <tr><td>Base rental</td><td>2 days × ₹4,200</td><td class="num">${formatINR(base)}</td></tr>
              <tr><td>Extra distance</td><td>20 km × ₹18 (500 km incl.)</td><td class="num">${formatINR(extraKm)}</td></tr>
              <tr><td>Chauffeur allowance</td><td>2 days × ₹500</td><td class="num">${formatINR(driver)}</td></tr>
              <tr><td>Taxable subtotal</td><td>SAC 9966 · intra-state</td><td class="num">${formatINR(subtotal)}</td></tr>
              <tr><td>CGST (2.5%) + SGST (2.5%)</td><td>${formatINR(cgst)} + ${formatINR(sgst)}</td><td class="num">${formatINR(cgst + sgst)}</td></tr>
              <tr><td><strong>Total payable</strong></td><td>Excl. refundable deposit ₹5,000</td><td class="num"><strong>${formatINR(total)}</strong></td></tr>
            </tbody>
          </table></div>
          <p>Ready to send via WhatsApp or lock as a sequential GST invoice once the customer confirms.</p>
        `,
        actions: [{ label: "Open Bookings tab", ops: "bookings" }]
      };
    }

    if (/agreement|contract|kyc|self-drive/.test(p)) {
      return {
        thinking:
          "Checking DPDP Act 2023 Sec 6 consent requirement before drafting contract fields. Aadhaar numbers are excluded by Managed Mode privacy firewall. Attaching odometer, fuel, and deposit terms.",
        html: `
          <h3>Self-drive rental agreement draft · #FLT-2841</h3>
          <p>Prepared for <strong>Rohan Kulkarni</strong> on <strong>MH-02-HV-4589</strong> (Toyota Innova Crysta). Print-ready contract structure with signature blocks and DPDP consent notice.</p>
          <ul>
            <li><strong>Vehicle &amp; handover state:</strong> Odometer 48,210 km, fuel 72%, spare wheel &amp; toolkit checked, FASTag active.</li>
            <li><strong>Commercial terms:</strong> ₹14,800 base booking, ₹5,000 refundable deposit held until 48 h FASTag/challan clearance.</li>
            <li><strong>KYC privacy rule:</strong> Driving licence verified (expiry <code>2029-08-14</code>). No Aadhaar number stored inside Float databases.</li>
            <li><strong>Digital signature:</strong> Captures SHA-256 document digest and timestamp upon customer acceptance.</li>
          </ul>
          <p>Always verify physical driving licence details, odometer reading, and fuel gauge at handover.</p>
        `,
        actions: [{ label: "Open Workshop & Sign", ops: "workshop" }]
      };
    }

    if (/gst|invoice|tds|194c/.test(p)) {
      const taxable = 24000;
      const cgst18 = roundPaise(taxable * 0.09) / 100;
      const tds194c = roundPaise(taxable * 0.02) / 100;
      return {
        thinking:
          "Validating gap-free financial-year invoice series FLT/2026-27/00423. Computing symmetric CGST/SGST splits for 18% (₹2,160 + ₹2,160) and checking TDS u/s 194C (2% company/LLP contractor rate).",
        html: `
          <h3>Immutable GST invoice preview</h3>
          <p>Next gap-free sequence number reserved inside a SQLite <code>BEGIN IMMEDIATE</code> transaction: <code>FLT/2026-27/00423</code>. Once issued, SQLite triggers block updates or deletes—adjustments require a sequential Credit Note (<code>CN/2026-27/...</code>).</p>
          <div class="ai-table-wrap"><table class="data-table">
            <thead><tr><th>Statutory check</th><th>Rule applied</th><th class="num">Amount</th></tr></thead>
            <tbody>
              <tr><td>Taxable value</td><td>Corporate Net-30 charter</td><td class="num">₹24,000</td></tr>
              <tr><td>CGST (9%) + SGST (9%)</td><td>Symmetric split (SAC 9966)</td><td class="num">${formatINR(cgst18 * 2)}</td></tr>
              <tr><td>Gross invoice total</td><td>Section 170 rounded</td><td class="num"><strong>${formatINR(taxable + cgst18 * 2)}</strong></td></tr>
              <tr><td>TDS reference u/s 194C</td><td>2% company / firm deductee</td><td class="num">${formatINR(tds194c)}</td></tr>
            </tbody>
          </table></div>
          <p>Confirm applicable GST slabs and TDS exemptions with your Chartered Accountant before filing.</p>
        `,
        actions: [{ label: "View invoice ledger", ops: "money" }]
      };
    }

    if (/branch|comparison|forecast|utilization|mumbai|delhi|bengaluru/.test(p)) {
      return {
        thinking:
          "Aggregating Q3 utilization, idle hours, and branch-level revenue across Mumbai Airport, Delhi IGI, and Bengaluru KIA hubs. Checking 30-day forward booking density.",
        html: `
          <h3>Multi-branch comparison &amp; Q4 forecast</h3>
          <p><strong>Mumbai Airport</strong> leads both fleet revenue (₹19.4L) and utilization (88%). <strong>Bengaluru KIA</strong> shows the fastest turnaround (16 min avg wash-bay time), while <strong>Delhi IGI</strong> has 1 workshop vehicle (<code>DL-03-CK-5530</code>) creating a minor peak-day gap.</p>
          <div class="ai-chart-card">
            <div class="ai-chart-title">Quarterly hub revenue (₹ Lakhs)</div>
            ${renderBranchBarChart([
              { label: "Mumbai Airport", value: 19.4, lead: true },
              { label: "Delhi IGI", value: 13.8, lead: false },
              { label: "Bengaluru KIA", value: 9.6, lead: false }
            ])}
          </div>
          <p>Forecast recommendation: transfer 2 idle sedans from Bengaluru to Delhi ahead of the upcoming corporate summit window.</p>
        `,
        actions: [{ label: "Open Owner Command", ops: "dashboard" }]
      };
    }

    if (/handover|inspection|checklist|damage/.test(p)) {
      return {
        thinking:
          "Building side-by-side outgoing versus incoming checklist for MH-02-HV-4589. Stripping EXIF/GPS metadata from attached inspection photos automatically.",
        html: `
          <h3>Handover &amp; return checklist · MH-02-HV-4589</h3>
          <div class="ai-table-wrap"><table class="data-table">
            <thead><tr><th>Checkpoint</th><th>Outgoing</th><th>Return check</th></tr></thead>
            <tbody>
              <tr><td>Odometer reading</td><td>48,210 km</td><td>Pending return</td></tr>
              <tr><td>Fuel level</td><td>72% (6/8 bars)</td><td>Match or ₹110/L refill</td></tr>
              <tr><td>Body, glass &amp; tyres</td><td>Clean · no fresh scuffs</td><td>Compare 4-corner photos</td></tr>
              <tr><td>Spare wheel &amp; toolkit</td><td>Present &amp; sealed</td><td>Verify on arrival</td></tr>
              <tr><td>FASTag balance</td><td>₹1,840 active</td><td>Reconcile T+48 h logs</td></tr>
            </tbody>
          </table></div>
        `,
        actions: [{ label: "Open Workshop & Damage", ops: "workshop" }]
      };
    }

    return {
      thinking:
        `Processing request locally via ${modelObj.label}. Harness² text-only guardrails (${state.harnessOn ? "active" : "paused"}) scanned prompt for API keys and Aadhaar numbers: 0 sensitive tokens detected.`,
      html: `
        <p>${isOffline ? "<strong>Running 100% offline via Ollama.</strong> " : ""}Here is how <strong>Float Enterprise Max</strong> handles that workflow locally on your counter hub:</p>
        <ul>
          <li><strong>Zero per-seat tax:</strong> Unlimited dispatch, wash-bay, and accounting workers connect over your Branch LAN server (64 worker threads, 256 queue slots).</li>
          <li><strong>Exact ledger safety:</strong> All tariff, GST, and late-return figures use decimal rounding inside SQLite with trigger-locked sequential invoices.</li>
          <li><strong>Full auditability:</strong> Every sensitive rate override, DPDP erasure, or FASTag post records a JSON before-and-after diff.</li>
        </ul>
        <p>Try asking for an <strong>instant quote</strong>, <strong>FASTag match</strong>, <strong>rental agreement</strong>, <strong>GST invoice</strong>, or <strong>branch comparison</strong>—or open the <strong>Enterprise Ops Hub</strong> to edit live demo data.</p>
      `,
      actions: [{ label: "Open Enterprise Ops Hub", ops: "fleet" }]
    };
  }

  function renderBranchBarChart(items) {
    const max = Math.max(...items.map((x) => x.value), 1);
    const barW = 520;
    const trackX = 128;
    const trackW = 312;
    const rows = items.map((item, i) => {
      const y = 14 + i * 38;
      const w = Math.max(12, Math.round((item.value / max) * trackW));
      const fill = item.lead ? "var(--accent)" : "var(--ink-muted)";
      const op = item.lead ? "1" : "0.35";
      return `
        <text x="0" y="${y + 15}" fill="var(--ink-secondary)" font-size="12">${esc(item.label)}</text>
        <rect x="${trackX}" y="${y + 2}" width="${trackW}" height="18" rx="4" fill="var(--surface-raised)"></rect>
        <rect x="${trackX}" y="${y + 2}" width="${w}" height="18" rx="4" fill="${fill}" fill-opacity="${op}"></rect>
        <text x="${barW - 4}" y="${y + 15}" fill="var(--ink)" font-size="12" font-family="var(--font-mono)" text-anchor="end">₹${item.value.toFixed(1)}L</text>
      `;
    }).join("");
    return `<svg viewBox="0 0 ${barW} ${items.length * 38 + 14}" width="100%" role="img" aria-label="Quarterly revenue by branch">${rows}</svg>`;
  }

  // ── Threads & Streaming ────────────────────────────────────────────────
  function getActiveThread() {
    return state.threads.find((t) => t.id === state.activeThreadId) || null;
  }

  function renderRecents() {
    const list = $("recent-list");
    if (!state.threads.length) {
      list.innerHTML = `<div class="recent-empty">No recent chats yet</div>`;
      return;
    }
    list.innerHTML = state.threads.map((t) => `
      <div class="recent-item ${t.id === state.activeThreadId ? "active" : ""}" role="listitem">
        <button type="button" class="recent-open" data-tid="${esc(t.id)}">${esc(t.title)}</button>
        <button type="button" class="recent-del" data-del="${esc(t.id)}" aria-label="Delete chat">×</button>
      </div>
    `).join("");
    list.querySelectorAll(".recent-open").forEach((btn) => {
      btn.addEventListener("click", () => openThread(btn.dataset.tid));
    });
    list.querySelectorAll(".recent-del").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        const id = btn.dataset.del;
        state.threads = state.threads.filter((t) => t.id !== id);
        saveStorage("floatDemo.threads", state.threads);
        if (state.activeThreadId === id) startNewChat();
        else renderRecents();
      });
    });
  }

  function startNewChat() {
    abortGeneration();
    state.activeThreadId = null;
    $("topbar-title").textContent = "New chat";
    $("thread-inner").innerHTML = "";
    mountComposer(false);
    renderRecents();
    updateStatusChip();
    $("chat-input").focus();
    closeMobileSidebar();
    scheduleIdlePopup();
  }

  function openThread(id) {
    abortGeneration();
    const thread = state.threads.find((t) => t.id === id);
    if (!thread) return;
    state.activeThreadId = id;
    $("topbar-title").textContent = thread.title;
    mountComposer(true);
    renderThreadMessages(thread);
    renderRecents();
    closeMobileSidebar();
    scheduleIdlePopup();
  }

  function renderThreadMessages(thread) {
    const inner = $("thread-inner");
    inner.innerHTML = "";
    thread.messages.forEach((m) => {
      if (m.role === "user") {
        appendUserNode(m.text);
      } else {
        const node = appendAiNode(m.modelLabel, m.thinking, m.html, m.actions || [], false);
        node.querySelector(".ai-prose").innerHTML = m.html;
      }
    });
    scrollStageToBottom();
  }

  function appendUserNode(text) {
    const wrap = document.createElement("div");
    wrap.className = "turn-user";
    const bubble = document.createElement("div");
    bubble.className = "user-bubble";
    bubble.textContent = text;
    wrap.appendChild(bubble);
    $("thread-inner").appendChild(wrap);
    return wrap;
  }

  function appendAiNode(modelLabel, thinkingText, fullHtml, actions, streaming) {
    const wrap = document.createElement("div");
    wrap.className = "turn-ai";

    const meta = document.createElement("div");
    meta.className = "ai-meta";
    meta.innerHTML = `<span class="ai-badge">Float Enterprise Max</span><span>·</span><span>${esc(modelLabel)}</span>${state.harnessOn ? `<span>·</span><span>Harness² checked</span>` : ""}`;
    wrap.appendChild(meta);

    if (thinkingText) {
      const box = document.createElement("div");
      box.className = "thinking-box";
      box.innerHTML = `
        <button type="button" class="thinking-toggle" aria-expanded="${streaming ? "true" : "false"}">
          <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 18 6-6-6-6"/></svg>
          <span>${streaming ? "Thinking…" : "Thought process"}</span>
        </button>
        <div class="thinking-body" ${streaming ? "" : "hidden"}>${esc(thinkingText)}</div>
      `;
      const tgl = box.querySelector(".thinking-toggle");
      const body = box.querySelector(".thinking-body");
      tgl.addEventListener("click", () => {
        const open = body.hidden;
        body.hidden = !open;
        tgl.setAttribute("aria-expanded", String(open));
      });
      wrap.appendChild(box);
    }

    const prose = document.createElement("div");
    prose.className = "ai-prose";
    wrap.appendChild(prose);

    if (actions && actions.length) {
      const bar = document.createElement("div");
      bar.className = "ai-actions";
      bar.hidden = streaming;
      actions.forEach((act) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "ai-action-btn";
        btn.textContent = act.label;
        btn.addEventListener("click", () => {
          if (act.ops) openOpsHub(act.ops);
        });
        bar.appendChild(btn);
      });
      const copyBtn = document.createElement("button");
      copyBtn.type = "button";
      copyBtn.className = "ai-action-btn";
      copyBtn.textContent = "Copy";
      copyBtn.addEventListener("click", () => {
        navigator.clipboard?.writeText(prose.innerText || "").then(
          () => toast("Copied reply"),
          () => toast("Copy failed — select text manually")
        );
      });
      bar.appendChild(copyBtn);
      wrap.appendChild(bar);
    }

    $("thread-inner").appendChild(wrap);
    return wrap;
  }

  function scrollStageToBottom() {
    const sc = $("stage-scroll");
    sc.scrollTop = sc.scrollHeight;
  }

  function abortGeneration() {
    if (!isAiBusy()) return;
    state.abortRequested = true;
    state.activeTimers.forEach((t) => clearTimeout(t));
    state.activeTimers = [];
    const lastTurn = $("thread-inner")?.lastElementChild;
    if (lastTurn && lastTurn.classList.contains("turn-ai")) {
      const tglLabel = lastTurn.querySelector(".thinking-toggle span");
      if (tglLabel && tglLabel.textContent === "Thinking…") tglLabel.textContent = "Thought process (stopped)";
      const tbody = lastTurn.querySelector(".thinking-body");
      if (tbody) tbody.hidden = true;
      const status = lastTurn.querySelector(".thinking-status");
      if (status) {
        status.innerHTML = `<span style="color:var(--ink-muted);">Response stopped by operator.</span>`;
      }
      const bar = lastTurn.querySelector(".ai-actions");
      if (bar) bar.hidden = false;
    }
    state.aiThinking = false;
    state.aiStreaming = false;
    state.aiSending = false;
    state.lastActivityAt = Date.now();
    updateStatusChip();
    scheduleIdlePopup();
  }

  function sendMessage(forcedText) {
    if (isAiBusy()) {
      abortGeneration();
      toast("Stopped generation");
      return;
    }
    const input = $("chat-input");
    const raw = forcedText !== undefined ? forcedText : input.value;
    const text = raw.trim();
    if (!text && !state.attachments.length) return;

    // Reset idle timer & lock it off while AI sends/thinks/streams
    clearIdleTimer();
    state.aiSending = true;
    state.abortRequested = false;
    updateStatusChip();

    const attSuffix = state.attachments.length
      ? "\n[Attached: " + state.attachments.map((a) => a.name).join(", ") + "]"
      : "";
    const fullUserText = (text || "Analyze attached file") + attSuffix;
    input.value = "";
    resizeInput();
    state.attachments = [];
    renderAttachments();
    $("slash-popover").hidden = true;

    let thread = getActiveThread();
    if (!thread) {
      thread = {
        id: "t-" + Date.now(),
        title: (text || "Fleet analysis").slice(0, 42),
        messages: []
      };
      state.threads.unshift(thread);
      state.activeThreadId = thread.id;
      $("topbar-title").textContent = thread.title;
      mountComposer(true);
    }

    thread.messages.push({ role: "user", text: fullUserText });
    saveStorage("floatDemo.threads", state.threads);
    renderRecents();
    appendUserNode(fullUserText);
    scrollStageToBottom();

    const modelObj = MODELS.find((m) => m.id === state.model) || MODELS[0];
    const reply = buildSimulatedReply(fullUserText);
    const aiNode = appendAiNode(modelObj.label, reply.thinking, reply.html, reply.actions, true);
    const statusLine = document.createElement("div");
    statusLine.className = "thinking-status";
    statusLine.innerHTML = `<span class="spinner" aria-hidden="true"></span><span>Preparing local response…</span>`;
    const prose = aiNode.querySelector(".ai-prose");
    prose.appendChild(statusLine);
    scrollStageToBottom();

    // Transition: sending -> thinking -> streaming -> idle
    const t1 = setTimeout(() => {
      if (state.abortRequested) return;
      state.aiSending = false;
      state.aiThinking = true;
      updateStatusChip();

      const t2 = setTimeout(() => {
        if (state.abortRequested) return;
        state.aiThinking = false;
        state.aiStreaming = true;
        updateStatusChip();

        // Collapse thinking box neatly as streaming starts
        const tgl = aiNode.querySelector(".thinking-toggle");
        const tbody = aiNode.querySelector(".thinking-body");
        if (tgl && tbody) {
          tgl.querySelector("span").textContent = "Thought process";
          tbody.hidden = true;
          tgl.setAttribute("aria-expanded", "false");
        }

        // Stream HTML blocks incrementally so tables/charts stay crisp & never tear
        const temp = document.createElement("div");
        temp.innerHTML = reply.html;
        const blocks = Array.from(temp.childNodes).filter(
          (n) => n.nodeType === 1 || (n.nodeType === 3 && n.textContent.trim())
        );
        prose.innerHTML = "";
        let idx = 0;

        function pumpNextBlock() {
          if (state.abortRequested) return;
          if (idx >= blocks.length) {
            const bar = aiNode.querySelector(".ai-actions");
            if (bar) bar.hidden = false;
            thread.messages.push({
              role: "ai",
              modelLabel: modelObj.label,
              thinking: reply.thinking,
              html: reply.html,
              actions: reply.actions
            });
            saveStorage("floatDemo.threads", state.threads);
            state.aiStreaming = false;
            state.lastActivityAt = Date.now();
            updateStatusChip();
            scrollStageToBottom();
            // AI is completely done — start fresh 4-minute idle countdown
            scheduleIdlePopup();
            return;
          }
          const block = blocks[idx++];
          prose.appendChild(block.cloneNode(true));
          scrollStageToBottom();
          const tNext = setTimeout(pumpNextBlock, 260);
          state.activeTimers.push(tNext);
        }

        pumpNextBlock();
      }, 950);
      state.activeTimers.push(t2);
    }, 280);
    state.activeTimers.push(t1);
  }

  // ── Voice Dictation (Web Speech API, graceful fallback) ────────────────
  function toggleDictation() {
    const btn = $("mic-btn");
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) {
      toast("Voice dictation requires Chrome, Edge, or Safari");
      return;
    }
    if (state.recording && state.recognition) {
      state.recognition.stop();
      return;
    }
    const rec = new SR();
    rec.lang = "en-IN";
    rec.interimResults = false;
    state.recognition = rec;
    state.recording = true;
    btn.classList.add("recording");
    rec.onresult = (e) => {
      const txt = e.results?.[0]?.[0]?.transcript || "";
      if (txt) {
        const inp = $("chat-input");
        inp.value = (inp.value ? inp.value + " " : "") + txt;
        resizeInput();
        updateStatusChip();
      }
    };
    rec.onerror = () => toast("Could not capture microphone audio");
    rec.onend = () => {
      state.recording = false;
      btn.classList.remove("recording");
    };
    rec.start();
  }

  // ── 6-Tab Enterprise Operations Hub ────────────────────────────────────
  function openOpsHub(tab) {
    state.activeOpsTab = tab || state.activeOpsTab || "fleet";
    $("ops-scrim").hidden = false;
    renderOpsTabs();
    renderOpsBody();
  }

  function closeOpsHub() {
    $("ops-scrim").hidden = true;
  }

  function renderOpsTabs() {
    const wrap = $("ops-tabs");
    wrap.innerHTML = OPS_TABS.map(([id, label]) => `
      <button type="button" class="tab-btn ${id === state.activeOpsTab ? "active" : ""}" role="tab" aria-selected="${id === state.activeOpsTab}" data-tab="${id}">${esc(label)}</button>
    `).join("");
    wrap.querySelectorAll(".tab-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.activeOpsTab = btn.dataset.tab;
        renderOpsTabs();
        renderOpsBody();
      });
    });
  }

  function addAudit(action, target, before, after) {
    state.audit.unshift({
      time: new Date().toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" }),
      actor: "Demo Owner (owner)",
      action,
      target,
      before,
      after
    });
    saveStorage("floatDemo.audit", state.audit);
  }

  function renderOpsBody() {
    const body = $("ops-body");
    const tab = state.activeOpsTab;

    if (tab === "fleet") {
      const alertCount = state.vehicles.filter((v) => v.alert !== "OK").length;
      $("ops-alert-count").textContent = `${alertCount} ${alertCount === 1 ? "alert" : "alerts"}`;
      body.innerHTML = `
        <div class="ops-toolbar">
          <h3>Fleet master (${state.vehicles.length} demo vehicles · Unlimited capacity)</h3>
          <span class="meta-tag">${alertCount} compliance ${alertCount === 1 ? "alert" : "alerts"}</span>
        </div>
        <div class="ai-table-wrap"><table class="data-table">
          <thead><tr><th>Plate</th><th>Model</th><th>Branch</th><th>Status</th><th class="num">Odometer</th><th>Fuel</th><th>Compliance</th></tr></thead>
          <tbody>
            ${state.vehicles.map((v) => {
              const cls = v.status === "available" ? "ok" : v.status === "in_workshop" ? "danger" : v.status === "rented" ? "neutral" : "warn";
              const aCls = v.alert === "OK" ? "ok" : "warn";
              return `<tr>
                <td class="mono">${esc(v.plate)}</td>
                <td>${esc(v.model)}</td>
                <td>${esc(v.branch)}</td>
                <td><span class="pill ${cls}">${esc(v.status.replace("_", " "))}</span></td>
                <td class="num">${v.odo.toLocaleString("en-IN")} km</td>
                <td class="tabular">${esc(v.fuel)}</td>
                <td><span class="pill ${aCls}">${esc(v.alert)}</span></td>
              </tr>`;
            }).join("")}
          </tbody>
        </table></div>
        <form class="form-grid" id="add-vehicle-form">
          <div class="field-group"><label for="v-plate">Registration plate</label><input id="v-plate" class="input-field mono" placeholder="MH-04-KT-2210" required /></div>
          <div class="field-group"><label for="v-model">Vehicle model</label><input id="v-model" class="input-field" placeholder="Toyota Rumion V" required /></div>
          <div class="field-group"><label for="v-branch">Branch hub</label>
            <select id="v-branch" class="input-field">
              <option>Mumbai Airport</option><option>Delhi IGI</option><option>Bengaluru KIA</option>
            </select>
          </div>
          <div class="field-group" style="justify-content:flex-end;">
            <button type="submit" class="btn-sm primary">Add vehicle</button>
          </div>
        </form>
      `;
      $("add-vehicle-form").addEventListener("submit", (e) => {
        e.preventDefault();
        const plate = $("v-plate").value.trim().toUpperCase();
        const model = $("v-model").value.trim();
        const branch = $("v-branch").value;
        if (!plate || !model) return;
        state.vehicles.unshift({ plate, model, branch, status: "available", odo: 0, fuel: "100%", alert: "OK" });
        saveStorage("floatDemo.vehicles", state.vehicles);
        addAudit("fleet.create", plate, null, { plate, model, branch });
        toast(`Added ${plate} to ${branch}`);
        renderOpsBody();
      });
      return;
    }

    if (tab === "bookings") {
      body.innerHTML = `
        <div class="ops-toolbar"><h3>Active bookings</h3><span class="meta-tag">Interval overlap engine active</span></div>
        <div class="ai-table-wrap"><table class="data-table">
          <thead><tr><th>Booking</th><th>Customer</th><th>Plate</th><th>Window</th><th class="num">Total</th><th>Status</th></tr></thead>
          <tbody>
            ${state.bookings.map((b) => `<tr>
              <td class="mono">${esc(b.id)}</td>
              <td>${esc(b.customer)}</td>
              <td class="mono">${esc(b.plate)}</td>
              <td>${esc(b.window)}</td>
              <td class="num">${formatINR(b.amount)}</td>
              <td><span class="pill ${b.status === "closed" ? "ok" : b.status === "picked_up" ? "warn" : "neutral"}">${esc(b.status.replace("_", " "))}</span></td>
            </tr>`).join("")}
          </tbody>
        </table></div>
        <div class="ops-toolbar"><h3>Late return &amp; GST fee calculator (exact paise)</h3></div>
        <div class="form-grid">
          <div class="field-group"><label for="late-hours">Late hours</label><input id="late-hours" class="input-field tabular" type="number" min="0" value="3" /></div>
          <div class="field-group"><label for="late-rate">Hourly rate (₹)</label><input id="late-rate" class="input-field tabular" type="number" min="0" value="450" /></div>
          <div class="field-group"><label for="late-gst">GST slab (%)</label>
            <select id="late-gst" class="input-field"><option value="5">5%</option><option value="18" selected>18%</option></select>
          </div>
          <div class="field-group" style="justify-content:flex-end;"><button type="button" id="calc-late-btn" class="btn-sm primary">Compute</button></div>
        </div>
        <div class="ops-result-banner" id="late-result">Late charge: <strong>₹1,593</strong> (Base ₹1,350 · CGST ₹121.50 · SGST ₹121.50)</div>
      `;
      const computeLate = () => {
        const hrs = Math.max(0, Number($("late-hours").value) || 0);
        const rate = Math.max(0, Number($("late-rate").value) || 0);
        const gst = Number($("late-gst").value) || 18;
        const base = roundPaise(hrs * rate) / 100;
        const half = roundPaise(base * (gst / 2) / 100) / 100;
        const total = roundPaise(base + half + half) / 100;
        $("late-result").innerHTML =
          `Late charge: <strong>${formatINR(total)}</strong> (Base ${formatINR(base)} · CGST ${formatINR(half)} · SGST ${formatINR(half)})`;
      };
      $("calc-late-btn").addEventListener("click", computeLate);
      return;
    }

    if (tab === "customers") {
      body.innerHTML = `
        <div class="ops-toolbar"><h3>Customer CRM &amp; DPDP Act 2023</h3><span class="meta-tag">Sec 6 · Sec 11 Export · Sec 12 Erasure</span></div>
        <div class="ai-table-wrap"><table class="data-table">
          <thead><tr><th>ID</th><th>Customer</th><th>Phone</th><th>DL expiry</th><th class="num">Trips</th><th class="num">Spend</th><th>DPDP actions</th></tr></thead>
          <tbody>
            ${state.customers.map((c) => `<tr>
              <td class="mono">${esc(c.id)}</td>
              <td>${esc(c.erased ? "Anonymized Record" : c.name)}</td>
              <td class="mono">${esc(c.erased ? "REDACTED" : c.phone)}</td>
              <td>${esc(c.dlExpiry)}</td>
              <td class="num">${c.trips}</td>
              <td class="num">${formatINR(c.spend)}</td>
              <td>
                <button type="button" class="btn-sm" data-dpdp-export="${esc(c.id)}">Export JSON</button>
                <button type="button" class="btn-sm" data-dpdp-erase="${esc(c.id)}" ${c.erased ? "disabled" : ""}>${c.erased ? "Erased" : "Erase PII"}</button>
              </td>
            </tr>`).join("")}
          </tbody>
        </table></div>
        <pre class="json-box" id="dpdp-preview" hidden></pre>
      `;
      body.querySelectorAll("[data-dpdp-export]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const c = state.customers.find((x) => x.id === btn.dataset.dpdpExport);
          if (!c) return;
          const box = $("dpdp-preview");
          box.textContent = JSON.stringify({ statute: "India DPDP Act 2023 Sec 11", customer: c, gst_retention: "72 months immutable" }, null, 2);
          box.hidden = false;
        });
      });
      body.querySelectorAll("[data-dpdp-erase]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const c = state.customers.find((x) => x.id === btn.dataset.dpdpErase);
          if (!c || c.erased) return;
          const before = { name: c.name, phone: c.phone };
          c.erased = true;
          saveStorage("floatDemo.customers", state.customers);
          addAudit("dpdp.erase_pii", c.id, before, { name: "Anonymized Record", phone: "REDACTED", invoices_kept: true });
          toast(`Anonymized PII for ${c.id} (GST ledger preserved)`);
          renderOpsBody();
        });
      });
      return;
    }

    if (tab === "money") {
      const b2841 = state.bookings.find((b) => b.id === "FLT-2841");
      body.innerHTML = `
        <div class="ops-toolbar"><h3>1-second FASTag &amp; e-challan matcher</h3></div>
        <div class="ops-result-banner">
          <div>
            <strong>MH-02-HV-4589</strong> · 14 Oct, 16:42 IST → Matched <code>#FLT-2841</code> (Rohan Kulkarni) · <strong>₹1,200</strong>
          </div>
          <button type="button" class="btn-sm primary" id="post-fastag-btn" ${b2841?.fastagPosted ? "disabled" : ""}>
            ${b2841?.fastagPosted ? "Posted to ledger" : "Post ₹1,200 to ledger"}
          </button>
        </div>
        <div class="ops-toolbar"><h3>Immutable sequential GST invoices</h3><span class="meta-tag">Locked by SQLite triggers</span></div>
        <div class="ai-table-wrap"><table class="data-table">
          <thead><tr><th>Invoice</th><th>Booking</th><th>Customer</th><th class="num">Taxable</th><th class="num">CGST</th><th class="num">SGST</th><th class="num">Total</th><th>State</th></tr></thead>
          <tbody>
            ${state.invoices.map((inv) => `<tr>
              <td class="mono">${esc(inv.number)}</td>
              <td class="mono">${esc(inv.booking)}</td>
              <td>${esc(inv.customer)}</td>
              <td class="num">${formatINR(inv.taxable)}</td>
              <td class="num">${formatINR(inv.cgst)}</td>
              <td class="num">${formatINR(inv.sgst)}</td>
              <td class="num"><strong>${formatINR(inv.total)}</strong></td>
              <td><span class="pill ok">${esc(inv.state)}</span></td>
            </tr>`).join("")}
          </tbody>
        </table></div>
      `;
      $("post-fastag-btn").addEventListener("click", () => {
        if (!b2841 || b2841.fastagPosted) return;
        const before = { amount: b2841.amount };
        b2841.amount += 1200;
        b2841.fastagPosted = true;
        saveStorage("floatDemo.bookings", state.bookings);
        addAudit("fastag.post_recovery", "FLT-2841", before, { amount: b2841.amount, challan: 1200 });
        toast("Posted ₹1,200 e-challan to #FLT-2841");
        renderOpsBody();
      });
      return;
    }

    if (tab === "workshop") {
      body.innerHTML = `
        <div class="ops-toolbar"><h3>Active workshop job card</h3><span class="meta-tag">DL-03-CK-5530 · Delhi IGI</span></div>
        <div class="ai-table-wrap"><table class="data-table">
          <thead><tr><th>Item</th><th>Part / labour</th><th class="num">Estimate</th><th>Deposit impact</th></tr></thead>
          <tbody>
            <tr><td>Rear bumper repaint</td><td>Bodyshop + clear coat</td><td class="num">₹4,800</td><td>Deductible from deposit</td></tr>
            <tr><td>60,000 km service</td><td>Scheduled maintenance</td><td class="num">₹7,900</td><td>Fleet expense</td></tr>
            <tr><td><strong>Total job card</strong></td><td>Assigned: Star Auto Care</td><td class="num"><strong>₹12,700</strong></td><td>SHA-256 signed</td></tr>
          </tbody>
        </table></div>
      `;
      return;
    }

    // Owner command dashboard
    body.innerHTML = `
      <div class="kpi-grid">
        <div class="kpi-card"><div class="kpi-label">Fleet utilization</div><div class="kpi-val">84%</div><div class="kpi-delta">+6% vs last quarter</div></div>
        <div class="kpi-card"><div class="kpi-label">Quarterly revenue</div><div class="kpi-val">₹42.8L</div><div class="kpi-delta">Across 3 active hubs</div></div>
        <div class="kpi-card"><div class="kpi-label">Wash-bay turnaround</div><div class="kpi-val">18 min</div><div class="kpi-delta">4 min faster vs baseline</div></div>
        <div class="kpi-card"><div class="kpi-label">Per-seat fee</div><div class="kpi-val">₹0</div><div class="kpi-delta">Unlimited workers forever</div></div>
      </div>
      <div class="ai-chart-card">
        <div class="ai-chart-title">Hub revenue comparison (₹ Lakhs)</div>
        ${renderBranchBarChart([
          { label: "Mumbai Airport", value: 19.4, lead: true },
          { label: "Delhi IGI", value: 13.8, lead: false },
          { label: "Bengaluru KIA", value: 9.6, lead: false }
        ])}
      </div>
    `;
  }

  // ── Audit Drawer ───────────────────────────────────────────────────────
  function openAuditDrawer() {
    $("drawer-scrim").hidden = false;
    $("audit-drawer").hidden = false;
    const body = $("audit-drawer-body");
    body.innerHTML = `
      <p style="margin:0;color:var(--ink-secondary);font-size:13px;">Every rate override, DPDP action, and FASTag recovery writes a JSON before-and-after diff. Enterprise Max also enables Model Context Protocol (MCP) connections for GPS telematics and ERP sync.</p>
      ${state.audit.map((a) => `
        <div class="kpi-card">
          <div class="ops-toolbar" style="margin-bottom:8px;">
            <strong style="font-size:13px;">${esc(a.action)}</strong>
            <span class="mono" style="font-size:11.5px;color:var(--ink-muted);">${esc(a.time)}</span>
          </div>
          <div style="font-size:12px;color:var(--ink-secondary);margin-bottom:8px;">${esc(a.actor)} · <code>${esc(a.target)}</code></div>
          <pre class="json-box">${esc(JSON.stringify({ before: a.before, after: a.after }, null, 2))}</pre>
        </div>
      `).join("")}
    `;
  }

  function closeAuditDrawer() {
    $("drawer-scrim").hidden = true;
    $("audit-drawer").hidden = true;
  }

  // ── Sidebar Toggle ─────────────────────────────────────────────────────
  function syncSidebarAria() {
    const isMobile = window.matchMedia("(max-width: 860px)").matches;
    const expanded = isMobile
      ? $("sidebar").classList.contains("mobile-open")
      : !state.sidebarCollapsed;
    $("sidebar-toggle").setAttribute("aria-expanded", String(expanded));
  }

  function toggleSidebar() {
    const isMobile = window.matchMedia("(max-width: 860px)").matches;
    const sidebar = $("sidebar");
    const shell = $("shell");
    if (isMobile) {
      const open = !sidebar.classList.contains("mobile-open");
      sidebar.classList.toggle("mobile-open", open);
      $("sidebar-scrim").hidden = !open;
    } else {
      state.sidebarCollapsed = !state.sidebarCollapsed;
      shell.classList.toggle("sidebar-collapsed", state.sidebarCollapsed);
    }
    syncSidebarAria();
  }

  function closeMobileSidebar() {
    $("sidebar").classList.remove("mobile-open");
    $("sidebar-scrim").hidden = true;
    syncSidebarAria();
  }

  // ── Boot & Event Wiring ────────────────────────────────────────────────
  function init() {
    applyTheme(state.theme);
    setGreeting();
    renderModelMenu();
    renderRecents();
    updateStatusChip();

    const alertCount = state.vehicles.filter((v) => v.alert !== "OK").length;
    $("ops-alert-count").textContent = `${alertCount} ${alertCount === 1 ? "alert" : "alerts"}`;

    $("buy-float-btn").setAttribute("href", BUY_MAILTO);
    $("buy-float-btn").addEventListener("click", () => {
      // Allow browser mailto redirect while cleanly resetting modal
      toast("Opening email draft to info.novaforge.2026@gmail.com");
      setTimeout(() => closeBuyModal(), 250);
    });
    $("not-now-btn").addEventListener("click", closeBuyModal);
    $("buy-scrim").addEventListener("click", (e) => {
      if (e.target === $("buy-scrim")) closeBuyModal();
    });

    $("open-buy-modal-link").addEventListener("click", openBuyModal);
    $("theme-toggle").addEventListener("click", () => applyTheme(state.theme === "dark" ? "light" : "dark"));
    $("sidebar-toggle").addEventListener("click", toggleSidebar);
    $("sidebar-close-mobile").addEventListener("click", closeMobileSidebar);
    $("sidebar-scrim").addEventListener("click", closeMobileSidebar);
    $("brand-home").addEventListener("click", (e) => { e.preventDefault(); startNewChat(); });
    $("new-chat-btn").addEventListener("click", startNewChat);
    $("topbar-ops-btn").addEventListener("click", () => openOpsHub("fleet"));
    $("ops-close").addEventListener("click", closeOpsHub);
    $("ops-scrim").addEventListener("click", (e) => { if (e.target === $("ops-scrim")) closeOpsHub(); });
    $("open-audit-drawer").addEventListener("click", () => { closeMobileSidebar(); openAuditDrawer(); });
    $("drawer-close").addEventListener("click", closeAuditDrawer);
    $("drawer-scrim").addEventListener("click", closeAuditDrawer);

    document.querySelectorAll("[data-open-ops]").forEach((btn) => {
      btn.addEventListener("click", () => {
        closeMobileSidebar();
        openOpsHub(btn.dataset.openOps);
      });
    });

    document.querySelectorAll(".suggestion-chip").forEach((chip) => {
      chip.addEventListener("click", () => sendMessage(chip.dataset.prompt));
    });

    $("harness-toggle").addEventListener("click", () => {
      state.harnessOn = !state.harnessOn;
      $("harness-toggle").setAttribute("aria-pressed", String(state.harnessOn));
      toast(state.harnessOn ? "Harness² verification enabled" : "Harness² verification paused");
    });

    $("slash-btn").addEventListener("click", () => {
      const inp = $("chat-input");
      inp.value = "/";
      inp.focus();
      updateSlashMenu();
    });

    $("attach-btn").addEventListener("click", () => $("file-input").click());
    $("file-input").addEventListener("change", (e) => {
      Array.from(e.target.files || []).forEach((f) => state.attachments.push({ name: f.name, size: f.size }));
      e.target.value = "";
      renderAttachments();
    });

    $("model-btn").addEventListener("click", (e) => {
      e.stopPropagation();
      const menu = $("model-menu");
      const open = menu.hidden;
      menu.hidden = !open;
      $("model-btn").setAttribute("aria-expanded", String(open));
    });
    document.addEventListener("click", () => {
      $("model-menu").hidden = true;
      $("model-btn").setAttribute("aria-expanded", "false");
    });

    $("mic-btn").addEventListener("click", toggleDictation);
    $("send-btn").addEventListener("click", () => sendMessage());

    const input = $("chat-input");
    input.addEventListener("input", () => {
      resizeInput();
      updateSlashMenu();
      updateStatusChip();
    });
    input.addEventListener("keydown", (e) => {
      const pop = $("slash-popover");
      if (!pop.hidden && state.slashMatches.length) {
        if (e.key === "ArrowDown") {
          e.preventDefault();
          state.slashIndex = (state.slashIndex + 1) % state.slashMatches.length;
          updateSlashMenu();
          return;
        }
        if (e.key === "ArrowUp") {
          e.preventDefault();
          state.slashIndex = (state.slashIndex - 1 + state.slashMatches.length) % state.slashMatches.length;
          updateSlashMenu();
          return;
        }
        if (e.key === "Enter" || e.key === "Tab") {
          e.preventDefault();
          runSlashCommand(state.slashMatches[state.slashIndex]);
          return;
        }
      }
      if (e.key === "Enter" && !e.shiftKey) {
        e.preventDefault();
        sendMessage();
      }
    });

    $("stage-scroll").addEventListener("scroll", () => {
      document.querySelector(".topbar").classList.toggle("scrolled", $("stage-scroll").scrollTop > 4);
    });

    document.addEventListener("keydown", (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "b") {
        e.preventDefault();
        toggleSidebar();
      } else if (e.key === "Escape") {
        if (state.buyModalOpen) closeBuyModal();
        else if (!$("model-menu").hidden) {
          $("model-menu").hidden = true;
          $("model-btn").setAttribute("aria-expanded", "false");
        } else if (!$("slash-popover").hidden) {
          $("slash-popover").hidden = true;
        } else if (!$("ops-scrim").hidden) closeOpsHub();
        else if (!$("audit-drawer").hidden) closeAuditDrawer();
        else if (isAiBusy()) { abortGeneration(); toast("Stopped generation"); }
      }
    });

    initIdleWatchers();
    syncSidebarAria();
    window.addEventListener("resize", syncSidebarAria);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
