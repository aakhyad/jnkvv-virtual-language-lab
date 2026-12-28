JNKVV Virtual Language Laboratory - Admin learning-time record deletion

Admin-only controls added to the existing Student learning time report:
1. Delete one individual learning-time record.
2. Select multiple visible records and delete them together.
3. Delete all learning-time records for a selected student.

Files changed:
- index.html: adds the report management toolbar only.
- supabase-auth.js: loads individual rows and implements guarded delete actions.
- style.css: styles the report table and delete controls.
- SUPABASE-LEARNING-TIME-ADMIN-DELETE.sql: adds an RLS DELETE policy for admin accounts.

IMPORTANT SETUP:
1. In Supabase Dashboard -> SQL Editor, run SUPABASE-LEARNING-TIME-ADMIN-DELETE.sql.
2. Confirm that profiles.role uses the exact value 'admin' for administrator accounts.
3. Deploy the three changed website files. The SQL migration is separate and must be run in Supabase.

Security: the UI checks activeProfile.role and Supabase RLS independently enforces that only an authenticated admin can delete. Teachers are not granted delete permission by this migration.

Delete-all-student action applies to all records for that student, not just the 1,000 currently displayed. Individual and bulk actions apply to selected visible rows.

Existing learning-time tracking and other website modules are otherwise untouched. Test with a non-production/test student record before using bulk deletion on real records.
