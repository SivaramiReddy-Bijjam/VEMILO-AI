# Vemilo AI — Scan Anything. Discover Everything.

## Run it
```bash
npm install
cp .env.example .env     # then fill in your Supabase keys
npm run dev              # http://localhost:5173
```
The intro and login UI run without any keys. Until Supabase is configured the form shows a
"Setup needed" notice and the submit button stays disabled. Nothing is faked.

## Configure authentication (Stage 1)
1. Create a project at supabase.com, then Project Settings > API.
2. Put the Project URL in `VITE_SUPABASE_URL` and the anon public key in `VITE_SUPABASE_ANON_KEY`.
3. Authentication > Providers: enable Email. Under URL Configuration add `http://localhost:5173`.
Code lives in `src/services/auth.js`.

## Where later stages plug in
- `src/services/recognition.js` calls your backend `POST /api/recognize` (the backend holds the vision API key).
- `src/services/translation.js` calls your backend `POST /api/translate`.
- Never put AI keys in `VITE_*` variables: they are bundled into the browser.

## Mascot
The toy boy is an original 2D SVG character animated with CSS (not a true 3D model).
Poses: idle, smile, walk, run, wave, drag, wipe, heart, think, point, jump, celebrate.


## Free unlimited experience / Zyvo assistant

This edition has **no payment, subscription, scan-credit or upgrade limits** in the application. You are responsible for AI API costs, server-side abuse protection and reasonable infrastructure safeguards.

The floating **Ask Zyvo** assistant answers a small set of website FAQ questions without an API. For open-domain questions, configure `VITE_ASSISTANT_API_URL` to point to your own secure POST endpoint. It receives `{ message, history, language }` and must return JSON `{ "answer": "..." }`. Never put a secret AI API key in `VITE_*` environment variables. The server should perform AI requests and enforce security/rate protections.

Voice reading uses the browser Web Speech API; available voices and languages depend on the browser and operating system. Selecting a language does not automatically translate offline FAQ answers. For multilingual generated answers, your AI backend must honor the `language` field.

Boy/Girl selection is saved locally. The character is an articulated SVG mascot, not a fully rigged 3D character. Ground glow is animated CSS. The login and recognition features still require their existing backend configurations.


## Responsive experience update
- Added mobile, tablet, laptop, desktop, landscape, and reduced-motion layout rules in `src/styles/responsive-experience.css`.
- Added independently pulsing cyan and pink foot-contact effects during walking, running, and dragging.
- Mascot responds to login typing, submission, success, and errors.
- Forms remain clickable during the intro; visual animation no longer gates form interactions.
- The mascot is still a 2D SVG, not the 3D rigged character shown in concept artwork.
- Authentication, recognition, and AI chat require configured services; no fake success states.


## Welcome information & feedback
The login screen now has About, Our Services, How It Works, and Feedback tabs. The founder name appears in uppercase.
Feedback uses Supabase; run `feedback-schema.sql` in the SQL editor and set the Supabase values in `.env` before deploying. Without configuration, the form shows a truthful error and does not claim feedback was saved. Protect production submissions from spam with server-side rate limiting and CAPTCHA.
