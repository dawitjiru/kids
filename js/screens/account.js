/* Parent account screens: sign in / create account / forgot password,
   new password (from the email link), parent PIN, and the super admin page. */
(function (BP) {
  "use strict";
  const { h, store } = BP;
  const cloud = BP.cloud;
  if (!cloud?.enabled) return;

  const brand = () => h("div.logo", BP.mascot(), h("span", "Bright", h("span.b2", "Path"), " Kids"));
  const field = (label, input, hint) => h("label.field", h("span", label), input, hint ? h("small", hint) : null);
  const status = () => h("p.form-msg", { role: "status", "aria-live": "polite" });
  const say = (el, text, good) => ((el.textContent = text), el.classList.toggle("good", !!good));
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

  /* ---------- sign in / create account / forgot password ---------- */
  BP.route("/login", (app) => {
    BP.applyTheme("sunny");
    let mode = "in"; // in | up | reset
    const wrap = h("div.screen.welcome.auth");
    app.append(wrap);
    const draw = () => {
      const email = h("input.sel.wide", { type: "email", autocomplete: "email", inputmode: "email", required: true, placeholder: "you@example.com" });
      const pw = h("input.sel.wide", { type: "password", autocomplete: mode === "up" ? "new-password" : "current-password", minlength: 8, required: true });
      const pw2 = h("input.sel.wide", { type: "password", autocomplete: "new-password", minlength: 8, required: true });
      const show = h("button.btn.small.ghost.show-pw", { type: "button", onclick: () => {
        const t = pw.type === "password" ? "text" : "password";
        pw.type = pw2.type = t;
        show.textContent = t === "text" ? "Hide password" : "Show password";
      } }, "Show password");
      const msg = status();
      const submit = h("button.btn.big.good.wide", { type: "submit" }, mode === "in" ? "Sign in" : mode === "up" ? "Create account" : "Send reset link");
      const form = h("form.card.auth-card", { novalidate: true },
        h("h1", mode === "in" ? "👪 Parent sign in" : mode === "up" ? "👪 Create your parent account" : "🔑 Reset your password"),
        h("p.muted.lead2", mode === "in" ? "Grown-ups sign in to set up and manage their children." : mode === "up" ? "Your email must be approved by the BrightPath admin first." : "We'll email you a link to choose a new password."),
        field("Email", email),
        mode !== "reset" ? field("Password", pw, mode === "up" ? "At least 8 characters." : null) : null,
        mode === "up" ? field("Confirm password", pw2) : null,
        mode !== "reset" ? show : null,
        msg,
        submit,
        h("div.auth-links",
          mode !== "in" ? h("button.link", { type: "button", onclick: () => ((mode = "in"), draw()) }, "Back to sign in") : null,
          mode === "in" ? h("button.link", { type: "button", onclick: () => ((mode = "reset"), draw()) }, "Forgot password?") : null,
          mode === "in" ? h("button.link", { type: "button", onclick: () => ((mode = "up"), draw()) }, "New parent? Create an account") : null,
        ),
      );
      form.onsubmit = (e) => {
        e.preventDefault();
        const em = email.value.trim();
        if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em)) return say(msg, "Please enter your email address.");
        if (mode !== "reset" && pw.value.length < (mode === "up" ? 8 : 1)) return say(msg, mode === "up" ? "Please use at least 8 characters." : "Please enter your password.");
        if (mode === "up" && pw.value !== pw2.value) return say(msg, "The two passwords don't match.");
        busy(submit, async () => {
          say(msg, "");
          try {
            if (mode === "in") {
              await cloud.signIn(em, pw.value);
              BP.go("/", true);
            } else if (mode === "up") {
              const r = await cloud.signUp(em, pw.value);
              if (r === "signed-in") BP.go("/", true);
              else say(msg, `Almost done! We sent a confirmation link to ${em}. Open it on this device, then sign in.`, true);
            } else {
              await cloud.resetPassword(em);
              say(msg, `If ${em} has an account, a reset link is on its way.`, true);
            }
          } catch (err) {
            say(msg, err.message);
          }
        });
      };
      wrap.replaceChildren(brand(), h("p.lead", "Learning games for curious kids · reading · math · science · coding · art"), form);
      wrap.querySelector(".logo .mascot").style.cssText = "width:88px;height:88px";
      setTimeout(() => email.focus(), 60);
    };
    draw();
  });

  /* ---------- new password (from the reset email) ---------- */
  BP.route("/new-password", (app) => {
    BP.applyTheme("sunny");
    const pw = h("input.sel.wide", { type: "password", autocomplete: "new-password", minlength: 8 });
    const pw2 = h("input.sel.wide", { type: "password", autocomplete: "new-password", minlength: 8 });
    const msg = status();
    const submit = h("button.btn.big.good.wide", { type: "submit" }, "Save new password");
    const form = h("form.card.auth-card", { novalidate: true }, h("h1", "🔑 Choose a new password"), field("New password", pw, "At least 8 characters."), field("Confirm password", pw2), msg, submit);
    form.onsubmit = (e) => {
      e.preventDefault();
      if (pw.value.length < 8) return say(msg, "Please use at least 8 characters.");
      if (pw.value !== pw2.value) return say(msg, "The two passwords don't match.");
      busy(submit, async () => {
        try {
          await cloud.updatePassword(pw.value);
          BP.toast("Password changed", "🔑");
          BP.grownUpUnlock();
          BP.go("/", true);
        } catch (err) {
          say(msg, err.message);
        }
      });
    };
    app.append(h("div.screen.welcome.auth", brand(), form));
    setTimeout(() => pw.focus(), 60);
  });

  /* ---------- parent PIN ---------- */
  BP.route("/set-pin", (app) => {
    BP.applyTheme("sunny");
    // Changing an existing PIN needs a grown-up (PIN or password) first.
    if (cloud.hasPin && !BP.grownUpOK()) return BP.gate(() => BP.render(), "Change your PIN"), BP.go("/", true);
    let first = "", entered = "";
    const dots = h("div.entered.pin-dots", [0, 1, 2, 3].map(() => h("i")));
    const title = h("h1");
    const sub = h("p.muted.lead2");
    const msg = status();
    const draw = () => {
      title.textContent = first ? "🔐 Type it again" : cloud.hasPin ? "🔐 Choose a new parent PIN" : "🔐 Create your parent PIN";
      sub.textContent = first ? "Just to be sure." : "4 numbers. You'll use it to open the parent zone and add children. Keep it secret from the kids!";
      [...dots.children].forEach((b, k) => b.classList.toggle("on", k < entered.length));
    };
    async function press(n) {
      if (entered.length >= 4) return;
      BP.sfx("tap");
      entered += n;
      draw();
      if (entered.length < 4) return;
      if (!first) {
        first = entered;
        entered = "";
        return setTimeout(draw, 200);
      }
      if (entered !== first) {
        say(msg, "Those didn't match. Let's start again.");
        first = entered = "";
        return setTimeout(draw, 300);
      }
      try {
        await cloud.setPin(entered);
        BP.grownUpUnlock();
        BP.toast("PIN saved", "🔐");
        const next = BP.afterPin;
        BP.afterPin = null;
        if (next) next();
        else BP.go(store.profiles().length ? "/" : "/welcome", true);
      } catch (err) {
        say(msg, err.message);
        first = entered = "";
        draw();
      }
    }
    const pad = h("div.pad", [1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => h("button", { onclick: () => press(n) }, n)), h("span"), h("button", { onclick: () => press(0) }, 0), h("button", { "aria-label": "Delete", onclick: () => ((entered = entered.slice(0, -1)), draw()) }, "⌫"));
    const card = h("div.card.auth-card.pin-card", title, sub, dots, msg, pad,
      !cloud.hasPin ? h("p", { style: "margin-top:16px" }, h("button.btn.small.ghost", { onclick: () => BP.signOutFlow() }, "Sign out")) : h("p", { style: "margin-top:16px" }, h("button.btn.small.ghost", { onclick: () => BP.go("/parents") }, "Cancel")));
    app.append(h("div.screen.welcome.auth", brand(), card));
    draw();
  });

  /* ---------- sign out ---------- */
  BP.signOutFlow = () => {
    const s = BP.sheet([
      h("div", { style: "font-size:56px" }, "👋"),
      h("h2", "Sign out?"),
      h("p.how", "Progress is saved to your account. Signing out removes your family's players from this device until you sign in again."),
      h("div.row", { style: "justify-content:center;flex-wrap:wrap" },
        h("button.btn.ghost", { onclick: () => s.close() }, "Cancel"),
        h("button.btn.good", { onclick: async () => {
          s.close();
          await cloud.signOut();
          BP.go("/login", true);
        } }, "Sign out")),
    ]);
  };

  /* ---------- players saved on this device before signing in ---------- */
  BP.onOrphans = (list) => {
    setTimeout(() => {
      const s = BP.sheet([
        h("div", { style: "font-size:56px" }, "🧸"),
        h("h2", "Players found on this device"),
        h("p.how", `${list.map((p) => p.name).join(", ")} ${list.length > 1 ? "were" : "was"} playing here before you signed in. Add ${list.length > 1 ? "them" : "this player"} to your account?`),
        h("div.row", { style: "justify-content:center;flex-wrap:wrap" },
          h("button.btn.ghost", { onclick: () => (cloud.adoptOrphans(list, false), s.close(), BP.render()) }, "No, remove"),
          h("button.btn.good", { onclick: () => (cloud.adoptOrphans(list, true), s.close(), BP.render()) }, "Add to my account")),
      ], { dismissable: false });
    }, 400);
  };

  /* ---------- super admin ---------- */
  const fmtDate = (d) => (d ? new Date(d).toLocaleDateString([], { year: "numeric", month: "short", day: "numeric" }) : "–");
  BP.route("/admin", (app) => {
    BP.applyTheme(store.current()?.theme || "sunny");
    if (!cloud.isAdmin) return BP.go("/parents", true);
    if (!BP.grownUpOK()) {
      app.append(h("div.screen", h("div.card.gate", h("div", { style: "font-size:64px" }, "🛡️"), h("h1", "Admin"), h("p", { style: "margin-top:16px" }, h("button.btn.big", { onclick: () => BP.gate(() => BP.render(), "Admin") }, "Open")))));
      BP.gate(() => BP.render(), "Admin");
      return;
    }
    const screen = h("div.screen.parents.admin");
    app.append(screen);
    let families = [], approved = [];
    const msg = status();

    async function load() {
      const [f, a] = await Promise.all([cloud.sb.rpc("admin_families"), cloud.sb.from("approved_parents").select("email,note,added_at").order("added_at")]);
      if (f.error || a.error) return say(msg, cloud.explain(f.error || a.error));
      families = f.data;
      approved = a.data;
      draw();
    }

    function draw() {
      const joined = new Set(families.map((x) => x.email.toLowerCase()));
      const kids = families.reduce((n, x) => n + Number(x.children), 0);
      const email = h("input.sel.wide", { type: "email", placeholder: "parent@example.com", "aria-label": "Parent email", autocomplete: "off" });
      const note = h("input.sel.wide", { placeholder: "Note (optional), e.g. Abebe family", "aria-label": "Note", maxlength: 200 });
      const add = h("button.btn.good", { type: "submit" }, "➕ Approve");
      const form = h("form.admin-add", { novalidate: true }, email, note, add);
      form.onsubmit = (e) => {
        e.preventDefault();
        const em = email.value.trim().toLowerCase();
        if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em)) return say(msg, "Enter a valid email address.");
        busy(add, async () => {
          const { error } = await cloud.sb.from("approved_parents").insert({ email: em, note: note.value.trim() || null, added_by: cloud.user.id });
          if (error) return say(msg, /duplicate/i.test(error.message) ? `${em} is already approved.` : cloud.explain(error));
          say(msg, `${em} is approved. They can now create their account.`, true);
          await load();
        });
      };
      const removeAccess = (em) => confirmSheet(`Remove access for ${em}?`, "They will no longer be able to sign in to their family. Their children's progress stays saved, and you can approve the email again later.", "Remove access", async () => {
        const { error } = await cloud.sb.from("approved_parents").delete().eq("email", em);
        if (error) return say(msg, cloud.explain(error));
        say(msg, `${em} no longer has access.`, true);
        load();
      });

      screen.replaceChildren(
        h("div.page-head", h("span.emoji", { style: "font-size:56px" }, "🛡️"), h("div", h("h1", "Admin"), h("p", { style: "font-weight:800" }, `Super admin: ${cloud.user.email}`)), h("span.spacer"), h("button.btn.ghost", { onclick: () => BP.go("/parents") }, BP.icon("back"), "Parent zone")),
        h("div.card", h("div.kpis", kpi("Parents signed up", families.length), kpi("Children", kids), kpi("Approved emails", approved.length), kpi("Waiting to sign up", approved.filter((a) => !joined.has(a.email.toLowerCase())).length))),
        h("div.card",
          h("h2", "Approve a parent"),
          h("p.muted", { style: "font-weight:700;margin:-6px 0 12px" }, "Only approved emails can create an account. Removing an email locks that parent out."),
          form,
          msg,
          approved.length
            ? h("div", { style: "overflow:auto;margin-top:12px" }, h("table.data", h("thead", h("tr", ["Email", "Note", "Status", "Approved", ""].map((t) => h("th", t)))), h("tbody", approved.map((a) => {
                const isAdminEmail = a.email.toLowerCase() === (BP.CONFIG.superAdmin || "").toLowerCase();
                return h("tr", h("td", a.email), h("td", a.note || h("span.muted", "–")), h("td", joined.has(a.email.toLowerCase()) ? "✅ Signed up" : "⏳ Not yet"), h("td", fmtDate(a.added_at)),
                  h("td", isAdminEmail ? null : h("button.btn.small.ghost", { onclick: () => removeAccess(a.email) }, "Remove")));
              }))))
            : h("p.muted", { style: "margin-top:12px" }, "No parents approved yet."),
        ),
        h("div.card",
          h("h2", "Families"),
          families.length
            ? h("div", { style: "overflow:auto" }, h("table.data", h("thead", h("tr", ["Parent", "Children", "Joined", "Last seen", "Access", ""].map((t) => h("th", t)))), h("tbody", families.map((f) =>
                h("tr", h("td", f.email, f.is_admin ? h("small.muted", " · admin") : null), h("td", String(f.children)), h("td", fmtDate(f.created_at)), h("td", fmtDate(f.last_seen)),
                  h("td", f.is_admin || f.approved ? "✅" : "🚫 Removed"),
                  h("td", h("button.btn.small", { onclick: () => openFamily(f) }, "View")))))))
            : h("p.muted", "No parents have signed up yet."),
        ),
      );
    }

    async function openFamily(f) {
      const { data, error } = await cloud.sb.from("children").select("id,name,grade,data,updated_at").eq("parent_id", f.parent_id).order("created_at");
      if (error) return say(msg, cloud.explain(error));
      const list = h("div.fam-list");
      const drawList = (rows) => list.replaceChildren(...(rows.length ? rows.map((c) => {
        const p = c.data;
        return h("div.fam-kid", BP.avatar(p, 44), h("div", h("b", c.name), h("small", `${store.GRADES[c.grade]?.name || ""} · ⭐ ${store.totalStars(p)} · ${p.history?.length || 0} games · last saved ${fmtDate(c.updated_at)}`)),
          h("button.btn.small.ghost", { onclick: () => confirmSheet(`Delete ${c.name}?`, `This permanently deletes ${c.name}'s progress from ${f.email}'s family.`, "Delete", async () => {
            const r = await cloud.sb.from("children").delete().eq("id", c.id);
            if (r.error) return BP.toast(cloud.explain(r.error), "⚠️");
            rows = rows.filter((x) => x.id !== c.id);
            drawList(rows);
            load();
          }) }, "Delete"));
      }) : [h("p.muted", "No children yet.")]));
      drawList(data);
      BP.sheet([h("h2.fam-head", f.email), h("p.how", `Joined ${fmtDate(f.created_at)} · last seen ${fmtDate(f.last_seen)}`), list]);
    }

    function confirmSheet(title, text, action, fn) {
      const s = BP.sheet([h("h2", title), h("p.how", text), h("div.row", { style: "justify-content:center;flex-wrap:wrap" },
        h("button.btn.ghost", { onclick: () => s.close() }, "Cancel"),
        h("button.btn", { style: "--b:var(--bad);--bd:var(--bad-d)", onclick: () => (s.close(), fn()) }, action))]);
    }
    const kpi = (label, value) => h("div.kpi", h("small", label), h("b", String(value)));

    screen.append(h("p.muted", "Loading…"));
    load();
  });
})(window.BP);
