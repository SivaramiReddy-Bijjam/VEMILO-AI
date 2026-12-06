# VEMILO AI — Project Structure

Each React UI component has its own descriptive folder under `src/components/`.
The dashboard page lives under `src/pages/Dashboard/`.
Shared application services remain under `src/services/`, and existing global
CSS stays in `src/styles/` to preserve cascade order and avoid visual regressions.

## Folder ownership
- `IntroAnimation/` — landing layout, mascots, introductory dialogue, language picker
- `LoginForm/` — sign in, sign up, password reset and validation
- `WelcomeInfo/` — About, Services, How It Works, Feedback panels
- `ToyBoy/` — dashboard mascot
- `Navbar/` — application navigation
- `Scanner/` — scanning controls
- `PhotoUpload/` — image upload
- `LoadingAnimation/` — progress animation
- `assistant/` — AI assistant component and its styles
- `discovery/` — deep-discovery component and its styles
- `pages/Dashboard/` — signed-in dashboard
- `services/` — auth, feedback, language, recognition, assistant integrations
- `styles/` — shared global and page-level styles (kept in original import order)
- `public/mascots/` — character images

## Development
`npm install` then `npm run dev`; verify with `npm run build`.
This refactor is organizational: it does not add backend services or rigged 3D animations.
