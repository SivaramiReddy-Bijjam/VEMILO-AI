# Enable real user registration and login

This project already uses Supabase Auth. The frontend cannot create real user accounts without a configured backend.

1. Create a Supabase project at https://supabase.com/dashboard.
2. In Project Settings > API (or Connect), copy the Project URL and public anon/publishable key.
3. Create `.env` in the project root using `.env.example`; set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`. Never put a service-role key in the frontend.
4. In Authentication > Providers > Email, enable email/password signup. Choose whether email confirmation is required. If confirmation is enabled, users must verify email before login.
5. In Authentication > URL Configuration, set Site URL to your actual app URL and add localhost development URLs to redirect allow list.
6. Restart the Vite dev server (`npm run dev`). Test signup, logout, login, refresh and password reset.
7. For Google login, configure the Google OAuth client and enable Google provider in Supabase; set Google redirect URI to the Supabase callback URL shown in the provider settings.
8. Admin access: execute `admin-access.sql` in Supabase SQL Editor and follow `ADMIN-SETUP.md`. Do not hardcode admin passwords or bypass the server-side admin check.

The existing login component already separates admin and user input fields. Removing the configuration check does not enable authentication and is not a safe solution.

Butterfly: `src/styles/aurora-butterfly-static.css` disables the roaming animation and keeps the Aurora Butterfly visible at fixed positions within the page layout. Adjust the `top` and `left` values if your exact viewport needs different placement.
