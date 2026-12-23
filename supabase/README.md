# Parent accounts (Supabase)

BrightPath Kids uses its own Supabase project for parent sign-in and for saving
each child's progress. Don't share that project with any other app: the sign-up
rule below applies to the whole project.

## One-time setup

1. Create a new project at <https://supabase.com> (the free plan is enough).
2. **SQL Editor → New query**: paste all of `001_parent_accounts.sql` and run it.
   Then do the same with `002_grants.sql` and `003_admin_console.sql`, in that
   order. All three are safe to run again.
3. **Authentication → Sign In / Providers → Email**: keep **Confirm email** turned
   on. Keep **Allow new users to sign up** turned on too: invitations need it, and
   the database still refuses every email the super admin hasn't invited.
4. **Authentication → URL Configuration**
   - Site URL: `https://dawitjiru.github.io/kids/`
   - Redirect URLs: add `https://dawitjiru.github.io/kids/`
5. **Project Settings → API**: copy the **Project URL** and the **publishable
   (anon) key** into `js/core/config.js`. Both are meant to be public; the
   database rules decide what each parent can see. Never put the
   `service_role` key in the app.
6. The super admin's own login: **Authentication → Users → Add user → Send
   invitation** to `dawit.jiru@gmail.com`. Open the email, choose a password,
   then a PIN.

## The admin console

The super admin runs the system and has no family of their own: signing in
always opens the admin console, never the children's screens, and the database
won't save players on that account.

- **Overview**: families, children, games finished, play time, stars, a 14-day
  activity chart, children by grade, games by world, most played games and the
  most recently active children.
- **Families**: invite, resend invitations, send a password reset, remove or
  restore access, and view or delete a family's children.
- **Learning**: every game and level with its grade and standard. Switch a game
  off for every family (their progress is kept), or preview it. Previews are
  never saved.
- **System**: a message shown to every family, spreadsheet exports, the list of
  super admins, and the admin's own PIN.

## Inviting parents

Parents can't sign themselves up. The super admin signs in, opens
**Families** and enters the parent's email under **Invite a parent** and presses **Send
invitation**. The parent gets an email with a one-time link. The link opens
**Activate your account**, where they choose a password, then a PIN, then add
their children. From then on they sign in with their email and password.

- **Resend invite** appears next to anyone who hasn't activated yet. A new link
  replaces the old one.
- Links expire after an hour (Supabase's default, under **Authentication →
  Providers → Email → Email OTP Expiration**).
- The invitation uses Supabase's **Confirm signup** email (for a new address) or
  **Magic Link** email. You can reword both under **Authentication → Emails →
  Templates**, for example: "You're invited to BrightPath Kids. Open this link
  to activate your account."

## How access works

| Who | Can |
| --- | --- |
| Anyone | See the sign-in page. Nobody can create an account without an invitation. |
| Invited parent | Add, play and remove their own children; change their settings and PIN. |
| Super admin | Everything in the admin console. No family of their own. |

- Signing in checks the role: the super admin lands on the Admin page, a parent
  on Who's playing?.
- Removing an email locks that parent out straight away. Their children's
  progress is kept, and inviting the email again restores access.
- Grown-up screens (parent zone, adding a player, changing the PIN) need the
  parent PIN every time: leaving them locks them again.
- PINs are stored as bcrypt hashes in a table no browser can read. Five wrong
  PINs lock the PIN for five minutes. "Forgot PIN?" asks for the account password.
- Deleting a whole parent login (not just their access) is done in the Supabase
  dashboard: **Authentication → Users**.

## Email (needed before inviting parents)

Supabase's built-in email sender is only for trying things out. It delivers
only to the Supabase team's own addresses, and only about 2 emails an hour for
the whole app. Invitations to real parents need your own sender:

1. **Authentication → Emails → SMTP Settings**: turn on **Enable custom SMTP**.
   With a Gmail account:
   - Sender email: the Gmail address. Sender name: `BrightPath Kids`.
   - Host `smtp.gmail.com`, port `465`, username: the Gmail address.
   - Password: a Google **app password** (Google Account → Security → 2-Step
     Verification → App passwords), not the normal Gmail password.
   Any email service with SMTP (Resend, Brevo, SendGrid and others) works too.
2. **Authentication → Rate Limits**: raise **Rate limit for sending emails**,
   for example to 30 an hour.
