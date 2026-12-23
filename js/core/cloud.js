/* Parent accounts: sign-in, the parent PIN, and syncing each child's progress
   to the account (Supabase). Games keep working offline; changes upload when
   the device is back online. Without a configured project this file does
   nothing and the app keeps everything on the device. */
(function (BP) {
  "use strict";
  const { store } = BP;
  const C = BP.CONFIG || {};
  const enabled = !!(C.supabaseUrl && C.supabaseKey && window.supabase?.createClient);
  const SYNC_KEY = "brightpath-kids:sync";
  const PIN_KEY = "brightpath-kids:pin";
  const base = () => location.origin + location.pathname;

  const sb = enabled
    ? window.supabase.createClient(C.supabaseUrl, C.supabaseKey, {
        auth: { flowType: "pkce", persistSession: true, autoRefreshToken: true, detectSessionInUrl: true, storageKey: "brightpath-kids-auth" },
      })
    : null;

  const cloud = { enabled, sb, user: null, isAdmin: false, hasPin: false, recovery: false, online: navigator.onLine };
  BP.cloud = cloud;

  /* ---------- what was last uploaded, to spot local and remote changes ---------- */
  const readJSON = (k, d) => {
    try {
      return JSON.parse(localStorage.getItem(k)) || d;
    } catch {
      return d;
    }
  };
  let sync = readJSON(SYNC_KEY, {});
  const saveSync = () => {
    try {
      localStorage.setItem(SYNC_KEY, JSON.stringify(sync));
    } catch {}
  };
  const resetSync = (owner) => {
    sync = { owner, json: {}, at: {}, settings: null };
    saveSync();
  };

  /* ---------- friendly errors ---------- */
  function explain(err) {
    const m = String(err?.message || err || "");
    if (/BP_NOT_APPROVED|Database error saving new user/i.test(m)) return "This email hasn't been approved yet. Ask the BrightPath admin to add it, then try again.";
    if (/Invalid login credentials/i.test(m)) return "That email and password don't match.";
    if (/Email not confirmed/i.test(m)) return "Please confirm your email first. Check your inbox for the link.";
    if (/already registered|already been registered/i.test(m)) return "There's already an account for this email. Try signing in.";
    if (/Password should be|weak/i.test(m)) return "Please use a longer password (at least 8 characters).";
    if (/rate limit|too many/i.test(m)) return "Too many tries. Please wait a minute and try again.";
    if (/Failed to fetch|NetworkError|network/i.test(m)) return "No internet connection. Please connect and try again.";
    if (/BP_PIN_LOCKED/.test(m)) return "Too many wrong PINs. Wait 5 minutes, or use your password.";
    if (/not allowed|permission denied|row-level security/i.test(m)) return "This account doesn't have access right now. Ask the BrightPath admin.";
    return m || "Something went wrong. Please try again.";
  }
  cloud.explain = explain;

  /* ---------- family sync ---------- */
  const fp = (x) => JSON.stringify(x);

  async function pull() {
    const uid = cloud.user.id;
    const [kids, par] = await Promise.all([
      sb.from("children").select("id,data,updated_at").eq("parent_id", uid),
      sb.from("parents").select("settings").eq("id", uid).maybeSingle(),
    ]);
    if (kids.error) throw kids.error;
    if (sync.owner !== uid) resetSync(uid);

    // Players made on this device before anyone signed in.
    const orphans = store.owner ? [] : store.profiles().slice();
    if (store.owner && store.owner !== uid) store.clearAll();

    const local = new Map((store.owner === uid ? store.profiles() : []).map((p) => [p.id, p]));
    const out = [];
    for (const row of kids.data) {
      const mine = local.get(row.id);
      local.delete(row.id);
      const localChanged = mine && fp(mine) !== sync.json[row.id];
      const remoteChanged = row.updated_at !== sync.at[row.id];
      let pick = row.data;
      if (mine && localChanged && (!remoteChanged || (mine.xp || 0) > (row.data.xp || 0))) pick = mine;
      out.push(pick);
      if (pick === row.data) sync.json[row.id] = fp(row.data);
      sync.at[row.id] = row.updated_at;
    }
    // Local players the account doesn't have: new here, or deleted elsewhere.
    for (const [id, p] of local) if (!(id in sync.json)) out.push(p);
    for (const id of Object.keys(sync.json)) if (!out.some((p) => p.id === id)) (delete sync.json[id], delete sync.at[id]);

    const remoteSettings = par.data?.settings || {};
    const settingsChanged = sync.settings != null && fp(store.settings) !== sync.settings;
    const settings = Object.keys(remoteSettings).length && !settingsChanged ? remoteSettings : null;
    if (settings) sync.settings = fp({ ...store.settings, ...settings });
    saveSync();
    store.loadFamily(uid, out, settings);
    sb.from("parents").update({ last_seen: new Date().toISOString() }).eq("id", uid).then(() => {});
    return orphans;
  }

  let pushing = Promise.resolve();
  let pushTimer = 0;
  function schedulePush(delay = 2500) {
    if (!cloud.user || store.owner !== cloud.user.id) return;
    clearTimeout(pushTimer);
    pushTimer = setTimeout(() => (pushing = pushing.then(push, push)), delay);
  }
  async function push() {
    if (!cloud.user || store.owner !== cloud.user.id || !navigator.onLine) return;
    const uid = cloud.user.id;
    const ps = store.profiles();
    const dirty = ps.filter((p) => fp(p) !== sync.json[p.id]);
    if (dirty.length) {
      const snap = dirty.map((p) => [p, fp(p)]);
      const { data, error } = await sb
        .from("children")
        .upsert(snap.map(([p]) => ({ id: p.id, parent_id: uid, name: p.name.slice(0, 18) || "Explorer", grade: p.grade, data: p })))
        .select("id,updated_at");
      if (error) return console.warn("sync", error.message);
      for (const [p, j] of snap) sync.json[p.id] = j;
      for (const r of data || []) sync.at[r.id] = r.updated_at;
    }
    const gone = Object.keys(sync.json).filter((id) => !ps.some((p) => p.id === id));
    if (gone.length) {
      const { error } = await sb.from("children").delete().in("id", gone);
      if (!error) for (const id of gone) (delete sync.json[id], delete sync.at[id]);
    }
    const s = fp(store.settings);
    if (s !== sync.settings) {
      const { error } = await sb.from("parents").update({ settings: store.settings }).eq("id", uid);
      if (!error) sync.settings = s;
    }
    saveSync();
  }
  cloud.pushNow = () => (clearTimeout(pushTimer), (pushing = pushing.then(push, push)));

  /* ---------- PIN ----------
     Checked by the server (bcrypt, 5 tries then a 5-minute lock). A salted
     hash is kept on this device so the grown-up gate also works offline. */
  async function digest(salt, pin) {
    if (!crypto?.subtle) return null;
    const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(salt + ":" + pin));
    return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
  }
  async function cachePin(pin) {
    const salt = BP.uid() + BP.uid();
    const hash = await digest(salt, pin);
    if (hash) localStorage.setItem(PIN_KEY, JSON.stringify({ uid: cloud.user.id, salt, hash }));
  }
  const cachedPin = () => {
    const c = readJSON(PIN_KEY, null);
    return c && c.uid === cloud.user?.id ? c : null;
  };
  let localFails = 0, localLock = 0;
  cloud.setPin = async (pin) => {
    const { error } = await sb.rpc("set_pin", { p_pin: pin });
    if (error) throw new Error(explain(error));
    await cachePin(pin);
    cloud.hasPin = true;
  };
  /** true / false, or throws with a message to show. */
  cloud.checkPin = async (pin) => {
    const c = cachedPin();
    if (c && (!navigator.onLine || Date.now() < localLock)) {
      if (Date.now() < localLock) throw new Error("Too many wrong PINs. Wait a minute, or use your password.");
      const ok = (await digest(c.salt, pin)) === c.hash;
      if (!ok && ++localFails >= 5) (localLock = Date.now() + 60e3), (localFails = 0);
      return ok;
    }
    const { data, error } = await sb.rpc("verify_pin", { p_pin: pin });
    if (error) {
      if (c && /fetch|network/i.test(error.message)) return (await digest(c.salt, pin)) === c.hash;
      throw new Error(explain(error));
    }
    if (data) await cachePin(pin);
    return !!data;
  };
  /** Re-check the account password (for "Forgot PIN?"). */
  cloud.checkPassword = async (password) => {
    const { error } = await sb.auth.signInWithPassword({ email: cloud.user.email, password });
    if (error) throw new Error(explain(error));
    return true;
  };

  /* ---------- account ---------- */
  async function afterSignIn(user) {
    cloud.user = user;
    const [adm, pin] = await Promise.all([sb.rpc("is_admin"), cachedPin() ? { data: true } : sb.rpc("has_pin")]);
    cloud.isAdmin = !!adm.data;
    cloud.hasPin = !!pin.data;
    const orphans = await pull();
    if (orphans.length) BP.onOrphans?.(orphans);
    schedulePush(500);
  }
  cloud.signIn = async (email, password) => {
    const { data, error } = await sb.auth.signInWithPassword({ email: email.trim(), password });
    if (error) throw new Error(explain(error));
    await afterSignIn(data.user);
    BP.grownUpUnlock?.();
  };
  cloud.signUp = async (email, password) => {
    const { data, error } = await sb.auth.signUp({ email: email.trim(), password, options: { emailRedirectTo: base() } });
    if (error) throw new Error(explain(error));
    if (data.session) {
      await afterSignIn(data.user);
      BP.grownUpUnlock?.();
      return "signed-in";
    }
    return "check-email";
  };
  cloud.resetPassword = async (email) => {
    const { error } = await sb.auth.resetPasswordForEmail(email.trim(), { redirectTo: base() });
    if (error) throw new Error(explain(error));
  };
  cloud.updatePassword = async (password) => {
    const { error } = await sb.auth.updateUser({ password });
    if (error) throw new Error(explain(error));
    cloud.recovery = false;
  };
  cloud.signOut = async () => {
    try {
      await cloud.pushNow();
    } catch {}
    await sb.auth.signOut().catch(() => {});
    cloud.user = null;
    cloud.isAdmin = cloud.hasPin = false;
    store.clearAll();
    resetSync(null);
    localStorage.removeItem(PIN_KEY);
  };
  /** Add device-only players to the account, or drop them. */
  cloud.adoptOrphans = (list, keep) => {
    const ps = store.profiles();
    if (keep) for (const p of list) if (!ps.some((x) => x.id === p.id)) ps.push(p);
    store.save(true);
    schedulePush(300);
  };

  /* ---------- route guard: who may see which screen ---------- */
  const PUBLIC = ["/login", "/new-password"];
  BP.authGuard = (path) => {
    if (!enabled) return null;
    if (cloud.recovery) return path === "/new-password" ? null : "/new-password";
    if (!cloud.user) return PUBLIC.includes(path) ? null : "/login";
    if (path === "/login") return "/";
    if (!cloud.hasPin && path !== "/set-pin") return "/set-pin";
    return null;
  };

  /* ---------- boot ---------- */
  cloud.ready = (async () => {
    if (!enabled) return;
    try {
      const { data } = await sb.auth.getSession();
      // PKCE links come back as ?code=…; tidy the address bar afterwards.
      if (/[?&]code=/.test(location.search)) history.replaceState(null, "", location.pathname + location.hash);
      if (data.session?.user) await afterSignIn(data.session.user).catch((e) => {
        // Offline: keep playing with what's on the device.
        if (store.owner === data.session.user.id) {
          cloud.user = data.session.user;
          cloud.hasPin = !!cachedPin();
        } else console.warn("account", e.message);
      });
    } catch (e) {
      console.warn("account", e.message);
    }
    sb.auth.onAuthStateChange((ev, session) => {
      if (ev === "PASSWORD_RECOVERY") {
        cloud.recovery = true;
        cloud.user = session?.user || cloud.user;
        setTimeout(() => BP.go("/new-password"), 0);
      } else if (ev === "SIGNED_OUT" && cloud.user) {
        cloud.user = null;
        store.clearAll();
        resetSync(null);
        setTimeout(() => BP.go("/login"), 0);
      }
    });
    BP.on("saved", () => schedulePush());
    addEventListener("online", () => ((cloud.online = true), cloud.user && pull().then(() => schedulePush(300)).catch(() => {})));
    addEventListener("offline", () => (cloud.online = false));
    document.addEventListener("visibilitychange", () => document.hidden && cloud.user && cloud.pushNow());
  })();
})(window.BP);
