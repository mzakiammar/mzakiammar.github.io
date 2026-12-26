(() => {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Background starfield + shooting stars ---------- */
  const space = document.getElementById("space");
  if (space) {
    const ctx = space.getContext("2d");
    let w, h, dpr, stars = [], shooters = [];
    let mx = 0, my = 0, tx = 0, ty = 0;
    const COLORS = ["255,255,255", "200,190,255", "170,230,255", "255,200,235"];

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = space.width = innerWidth * dpr;
      h = space.height = innerHeight * dpr;
      const count = Math.floor((innerWidth * innerHeight) / 2600);
      stars = Array.from({ length: count }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        z: Math.random() * 3 + 0.4,          // depth layer
        r: (Math.random() * 1.1 + 0.25) * dpr,
        tw: Math.random() * Math.PI * 2,
        ts: Math.random() * 0.02 + 0.004,
        c: COLORS[(Math.random() * COLORS.length) | 0],
      }));
    }
    resize();
    addEventListener("resize", resize);
    addEventListener("mousemove", e => {
      tx = (e.clientX / innerWidth - 0.5) * 30;
      ty = (e.clientY / innerHeight - 0.5) * 30;
    });

    function spawnShooter() {
      shooters.push({
        x: Math.random() * w * 0.8 + w * 0.2,
        y: Math.random() * h * 0.4,
        vx: -(6 + Math.random() * 6) * dpr,
        vy: (2.5 + Math.random() * 3) * dpr,
        life: 0, max: 60 + Math.random() * 40,
      });
    }

    let scrollY = 0;
    addEventListener("scroll", () => (scrollY = window.scrollY), { passive: true });

    function frame() {
      mx += (tx - mx) * 0.04; my += (ty - my) * 0.04;
      ctx.clearRect(0, 0, w, h);
      for (const s of stars) {
        s.tw += s.ts;
        const a = 0.45 + Math.sin(s.tw) * 0.45;
        let x = s.x + mx * s.z * dpr * 0.6;
        let y = (s.y - scrollY * s.z * 0.08 * dpr + my * s.z * dpr * 0.6) % h;
        if (y < 0) y += h;
        ctx.beginPath();
        ctx.fillStyle = `rgba(${s.c},${a})`;
        ctx.arc(x, y, s.r, 0, Math.PI * 2);
        ctx.fill();
        if (s.r > 1.1 * dpr && a > 0.75) {
          ctx.fillStyle = `rgba(${s.c},${a * 0.15})`;
          ctx.beginPath(); ctx.arc(x, y, s.r * 4, 0, Math.PI * 2); ctx.fill();
        }
      }
      if (Math.random() < 0.006 && shooters.length < 2) spawnShooter();
      shooters = shooters.filter(sh => {
        sh.life++; sh.x += sh.vx; sh.y += sh.vy;
        const p = sh.life / sh.max, alpha = Math.sin(p * Math.PI);
        const g = ctx.createLinearGradient(sh.x, sh.y, sh.x - sh.vx * 12, sh.y - sh.vy * 12);
        g.addColorStop(0, `rgba(255,255,255,${alpha})`);
        g.addColorStop(1, "rgba(139,108,255,0)");
        ctx.strokeStyle = g; ctx.lineWidth = 1.6 * dpr;
        ctx.beginPath(); ctx.moveTo(sh.x, sh.y); ctx.lineTo(sh.x - sh.vx * 12, sh.y - sh.vy * 12); ctx.stroke();
        return sh.life < sh.max;
      });
      if (!reduce) requestAnimationFrame(frame);
    }
    frame();
  }

  /* ---------- Spiral galaxy (hero) ---------- */
  const gal = document.getElementById("galaxy");
  if (gal) {
    const g = gal.getContext("2d");
    let size, dpr, parts = [], rot = 0;
    const ARMS = 4;

    function build() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      size = gal.clientWidth * dpr;
      gal.width = gal.height = size;
      parts = [];
      const N = 2600;
      for (let i = 0; i < N; i++) {
        const arm = i % ARMS;
        const d = Math.pow(Math.random(), 0.75);          // distance 0..1
        const base = (arm / ARMS) * Math.PI * 2;
        const spin = d * 5.2;
        const spread = (Math.random() - 0.5) * (0.55 - d * 0.25);
        const t = d;
        // color: core warm white -> violet -> cyan -> pink edges
        let col;
        if (t < 0.15) col = [255, 240, 220];
        else if (t < 0.45) col = [180, 150, 255];
        else if (t < 0.75) col = [110, 210, 255];
        else col = [255, 130, 205];
        parts.push({
          d, a: base + spin + spread,
          r: (Math.random() * 1.3 + 0.3) * dpr,
          col, o: Math.random() * 0.7 + 0.3,
          jitter: (Math.random() - 0.5) * 0.06,
        });
      }
      // halo stars
      for (let i = 0; i < 500; i++) {
        parts.push({ d: Math.random() * 1.05, a: Math.random() * Math.PI * 2, r: Math.random() * 0.9 * dpr + 0.2, col: [220, 220, 255], o: Math.random() * 0.5, jitter: 0 });
      }
    }
    build();
    addEventListener("resize", build);

    function draw() {
      const c = size / 2, R = size * 0.46;
      g.clearRect(0, 0, size, size);
      // core glow
      const glow = g.createRadialGradient(c, c, 0, c, c, R * 0.55);
      glow.addColorStop(0, "rgba(255,240,225,0.95)");
      glow.addColorStop(0.12, "rgba(200,170,255,0.55)");
      glow.addColorStop(0.45, "rgba(110,80,255,0.15)");
      glow.addColorStop(1, "rgba(0,0,0,0)");
      g.fillStyle = glow; g.beginPath(); g.arc(c, c, R * 0.55, 0, Math.PI * 2); g.fill();

      g.save();
      g.translate(c, c);
      g.scale(1, 0.62);            // tilt
      g.rotate(-0.35);
      for (const p of parts) {
        const ang = p.a + rot * (1.6 - p.d);    // inner spins faster
        const dist = (p.d + p.jitter) * R;
        const x = Math.cos(ang) * dist, y = Math.sin(ang) * dist;
        g.fillStyle = `rgba(${p.col[0]},${p.col[1]},${p.col[2]},${p.o})`;
        g.beginPath(); g.arc(x, y, p.r, 0, Math.PI * 2); g.fill();
      }
      g.restore();
      rot += 0.0016;
      if (!reduce) requestAnimationFrame(draw);
    }
    draw();
  }

  /* ---------- Nav ---------- */
  const nav = document.querySelector(".nav");
  const onScroll = () => nav && nav.classList.toggle("scrolled", scrollY > 20);
  addEventListener("scroll", onScroll, { passive: true }); onScroll();
  const toggle = document.querySelector(".nav-toggle");
  const links = document.querySelector(".nav-links");
  if (toggle) {
    toggle.addEventListener("click", () => {
      const open = links.classList.toggle("open");
      toggle.setAttribute("aria-expanded", open);
    });
    links.querySelectorAll("a").forEach(a => a.addEventListener("click", () => links.classList.remove("open")));
  }

  /* ---------- Typed roles ---------- */
  const typed = document.querySelector(".typed");
  if (typed) {
    const words = JSON.parse(typed.dataset.words);
    let wi = 0, ci = 0, del = false;
    const tick = () => {
      const word = words[wi];
      typed.textContent = word.slice(0, ci);
      if (!del && ci < word.length) ci++;
      else if (!del) { del = true; return setTimeout(tick, 1700); }
      else if (ci > 0) ci--;
      else { del = false; wi = (wi + 1) % words.length; }
      setTimeout(tick, del ? 35 : 70);
    };
    if (reduce) typed.textContent = words[0]; else tick();
  }

  /* ---------- Reveal on scroll ---------- */
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
  }, { threshold: 0.12 });
  document.querySelectorAll(".reveal").forEach(el => io.observe(el));

  /* ---------- Card spotlight ---------- */
  document.querySelectorAll(".card").forEach(card => {
    card.addEventListener("pointermove", e => {
      const r = card.getBoundingClientRect();
      card.style.setProperty("--mx", `${e.clientX - r.left}px`);
      card.style.setProperty("--my", `${e.clientY - r.top}px`);
    });
  });

  /* ---------- Counters ---------- */
  const cio = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      const el = e.target, end = +el.dataset.count, suf = el.dataset.suffix || "";
      const t0 = performance.now(), dur = 1600;
      const step = now => {
        const p = Math.min((now - t0) / dur, 1), v = Math.round(end * (1 - Math.pow(1 - p, 3)));
        el.textContent = v.toLocaleString("en-US") + suf;
        if (p < 1) requestAnimationFrame(step);
      };
      reduce ? (el.textContent = end.toLocaleString("en-US") + suf) : requestAnimationFrame(step);
      cio.unobserve(el);
    });
  }, { threshold: 0.5 });
  document.querySelectorAll("[data-count]").forEach(el => cio.observe(el));

  /* ---------- Class filters ---------- */
  const filters = document.querySelectorAll(".filter");
  filters.forEach(btn => btn.addEventListener("click", () => {
    filters.forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    const f = btn.dataset.filter;
    document.querySelectorAll(".class-card").forEach(c => {
      c.classList.toggle("hide", f !== "all" && c.dataset.cat !== f);
    });
  }));

  /* ---------- Syllabus TOC highlight ---------- */
  const tocLinks = document.querySelectorAll(".toc a");
  if (tocLinks.length) {
    const map = new Map([...tocLinks].map(a => [a.getAttribute("href").slice(1), a]));
    const sio = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (e.isIntersecting) {
          tocLinks.forEach(a => a.classList.remove("on"));
          map.get(e.target.id)?.classList.add("on");
        }
      });
    }, { rootMargin: "-40% 0px -55% 0px" });
    document.querySelectorAll(".syl").forEach(s => sio.observe(s));
  }

  /* ---------- Image lightbox ---------- */
  const box = document.querySelector(".lightbox");
  if (box) {
    const big = box.querySelector("img");
    document.querySelectorAll(".zoom").forEach(b => b.addEventListener("click", () => {
      big.src = b.dataset.full;
      big.alt = b.querySelector("img").alt;
      box.showModal();
      box.scrollTop = 0;
    }));
    box.addEventListener("click", e => { if (e.target !== big) box.close(); });
  }

  /* ---------- Year ---------- */
  document.querySelectorAll("[data-year]").forEach(el => (el.textContent = new Date().getFullYear()));
})();
