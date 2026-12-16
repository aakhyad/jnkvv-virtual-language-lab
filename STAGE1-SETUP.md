# Stage 1 — Supabase account foundation

This update preserves the existing College of Agriculture, Powarkheda website, learning activities, styles and official logo. It adds a Supabase email/password sign-in form. It does not yet implement roll-number sign-in, AI conversations, video rooms, attendance reports or protected dashboards.

## A. Create the Supabase project
1. Open https://supabase.com/dashboard and sign in.
2. Select **New project**.
3. Choose or create an organization.
4. Project name: `jnkvv-language-lab`.
5. Create a strong database password and save it securely outside the website files.
6. Select a nearby region (India region if available for your account).
7. Choose the **Free** plan and create the project.
8. Wait until the project is ready.

## B. Configure authentication
1. In the Supabase project, open **Authentication** → **Sign In / Providers** (the label may appear as Sign-in methods).
2. Keep **Email** enabled.
3. Open **Authentication** → **Settings** / **User Signups**.
4. Disable public sign-ups / new user sign-ups. Only the administrator should create accounts.
5. For the pilot, use college-controlled email accounts. Students sign in with email and password. Roll number is stored as a profile field; roll-number-as-username requires a secure server-side lookup and is not enabled in this stage.

## C. Create the profile table and security rules
1. Open **SQL Editor** → **New query**.
2. Open `supabase-stage1-schema.sql` from this folder.
3. Copy all SQL into the editor.
4. Click **Run**.
5. Open **Table Editor** and confirm that `profiles` exists and RLS is enabled.

## D. Create a pilot student account
1. Open **Authentication** → **Users**.
2. Choose **Add user** / **Create new user**.
3. Enter a college-controlled email address and a temporary password.
4. Confirm/verify the user if the dashboard offers that option.
5. Copy the user's UUID from the Auth users list.
6. In SQL Editor, run (replace the values):

```sql
update public.profiles
set full_name = 'Student Full Name', roll_number = 'ROLL-NUMBER'
where id = 'PASTE-AUTH-USER-UUID-HERE';
```

7. Repeat for a small pilot group. Share temporary passwords privately and require students to change them; do not distribute passwords in public groups.

## E. Copy the browser-safe project values
1. Open **Project Settings** → **API** (or **API Keys**).
2. Copy the **Project URL**.
3. Copy the **publishable key** (preferred) or legacy **anon/public key**.
4. Open `supabase-config.js` and replace the two placeholder strings.
5. Never use the `service_role` / secret key in browser code, GitHub, or the ZIP.

## F. Deploy through GitHub → Netlify
Upload/replace these files at the repository root:
- `index.html`
- `style.css`
- `script.js`
- `supabase-auth.js`
- `supabase-config.js`

Also upload/keep:
- `assets/college-agriculture-powarkheda-logo.webp`
- `supabase-stage1-schema.sql` (documentation; it does not run on Netlify)
- `STAGE1-SETUP.md`

Commit to `main`. Netlify should deploy automatically. No build command is needed; publish directory remains `.`.

## G. Test
1. Open the live site and hard-refresh (Ctrl+F5).
2. Click **Student login**.
3. Sign in with the pilot user's email and password.
4. Confirm the success message and sign-out control.
5. Test a wrong password and confirm access is rejected.
6. In Supabase Table Editor, verify that the user's profile row exists.

## Security and scope
- The Supabase publishable/anon key is intended for browser use only when RLS is correctly configured.
- Never expose a service-role/secret key in front-end code.
- This stage uses email/password login, not roll-number login.
- This stage does not yet authorize access to AI or live video rooms. Those features need server-generated, short-lived tokens and role checks.
- Do not store audio/video recordings by default.
- Supabase Free currently includes 500 MB database, 50,000 MAU and 5 GB egress; free projects may pause after a week of inactivity. Check current limits before institutional rollout.


## Student self-registration and approval

The updated portal includes a student sign-up form that submits the student's full name, college roll number, email address and password to Supabase Auth. The existing `handle_new_language_lab_user` database trigger creates a profile with the default `student` role and `pending` approval status. Students with a pending or rejected profile are not accepted by the portal sign-in flow; only profiles marked `approved` can complete portal sign-in. Email confirmation behavior is controlled in Supabase Authentication settings.

Before inviting students, verify the database RLS policies and approval workflow with test accounts. Static learning content on the public website remains publicly viewable; this sign-in check does not by itself protect static pages or resources from public access.


## Powarkheda registration update
The registration form currently offers College of Agriculture, Powarkheda as its only college option. Run `supabase-college-migration.sql` in Supabase SQL Editor to save this college value in each profile.


## Admin approval dashboard update
1. In Supabase, open **SQL Editor** → **New query**.
2. Open `supabase-admin-approval-dashboard.sql` from this package, copy all its contents, paste into SQL Editor, and click **Run**.
3. This migration allows authorised approvers to read pending applications and securely review them through the `review_student_registration` database function. It relies on the existing `is_lab_approver()` function in this project.
4. Upload/replace `index.html`, `style.css`, and `supabase-auth.js` in the GitHub repository. Also upload `supabase-admin-approval-dashboard.sql` so you retain the migration with your project files.
5. Commit the changes. Netlify should deploy automatically.
6. Sign in with an account whose `profiles.role` is `admin` (or authorised `teacher`) and whose `approval_status` is `approved`. Open the Student login dialog to see **Admin approvals** and the pending count.
7. Test with a separate student account. Confirm the student appears as pending, approve it from the admin dashboard, then verify the student can sign in.

Security notes:
- Never put a Supabase secret/service-role key in browser files.
- The admin dashboard is shown only to profiles with an authorised role. Database row-level security and the server-side approval function enforce access; hiding the button is not the security boundary.
- The blinking indicator appears for signed-in authorised approvers, not to anonymous visitors.
- Review and test this migration in the Supabase project before using it for real student records.
