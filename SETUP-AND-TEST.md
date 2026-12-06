# VEMILO AI — Setup and verification

## Authentication setup (required for real logins)
1. Create a Supabase project and configure `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in a local `.env` file, following `.env.example`. Never use a service-role key in Vite.
2. In Supabase Authentication, create/confirm the **single intended administrator** using the email specified in `admin-access.sql`. Set a **new, private password** through Supabase Auth; the previously shared password should be rotated.
3. Execute `admin-access.sql` in Supabase SQL Editor. It verifies authenticated admin identity server-side. Configure RLS for all protected resources.
4. Enable email/password authentication and configure email confirmation and redirect URLs. Google sign-in additionally requires the Google provider configured in Supabase.
5. Install dependencies with `npm install`, start `npm run dev`, and run `npm run build` before deploying.

## Expected behavior
- User and admin fields have independent React state. Browser password managers may still suggest credentials; choose a separate account/profile when testing.
- Failed user login shows a generic credentials error with an option to sign up/reset. The app does not assume whether an email exists.
- Admin sign-in only succeeds when Supabase authenticates and the `vemilo_is_admin` server function confirms the admin account.
- Both butterfly displays use a local SVG, not an unavailable Lucide icon.

## Manual test checklist
- User tab -> enter email/password -> Admin tab: both fields should be empty (unless browser autofill intervenes).
- Admin tab -> enter email/password -> User tab: previously entered user values remain independent.
- Try unknown user, wrong password, signup, password reset, valid user, valid admin, and non-admin in Admin tab.
- Confirm scanner butterfly, flying butterfly, sparkles, and reduced-motion support.
- Check mobile/tablet/desktop, page reload, keyboard access and `npm run build`.

**Security:** A client-side email/password comparison is not secure; never embed admin credentials in source. Real authentication needs Supabase configuration. No credentials were added to the source code.
