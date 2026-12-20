LEARNING PATH 08 – GROUP DISCUSSION STUDIO UPDATE

Included:
- 50 lessons in five levels.
- Each level has 8 core lessons, 1 guided practice lesson and 1 level assessment.
- Separate Live Group Discussion Centre (additional feature, not counted as a lesson).
- Room creation/joining with six-digit code, host approval, up to five participants.
- WebRTC audio/video, microphone/camera controls, raise hand, text chat and downloadable local session summary.

Files changed:
- index.html
- script.js
- Added live-discussion.js

Supabase:
- The live room uses the existing supabase-config.js and Supabase Realtime Broadcast.
- Confirm Realtime is enabled for the project.
- The room code is a temporary access code; do not share it publicly.
- The room host approves entry. Teacher-only moderation requires a trusted role check and appropriate Supabase policies before institutional deployment.
- WebRTC currently uses public STUN servers. For reliable connections across restrictive networks, configure a TURN service.
- Session summary is downloaded by the user's browser; it is not saved as an institutional performance record.
- Scheduled time is shown as room information; recurring/persistent scheduling is not configured.

Deployment:
1. Replace index.html and script.js in the repository.
2. Add live-discussion.js at the repository root.
3. Keep supabase-config.js unchanged.
4. Commit to main and wait for Netlify.
5. Test on HTTPS using two separate devices/browsers, with camera/microphone permissions enabled.
6. Test room creation, joining, host approval, audio/video, chat and leaving.

Important:
The 50 lesson structure and scripts have been syntax-checked. Real multi-device audio/video must be tested in the deployed environment; browser/network permissions and TURN availability affect connectivity.
