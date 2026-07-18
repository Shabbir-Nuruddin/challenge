(function () {
  const STORE_KEY = "thirty_challenge_v2";

  function loadState() {
    let raw;
    try { raw = JSON.parse(localStorage.getItem(STORE_KEY)); } catch (e) { raw = null; }
    if (!raw || !raw.startDate) {
      raw = migrateOldState() || { startDate: todayKey(), completed: {} };
      localStorage.setItem(STORE_KEY, JSON.stringify(raw));
    }
    return raw;
  }

  // Carry forward progress from the old boolean-only version, if present.
  function migrateOldState() {
    let old;
    try { old = JSON.parse(localStorage.getItem("thirty_challenge_v1")); } catch (e) { old = null; }
    if (!old || !old.startDate) return null;
    const completed = {};
    Object.keys(old.completed || {}).forEach((day) => {
      if (old.completed[day]) completed[day] = { percent: 100, note: "", status: "done" };
    });
    return { startDate: old.startDate, completed };
  }

  function saveState(state) {
    localStorage.setItem(STORE_KEY, JSON.stringify(state));
  }

  function todayKey() {
    const d = new Date();
    return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
  }

  function dateFromKey(key) {
    const [y, m, d] = key.split("-").map(Number);
    return new Date(y, m - 1, d);
  }

  function daysBetween(fromKey, toKey) {
    const a = dateFromKey(fromKey);
    const b = dateFromKey(toKey);
    const msPerDay = 24 * 60 * 60 * 1000;
    return Math.round((b - a) / msPerDay);
  }

  const state = loadState();
  const currentDay = Math.min(daysBetween(state.startDate, todayKey()) + 1, 30);
  const totalDays = 30;

  const els = {
    dateLine: document.getElementById("date-line"),
    streakNum: document.getElementById("streak-num"),
    cardDayBadge: document.getElementById("card-day-badge"),
    cardCategory: document.getElementById("card-category"),
    cardTitle: document.getElementById("card-title"),
    cardLine: document.getElementById("card-line"),
    cardQuote: document.getElementById("card-quote"),
    todayCard: document.getElementById("today-card"),
    btnComplete: document.getElementById("btn-complete"),
    btnPartialToggle: document.getElementById("btn-partial-toggle"),
    partialForm: document.getElementById("partial-form"),
    partialSlider: document.getElementById("partial-slider"),
    partialPercentLabel: document.getElementById("partial-percent-label"),
    partialNote: document.getElementById("partial-note"),
    btnPartialSave: document.getElementById("btn-partial-save"),
    btnPartialCancel: document.getElementById("btn-partial-cancel"),
    partialState: document.getElementById("partial-state"),
    partialBadge: document.getElementById("partial-badge"),
    partialSummary: document.getElementById("partial-summary"),
    btnPartialEdit: document.getElementById("btn-partial-edit"),
    btnMarkFull: document.getElementById("btn-mark-full"),
    doneText: document.getElementById("done-text"),
    countdown: document.getElementById("countdown"),
    statCompleted: document.getElementById("stat-completed"),
    statPercent: document.getElementById("stat-percent"),
    statRemaining: document.getElementById("stat-remaining"),
    progressFill: document.getElementById("progress-fill"),
    progressMsg: document.getElementById("progress-msg"),
    calendarGrid: document.getElementById("calendar-grid"),
    heroTitle: document.getElementById("hero-title"),
    modal: document.getElementById("detail-modal"),
    modalInner: document.getElementById("detail-modal-inner"),
  };

  function entryFor(day) {
    return state.completed[day] || null;
  }

  function setEntry(day, percent, note) {
    const status = percent >= 100 ? "done" : "partial";
    state.completed[day] = { percent: Math.round(percent), note: note || "", status };
    saveState(state);
  }

  function fullyDoneCount() {
    return Object.values(state.completed).filter((e) => e.status === "done").length;
  }

  function totalEffortPercent() {
    const sum = Object.values(state.completed).reduce((acc, e) => acc + (e.percent || 0), 0);
    return Math.round(sum / totalDays);
  }

  // Any logged effort — partial or full — keeps the streak alive.
  function currentStreak() {
    let streak = 0;
    for (let d = currentDay; d >= 1; d--) {
      const e = entryFor(d);
      if (e && e.percent > 0) streak++;
      else if (d === currentDay) continue;
      else break;
    }
    return streak;
  }

  function renderDateLine() {
    const opts = { weekday: "long", month: "long", day: "numeric" };
    els.dateLine.textContent = new Date().toLocaleDateString("en-US", opts);
  }

  function getChallenge(day) {
    return CHALLENGES.find((c) => c.day === day) || CHALLENGES[CHALLENGES.length - 1];
  }

  function renderToday() {
    const challenge = getChallenge(currentDay);
    els.cardDayBadge.textContent = `DAY ${currentDay}`;
    els.cardCategory.textContent = challenge.category;
    els.cardTitle.textContent = challenge.title;
    els.cardLine.textContent = challenge.line;
    els.cardQuote.textContent = `"${challenge.quote}"`;

    const entry = entryFor(currentDay);
    els.todayCard.classList.remove("not-started", "partial", "completed", "showing-form");

    if (!entry) {
      els.todayCard.classList.add("not-started");
    } else if (entry.status === "done") {
      els.todayCard.classList.add("completed");
      els.doneText.textContent = "Done. That's who you are now.";
    } else {
      els.todayCard.classList.add("partial");
      els.partialBadge.textContent = entry.percent + "%";
      els.partialSummary.textContent = entry.note
        ? entry.note
        : "You showed up. Progress is progress.";
    }

    if (currentDay >= totalDays && entry && entry.status === "done") {
      els.heroTitle.textContent = "You Finished the Month";
    } else {
      els.heroTitle.textContent = "Today's Challenge";
    }
  }

  function renderStats() {
    const done = fullyDoneCount();
    els.statCompleted.textContent = done;
    els.statPercent.textContent = totalEffortPercent() + "%";
    els.statRemaining.textContent = Math.max(totalDays - currentDay, 0);
    els.progressFill.style.width = totalEffortPercent() + "%";
    els.streakNum.textContent = currentStreak();

    const messages = [
      [0, "Day one starts now. Let's go."],
      [10, "You showed up. That's the whole game."],
      [25, "This is becoming who you are."],
      [50, "Halfway. Most people quit here. You didn't."],
      [75, "Look at what you've built in a month."],
      [95, "The finish line is right there."],
      [100, "30 for 30. You did the hard thing, every single day."],
    ];
    const pct = totalEffortPercent();
    let msg = messages[0][1];
    for (const [threshold, text] of messages) {
      if (pct >= threshold) msg = text;
    }
    els.progressMsg.textContent = msg;
  }

  function renderCalendar() {
    els.calendarGrid.innerHTML = "";
    CHALLENGES.forEach((c) => {
      const cell = document.createElement("div");
      cell.className = "cal-day";
      cell.textContent = c.day;
      const entry = entryFor(c.day);

      if (c.day === currentDay) {
        if (entry && entry.status === "done") cell.classList.add("done");
        else if (entry) { cell.classList.add("partial"); cell.dataset.pct = entry.percent + "%"; }
        else cell.classList.add("today");
      } else if (c.day < currentDay) {
        if (entry && entry.status === "done") cell.classList.add("done");
        else if (entry) { cell.classList.add("partial"); cell.dataset.pct = entry.percent + "%"; }
        else cell.classList.add("missed");
      } else {
        cell.classList.add("upcoming");
      }

      cell.addEventListener("click", () => openDetail(c));
      els.calendarGrid.appendChild(cell);
    });
  }

  function openDetail(challenge) {
    const entry = entryFor(challenge.day);
    let statusLine;
    if (entry && entry.status === "done") {
      statusLine = `<p style="color:#4ade80; font-weight:700; margin:0 0 16px;">✓ Completed</p>`;
    } else if (entry) {
      statusLine = `<p style="color:#f2b544; font-weight:700; margin:0 0 16px;">${entry.percent}% done${entry.note ? " — " + escapeHtml(entry.note) : ""}</p>`;
    } else if (challenge.day < currentDay) {
      statusLine = `<p style="color:#a55c5c; font-weight:700; margin:0 0 16px;">✕ Missed</p>`;
    } else if (challenge.day === currentDay) {
      statusLine = `<p style="color:#9a98a3; font-weight:700; margin:0 0 16px;">In progress</p>`;
    } else {
      statusLine = `<p style="color:#605f6b; font-weight:700; margin:0 0 16px;">Coming up on Day ${challenge.day}</p>`;
    }

    els.modalInner.innerHTML = `
      <div class="card-top-row">
        <span class="day-badge">DAY ${challenge.day}</span>
        <span class="category-badge">${challenge.category}</span>
      </div>
      <h2 class="challenge-title">${challenge.title}</h2>
      <p class="challenge-line">${challenge.line}</p>
      <blockquote class="challenge-quote">"${challenge.quote}"</blockquote>
      ${statusLine}
      <button id="modal-close" class="btn-complete" style="background:#1f1f27;color:#f3f2ee;box-shadow:none;">Close</button>
    `;
    els.modal.classList.add("open");
    document.getElementById("modal-close").addEventListener("click", closeDetail);
  }

  function escapeHtml(str) {
    const div = document.createElement("div");
    div.textContent = str;
    return div.innerHTML;
  }

  function closeDetail() {
    els.modal.classList.remove("open");
  }
  els.modal.addEventListener("click", (e) => {
    if (e.target === els.modal) closeDetail();
  });

  function renderCountdown() {
    const entry = entryFor(currentDay);
    if (!entry || entry.status !== "done") return;
    function tick() {
      const now = new Date();
      const midnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 0, 0, 0);
      const diff = midnight - now;
      const h = String(Math.floor(diff / 3600000)).padStart(2, "0");
      const m = String(Math.floor((diff % 3600000) / 60000)).padStart(2, "0");
      const s = String(Math.floor((diff % 60000) / 1000)).padStart(2, "0");
      els.countdown.textContent = `${h}:${m}:${s}`;
    }
    tick();
    setInterval(tick, 1000);
  }

  function renderAll() {
    renderDateLine();
    renderToday();
    renderStats();
    renderCalendar();
  }

  els.btnComplete.addEventListener("click", () => {
    setEntry(currentDay, 100, "");
    renderAll();
    renderCountdown();
    burstConfetti();
  });

  els.btnPartialToggle.addEventListener("click", () => {
    els.todayCard.classList.add("showing-form");
  });

  els.btnPartialCancel.addEventListener("click", () => {
    els.todayCard.classList.remove("showing-form");
  });

  els.partialSlider.addEventListener("input", () => {
    els.partialPercentLabel.textContent = els.partialSlider.value + "%";
  });

  els.btnPartialSave.addEventListener("click", () => {
    const percent = Number(els.partialSlider.value);
    const note = els.partialNote.value.trim();
    setEntry(currentDay, percent, note);
    els.partialNote.value = "";
    renderAll();
    renderCountdown();
  });

  els.btnPartialEdit.addEventListener("click", () => {
    const entry = entryFor(currentDay);
    if (entry) {
      els.partialSlider.value = entry.percent;
      els.partialPercentLabel.textContent = entry.percent + "%";
      els.partialNote.value = entry.note || "";
    }
    els.todayCard.classList.remove("partial");
    els.todayCard.classList.add("showing-form");
  });

  els.btnMarkFull.addEventListener("click", () => {
    setEntry(currentDay, 100, "");
    renderAll();
    renderCountdown();
    burstConfetti();
  });

  renderAll();
  renderCountdown();

  // ---- confetti ----
  const canvas = document.getElementById("confetti-canvas");
  const ctx = canvas.getContext("2d");
  function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  resizeCanvas();
  window.addEventListener("resize", resizeCanvas);

  function burstConfetti() {
    const colors = ["#f2b544", "#ffd97a", "#4ade80", "#f3f2ee"];
    const particles = [];
    const count = 140;
    const originX = canvas.width / 2;
    const originY = canvas.height * 0.35;

    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 4 + Math.random() * 10;
      particles.push({
        x: originX,
        y: originY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 4,
        size: 4 + Math.random() * 5,
        color: colors[Math.floor(Math.random() * colors.length)],
        rotation: Math.random() * 360,
        rotSpeed: (Math.random() - 0.5) * 20,
        life: 0,
        maxLife: 80 + Math.random() * 40,
      });
    }

    let frame = 0;
    function animate() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      let alive = false;
      particles.forEach((p) => {
        if (p.life >= p.maxLife) return;
        alive = true;
        p.vy += 0.25;
        p.x += p.vx;
        p.y += p.vy;
        p.rotation += p.rotSpeed;
        p.life++;
        const opacity = 1 - p.life / p.maxLife;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate((p.rotation * Math.PI) / 180);
        ctx.globalAlpha = Math.max(opacity, 0);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.6);
        ctx.restore();
      });
      frame++;
      if (alive && frame < 200) {
        requestAnimationFrame(animate);
      } else {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
    }
    animate();
  }
})();
