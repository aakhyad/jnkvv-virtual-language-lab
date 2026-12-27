JNKVV Virtual Language Laboratory – Reports & Downloads Centre Fix

Problem addressed:
The Reports & Downloads Centre controls existed in index.html, but the uploaded project did not contain JavaScript event handlers for Generate report, Download CSV, Download Excel, or Print / Save PDF. Therefore the buttons could not generate or export anything.

Files changed:
1. supabase-auth.js – added administrator-only report queries, preview rendering, CSV export, Excel-compatible .xls export, and print-to-PDF flow. Added role/status filter handling and visible error messages.
2. style.css – added responsive report-table styling and error-state styling.

How to install:
1. Extract this ZIP.
2. In the GitHub repository, replace only supabase-auth.js and style.css with the files from this ZIP.
3. Commit the changes and wait for Netlify deployment.
4. Sign in with the administrator account, open Reports & Downloads Centre, select category and dates, and click Generate report.
5. Once records appear, use CSV, Excel, or Print / Save PDF.

Supported data sources and fields:
- Student & Teacher Registration: public.profiles (created_at, role, approval_status, full_name, roll_number, college, approved_at).
- Learning Time & Module Usage: public.learning_time_logs (student_id, module_key, content_title, duration_seconds, recorded_at).
- Assignments Created: public.lab_assignments (title, instructions, due_at, max_marks, audience, status, created_at, teacher_id).
- Assignment Submissions & Marks: public.lab_assignment_submissions (assignment_id, student_id, response_text, submitted_at, marks, feedback, evaluated_at).

Important:
- The signed-in account must have role='admin'. Reports are not exposed to students or teachers by this UI.
- Supabase Row Level Security must permit the administrator to read the relevant records. The application does not bypass RLS or use a service-role key in the browser.
- If a table/column is missing or RLS blocks access, the report area now displays the database error; correct the schema/policy rather than disabling security.
- Excel export is an Excel-compatible .xls HTML workbook; CSV is standard UTF-8 CSV. PDF uses the browser print dialog (choose Save as PDF).
- AI Tutor conversations and live group-discussion sessions are not included because this project does not currently persist those sessions in reportable tables.

Validation performed: JavaScript syntax check and ZIP integrity check. No live Supabase/Netlify account was available for an end-to-end database test.
