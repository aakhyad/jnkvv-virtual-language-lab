JNKVV Virtual Language Laboratory — Teacher, Admin and Learning Analytics update

Replace these four website files in your GitHub repository:
- index.html
- script.js
- style.css
- supabase-auth.js

Keep your existing files unchanged:
- supabase-config.js
- assets/ folder (including the college logo)

IMPORTANT DATABASE STEP:
1. Open Supabase Dashboard > SQL Editor.
2. Select the postgres role.
3. Open learning-time-and-teacher-setup.sql from this ZIP, copy its contents and run it.
4. Do not disable Row Level Security. Do not expose a service_role key.

TEACHER ACCOUNT SETUP:
1. Create the teacher's login account in Supabase Authentication (or let the teacher sign up using the existing student sign-up form, if enabled).
2. In Supabase SQL Editor, run the UPDATE statement at the bottom of learning-time-and-teacher-setup.sql after replacing teacher@example.com with the teacher's registered email.
3. This changes only that account's profile to role=teacher and approved. Repeat for each authorised teacher.
4. Teachers must use the separate Teacher login tab. Their role is checked against the database; a student cannot enter the teacher portal just by selecting Teacher login.

WHAT THIS UPDATE DOES:
- Separate Student, Teacher and Admin login choices.
- Admin and teacher dashboards show the signed-in person's name and role at the top right.
- Both approved admins and approved teachers can review pending student applications, provided the existing review_student_registration RPC and is_lab_approver() function are correctly configured for both roles.
- Student name appears at the top right after login.
- Active student time is recorded by learning module/content while the page is visible, and the teacher/admin report groups time by student and content.

TIME-TRACKING NOTES:
- The supplied SQL creates the learning_time_logs table and its row-level security policies.
- Time is recorded in short intervals and when a student changes module, hides the tab or leaves the page.
- Browser shutdown, network loss or abrupt device power-off can cause the final few seconds not to be saved.
- The report shows the latest 1,000 log rows; it is a practical first version, not a full analytics warehouse.

After committing the four website files and running the SQL migration, wait for Netlify to deploy, then test one student account, one teacher account and the admin account.
