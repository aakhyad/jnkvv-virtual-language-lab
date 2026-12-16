# JNKVV Virtual Language Laboratory

A free, responsive, static website starter for the College of Agriculture, Powarkheda.

## Files
- `index.html` — website structure and learning modules
- `style.css` — responsive visual design
- `script.js` — speaking/listening practice, browser speech features, quiz and local progress
- `.nojekyll` — GitHub Pages helper

## Publish free with GitHub Pages
1. Sign in to GitHub.
2. Create a new **Public** repository named `jnkvv-virtual-language-lab`.
3. Upload `index.html`, `style.css`, `script.js`, and `.nojekyll` to the repository root.
4. Open **Settings → Pages**.
5. Under **Build and deployment**, choose **Deploy from a branch**.
6. Choose branch `main` and folder `/ (root)`, then Save.
7. Wait for GitHub Pages to publish. The URL will look like:
   `https://YOUR-USERNAME.github.io/jnkvv-virtual-language-lab/`

## Important privacy and functionality notes
- The website is static and does not need a paid hosting plan or database.
- Quiz scores and practice-day counts are stored in the learner's own browser using localStorage. They are not visible to teachers and do not sync between devices.
- Text-to-speech uses the browser's speech synthesis feature.
- Speech recognition is browser-dependent (commonly supported in current Chrome/Edge). Some browsers may send speech audio to their speech service provider. The site does not itself upload or store recordings.
- Do not collect student names, IDs, passwords, marks or private recordings in this static version.
- GitHub Pages is public hosting: anything committed to the repository can be viewed by anyone. Never upload private student data, credentials or confidential institutional files.
- Google Fonts is loaded from Google Fonts when internet access is available. The site remains readable if fonts cannot load.
- Use of JNKVV name, official logo, branding and institutional claims should be approved by the university/college before public launch.

## Suggested next phase
For secure student logins, centralized progress, teacher dashboards and institutional reporting, add a properly secured backend/database or integrate an institution-managed LMS. Do not put API keys or admin passwords in browser JavaScript.
