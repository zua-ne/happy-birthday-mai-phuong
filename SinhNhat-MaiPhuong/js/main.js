/* =========================================================
   Happy Birthday Mai Phương — interactions
   ========================================================= */
(() => {
  "use strict";

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const rand = (a, b) => a + Math.random() * (b - a);
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const isSmall = () => window.innerWidth < 640;

  const WISHES = [
    "Chúc Mai Phương tuổi mới luôn xinh đẹp!",
    "Tiền vào như nước!",
    "Ăn ngon, ngủ kỹ, không tăng cân!",
    "Luôn vui vẻ và hạnh phúc!",
    "Công việc thuận lợi, deadline tự biến mất!",
    "Ngày càng giàu có!",
    "Vạn sự như ý!",
    "Mọi điều mong muốn đều trở thành hiện thực!",
    "Tuổi mới bớt stress, thêm nhiều tiền!",
    "Ngủ đủ giấc, không cần báo thức!",
    "Không áp lực, không muộn phiền!",
    "Mãi xinh đẹp và đáng yêu!",
    "Hạnh phúc mỗi ngày!",
    "Đi làm không mệt, đi chơi không hết tiền!",
    "Happy Birthday Mai Phương!"
  ];
  const BONUS_WISHES = [
    "Chúc giấc ngủ trưa nào cũng tròn 100% pin! 🔋",
    "Chúc lương về đúng hẹn, tiền tiêu không hết! 💸",
    "Chúc báo thức luôn quên reo vào cuối tuần! ⏰",
    "Chúc mỗi sáng thức dậy đều thấy mình xinh hơn hôm qua! ✨",
    "Chúc trà sữa luôn được size L mà giá size M! 🧋",
    "Chúc có thật nhiều chuyến đi chơi thật vui! 🏖️"
  ];
  const SLEEP_LINES = [
    "Hôm nay sinh nhật, cho ngủ thêm 5 phút!",
    "Tuổi mới vẫn xinh, vẫn ngủ ngon.",
    "Công chúa ngủ trong văn phòng.",
    "Đang sạc năng lượng để đón tuổi mới.",
    "Đừng đánh thức, đang mơ thấy tiền!"
  ];
  const BLUES = ["#1565c0", "#1e88e5", "#42a5f5", "#4fc3f7", "#90caf9", "#bde3ff", "#ffffff"];
  const PARTY = [...BLUES, "#ffd76a", "#ff8fb7", "#1e88e5", "#4fc3f7"];

  /* ---------------------------------------------------------
     1. FX canvas (confetti, hearts, stars, fireworks, rings)
     --------------------------------------------------------- */
  const FX = (() => {
    const cv = $("#fx");
    const ctx = cv.getContext("2d");
    let W = 0, H = 0, DPR = 1;
    const parts = [];
    let running = false, last = 0;
    const MAX = () => (reduceMotion ? 160 : isSmall() ? 520 : 1000);

    function resize() {
      DPR = Math.min(window.devicePixelRatio || 1, 2);
      W = window.innerWidth; H = window.innerHeight;
      cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR);
      ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    }
    resize();
    window.addEventListener("resize", resize);

    function add(p) {
      if (parts.length >= MAX()) return;
      p.age = 0;
      parts.push(p);
      if (!running) { running = true; last = performance.now(); requestAnimationFrame(tick); }
    }

    function heartPath(s) {
      ctx.beginPath();
      ctx.moveTo(0, s * 0.35);
      ctx.bezierCurveTo(-s * 1.1, -s * 0.35, -s * 0.45, -s * 1.15, 0, -s * 0.45);
      ctx.bezierCurveTo(s * 0.45, -s * 1.15, s * 1.1, -s * 0.35, 0, s * 0.35);
      ctx.closePath();
    }
    function starPath(s) {
      ctx.beginPath();
      for (let i = 0; i < 10; i++) {
        const r = i % 2 ? s * 0.45 : s;
        const a = (Math.PI / 5) * i - Math.PI / 2;
        ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      }
      ctx.closePath();
    }

    function tick(now) {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      ctx.clearRect(0, 0, W, H);
      for (let i = parts.length - 1; i >= 0; i--) {
        const p = parts[i];
        p.age += dt;
        if (p.age >= p.life) { parts.splice(i, 1); continue; }
        const k = p.age / p.life;
        p.px = p.x; p.py = p.y;
        p.vx *= Math.pow(p.drag, dt * 60);
        p.vy = p.vy * Math.pow(p.drag, dt * 60) + p.g * dt;
        p.x += p.vx * dt; p.y += p.vy * dt;
        p.rot += p.vr * dt;
        const alpha = p.type === "spark" ? 1 - k * k : k > 0.75 ? (1 - k) / 0.25 : 1;
        ctx.globalAlpha = Math.max(0, alpha);
        if (p.type === "spark") {
          ctx.strokeStyle = p.color; ctx.lineWidth = p.size; ctx.lineCap = "round";
          ctx.beginPath(); ctx.moveTo(p.px - p.vx * 0.04, p.py - p.vy * 0.04); ctx.lineTo(p.x, p.y); ctx.stroke();
          continue;
        }
        if (p.type === "ring") {
          ctx.strokeStyle = p.color; ctx.lineWidth = 3 * (1 - k);
          ctx.beginPath(); ctx.arc(p.x, p.y, p.size + k * p.grow, 0, Math.PI * 2); ctx.stroke();
          continue;
        }
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        if (p.type === "rect") {
          ctx.scale(1, Math.cos(p.age * p.flip));
          ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
        } else if (p.type === "circle") {
          ctx.beginPath(); ctx.arc(0, 0, p.size / 2, 0, Math.PI * 2); ctx.fill();
        } else if (p.type === "heart") {
          heartPath(p.size); ctx.fill();
        } else if (p.type === "star") {
          starPath(p.size); ctx.fill();
        }
        ctx.restore();
      }
      ctx.globalAlpha = 1;
      if (parts.length) requestAnimationFrame(tick);
      else { running = false; ctx.clearRect(0, 0, W, H); }
    }

    const scale = () => (reduceMotion ? 0.25 : isSmall() ? 0.6 : 1);

    return {
      confetti(x, y, n = 80, opts = {}) {
        n = Math.round(n * scale());
        const spread = opts.spread ?? Math.PI * 2;
        const dir = opts.dir ?? -Math.PI / 2;
        const power = opts.power ?? 620;
        for (let i = 0; i < n; i++) {
          const a = dir + rand(-spread / 2, spread / 2);
          const v = rand(power * 0.35, power);
          add({
            type: Math.random() < 0.75 ? "rect" : "circle",
            x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 520, drag: 0.965,
            size: rand(7, 13), rot: rand(0, 6.28), vr: rand(-8, 8), flip: rand(4, 11),
            color: pick(PARTY), life: rand(2.2, 3.6)
          });
        }
      },
      rain(n = 120) {
        n = Math.round(n * scale());
        for (let i = 0; i < n; i++) {
          add({
            type: Math.random() < 0.8 ? "rect" : "circle",
            x: rand(0, W), y: rand(-H * 0.4, -10), vx: rand(-40, 40), vy: rand(80, 220), g: 120, drag: 0.99,
            size: rand(7, 12), rot: rand(0, 6.28), vr: rand(-6, 6), flip: rand(3, 9),
            color: pick(PARTY), life: rand(4, 6)
          });
        }
      },
      hearts(x, y, n = 16, opts = {}) {
        n = Math.max(3, Math.round(n * scale()));
        for (let i = 0; i < n; i++) {
          add({
            type: Math.random() < (opts.starRatio ?? 0.25) ? "star" : "heart",
            x: x + rand(-20, 20), y: y + rand(-10, 10),
            vx: rand(-140, 140), vy: rand(-420, -160), g: opts.g ?? -40, drag: 0.97,
            size: rand(7, 14), rot: rand(-0.4, 0.4), vr: rand(-1.5, 1.5),
            color: pick(opts.colors || ["#ff8fb7", "#ff6f9f", "#4fc3f7", "#1e88e5", "#ffffff", "#ffd76a"]),
            life: rand(1.6, 2.8)
          });
        }
      },
      firework(x, y, palette) {
        const n = Math.round(rand(56, 80) * scale());
        const cols = palette || pick([
          ["#1565c0", "#1e88e5", "#4fc3f7"], ["#ffb300", "#ffd76a", "#ff8fb7"],
          ["#7c4dff", "#4fc3f7", "#1e88e5"], ["#ff6f9f", "#ff8fb7", "#1565c0"]
        ]);
        const base = rand(220, 340);
        for (let i = 0; i < n; i++) {
          const a = (Math.PI * 2 * i) / n + rand(-0.05, 0.05);
          const v = base * rand(0.55, 1);
          add({ type: "spark", x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 180, drag: 0.955, size: rand(2.6, 3.8), rot: 0, vr: 0, color: pick(cols), life: rand(1.1, 1.7) });
        }
        add({ type: "ring", x, y, vx: 0, vy: 0, g: 0, drag: 1, size: 6, grow: 70, rot: 0, vr: 0, color: "rgba(255,255,255,.8)", life: 0.5 });
      },
      pop(x, y) {
        add({ type: "ring", x, y, vx: 0, vy: 0, g: 0, drag: 1, size: 10, grow: 44, rot: 0, vr: 0, color: "rgba(30,136,229,.75)", life: 0.45 });
        add({ type: "ring", x, y, vx: 0, vy: 0, g: 0, drag: 1, size: 4, grow: 28, rot: 0, vr: 0, color: "rgba(255,255,255,.95)", life: 0.4 });
        const n = Math.round(10 * scale()) + 4;
        for (let i = 0; i < n; i++) {
          const a = rand(0, 6.28), v = rand(120, 260);
          add({ type: "circle", x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 300, drag: 0.94, size: rand(4, 7), rot: 0, vr: 0, color: pick(BLUES), life: rand(0.6, 1) });
        }
      },
      get size() { return { W, H }; }
    };
  })();

  /* ---------------------------------------------------------
     2. Background twinkles & intro stars
     --------------------------------------------------------- */
  (function makeStars() {
    const tw = $("#twinkles");
    const n = isSmall() ? 16 : 28;
    for (let i = 0; i < n; i++) {
      const s = document.createElement("span");
      s.className = "tw";
      s.style.left = rand(2, 98) + "%";
      s.style.top = rand(2, 96) + "%";
      s.style.setProperty("--sz", rand(8, 18).toFixed(0) + "px");
      s.style.setProperty("--d", rand(2.4, 5).toFixed(2) + "s");
      s.style.setProperty("--delay", rand(-5, 0).toFixed(2) + "s");
      tw.appendChild(s);
    }
    const is = $("#introStars");
    for (let i = 0; i < 70; i++) {
      const s = document.createElement("i");
      s.style.left = rand(0, 100) + "%";
      s.style.top = rand(0, 100) + "%";
      const z = rand(1.5, 3.5).toFixed(1) + "px";
      s.style.width = z; s.style.height = z;
      s.style.setProperty("--d", rand(2, 4.5).toFixed(2) + "s");
      s.style.setProperty("--delay", rand(-4, 0).toFixed(2) + "s");
      is.appendChild(s);
    }
  })();

  /* ---------------------------------------------------------
     3. Balloons
     --------------------------------------------------------- */
  const Balloons = (() => {
    const layer = $("#balloons");
    const colors = ["#1e88e5", "#42a5f5", "#4fc3f7", "#90caf9", "#ffffff", "#1565c0", "#bde3ff", "#ffd76a", "#ff8fb7"];
    function spawn(opts = {}) {
      const b = document.createElement("div");
      b.className = "balloon";
      const scale = opts.scale ?? rand(0.75, 1.15);
      b.style.left = (opts.left ?? rand(2, 92)) + "%";
      b.style.setProperty("--bc", opts.color || pick(colors));
      b.style.setProperty("--dur", (opts.dur ?? rand(8, 13)).toFixed(1) + "s");
      b.style.setProperty("--sway", rand(14, 46).toFixed(0) + "px");
      b.style.width = 58 * scale + "px";
      b.style.height = 72 * scale + "px";
      b.addEventListener("animationend", (e) => { if (e.target === b) b.remove(); });
      b.addEventListener("pointerdown", (e) => {
        e.preventDefault();
        const r = b.getBoundingClientRect();
        FX.pop(r.left + r.width / 2, r.top + r.height / 2);
        FX.hearts(r.left + r.width / 2, r.top + r.height / 2, 6);
        b.classList.add("pop");
        setTimeout(() => b.remove(), 160);
      });
      layer.appendChild(b);
      return b;
    }
    function burst(n = 14) {
      n = reduceMotion ? 4 : isSmall() ? Math.round(n * 0.65) : n;
      for (let i = 0; i < n; i++) setTimeout(() => spawn({ dur: rand(6.5, 10) }), i * 110);
    }
    let ambientTimer = null;
    function ambient() {
      if (reduceMotion) return;
      clearInterval(ambientTimer);
      ambientTimer = setInterval(() => {
        if (document.hidden) return;
        if (layer.childElementCount < (isSmall() ? 2 : 3)) spawn({ scale: rand(0.6, 0.9), dur: rand(12, 17) });
      }, 6500);
    }
    return { spawn, burst, ambient };
  })();

  /* ---------------------------------------------------------
     4. Music player (+ flying notes)
     --------------------------------------------------------- */
  const Music = (() => {
    const audio = $("#bgm");
    const player = $("#player");
    const btn = $("#playBtn");
    const vol = $("#vol");
    const notesLayer = $("#notes");
    let userVolume = parseFloat(vol.value);
    audio.volume = userVolume;
    let noteTimer = null;

    function setUI(playing) {
      player.classList.toggle("is-paused", !playing);
      btn.setAttribute("aria-label", playing ? "Tạm dừng nhạc" : "Phát nhạc");
      btn.setAttribute("aria-pressed", String(playing));
      clearInterval(noteTimer);
      if (playing && !reduceMotion) noteTimer = setInterval(spawnNote, 650);
    }
    function spawnNote() {
      if (document.hidden) return;
      const r = btn.getBoundingClientRect();
      const n = document.createElement("span");
      n.className = "mnote";
      n.textContent = pick(["♪", "♫", "♬", "♩"]);
      n.style.left = r.left + r.width / 2 + rand(-14, 10) + "px";
      n.style.top = r.top - 6 + "px";
      n.style.setProperty("--nx", rand(-70, 30).toFixed(0) + "px");
      n.style.setProperty("--nr", rand(-30, 30).toFixed(0) + "deg");
      n.style.color = pick(["#1565c0", "#1e88e5", "#4fc3f7", "#ff6f9f"]);
      n.addEventListener("animationend", () => n.remove());
      notesLayer.appendChild(n);
    }
    function play() {
      const p = audio.play();
      if (p && p.catch) p.then(() => setUI(true)).catch(() => setUI(false));
      else setUI(true);
    }
    function pause() { audio.pause(); setUI(false); }
    btn.addEventListener("click", () => (audio.paused ? play() : pause()));
    vol.addEventListener("input", () => {
      userVolume = parseFloat(vol.value);
      audio.volume = userVolume;
      if (userVolume > 0 && audio.paused && player.dataset.started) play();
    });
    audio.addEventListener("pause", () => setUI(false));
    audio.addEventListener("play", () => setUI(true));
    return {
      start() { player.hidden = false; player.dataset.started = "1"; play(); },
      duck(on) { audio.volume = on ? Math.min(userVolume, 0.12) : userVolume; }
    };
  })();

  /* ---------------------------------------------------------
     5. Floating wishes (avoid covering protected content)
     --------------------------------------------------------- */
  const Wishes = (() => {
    const layer = $("#wishes");
    const live = [];
    let protectedRects = [];
    let running = false, last = 0, spawnAcc = 0, rectAcc = 1;
    const styles = ["bubble", "cloudy", "tag"];
    let bag = [];

    function nextText() {
      if (!bag.length) bag = WISHES.slice().sort(() => Math.random() - 0.5);
      return bag.pop();
    }
    function refreshRects() {
      const vh = window.innerHeight;
      protectedRects = [];
      for (const el of $$("[data-protect]")) {
        if (el.hidden || el.offsetParent === null && el.id !== "player") continue;
        const r = el.getBoundingClientRect();
        if (r.bottom < -40 || r.top > vh + 40 || r.width === 0) continue;
        protectedRects.push({ l: r.left - 8, t: r.top - 8, r: r.right + 8, b: r.bottom + 8 });
      }
    }
    const hits = (x, y, w, h) => protectedRects.some((p) => x < p.r && x + w > p.l && y < p.b && y + h > p.t);

    function spawn() {
      const W = window.innerWidth, H = window.innerHeight;
      const el = document.createElement("div");
      el.className = "wish " + pick(styles);
      el.textContent = nextText();
      el.setAttribute("role", "button");
      el.setAttribute("aria-label", "Lời chúc: " + el.textContent + " (nhấn để nổ)");
      el.style.opacity = "0";
      layer.appendChild(el);
      const w = el.offsetWidth, h = el.offsetHeight;
      const mode = pick(["rise", "rise", "drift", "float"]);
      const o = { el, w, h, age: 0, mode, rot: rand(-6, 6), vr: rand(0.6, 1.4), phase: rand(0, 6.28) };
      if (mode === "rise") {
        o.x = rand(6, Math.max(8, W - w - 6)); o.y = H + 10;
        o.vx = 0; o.vy = -rand(38, 70); o.amp = rand(10, 28); o.life = (H + h + 40) / -o.vy;
      } else if (mode === "drift") {
        const ltr = Math.random() < 0.5;
        o.y = rand(70, Math.max(80, H - h - 110));
        o.x = ltr ? -w - 10 : W + 10;
        o.vx = (ltr ? 1 : -1) * rand(45, 85); o.vy = 0; o.amp = rand(8, 20);
        o.life = (W + w + 30) / Math.abs(o.vx);
      } else {
        let ok = false;
        for (let i = 0; i < 14 && !ok; i++) {
          o.x = rand(6, Math.max(8, W - w - 6)); o.y = rand(60, Math.max(70, H - h - 100));
          ok = !hits(o.x, o.y, w, h);
        }
        if (!ok) { el.remove(); return; }
        o.vx = rand(-12, 12); o.vy = rand(-16, -6); o.amp = rand(4, 10); o.life = rand(6, 8.5);
      }
      o.bx = o.x; o.by = o.y;
      el.addEventListener("pointerdown", (e) => { e.preventDefault(); popWish(o); });
      live.push(o);
    }

    function popWish(o) {
      if (o.popped) return;
      o.popped = true;
      const r = o.el.getBoundingClientRect();
      const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
      FX.pop(cx, cy);
      if (Math.random() < 0.6) FX.hearts(cx, cy, 10);
      o.el.classList.add("popping");
      o.el.style.transform = `translate3d(${o.x}px, ${o.y}px, 0) scale(1.35)`;
      setTimeout(() => o.el.remove(), 260);
      live.splice(live.indexOf(o), 1);
    }

    function tick(now) {
      if (!running) return;
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      rectAcc += dt;
      if (rectAcc > 0.2) { refreshRects(); rectAcc = 0; }
      const max = reduceMotion ? 2 : isSmall() ? 4 : 7;
      const every = isSmall() ? 1.7 : 1.15;
      spawnAcc += dt;
      if (spawnAcc > every && live.length < max && !document.hidden) { spawnAcc = 0; spawn(); }
      for (let i = live.length - 1; i >= 0; i--) {
        const o = live[i];
        o.age += dt;
        o.bx += o.vx * dt; o.by += o.vy * dt;
        const s = Math.sin(o.age * o.vr + o.phase);
        if (o.mode === "drift") { o.x = o.bx; o.y = o.by + s * o.amp; }
        else { o.x = o.bx + s * o.amp; o.y = o.by; }
        const rot = o.rot * Math.sin(o.age * 0.9 + o.phase);
        let op = 1;
        if (o.mode === "float") op = Math.min(1, o.age / 0.8, (o.life - o.age) / 0.8);
        else op = Math.min(1, o.age / 0.6);
        if (o.age >= o.life || op <= 0 && o.age > 1) { o.el.remove(); live.splice(i, 1); continue; }
        o.el.style.opacity = op.toFixed(3);
        o.el.style.transform = `translate3d(${o.x.toFixed(1)}px, ${o.y.toFixed(1)}px, 0) rotate(${rot.toFixed(2)}deg)`;
        o.el.classList.toggle("ghost", hits(o.x, o.y, o.w, o.h));
      }
      requestAnimationFrame(tick);
    }
    window.addEventListener("scroll", () => { rectAcc = 1; }, { passive: true });
    window.addEventListener("resize", () => { rectAcc = 1; });
    return {
      start() { if (running) return; running = true; last = performance.now(); refreshRects(); requestAnimationFrame(tick); }
    };
  })();

  /* ---------------------------------------------------------
     6. Name reveal (letter by letter)
     --------------------------------------------------------- */
  const nameEl = $("#name");
  (function splitName() {
    const text = nameEl.textContent.normalize("NFC").trim();
    nameEl.textContent = "";
    let i = 0;
    text.split(/\s+/).forEach((word) => {
      const w = document.createElement("span");
      w.className = "word";
      w.setAttribute("aria-hidden", "true");
      Array.from(word).forEach((c) => {
        const s = document.createElement("span");
        s.className = "ch";
        s.textContent = c;
        s.style.setProperty("--i", i++);
        w.appendChild(s);
      });
      nameEl.appendChild(w);
    });
  })();
  function revealName() {
    $$(".ch", nameEl).forEach((c, i) => setTimeout(() => c.classList.add("in"), reduceMotion ? 0 : 140 * i));
    const total = $$(".ch", nameEl).length * 140;
    setTimeout(() => {
      const r = nameEl.getBoundingClientRect();
      FX.hearts(r.left + r.width / 2, r.top + r.height / 2, 14, { starRatio: 0.6 });
    }, total + 300);
  }

  /* ---------------------------------------------------------
     7. Sticker speech bubbles
     --------------------------------------------------------- */
  $$(".sticker").forEach((st) => {
    const bubble = $(".speech", st);
    let lastLine = "", hideT = null;
    function say() {
      let line;
      do { line = pick(SLEEP_LINES); } while (line === lastLine && SLEEP_LINES.length > 1);
      lastLine = line;
      bubble.textContent = line;
      bubble.classList.add("show");
      st.classList.remove("is-active"); void st.offsetWidth; st.classList.add("is-active");
      clearTimeout(hideT);
      hideT = setTimeout(() => { bubble.classList.remove("show"); st.classList.remove("is-active"); }, 2800);
    }
    st.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") say(); });
    st.addEventListener("pointerleave", (e) => { if (e.pointerType === "mouse") { bubble.classList.remove("show"); st.classList.remove("is-active"); } });
    st.addEventListener("click", () => {
      say();
      const r = st.getBoundingClientRect();
      FX.hearts(r.left + r.width / 2, r.top + r.height * 0.3, 8);
    });
    st.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); st.click(); } });
  });

  /* ---------------------------------------------------------
     8. Cake & candles (+ optional microphone)
     --------------------------------------------------------- */
  const cake = $("#cakeEl");
  const blowBtn = $("#blowBtn");
  const micBtn = $("#micBtn");
  const micMeter = $("#micMeter");
  const micLevel = $("#micLevel");
  const micMsg = $("#micMsg");
  const wishDone = $("#wishDone");
  const relightBtn = $("#relightBtn");
  let mic = null;

  function celebrateAt(x, y, rounds = 7) {
    const { W, H } = FX.size;
    for (let i = 0; i < rounds; i++) {
      setTimeout(() => FX.firework(rand(W * 0.12, W * 0.88), rand(H * 0.12, H * 0.5)), i * 380);
    }
    FX.hearts(x, y, 26, { starRatio: 0.45 });
    setTimeout(() => FX.hearts(x, y, 18, { starRatio: 0.5 }), 600);
    setTimeout(() => FX.confetti(x, y, 70, { spread: 1.6, power: 720 }), 200);
  }

  function blowOut() {
    if (cake.classList.contains("is-out")) return;
    stopMic();
    cake.classList.add("is-out");
    blowBtn.disabled = true; micBtn.disabled = true;
    const r = cake.getBoundingClientRect();
    celebrateAt(r.left + r.width / 2, r.top + 30);
    setTimeout(() => { wishDone.hidden = false; relightBtn.hidden = false; }, 700);
  }
  function relight() {
    cake.classList.remove("is-out");
    blowBtn.disabled = false; micBtn.disabled = false;
    wishDone.hidden = true; relightBtn.hidden = true; micMsg.textContent = "";
  }
  blowBtn.addEventListener("click", blowOut);
  relightBtn.addEventListener("click", relight);

  async function startMic() {
    micMsg.textContent = "";
    if (!window.isSecureContext || !navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      micMsg.textContent = "Trình duyệt chưa cho dùng micro ở đây (cần mở trang qua https). Bạn bấm nút “Thổi nến” nhé!";
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: false, autoGainControl: false } });
      const AC = window.AudioContext || window.webkitAudioContext;
      const ac = new AC();
      const src = ac.createMediaStreamSource(stream);
      const an = ac.createAnalyser();
      an.fftSize = 1024;
      src.connect(an);
      const buf = new Float32Array(an.fftSize);
      mic = { stream, ac, an, acc: 0, raf: 0, last: performance.now(), timeout: 0 };
      Music.duck(true);
      micMeter.hidden = false;
      micBtn.disabled = true;
      const loop = (now) => {
        if (!mic) return;
        const dt = Math.min((now - mic.last) / 1000, 0.1); mic.last = now;
        an.getFloatTimeDomainData(buf);
        let sum = 0;
        for (let i = 0; i < buf.length; i++) sum += buf[i] * buf[i];
        const rms = Math.sqrt(sum / buf.length);
        micLevel.style.width = Math.min(100, rms * 600) + "%";
        if (rms > 0.085) mic.acc += dt; else mic.acc = Math.max(0, mic.acc - dt * 0.6);
        if (mic.acc > 0.4) { blowOut(); return; }
        mic.raf = requestAnimationFrame(loop);
      };
      mic.raf = requestAnimationFrame(loop);
      mic.timeout = setTimeout(() => { if (mic) { stopMic(); micMsg.textContent = "Chưa nghe thấy tiếng thổi. Thử lại hoặc bấm nút “Thổi nến” nhé!"; } }, 20000);
    } catch (err) {
      micMsg.textContent = "Không mở được micro (có thể quyền đã bị từ chối). Bạn bấm nút “Thổi nến” nhé!";
      stopMic();
    }
  }
  function stopMic() {
    if (!mic) { micMeter.hidden = true; if (!cake.classList.contains("is-out")) micBtn.disabled = false; return; }
    cancelAnimationFrame(mic.raf);
    clearTimeout(mic.timeout);
    mic.stream.getTracks().forEach((t) => t.stop());
    mic.ac.close().catch(() => {});
    mic = null;
    Music.duck(false);
    micMeter.hidden = true;
    micLevel.style.width = "0";
    if (!cake.classList.contains("is-out")) micBtn.disabled = false;
  }
  micBtn.addEventListener("click", startMic);
  $("#micStop").addEventListener("click", stopMic);

  /* ---------------------------------------------------------
     9. Lightbox
     --------------------------------------------------------- */
  const lb = $("#lightbox"), lbImg = $("#lbImg"), lbCap = $("#lbCap"), lbClose = $("#lbClose");
  let lbReturn = null;
  function openLB(btn) {
    lbReturn = btn;
    lbImg.src = btn.dataset.full;
    lbImg.alt = btn.dataset.cap || "";
    lbCap.textContent = btn.dataset.cap || "";
    lb.hidden = false;
    document.body.style.overflow = "hidden";
    lbClose.focus();
  }
  function closeLB() {
    lb.hidden = true;
    document.body.style.overflow = "";
    if (lbReturn) lbReturn.focus();
  }
  $$(".polaroid-photo").forEach((b) => b.addEventListener("click", () => openLB(b)));
  lbClose.addEventListener("click", closeLB);
  lb.addEventListener("click", (e) => { if (e.target === lb) closeLB(); });
  document.addEventListener("keydown", (e) => {
    if (lb.hidden) return;
    if (e.key === "Escape") closeLB();
    if (e.key === "Tab") { e.preventDefault(); lbClose.focus(); }
  });

  /* ---------------------------------------------------------
     10. Envelope & letter
     --------------------------------------------------------- */
  const env = $("#envelope"), paper = $("#letterPaper");
  let letterTimers = [];
  env.addEventListener("click", () => {
    const open = !env.classList.contains("is-open");
    letterTimers.forEach(clearTimeout); letterTimers = [];
    env.classList.toggle("is-open", open);
    env.setAttribute("aria-expanded", String(open));
    $(".env-label", env).textContent = open ? "Nhấn để gấp thư" : "Nhấn để mở thư";
    if (!open) {
      paper.hidden = true;
      $$(".ln", paper).forEach((l) => l.classList.remove("in"));
      return;
    }
    const r = env.getBoundingClientRect();
    FX.hearts(r.left + r.width / 2, r.top + r.height * 0.3, 14);
    letterTimers.push(setTimeout(() => {
      paper.hidden = false;
      paper.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
      $$(".ln", paper).forEach((ln, i) => {
        letterTimers.push(setTimeout(() => {
          ln.classList.add("in");
          const lr = ln.getBoundingClientRect();
          if (lr.top > 0 && lr.top < window.innerHeight) FX.hearts(lr.right - 30, lr.top + 10, 5, { g: -80 });
        }, 500 + i * 1100));
      });
    }, 850));
  });

  /* ---------------------------------------------------------
     11. "Nhận thêm lời chúc"
     --------------------------------------------------------- */
  const moreBtn = $("#moreBtn"), moreWish = $("#moreWish");
  let lastMore = "", moreCount = 0;
  moreBtn.addEventListener("click", () => {
    const pool = WISHES.concat(BONUS_WISHES);
    let w;
    do { w = pick(pool); } while (w === lastMore);
    lastMore = w;
    moreWish.textContent = w;
    moreWish.classList.remove("bump"); void moreWish.offsetWidth; moreWish.classList.add("bump");
    const r = moreBtn.getBoundingClientRect();
    const x = r.left + r.width / 2, y = r.top;
    const effect = moreCount++ % 3;
    if (effect === 0) FX.confetti(x, y, 90, { spread: 1.5, power: 760 });
    else if (effect === 1) FX.hearts(x, y, 26, { starRatio: 0.3 });
    else { const { W, H } = FX.size; FX.firework(W * rand(0.25, 0.75), H * rand(0.18, 0.4)); setTimeout(() => FX.firework(W * rand(0.2, 0.8), H * rand(0.15, 0.35)), 300); }
  });

  /* ---------------------------------------------------------
     12. Scroll reveal
     --------------------------------------------------------- */
  const io = "IntersectionObserver" in window ? new IntersectionObserver((entries) => {
    entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } });
  }, { threshold: 0.12 }) : null;
  $$(".reveal").forEach((el) => (io ? io.observe(el) : el.classList.add("in")));

  /* ---------------------------------------------------------
     13. Opening the gift
     --------------------------------------------------------- */
  const intro = $("#intro"), gift = $("#gift"), openBtn = $("#openGift"), main = $("#main");
  openBtn.addEventListener("click", () => {
    openBtn.disabled = true;
    Music.start();                       // started inside the click → not blocked by autoplay rules
    gift.classList.add("is-open");
    const r = gift.getBoundingClientRect();
    const cx = r.left + r.width / 2, cy = r.top + r.height * 0.35;
    FX.confetti(cx, cy, 120, { power: 820 });
    setTimeout(() => FX.confetti(cx, cy, 80, { spread: 1.2, power: 900 }), 250);
    Balloons.burst(14);
    setTimeout(() => {
      intro.classList.add("is-gone");
      document.body.classList.remove("is-locked");
      main.classList.add("is-shown");
      main.removeAttribute("aria-hidden");
      FX.rain(110);
      setTimeout(revealName, 500);
      setTimeout(() => { Wishes.start(); Balloons.ambient(); }, 1800);
    }, 1300);
    setTimeout(() => { intro.hidden = true; }, 2400);
  }, { once: true });
})();
