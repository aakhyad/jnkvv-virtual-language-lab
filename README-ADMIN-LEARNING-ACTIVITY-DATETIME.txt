JNKVV Virtual Language Laboratory – Admin Learning Activity Date & Time

Files changed:
1. supabase-auth.js
   - Admin/teacher learning-time report now groups activity by student, module, content and India calendar date.
   - Shows student name/enrollment, module/content, last recorded activity date/time in IST, and total active time for that student/module/content/day.
   - The report remains restricted in the client to approved admin/teacher accounts; existing Supabase RLS must also enforce staff-only access.
2. style.css
   - Adds a readable responsive layout for student, module, timestamp and duration.

Deployment:
- Replace only supabase-auth.js and style.css in the GitHub repository with these versions.
- Keep index.html, supabase-config.js, script.js and all other files unchanged.
- Commit/push and wait for Netlify deployment.
- Sign in as an approved admin and open Student learning time, then click Refresh report.

Important limitation:
- The current learning_time_logs table records activity slices with recorded_at timestamps. This update displays those timestamps as the last recorded activity time in India Standard Time (IST).
- It does NOT create a separate login/logout session history. Login date/time and logout date/time require a separate session table and additional authentication event tracking. Do not interpret the activity timestamp as the student's login timestamp.
- Only activity recorded after tracking is enabled can appear. Older historical login times cannot be reconstructed.
- Supabase database policies must remain in place; hiding dashboard elements in JavaScript alone is not a security boundary.

Checks:
- JavaScript syntax checked with Node.js.
- ZIP integrity checked.
- Not tested against the live Supabase project or deployed Netlify site.
