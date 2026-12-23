/* Super admin console. The super admin runs the system and has no family:
   statistics, families and invitations, learning materials (games on/off,
   preview) and system settings. */
(function (BP) {
  "use strict";
  const { h, store } = BP;
  const cloud = BP.cloud;
  if (!cloud?.enabled) return;

  const TABS = [
    ["", "📊 Overview"],
    ["families", "👪 Families"],
    ["learning", "📚 Learning"],
    ["system", "⚙️ System"],
  ];
  const DAY = 864e5;
  const fmtDate = (d) => (d ? new Date(d).toLocaleDateString([], { year: "numeric", month: "short", day: "numeric" }) : "–");
  const fmtMin = (ms) => {
    const m = Math.round(ms / 60000);
    return m < 60 ? `${m} min` : `${Math.floor(m / 60)} h ${m % 60} m`;
  };
  const num = (n) => Number(n || 0).toLocaleString();
  const status = () => h("p.form-msg", { role: "status", "aria-live": "polite" });
  const say = (el, text, good) => ((el.textContent = text), el.classList.toggle("good", !!good));
  const kpi = (label, value, sub) => h("div.kpi", h("small", label), h("b", String(value)), sub ? h("small.kpi-sub", sub) : null);
  async function busy(btn, fn) {
    if (btn.disabled) return;
    const label = btn.textContent;
    btn.disabled = true;
    btn.textContent = "Please wait…";
    try {
      await fn();
    } finally {
      btn.disabled = false;
      btn.textContent = label;
    }
  }

  /* ---------- one child's numbers, from the saved progress ---------- */
  function childStats(p) {
    const games = Object.values(p?.games || {});
    const days = Object.entries(p?.days || {});
    const weekAgo = Date.now() - 7 * DAY;
    const last = Math.max(0, ...games.map((g) => g.last || 0), ...(p?.history || []).map((r) => r.t || 0));
    return {
      plays: games.reduce((n, g) => n + (g.plays || 0), 0),
      ms: days.reduce((n, [, d]) => n + (d.ms || 0), 0),
      stars: p ? store.totalStars(p) : 0,
      last,
      activeWeek: days.some(([d, v]) => v.ms > 0 && new Date(d).getTime() >= weekAgo - DAY),
    };
  }

  /* ---------- a bar list: label, bar, value (one series, one colour) ---------- */
  function barList(rows, fmt = num) {
    const max = Math.max(1, ...rows.map((r) => r.value));
    return h("div.bars.admin-bars", rows.map((r) =>
      h("div.bar-row", { title: `${r.label}: ${fmt(r.value)}` },
        h("span", r.label),
        h("div.bar", { role: "img", "aria-label": `${r.label}: ${fmt(r.value)}` }, h("i", { style: `width:${(100 * r.value) / max}%` })),
        h("span.bar-val", fmt(r.value)))));
  }

  /* ---------- games finished per day, last 14 days ---------- */
  function activityChart(kids) {
    const days = [];
    const start = new Date();
    start.setHours(0, 0, 0, 0);
    for (let k = 13; k >= 0; k--) days.push({ t: start.getTime() - k * DAY, n: 0 });
    for (const c of kids) for (const r of c.data?.history || []) {
      const d = days.find((x) => r.t >= x.t && r.t < x.t + DAY);
      if (d) d.n++;
    }
    const max = Math.max(1, ...days.map((d) => d.n));
    const total = days.reduce((n, d) => n + d.n, 0);
    const label = (d) => new Date(d.t).toLocaleDateString([], { weekday: "short", month: "short", day: "numeric" });
    const tip = h("div.chart-tip", { hidden: true });
    const cols = days.map((d, i) => {
      const col = h("div.col", { tabindex: 0, "aria-label": `${label(d)}: ${d.n} games` },
        h("i", { style: `height:${d.n ? Math.max(4, (100 * d.n) / max) : 0}%` }),
        h("small", i % 2 === 1 ? "" : new Date(d.t).getDate()));
      const show = () => {
        tip.hidden = false;
        tip.textContent = `${label(d)}: ${d.n} game${d.n === 1 ? "" : "s"}`;
        tip.style.left = `${((i + 0.5) / days.length) * 100}%`;
      };
      col.onmouseenter = col.onfocus = show;
      col.onmouseleave = col.onblur = () => (tip.hidden = true);
      return col;
    });
    return h("div.card",
      h("h2", "Games finished, last 14 days"),
      h("p.muted.card-sub", total ? `${num(total)} games in two weeks. Point at a day for its number.` : "No games finished in the last two weeks."),
      h("div.col-chart", { role: "group", "aria-label": "Games finished per day" }, h("span.col-max", num(max)), ...cols, tip),
      h("details.table-view", h("summary", "Show as a table"),
        h("table.data", h("thead", h("tr", h("th", "Day"), h("th", "Games"))), h("tbody", days.slice().reverse().map((d) => h("tr", h("td", label(d)), h("td", String(d.n))))))));
  }

  BP.route("/admin", (app) => adminPage(app, ""));
  BP.route("/admin/:tab", (app, tab) => adminPage(app, tab));

  function adminPage(app, tab) {
    BP.applyTheme("sunny");
    if (!cloud.isAdmin) return BP.go("/parents", true);
    if (!TABS.some(([k]) => k === tab)) return BP.go("/admin", true);
    if (!BP.grownUpOK()) {
      app.append(h("div.screen", h("div.card.gate", h("div", { style: "font-size:64px" }, "🛡️"), h("h1", "Admin"), h("p.muted", { style: "font-weight:700;margin:8px 0 18px" }, "Enter your PIN to open the admin console."),
        h("button.btn.big", { onclick: () => BP.gate(() => BP.render(), "Admin") }, "Open"),
        h("p", { style: "margin-top:16px" }, h("button.btn.small.ghost", { onclick: () => BP.signOutFlow() }, "Sign out")))));
      BP.gate(() => BP.render(), "Admin");
      return;
    }
    const screen = h("div.screen.parents.admin");
    app.append(screen);
    const D = { families: [], approved: [], kids: [], settings: null, settingsError: null, admins: [] };
    let filter = "";

    async function load() {
      let problem = null;
      try {
        const timeout = new Promise((_, no) => setTimeout(() => no(new Error("The server took too long to answer (15 s).")), 15000));
        const [f, a, k, s, ad] = await Promise.race([Promise.all([
          cloud.sb.rpc("admin_families"),
          cloud.sb.from("approved_parents").select("email,note,added_at").order("added_at"),
          cloud.sb.from("children").select("id,parent_id,name,grade,data,created_at,updated_at").order("created_at"),
          cloud.sb.from("app_settings").select("disabled_games,announcement,updated_at").eq("id", 1).maybeSingle(),
          cloud.sb.from("app_admins").select("email,added_at"),
        ]), timeout]);
        problem = f.error || a.error || k.error;
        if (!problem) {
          D.families = f.data || [];
          D.approved = a.data || [];
          D.kids = k.data || [];
          D.settings = s.error ? null : s.data || { disabled_games: [], announcement: null };
          D.settingsError = s.error || null;
          D.admins = ad.data || [];
          if (D.settings) cloud.appSettings = D.settings;
        }
      } catch (e) {
        problem = e;
      }
      if (problem) {
        const why = h("p.form-msg");
        say(why, `Couldn't load the admin data: ${cloud.explain(problem)}`);
        console.warn("admin", problem);
        return screen.replaceChildren(h("div.card.gate", h("div", { style: "font-size:56px" }, "⚠️"), h("h1", "Admin"), why,
          h("p.muted", { style: "font-weight:700" }, (problem.code ? `Code ${problem.code}: ` : "") + (problem.message || "")),
          h("div.row", { style: "justify-content:center;flex-wrap:wrap;margin-top:12px" },
            h("button.btn.good", { onclick: () => (screen.replaceChildren(h("p.muted", "Loading…")), load()) }, "Try again"),
            h("button.btn.ghost", { onclick: () => BP.signOutFlow() }, "Sign out"))));
      }
      draw();
    }

    /* Everyone the admin manages: invited emails plus families, admins left out. */
    function people() {
      const adminEmails = new Set(D.admins.map((a) => a.email.toLowerCase()).concat((BP.CONFIG.superAdmin || "").toLowerCase()));
      const map = new Map();
      for (const a of D.approved) map.set(a.email.toLowerCase(), { email: a.email.toLowerCase(), note: a.note, invited: a.added_at, approved: true, fam: null });
      for (const f of D.families) {
        const e = f.email.toLowerCase();
        if (f.is_admin || adminEmails.has(e)) continue;
        const row = map.get(e) || { email: e, note: null, invited: f.created_at, approved: !!f.approved, fam: null };
        row.fam = f;
        row.approved = !!f.approved;
        map.set(e, row);
      }
      for (const e of adminEmails) map.delete(e);
      return [...map.values()].map((r) => {
        const kids = r.fam ? D.kids.filter((c) => c.parent_id === r.fam.parent_id) : [];
        const state = !r.approved ? "removed" : r.fam?.last_seen ? "active" : "invited";
        return { ...r, kids, state, last: Math.max(0, ...kids.map((c) => childStats(c.data).last)) };
      });
    }

    function draw() {
      const head = h("div.page-head",
        h("span.emoji", { style: "font-size:56px" }, "🛡️"),
        h("div", h("h1", "BrightPath admin"), h("p", { style: "font-weight:800" }, `Super admin: ${cloud.user.email}`)),
        h("span.spacer"),
        h("div.row", { style: "flex-wrap:wrap" },
          h("button.btn.ghost", { onclick: () => (screen.replaceChildren(h("p.muted", "Loading…")), load()) }, "↻ Refresh"),
          h("button.btn.ghost", { onclick: () => BP.signOutFlow() }, "Sign out")));
      const tabs = h("div.tabs.admin-tabs", { role: "tablist" }, TABS.map(([k, t]) =>
        h("button.tab" + (k === tab ? ".on" : ""), { role: "tab", "aria-selected": String(k === tab), onclick: () => BP.go(k ? "/admin/" + k : "/admin") }, t)));
      const body = tab === "families" ? familiesTab() : tab === "learning" ? learningTab() : tab === "system" ? systemTab() : overviewTab();
      screen.replaceChildren(head, tabs, ...[].concat(body));
    }

    /* ---------- overview ---------- */
    function overviewTab() {
      const ps = people();
      const famKids = D.kids.filter((c) => c.parent_id !== cloud.user.id);
      const stats = famKids.map((c) => ({ c, s: childStats(c.data) }));
      const sum = (k) => stats.reduce((n, x) => n + x.s[k], 0);
      const parts = [];
      const leftovers = D.kids.filter((c) => c.parent_id === cloud.user.id);
      if (leftovers.length) parts.push(leftoverCard(leftovers));
      parts.push(h("div.card",
        h("h2", "At a glance"),
        h("div.kpis",
          kpi("Active families", ps.filter((p) => p.state === "active").length),
          kpi("Waiting to activate", ps.filter((p) => p.state === "invited").length),
          kpi("Children", famKids.length),
          kpi("Active this week", stats.filter((x) => x.s.activeWeek).length, "children who played"),
          kpi("Games finished", num(sum("plays"))),
          kpi("Play time", fmtMin(sum("ms"))),
          kpi("Stars earned", num(sum("stars"))),
          kpi("Games switched on", `${BP.games.length - (D.settings?.disabled_games?.length || 0)}/${BP.games.length}`))));
      parts.push(activityChart(famKids));

      const byGrade = store.GRADES.map((g) => ({ label: g.name, value: famKids.filter((c) => c.grade === g.id).length }));
      const plays = new Map();
      for (const { c } of stats) for (const [id, g] of Object.entries(c.data?.games || {})) {
        const x = plays.get(id) || { plays: 0, kids: 0 };
        x.plays += g.plays || 0;
        x.kids += 1;
        plays.set(id, x);
      }
      const byWorld = BP.WORLDS.map((w) => ({ label: `${w.emoji} ${w.name}`, value: BP.games.filter((g) => g.world === w.id).reduce((n, g) => n + (plays.get(g.id)?.plays || 0), 0) }));
      parts.push(h("div.admin-two",
        h("div.card", h("h2", "Children by grade"), barList(byGrade)),
        h("div.card", h("h2", "Games finished by world"), barList(byWorld))));

      const top = [...plays.entries()].map(([id, x]) => ({ g: BP.game(id), ...x })).filter((x) => x.g && x.plays).sort((a, b) => b.plays - a.plays).slice(0, 10);
      parts.push(h("div.card", h("h2", "Most played games"), top.length
        ? h("div", { style: "overflow:auto" }, h("table.data", h("thead", h("tr", ["Game", "World", "Games finished", "Children who played"].map((t) => h("th", t)))),
            h("tbody", top.map((x) => h("tr", h("td", x.g.icon, " ", x.g.title), h("td", BP.world(x.g.world).name), h("td", num(x.plays)), h("td", String(x.kids)))))))
        : h("p.muted", "No games played yet.")));

      const recent = stats.filter((x) => x.s.last).sort((a, b) => b.s.last - a.s.last).slice(0, 8);
      const owner = (c) => D.families.find((f) => f.parent_id === c.parent_id)?.email || "–";
      parts.push(h("div.card", h("h2", "Recently active children"), recent.length
        ? h("div", { style: "overflow:auto" }, h("table.data", h("thead", h("tr", ["Child", "Family", "Grade", "Last played", "Stars"].map((t) => h("th", t)))),
            h("tbody", recent.map(({ c, s }) => h("tr", h("td", c.name), h("td", owner(c)), h("td", store.GRADES[c.grade]?.name || ""), h("td", new Date(s.last).toLocaleString([], { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" })), h("td", String(s.stars)))))))
        : h("p.muted", "No one has played yet.")));
      return parts;
    }

    /* Players saved on the admin account before it became family-free. */
    function leftoverCard(list) {
      const msg = status();
      const del = h("button.btn.small", { style: "--b:var(--bad);--bd:var(--bad-d)", onclick: () => confirmSheet(`Delete ${list.map((c) => c.name).join(", ")}?`, "The admin account doesn't have a family. This deletes the player(s) saved on it and their progress.", "Delete", async () => {
        const { error } = await cloud.sb.from("children").delete().in("id", list.map((c) => c.id));
        if (error) return say(msg, cloud.explain(error));
        BP.toast("Deleted", "🗑️");
        load();
      }) }, "Delete");
      return h("div.card.notice-card", h("h2", "🧹 Players on the admin account"),
        h("p", { style: "font-weight:700" }, `The admin account runs the system and doesn't have a family. It still has ${list.length} player${list.length > 1 ? "s" : ""} from before: ${list.map((c) => c.name).join(", ")}.`),
        h("div.row", { style: "margin-top:10px" }, del), msg);
    }

    /* ---------- families ---------- */
    function familiesTab() {
      const all = people();
      const msg = status();
      const email = h("input.sel.wide", { type: "email", placeholder: "parent@example.com", "aria-label": "Parent email", autocomplete: "off" });
      const note = h("input.sel.wide", { placeholder: "Note (optional), e.g. Abebe family", "aria-label": "Note", maxlength: 200 });
      const add = h("button.btn.good", { type: "submit" }, "✉️ Send invitation");
      const form = h("form.admin-add", { novalidate: true }, email, note, add);
      form.onsubmit = (e) => {
        e.preventDefault();
        const em = email.value.trim().toLowerCase();
        if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em)) return say(msg, "Enter a valid email address.");
        const known = all.find((p) => p.email === em);
        if (known?.state === "active") return say(msg, `${em} has already activated their account.`);
        if (D.admins.some((a) => a.email.toLowerCase() === em)) return say(msg, `${em} is a super admin.`);
        busy(add, async () => {
          try {
            await cloud.invite(em, note.value.trim());
          } catch (err) {
            await load();
            return sayLater(err.message);
          }
          await load();
          sayLater(`Invitation sent to ${em}. They open the link in the email to activate their account.`, true);
        });
      };
      // The tab redraws after loading; put the message on the new one.
      const sayLater = (text, good) => {
        const m = screen.querySelector(".fam-msg");
        if (m) say(m, text, good);
      };
      msg.classList.add("fam-msg");

      const act = (label, cls, fn) => {
        const b = h("button.btn.small" + cls, { onclick: () => busy(b, fn) }, label);
        return b;
      };
      const resend = (p) => act("Resend invite", "", async () => {
        try {
          await cloud.invite(p.email);
          say(msg, `Invitation sent again to ${p.email}.`, true);
        } catch (err) {
          say(msg, err.message);
        }
      });
      const reset = (p) => act("Reset password", ".ghost", async () => {
        try {
          await cloud.sendReset(p.email);
          say(msg, `Password reset email sent to ${p.email}.`, true);
        } catch (err) {
          say(msg, err.message);
        }
      });
      const remove = (p) => h("button.btn.small.ghost", { onclick: () => confirmSheet(`Remove access for ${p.email}?`, "They can't sign in to their family any more. Their children's progress stays saved, and you can restore access later.", "Remove access", async () => {
        const { error } = await cloud.sb.from("approved_parents").delete().eq("email", p.email);
        if (error) return say(msg, cloud.explain(error));
        await load();
        sayLater(`${p.email} no longer has access.`, true);
      }) }, "Remove");
      const restore = (p) => act("Restore access", "", async () => {
        const { error } = await cloud.sb.from("approved_parents").upsert({ email: p.email, note: p.note || null, added_by: cloud.user.id }, { onConflict: "email", ignoreDuplicates: true });
        if (error) return say(msg, cloud.explain(error));
        await load();
        sayLater(`${p.email} has access again.`, true);
      });

      const search = h("input.sel.wide", { type: "search", placeholder: "Search by email or note", "aria-label": "Search families", value: filter });
      const tbody = h("tbody");
      const fill = () => {
        const q = filter.trim().toLowerCase();
        const rows = all.filter((p) => !q || p.email.includes(q) || (p.note || "").toLowerCase().includes(q))
          .sort((a, b) => ({ invited: 0, active: 1, removed: 2 })[a.state] - ({ invited: 0, active: 1, removed: 2 })[b.state] || a.email.localeCompare(b.email));
        tbody.replaceChildren(...(rows.length ? rows.map((p) => h("tr",
          h("td", h("b", p.email), p.note ? h("small.muted.cell-note", p.note) : null),
          h("td", p.state === "active" ? "✅ Active" : p.state === "invited" ? "✉️ Invited" : "🚫 No access"),
          h("td", String(p.kids.length)),
          h("td", p.state === "invited" ? `Invited ${fmtDate(p.invited)}` : p.fam?.last_seen ? fmtDate(p.fam.last_seen) : "–"),
          h("td", h("div.row.inv-actions",
            p.fam && p.kids.length ? h("button.btn.small", { onclick: () => openFamily(p) }, "View") : null,
            p.state === "invited" ? resend(p) : null,
            p.state === "active" ? reset(p) : null,
            p.state === "removed" ? restore(p) : remove(p))))) : [h("tr", h("td", { colspan: 5 }, h("span.muted", q ? "No matches." : "No parents yet. Invite one above.")))]));
      };
      search.oninput = () => ((filter = search.value), fill());
      fill();
      const count = (s) => all.filter((p) => p.state === s).length;
      return [
        h("div.card",
          h("h2", "Invite a parent"),
          h("p.muted.card-sub", "Only you can add parents. They get an email with a link that activates their account."),
          form, msg),
        h("div.card",
          h("h2", "Families"),
          h("p.muted.card-sub", `${count("active")} active · ${count("invited")} waiting to activate · ${count("removed")} without access`),
          search,
          h("div", { style: "overflow:auto;margin-top:12px" }, h("table.data.families", h("thead", h("tr", ["Parent", "Status", "Children", "Last seen", ""].map((t) => h("th", t)))), tbody))),
      ];
    }

    function openFamily(p) {
      const list = h("div.fam-list");
      let rows = p.kids.slice();
      const drawList = () => list.replaceChildren(...(rows.length ? rows.map((c) => {
        const s = childStats(c.data);
        return h("div.fam-kid", BP.avatar(c.data, 44),
          h("div", h("b", c.name), h("small", `${store.GRADES[c.grade]?.name || ""} · ⭐ ${s.stars} · ${s.plays} games · ${fmtMin(s.ms)} · last played ${s.last ? fmtDate(s.last) : "never"}`)),
          h("button.btn.small.ghost", { onclick: () => confirmSheet(`Delete ${c.name}?`, `This permanently deletes ${c.name}'s progress from ${p.email}'s family.`, "Delete", async () => {
            const r = await cloud.sb.from("children").delete().eq("id", c.id);
            if (r.error) return BP.toast(cloud.explain(r.error), "⚠️");
            rows = rows.filter((x) => x.id !== c.id);
            load();
            openFamily({ ...p, kids: rows });
          }) }, "Delete"));
      }) : [h("p.muted", "No children.")]));
      drawList();
      BP.sheet([h("h2.fam-head", p.email), h("p.how", `${p.note ? p.note + " · " : ""}Joined ${fmtDate(p.fam?.created_at)} · last seen ${fmtDate(p.fam?.last_seen)}`), list]);
    }

    /* ---------- learning materials ---------- */
    function learningTab() {
      const off = new Set(D.settings?.disabled_games || []);
      const msg = status();
      const plays = new Map();
      for (const c of D.kids) for (const [id, g] of Object.entries(c.data?.games || {})) plays.set(id, (plays.get(id) || 0) + (g.plays || 0));
      const levels = BP.games.reduce((n, g) => n + g.levels.length, 0);
      async function setOn(id, on) {
        const next = new Set(off);
        on ? next.delete(id) : next.add(id);
        const { error } = await cloud.sb.from("app_settings").update({ disabled_games: [...next], updated_at: new Date().toISOString(), updated_by: cloud.user.id }).eq("id", 1);
        if (error) return say(msg, cloud.explain(error));
        D.settings = { ...D.settings, disabled_games: [...next] };
        cloud.appSettings = D.settings;
        draw();
        BP.toast(`${BP.game(id).title} is ${on ? "on" : "off"} for every family`, on ? "✅" : "⏸️");
      }
      const parts = [h("div.card",
        h("h2", "Learning materials"),
        h("p.muted.card-sub", `${BP.games.length} games · ${levels} levels · ${BP.games.length - off.size} switched on. A game you switch off disappears for every family. Progress already made is kept.`),
        D.settings ? null : h("p.form-msg", "Turning games on and off needs the database update: run supabase/003_admin_console.sql in the Supabase SQL Editor, then press Refresh."),
        msg)];
      for (const w of BP.WORLDS) {
        const gs = BP.games.filter((g) => g.world === w.id).sort((a, b) => (a.levels[0].g ?? 0) - (b.levels[0].g ?? 0));
        parts.push(h("div.card", { style: `--w:var(--w-${w.id})` },
          h("h2", w.emoji, " ", w.name, h("small.muted", { style: "font-size:15px;margin-left:8px" }, w.blurb)),
          h("div.lm-list", gs.map((g) => {
            const on = !off.has(g.id);
            const first = BP.levelGrade(g.levels[0]), last = BP.levelGrade(g.levels[g.levels.length - 1]);
            return h("div.lm-game" + (on ? "" : ".off"),
              h("div.lm-row",
                h("span.gicon.emoji", g.icon),
                h("div.lm-txt", h("b", g.title), h("small", `${g.levels.length} level${g.levels.length > 1 ? "s" : ""} · ${first === last ? first : first + " – " + last} · ${num(plays.get(g.id) || 0)} games finished`)),
                h("button.btn.small.ghost", { onclick: () => preview(g) }, "▶ Preview"),
                h("button.switch", { role: "switch", "aria-checked": String(on), "aria-label": `${g.title} on for families`, disabled: !D.settings, onclick: async (e) => {
                  const sw = e.currentTarget;
                  if (sw.disabled) return;
                  sw.disabled = true;
                  await setOn(g.id, !on);
                  sw.disabled = false;
                } })),
              h("details.lm-levels", h("summary", "Levels and standards"),
                h("table.data", h("tbody", g.levels.map((L, i) => h("tr", h("td", `Level ${i + 1}`), h("td", L.name), h("td", BP.levelGrade(L)), h("td", L.std ? h("code.std", L.std) : h("span.muted", "–"))))))));
          }))));
      }
      return parts;
    }

    /** Play a game as a preview player that isn't saved anywhere. */
    function preview(g) {
      cloud.previewPlayer();
      BP.openGame(g.id);
    }

    /* ---------- system ---------- */
    function systemTab() {
      const msg = status();
      const text = h("textarea.sel.wide.announce", { maxlength: 300, rows: 3, placeholder: "e.g. New math games this week! The app will be updated on Saturday morning.", "aria-label": "Message to families" }, D.settings?.announcement || "");
      const save = async (value) => {
        const { error } = await cloud.sb.from("app_settings").update({ announcement: value || null, updated_at: new Date().toISOString(), updated_by: cloud.user.id }).eq("id", 1);
        if (error) return say(msg, cloud.explain(error));
        D.settings = { ...D.settings, announcement: value || null };
        cloud.appSettings = D.settings;
        say(msg, value ? "Saved. Families see it on Who's playing? and in the parent zone." : "Message removed.", true);
      };
      const saveBtn = h("button.btn.good", { disabled: !D.settings, onclick: () => busy(saveBtn, () => save(text.value.trim())) }, "Save message");
      const clearBtn = h("button.btn.ghost", { disabled: !D.settings, onclick: () => busy(clearBtn, async () => ((text.value = ""), save(""))) }, "Remove");

      const ps = people();
      const csv = (name, header, rows) => {
        const q = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
        const url = URL.createObjectURL(new Blob([[header, ...rows].map((r) => r.map(q).join(",")).join("\n")], { type: "text/csv" }));
        const a = h("a", { href: url, download: name });
        document.body.append(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1500);
      };
      const exportFamilies = () => csv("brightpath-families.csv", ["Email", "Note", "Status", "Children", "Invited", "Last seen"],
        ps.map((p) => [p.email, p.note || "", p.state, p.kids.length, p.invited ? new Date(p.invited).toISOString() : "", p.fam?.last_seen || ""]));
      const exportChildren = () => csv("brightpath-children.csv", ["Family", "Child", "Grade", "Stars", "Games finished", "Minutes played", "Last played"],
        D.kids.filter((c) => c.parent_id !== cloud.user.id).map((c) => {
          const s = childStats(c.data);
          return [D.families.find((f) => f.parent_id === c.parent_id)?.email || "", c.name, store.GRADES[c.grade]?.name || "", s.stars, s.plays, Math.round(s.ms / 60000), s.last ? new Date(s.last).toISOString() : ""];
        }));

      return [
        h("div.card",
          h("h2", "📣 Message to families"),
          h("p.muted.card-sub", "Shown to every parent on Who's playing? and in the parent zone. Up to 300 characters."),
          D.settings ? null : h("p.form-msg", "Needs the database update: run supabase/003_admin_console.sql in the Supabase SQL Editor, then press Refresh."),
          text, h("div.row", { style: "margin-top:10px;flex-wrap:wrap" }, saveBtn, clearBtn), msg),
        h("div.card",
          h("h2", "⬇️ Export"),
          h("p.muted.card-sub", "Spreadsheets (CSV) of everything in the system."),
          h("div.row", { style: "flex-wrap:wrap" },
            h("button.btn.small", { onclick: exportFamilies }, "Families"),
            h("button.btn.small", { onclick: exportChildren }, "Children's progress"))),
        h("div.card",
          h("h2", "🛡️ Super admins"),
          h("p.muted.card-sub", "Super admins run the system and don't have a family. To add one, add their email to app_admins in the Supabase SQL Editor."),
          h("ul.plain-list", (D.admins.length ? D.admins : [{ email: cloud.user.email }]).map((a) => h("li", h("b", a.email), a.email.toLowerCase() === cloud.user.email.toLowerCase() ? " (you)" : "")))),
        h("div.card",
          h("h2", "🔐 Your account"),
          h("p.muted.card-sub", cloud.user.email),
          h("div.row", { style: "flex-wrap:wrap" },
            h("button.btn.small", { onclick: () => ((BP.afterPin = () => BP.go("/admin/system")), BP.go("/set-pin")) }, "Change PIN"),
            h("button.btn.small.ghost", { onclick: () => BP.signOutFlow() }, "Sign out"))),
      ];
    }

    function confirmSheet(title, text, action, fn) {
      const s = BP.sheet([h("h2", title), h("p.how", text), h("div.row", { style: "justify-content:center;flex-wrap:wrap" },
        h("button.btn.ghost", { onclick: () => s.close() }, "Cancel"),
        h("button.btn", { style: "--b:var(--bad);--bd:var(--bad-d)", onclick: () => (s.close(), fn()) }, action))]);
    }

    screen.append(h("p.muted", "Loading…"));
    load();
  }
})(window.BP);
