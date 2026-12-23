/* Boot: theme, motion, play-time clock, offline support, first render. */
(function (BP) {
  "use strict";
  const { store } = BP;

  BP.applyMotion();
  matchMedia("(prefers-reduced-motion: reduce)").addEventListener?.("change", BP.applyMotion);
  BP.applyTheme(store.current()?.theme || "sunny");

  // Count active play time (only while the page is visible) for the parent
  // report and the optional daily limit.
  let last = Date.now();
  setInterval(() => {
    const now = Date.now();
    const dt = Math.min(now - last, 20000);
    last = now;
    const p = store.current();
    if (!p || document.hidden) return;
    store.addTime(p, dt);
    const lim = store.settings.timeLimit;
    if (lim && location.hash.startsWith("#/play/") && store.day(p).ms >= lim * 60e3) BP.onBreak();
  }, 10000);
  document.addEventListener("visibilitychange", () => (last = Date.now()));

  // Re-render the open screen when the system theme or motion changes
  BP.on("settings", () => BP.applyMotion());

  // Offline + installable when served over http(s)
  if ("serviceWorker" in navigator && /^https?:$/.test(location.protocol)) {
    window.addEventListener("load", () => navigator.serviceWorker.register("sw.js").catch(() => {}));
  }

  if (!location.hash) history.replaceState(null, "", location.pathname + location.search + "#/");
  // Wait for the parent account (if any) before the first screen.
  const app = document.getElementById("app");
  if (BP.cloud?.enabled) app.replaceChildren(BP.h("div.screen.loading", BP.mascot(), BP.h("p", "Loading…")));
  Promise.resolve(BP.cloud?.ready).finally(() => {
    BP.applyTheme(store.current()?.theme || "sunny");
    BP.render();
    document.documentElement.classList.add("ready");
  });
})(window.BP);
