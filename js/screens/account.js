/* Parent account screens: sign in / forgot password, activate (from the
   admin's invitation email), new password (from the reset email), parent PIN,
   and the super admin page. Parents can't sign themselves up: the super admin
   invites them. */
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

  /** After sign-in the account's role decides the first screen. */
  function landByRole() {
    BP.toast(cloud.isAdmin ? "Welcome, super admin" : "Welcome back!", cloud.isAdmin ? "🛡️" : "👪");
    if (!cloud.hasPin) BP.afterPin = cloud.isAdmin ? () => BP.go("/admin", true) : null;
    BP.go(cloud.isAdmin ? "/admin" : store.profiles().length ? "/profiles" : "/", true);
  }

  /* ---------- sign in / forgot password ---------- */
  BP.route("/login", (app) => {
    BP.applyTheme("sunny");
    let mode = "in"; // in | reset (parents join by invitation only)
    const wrap = h("div.screen.welcome.auth");
    app.append(wrap);
    const draw = () => {
      const email = h("input.sel.wide", { type: "email", autocomplete: "email", inputmode: "email", required: true, placeholder: "you@example.com" });
      const pw = h("input.sel.wide", { type: "password", autocomplete: "current-password", required: true });
      const show = h("button.btn.small.ghost.show-pw", { type: "button", onclick: () => {
        const t = pw.type === "password" ? "text" : "password";
        pw.type = t;
        show.textContent = t === "text" ? "Hide password" : "Show password";
      } }, "Show password");
      const msg = status();
      if (cloud.linkError) say(msg, cloud.linkError), (cloud.linkError = null);
      const submit = h("button.btn.big.good.wide", { type: "submit" }, mode === "in" ? "Sign in" : "Send reset link");
      const form = h("form.card.auth-card", { novalidate: true },
        h("h1", mode === "in" ? "👪 Parent sign in" : "🔑 Reset your password"),
        h("p.muted.lead2", mode === "in" ? "Grown-ups sign in to set up and manage their children." : "We'll email you a link to choose a new password."),
        field("Email", email),
        mode !== "reset" ? field("Password", pw) : null,
        mode !== "reset" ? show : null,
        msg,
        submit,
        h("div.auth-links",
          mode !== "in" ? h("button.link", { type: "button", onclick: () => ((mode = "in"), draw()) }, "Back to sign in") : null,
          mode === "in" ? h("button.link", { type: "button", onclick: () => ((mode = "reset"), draw()) }, "Forgot password?") : null,
        ),
        mode === "in" ? h("p.muted.invite-note", "New parent? Ask the BrightPath admin for an invitation. It arrives by email and activates your account.") : null,
      );
      form.onsubmit = (e) => {
        e.preventDefault();
        const em = email.value.trim();
        if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em)) return say(msg, "Please enter your email address.");
        if (mode !== "reset" && !pw.value) return say(msg, "Please enter your password.");
        busy(submit, async () => {
          say(msg, "");
          try {
            if (mode === "in") {
              await cloud.signIn(em, pw.value);
              landByRole();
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

  /* ---------- activate (from the invitation email) ---------- */
  BP.route("/activate", (app) => {
    BP.applyTheme("sunny");
    if (!cloud.user) return BP.go("/login", true);
    if (!cloud.needsPassword) return BP.go("/", true);
    const pw = h("input.sel.wide", { type: "password", autocomplete: "new-password", minlength: 8 });
    const pw2 = h("input.sel.wide", { type: "password", autocomplete: "new-password", minlength: 8 });
    const msg = status();
    const submit = h("button.btn.big.good.wide", { type: "submit" }, "Activate my account");
    const form = h("form.card.auth-card", { novalidate: true },
      h("h1", "🎉 Activate your account"),
      h("p.muted.lead2", "You were invited to BrightPath Kids. Choose a password for ", h("b", cloud.user.email), ". You'll use it to sign in."),
      h("input", { type: "email", value: cloud.user.email, autocomplete: "username", hidden: true, readonly: true }),
      field("Password", pw, "At least 8 characters."), field("Confirm password", pw2), msg, submit,
      h("p", { style: "margin-top:12px" }, h("button.link", { type: "button", onclick: () => BP.signOutFlow() }, "Not you? Sign out")));
    form.onsubmit = (e) => {
      e.preventDefault();
      if (pw.value.length < 8) return say(msg, "Please use at least 8 characters.");
      if (pw.value !== pw2.value) return say(msg, "The two passwords don't match.");
      busy(submit, async () => {
        try {
          await cloud.updatePassword(pw.value);
          BP.toast("Account activated", "🎉");
          BP.grownUpUnlock();
          landByRole();
        } catch (err) {
          say(msg, err.message);
        }
      });
    };
    app.append(h("div.screen.welcome.auth", brand(), form));
    setTimeout(() => pw.focus(), 60);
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
      let problem = null;
      try {
        const timeout = new Promise((_, no) => setTimeout(() => no(new Error("The server took too long to answer (15 s).")), 15000));
        const [f, a] = await Promise.race([Promise.all([cloud.sb.rpc("admin_families"), cloud.sb.from("approved_parents").select("email,note,added_at").order("added_at")]), timeout]);
        if (f.error || a.error) problem = f.error || a.error;
        else {
          families = f.data || [];
          approved = a.data || [];
        }
      } catch (e) {
        problem = e;
      }
      if (problem) {
        // Show what went wrong instead of an endless "Loading…".
        const why = h("p.form-msg");
        say(why, `Couldn't load the admin data: ${cloud.explain(problem)}`);
        console.warn("admin", problem);
        return screen.replaceChildren(h("div.card.gate", h("div", { style: "font-size:56px" }, "⚠️"), h("h1", "Admin"), why,
          h("p.muted", { style: "font-weight:700" }, (problem.code ? `Code ${problem.code}: ` : "") + (problem.message || "")),
          h("div.row", { style: "justify-content:center;flex-wrap:wrap;margin-top:12px" },
            h("button.btn.good", { onclick: () => (screen.replaceChildren(h("p.muted", "Loading…")), load()) }, "Try again"),
            h("button.btn.ghost", { onclick: () => BP.go("/parents") }, "Parent zone"))));
      }
      draw();
    }

    function draw() {
      // A parent row appears when the invitation is sent; it counts as joined once they've signed in.
      const joined = new Set(families.filter((x) => x.last_seen).map((x) => x.email.toLowerCase()));
      const kids = families.reduce((n, x) => n + Number(x.children), 0);
      const email = h("input.sel.wide", { type: "email", placeholder: "parent@example.com", "aria-label": "Parent email", autocomplete: "off" });
      const note = h("input.sel.wide", { placeholder: "Note (optional), e.g. Abebe family", "aria-label": "Note", maxlength: 200 });
      const add = h("button.btn.good", { type: "submit" }, "✉️ Send invitation");
      const form = h("form.admin-add", { novalidate: true }, email, note, add);
      form.onsubmit = (e) => {
        e.preventDefault();
        const em = email.value.trim().toLowerCase();
        if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em)) return say(msg, "Enter a valid email address.");
        if (joined.has(em)) return say(msg, `${em} has already activated their account.`);
        busy(add, async () => {
          try {
            await cloud.invite(em, note.value.trim());
          } catch (err) {
            await load();
            return say(msg, err.message);
          }
          await load();
          say(msg, `Invitation sent to ${em}. They open the link in the email to activate their account.`, true);
        });
      };
      const resend = (em, btn) => busy(btn, async () => {
        try {
          await cloud.invite(em);
          say(msg, `Invitation sent again to ${em}.`, true);
        } catch (err) {
          say(msg, err.message);
        }
      });
      const removeAccess = (em) => confirmSheet(`Remove access for ${em}?`, "They will no longer be able to sign in to their family. Their children's progress stays saved, and you can invite them again later.", "Remove access", async () => {
        const { error } = await cloud.sb.from("approved_parents").delete().eq("email", em);
        if (error) return say(msg, cloud.explain(error));
        say(msg, `${em} no longer has access.`, true);
        load();
      });

      screen.replaceChildren(
        h("div.page-head", h("span.emoji", { style: "font-size:56px" }, "🛡️"), h("div", h("h1", "Admin"), h("p", { style: "font-weight:800" }, `Super admin: ${cloud.user.email}`)), h("span.spacer"), h("div.row", { style: "flex-wrap:wrap" }, h("button.btn.ghost", { onclick: () => BP.go(store.profiles().length ? "/profiles" : "/welcome") }, "👪 My family"), h("button.btn.ghost", { onclick: () => BP.go("/parents") }, BP.icon("back"), "Parent zone"))),
        h("div.card", h("div.kpis", kpi("Active parents", joined.size), kpi("Children", kids), kpi("Invited emails", approved.length), kpi("Not activated yet", approved.filter((a) => !joined.has(a.email.toLowerCase())).length))),
        h("div.card",
          h("h2", "Invite a parent"),
          h("p.muted", { style: "font-weight:700;margin:-6px 0 12px" }, "Only you can add parents. They get an email with a link that activates their account. Removing an email locks that parent out."),
          form,
          msg,
          approved.length
            ? h("div", { style: "overflow:auto;margin-top:12px" }, h("table.data.invites", h("thead", h("tr", ["Email", "Note", "Status", "Invited", ""].map((t) => h("th", t)))), h("tbody", approved.map((a) => {
                const isAdminEmail = a.email.toLowerCase() === (BP.CONFIG.superAdmin || "").toLowerCase();
                const active = joined.has(a.email.toLowerCase());
                const again = h("button.btn.small", { onclick: () => resend(a.email, again) }, "Resend invite");
                return h("tr", h("td", a.email), h("td", a.note || h("span.muted", "–")), h("td", active ? "✅ Active" : "✉️ Invited"), h("td", fmtDate(a.added_at)),
                  h("td", h("div.row.inv-actions", { style: "gap:6px;flex-wrap:nowrap" }, active ? null : again, isAdminEmail ? null : h("button.btn.small.ghost", { onclick: () => removeAccess(a.email) }, "Remove"))));
              }))))
            : h("p.muted", { style: "margin-top:12px" }, "No parents invited yet."),
        ),
        h("div.card",
          h("h2", "Families"),
          families.length
            ? h("div", { style: "overflow:auto" }, h("table.data", h("thead", h("tr", ["Parent", "Children", "Invited", "Last seen", "Access", ""].map((t) => h("th", t)))), h("tbody", families.map((f) =>
                h("tr", h("td", f.email, f.is_admin ? h("small.muted", " · admin") : null), h("td", String(f.children)), h("td", fmtDate(f.created_at)), h("td", f.last_seen ? fmtDate(f.last_seen) : "Not activated"),
                  h("td", f.is_admin || f.approved ? "✅" : "🚫 Removed"),
                  h("td", h("button.btn.small", { onclick: () => openFamily(f) }, "View")))))))
            : h("p.muted", "No parents yet."),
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
