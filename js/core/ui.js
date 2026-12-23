/* UI building blocks: mascot, themed scenery, confetti, toasts, sheets,
   avatars, and the hash router. */
(function (BP) {
  "use strict";
  const { h, frag } = BP;

  /* ---------- Pip, the mascot ---------- */
  let mid = 0;
  function mascot(extra = "") {
    const i = ++mid;
    return frag(`
<svg class="mascot ${extra}" viewBox="0 0 120 120" aria-hidden="true">
  <defs>
    <radialGradient id="pipb${i}" cx="38%" cy="30%" r="75%"><stop offset="0" stop-color="#7ff0d9"/><stop offset="1" stop-color="#14b3a0"/></radialGradient>
    <radialGradient id="pips${i}" cx="50%" cy="40%" r="60%"><stop offset="0" stop-color="#fff6b0"/><stop offset="1" stop-color="#ffc531"/></radialGradient>
  </defs>
  <ellipse cx="60" cy="113" rx="30" ry="5" fill="#000" opacity=".12"/>
  <path d="M60 22 Q62 10 70 6" stroke="#0e8f80" stroke-width="3.5" fill="none" stroke-linecap="round"/>
  <path d="M71 -1l2.6 5.4 5.9.8-4.3 4.1 1 5.9-5.2-2.8-5.3 2.8 1-5.9-4.3-4.1 6-.8z" fill="url(#pips${i})" stroke="#e09b00" stroke-width="1.2" stroke-linejoin="round"/>
  <path d="M30 42 L24 18 L46 31 Z" fill="#14b3a0"/><path d="M90 42 L96 18 L74 31 Z" fill="#14b3a0"/>
  <path d="M31 37 L28 24 L40 31 Z" fill="#ff9fb5"/><path d="M89 37 L92 24 L80 31 Z" fill="#ff9fb5"/>
  <ellipse cx="60" cy="66" rx="42" ry="44" fill="url(#pipb${i})"/>
  <ellipse cx="60" cy="84" rx="25" ry="20" fill="#d9fff6" opacity=".8"/>
  <ellipse cx="44" cy="58" rx="12" ry="13.5" fill="#fff"/><ellipse cx="76" cy="58" rx="12" ry="13.5" fill="#fff"/>
  <circle cx="46" cy="60" r="7" fill="#1f2a44"/><circle cx="78" cy="60" r="7" fill="#1f2a44"/>
  <circle cx="48.5" cy="57" r="2.6" fill="#fff"/><circle cx="80.5" cy="57" r="2.6" fill="#fff"/>
  <ellipse class="lid" cx="44" cy="58" rx="12.6" ry="14" fill="#1dbfac"/><ellipse class="lid" cx="76" cy="58" rx="12.6" ry="14" fill="#1dbfac"/>
  <ellipse cx="33" cy="74" rx="6" ry="3.6" fill="#ff8fab" opacity=".7"/><ellipse cx="87" cy="74" rx="6" ry="3.6" fill="#ff8fab" opacity=".7"/>
  <path d="M51 74 Q60 83 69 74" stroke="#1f2a44" stroke-width="3.4" fill="none" stroke-linecap="round"/>
  <ellipse cx="22" cy="80" rx="7" ry="10" fill="#14b3a0" transform="rotate(25 22 80)"/>
  <ellipse cx="98" cy="80" rx="7" ry="10" fill="#14b3a0" transform="rotate(-25 98 80)"/>
</svg>`);
  }

  /* ---------- themed scenery ---------- */
  const THEMES = {
    sunny: { name: "Sunny Hills", emoji: "🌞", price: 0 },
    ocean: { name: "Ocean Breeze", emoji: "🌊", price: 0 },
    candy: { name: "Candy Land", emoji: "🍭", price: 60 },
    jungle: { name: "Jungle Trek", emoji: "🌴", price: 60 },
    space: { name: "Starry Space", emoji: "🪐", price: 90 },
  };

  function cloud(x, y, s, dur, o = 0.95) {
    return `<g style="animation:drift ${dur}s linear infinite;animation-delay:-${(x / 100) * dur}s" opacity="${o}">
      <g transform="translate(0 ${y}) scale(${s})" fill="#fff"><ellipse cx="0" cy="0" rx="60" ry="28"/><ellipse cx="-30" cy="6" rx="38" ry="22"/><ellipse cx="34" cy="8" rx="40" ry="20"/><ellipse cx="6" cy="-18" rx="34" ry="24"/></g></g>`;
  }
  const SCENES = {
    sunny: () => `
      <circle cx="1240" cy="120" r="70" fill="#ffe066"/><circle cx="1240" cy="120" r="100" fill="#ffe066" opacity=".25"><animate attributeName="r" values="95;115;95" dur="5s" repeatCount="indefinite"/></circle>
      ${cloud(10, 110, 1, 90)}${cloud(45, 190, 0.7, 120)}${cloud(75, 80, 0.85, 100)}
      <path d="M0 640 Q240 520 480 600 T960 590 T1440 560 V900 H0Z" fill="#9be07a"/>
      <path d="M0 720 Q300 620 620 700 T1200 680 T1440 690 V900 H0Z" fill="#6ccc5a"/>
      <path d="M0 800 Q360 730 720 790 T1440 770 V900 H0Z" fill="#4fb84a"/>
      <g fill="#3d9c3e"><circle cx="180" cy="590" r="34"/><rect x="174" y="600" width="12" height="40" fill="#8a5a33"/><circle cx="1180" cy="610" r="40"/><rect x="1173" y="620" width="14" height="44" fill="#8a5a33"/></g>
      <g font-size="26">${[120, 420, 760, 980, 1320].map((x, i) => `<text x="${x}" y="${760 + (i % 2) * 40}">${["🌼", "🌷", "🌼", "🌻", "🌷"][i]}</text>`).join("")}</g>`,
    ocean: () => `
      <circle cx="1220" cy="130" r="64" fill="#fff4b8"/>
      ${cloud(20, 120, 0.8, 110)}${cloud(65, 70, 0.6, 140)}
      <text x="300" y="160" font-size="34">🕊️</text><text x="900" y="110" font-size="26">🕊️</text>
      <g><path d="M0 620 Q180 590 360 620 T720 620 T1080 620 T1440 620 V900 H0Z" fill="#5fd0f5"><animateTransform attributeName="transform" type="translate" values="0 0;-40 6;0 0" dur="7s" repeatCount="indefinite"/></path>
      <path d="M0 690 Q180 650 360 690 T720 690 T1080 690 T1440 690 V900 H0Z" fill="#22b0e6"><animateTransform attributeName="transform" type="translate" values="0 0;40 -6;0 0" dur="6s" repeatCount="indefinite"/></path>
      <path d="M0 770 Q200 740 420 770 T840 770 T1440 770 V900 H0Z" fill="#0d8fcb"/></g>
      <path d="M1040 650 Q1160 560 1300 650Z" fill="#f6d58e"/><text x="1150" y="620" font-size="60">🌴</text>
      <text x="200" y="740" font-size="34">🐠</text><text x="640" y="820" font-size="30">🐚</text>`,
    candy: () => `
      ${cloud(15, 120, 0.9, 100)}${cloud(60, 80, 0.7, 130)}${cloud(85, 200, 0.6, 115)}
      <path d="M0 650 Q260 560 520 640 T1040 620 T1440 600 V900 H0Z" fill="#ffc2e2"/>
      <path d="M0 740 Q320 660 700 730 T1440 710 V900 H0Z" fill="#ff9ccd"/>
      <path d="M0 820 Q380 770 760 820 T1440 800 V900 H0Z" fill="#ff7ab8"/>
      ${[160, 520, 1000, 1300].map((x, i) => `<g transform="translate(${x} ${600 + (i % 2) * 30})"><rect x="-4" y="0" width="8" height="90" fill="#fff"/><circle r="34" fill="${["#ff4fa0", "#00bfa5", "#ffb300", "#8c6cff"][i]}"/><circle r="22" fill="none" stroke="#fff" stroke-width="7" stroke-dasharray="18 10"/></g>`).join("")}`,
    jungle: () => `
      <circle cx="1240" cy="120" r="60" fill="#fff59d"/>
      <path d="M0 640 Q260 560 560 630 T1100 610 T1440 600 V900 H0Z" fill="#7ed957"/>
      <path d="M0 740 Q300 660 680 730 T1440 700 V900 H0Z" fill="#4cb944"/>
      <path d="M0 820 Q380 770 760 820 T1440 800 V900 H0Z" fill="#2e9d4f"/>
      <g opacity=".9"><path d="M-20 0 Q120 80 60 260 Q40 120 -20 80Z" fill="#2e9d4f"/><path d="M-20 0 Q200 40 220 200 Q140 80 -20 60Z" fill="#43b85c"/>
      <path d="M1460 0 Q1320 80 1380 260 Q1400 120 1460 80Z" fill="#2e9d4f"/><path d="M1460 0 Q1240 40 1220 200 Q1300 80 1460 60Z" fill="#43b85c"/></g>
      <text x="1080" y="600" font-size="58">🌴</text><text x="210" y="620" font-size="50">🌳</text><text x="720" y="590" font-size="30">🦜</text><text x="400" y="780" font-size="30">🍄</text>`,
    space: () => `
      ${Array.from({ length: 90 }, (_, i) => {
        const x = (i * 137.5) % 1440, y = (i * 73.3) % 900, r = (i % 3) * 0.7 + 0.8;
        return `<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${r}" fill="#fff" opacity="${0.4 + (i % 5) / 10}"><animate attributeName="opacity" values="1;.2;1" dur="${2 + (i % 5)}s" repeatCount="indefinite"/></circle>`;
      }).join("")}
      <circle cx="1200" cy="160" r="70" fill="#ff9f6b"/><ellipse cx="1200" cy="160" rx="120" ry="22" fill="none" stroke="#ffd6a8" stroke-width="8" transform="rotate(-18 1200 160)"/>
      <circle cx="180" cy="760" r="120" fill="#6a5acd" opacity=".55"/><circle cx="150" cy="730" r="22" fill="#5848b8" opacity=".7"/>
      <text x="320" y="200" font-size="40">🚀</text><text x="900" y="700" font-size="34">🛸</text><text x="1300" y="720" font-size="30">🌙</text>`,
  };
  function applyTheme(theme) {
    if (!THEMES[theme]) theme = "sunny";
    document.documentElement.dataset.theme = theme;
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.content = getComputedStyle(document.documentElement).getPropertyValue("--sky1").trim() || "#7cc8ff";
    const scene = document.getElementById("scene");
    if (scene.dataset.theme === theme) return;
    scene.dataset.theme = theme;
    scene.innerHTML = `<svg viewBox="0 0 1440 900" preserveAspectRatio="xMidYMax slice"><style>@keyframes drift{from{transform:translateX(-300px)}to{transform:translateX(1700px)}}text{font-family:${getComputedStyle(document.documentElement).getPropertyValue("--emoji")}}</style>${SCENES[theme]()}</svg>`;
  }
  function applyMotion() {
    const m = BP.store.settings.motion;
    const reduce = m === "reduce" || (m === "auto" && matchMedia("(prefers-reduced-motion: reduce)").matches);
    document.documentElement.dataset.motion = reduce ? "reduce" : "full";
    BP.reduced = reduce;
  }

  /* ---------- confetti ---------- */
  let fxCanvas, fxCtx, parts = [], raf = 0;
  function fxLoop() {
    const W = fxCanvas.width, H = fxCanvas.height;
    fxCtx.clearRect(0, 0, W, H);
    parts = parts.filter((p) => p.life > 0 && p.y < H + 40);
    for (const p of parts) {
      p.vy += p.g;
      p.vx *= 0.99;
      p.x += p.vx;
      p.y += p.vy;
      p.rot += p.vr;
      p.life--;
      fxCtx.save();
      fxCtx.globalAlpha = Math.min(1, p.life / 30);
      fxCtx.translate(p.x, p.y);
      fxCtx.rotate(p.rot);
      fxCtx.fillStyle = p.c;
      if (p.shape === "star") {
        fxCtx.font = p.s * 2.4 + "px " + "Segoe UI Emoji, Apple Color Emoji, sans-serif";
        fxCtx.fillText(p.e, -p.s, p.s);
      } else if (p.shape === "circle") {
        fxCtx.beginPath();
        fxCtx.arc(0, 0, p.s / 2, 0, 6.3);
        fxCtx.fill();
      } else fxCtx.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2);
      fxCtx.restore();
    }
    raf = parts.length ? requestAnimationFrame(fxLoop) : 0;
  }
  const COLORS = ["#ff5d8f", "#8b5cf6", "#3b9cf5", "#14b88a", "#ffc531", "#ff9f1c"];
  function confetti({ x, y, n = 90, spread = 1, emoji } = {}) {
    if (BP.reduced) return;
    if (!fxCanvas) {
      fxCanvas = document.getElementById("fx");
      fxCtx = fxCanvas.getContext("2d");
    }
    const dpr = Math.min(2, devicePixelRatio || 1);
    if (fxCanvas.width !== innerWidth * dpr) {
      fxCanvas.width = innerWidth * dpr;
      fxCanvas.height = innerHeight * dpr;
    }
    fxCtx.setTransform(1, 0, 0, 1, 0, 0);
    const X = (x ?? innerWidth / 2) * dpr, Y = (y ?? innerHeight / 3) * dpr;
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2, sp = (3 + Math.random() * 9) * spread * dpr;
      parts.push({
        x: X, y: Y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 6 * dpr, g: 0.32 * dpr,
        rot: Math.random() * 6, vr: (Math.random() - 0.5) * 0.3, s: (7 + Math.random() * 8) * dpr,
        c: BP.pick(COLORS), life: 90 + Math.random() * 60,
        shape: emoji ? "star" : BP.pick(["rect", "rect", "circle"]), e: emoji,
      });
    }
    if (!raf) raf = requestAnimationFrame(fxLoop);
  }
  function burstAt(el, opts) {
    const r = el.getBoundingClientRect();
    confetti({ x: r.left + r.width / 2, y: r.top + r.height / 2, n: 34, spread: 0.6, ...opts });
  }

  /* ---------- toast & sheet ---------- */
  function toast(text, emoji = "✨") {
    const t = h("div.toast", h("span.emoji", emoji), text);
    document.getElementById("toast").append(t);
    setTimeout(() => t.remove(), 2700);
  }
  function sheet(content, { onClose, world, dismissable = true } = {}) {
    const close = () => {
      ov.remove();
      document.removeEventListener("keydown", esc);
      onClose && onClose();
    };
    const esc = (e) => e.key === "Escape" && dismissable && close();
    const box = h("div.sheet", { role: "dialog", "aria-modal": "true" });
    if (world) box.style.cssText = `--w:var(--w-${world});--wd:var(--w-${world}-d)`;
    if (dismissable) box.append(h("button.icon-btn.close", { "aria-label": "Close", onclick: () => (BP.sfx("tap"), close()) }, BP.icon("close")));
    BP.append(box, [content]);
    const ov = h("div.overlay", { onclick: (e) => e.target === ov && dismissable && close() }, box);
    document.body.append(ov);
    document.addEventListener("keydown", esc);
    setTimeout(() => (box.querySelector("[data-autofocus]") || box.querySelector("button:not(.close)") || box).focus(), 60);
    return { close, box };
  }

  /* ---------- avatars & stars ---------- */
  function avatar(p, size = 52) {
    const a = BP.store.AVATARS[p?.avatar ?? 0] || BP.store.AVATARS[0];
    return h("span.avatar", { style: `--size:${size}px;--av:${a.c}` }, h("span.face", a.f), p?.hat ? h("span.hat", p.hat) : null);
  }
  function stars(n, max = 3) {
    return h("span.stars", { "aria-label": `${n} of ${max} stars` }, Array.from({ length: max }, (_, i) => h("span.s" + (i < n ? ".on" : ""), "⭐")));
  }
  function bump(sel) {
    document.querySelectorAll(sel).forEach((el) => {
      el.classList.remove("bump");
      void el.offsetWidth;
      el.classList.add("bump");
    });
  }

  /* ---------- router ---------- */
  const routes = [];
  let cleanup = null;
  function route(pattern, fn) {
    routes.push({ re: new RegExp("^" + pattern.replace(/:(\w+)/g, "([^/]+)") + "$"), fn });
  }
  function go(path, replace) {
    const target = "#" + path;
    if (location.hash === target) return render();
    if (replace) location.replace(target);
    else location.hash = target;
  }
  function render() {
    const path = location.hash.slice(1) || "/";
    const redirect = BP.authGuard?.(path.split("?")[0]);
    if (redirect && redirect !== path) return go(redirect, true);
    BP.onRoute?.(path);
    if (cleanup) {
      try {
        cleanup();
      } catch {}
      cleanup = null;
    }
    BP.hush();
    document.querySelectorAll(".overlay").forEach((o) => o.remove());
    const app = document.getElementById("app");
    for (const r of routes) {
      const m = r.re.exec(path);
      if (m) {
        app.replaceChildren();
        const out = r.fn(app, ...m.slice(1).map(decodeURIComponent));
        if (typeof out === "function") cleanup = out;
        window.scrollTo(0, 0);
        return;
      }
    }
    go("/", true);
  }
  window.addEventListener("hashchange", render);

  Object.assign(BP, { mascot, THEMES, applyTheme, applyMotion, confetti, burstAt, toast, sheet, avatar, stars, bump, route, go, render });
})(window.BP);
