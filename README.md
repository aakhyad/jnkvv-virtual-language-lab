# Virtual Language Laboratory — College of Agriculture, Powarkheda

A responsive, interactive static website prototype for the College of Agriculture, Powarkheda. The visual identity uses navy blue, teal and white. The header displays the university acronym once, with the college name alongside it.

## Files
- `index.html` — accessible page structure and learning content
- `style.css` — responsive visual design
- `script.js` — mobile navigation, practice activities, browser speech tools, vocabulary spotlight, quiz and local-only progress summary

## Publish with Netlify
1. Replace the corresponding files in the connected GitHub repository.
2. Commit the changes to the `main` branch.
3. Netlify will deploy automatically.
4. For this plain HTML/CSS/JavaScript site, leave the build command blank and set the publish directory to `.`.

## Current functionality
- Six learning paths: speaking, listening, pronunciation, grammar and vocabulary, agriculture English, and academic/career communication.
- Browser text-to-speech for model sentences and vocabulary.
- Optional speech recognition where the browser supports it and the learner grants microphone permission.
- Interactive five-question quiz with explanations and instant score.
- Vocabulary spotlight with multiple words and pronunciation playback.
- Local practice summary stored in the current browser only.
- Responsive navigation, FAQ accordions and student-login information dialog.

## Important security note
The student login is currently an information dialog, not a working authentication system. Local progress is not a college-wide student record. To activate secure student accounts, connect a Supabase project, configure authentication and Row Level Security, and provision student accounts through an authorized administrator. Never put a Supabase service-role key in front-end code.


## Institutional logo
The official College of Agriculture, Powarkheda logo is stored at `assets/college-agriculture-powarkheda-logo.webp` and is used in the website header, footer and student portal dialog. Keep the `assets` folder in the repository when uploading the updated website.


## Stage 1: Supabase authentication foundation
See `STAGE1-SETUP.md` for exact dashboard instructions and `supabase-stage1-schema.sql` for the secure profiles table and RLS policy. Add the Supabase Project URL and publishable/anon key to `supabase-config.js`. Never expose a service-role key.
