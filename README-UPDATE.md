# VEMILO AI — update notes

- Landing-page language selector: English, Telugu, Hindi and Kannada. It persists the preference and translates the main landing and authentication controls. The dashboard, informational overlays, and backend AI results are NOT fully translated yet.
- Intro dialogue prioritizes the active signup and authentication state over generic welcome messages. The form stays visible and usable during mascot motion.
- Responsive layout prevents fixed-height clipping and footer overlap; long pages scroll normally.
- Mascots are still static 3D-style image assets with whole-image CSS motion, NOT rigged walking/hand-holding 3D characters.
- Signup, login, feedback, AI and admin functionality still require configured external services.
- npm installation/build not verified in this environment due to installation timeout.

Run: npm install && npm run dev
