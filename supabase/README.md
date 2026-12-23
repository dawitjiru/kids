# Parent accounts (Supabase)

BrightPath Kids uses its own Supabase project for parent sign-in and for saving
each child's progress. Don't share that project with any other app: the sign-up
rule below applies to the whole project.

## One-time setup

1. Create a new project at <https://supabase.com> (the free plan is enough).
2. **SQL Editor → New query**: paste all of `001_parent_accounts.sql` and run it.
   It is safe to run again.
3. **Authentication → Sign In / Providers → Email**: keep **Confirm email** turned
   on. A parent only gets access after confirming their address.
4. **Authentication → URL Configuration**
   - Site URL: `https://dawitjiru.github.io/kids/`
   - Redirect URLs: add `https://dawitjiru.github.io/kids/`
5. **Project Settings → API**: copy the **Project URL** and the **publishable
   (anon) key** into `js/core/config.js`. Both are meant to be public; the
   database rules decide what each parent can see. Never put the
   `service_role` key in the app.
6. Publish, then open the site and choose **New parent? Create an account** with
   the super admin email (`dawit.jiru@gmail.com`). Confirm the email, sign in and
   choose a PIN.

## How access works

| Who | Can |
| --- | --- |
| Anyone | See the sign-in page. Create an account only if their email is approved. |
| Approved parent | Add, play and remove their own children; change their settings and PIN. |
| Super admin | Approve or remove parent emails, see every family, delete a child. |

- Removing an approved email locks that parent out straight away. Their
  children's progress is kept, and approving the email again restores access.
- PINs are stored as bcrypt hashes in a table no browser can read. Five wrong
  PINs lock the PIN for five minutes. "Forgot PIN?" asks for the account password.
- Deleting a whole parent login (not just their access) is done in the Supabase
  dashboard: **Authentication → Users**.

## Email

Supabase's built-in email sender only allows a few emails an hour. That's fine
for a small group of families. For more, add your own SMTP server under
**Authentication → Emails → SMTP Settings**.
