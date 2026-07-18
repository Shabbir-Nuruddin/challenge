(function () {
  const STORE_KEY = "thirty_challenge_v1";

  function loadState() {
    let raw;
    try { raw = JSON.parse(localStorage.getItem(STORE_KEY)); } catch (e) { raw = null; }
    if (!raw || !raw.startDate) {
      raw = { startDate: todayKey(), completed: {} };
      localStorage.setItem(STORE_KEY, JSON.stringify(raw));
    }
    return raw;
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

  function completedCount() {
    return Object.keys(state.completed).filter((k) => state.completed[k]).length;
  }

  function currentStreak() {
    let streak = 0;
    for (let d = currentDay; d >= 1; d--) {
      if (state.completed[d]) streak++;
      else if (d === currentDay) continue; // today not yet done doesn't break streak display
      else break;
    }
    return streak;
  }

  function renderDateLine() {
    const opts = { weekday: "long", month: "long", day: "numeric" };
    els.dateLine.textContent = new Date().toLocaleDateString("en-US", opts);
  }

  function renderToday() {
    const challenge = CHALLENGES.find((c) => c.day === currentDay) || CHALLENGES[CHALLENGES.length - 1];
    els.cardDayBadge.textContent = `DAY ${currentDay}`;
    els.cardCategory.textContent = challenge.category;
    els.cardTitle.textContent = challenge.title;
    els.cardLine.textContent = challenge.line;
    els.cardQuote.textContent = `"${challenge.quote}"`;

    const isDone = !!state.completed[currentDay];
    els.todayCard.classList.toggle("completed", isDone);

    if (currentDay >= totalDays && isDone) {
      els.heroTitle.textContent = "You Finished the Month";
    } else {
      els.heroTitle.textContent = "Today's Challenge";
    }
  }

  function renderStats() {
    const done = completedCount();
    els.statCompleted.textContent = done;
    els.statPercent.textContent = Math.round((done / totalDays) * 100) + "%";
    els.statRemaining.textContent = Math.max(totalDays - currentDay, 0);
    els.progressFill.style.width = (done / totalDays) * 100 + "%";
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
    const pct = (done / totalDays) * 100;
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

      if (c.day === currentDay) {
        cell.classList.add(state.completed[c.day] ? "done" : "today");
      } else if (c.day < currentDay) {
        cell.classList.add(state.completed[c.day] ? "done" : "missed");
      } else {
        cell.classList.add("locked");
      }

      if (c.day <= currentDay) {
        cell.addEventListener("click", () => openDetail(c));
      }
      els.calendarGrid.appendChild(cell);
    });
  }

  function openDetail(challenge) {
    const isDone = !!state.completed[challenge.day];
    els.modalInner.innerHTML = `
      <div class="card-top-row">
        <span class="day-badge">DAY ${challenge.day}</span>
        <span class="category-badge">${challenge.category}</span>
      </div>
      <h2 class="challenge-title">${challenge.title}</h2>
      <p class="challenge-line">${challenge.line}</p>
      <blockquote class="challenge-quote">"${challenge.quote}"</blockquote>
      <p style="color:${isDone ? "#4ade80" : "#a55c5c"}; font-weight:700; margin:0 0 16px;">
        ${isDone ? "✓ Completed" : (challenge.day < currentDay ? "✕ Missed" : "In progress")}
      </p>
      <button id="modal-close" class="btn-complete" style="background:#1f1f27;color:#f3f2ee;box-shadow:none;">Close</button>
    `;
    els.modal.classList.add("open");
    document.getElementById("modal-close").addEventListener("click", closeDetail);
  }

  function closeDetail() {
    els.modal.classList.remove("open");
  }
  els.modal.addEventListener("click", (e) => {
    if (e.target === els.modal) closeDetail();
  });

  function renderCountdown() {
    if (!state.completed[currentDay]) return;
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
    state.completed[currentDay] = true;
    saveState(state);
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
