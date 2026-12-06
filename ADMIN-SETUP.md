# Single administrator configuration

1. In Supabase Authentication > Users, create or invite the **only admin account** using the designated admin email. Set a strong password privately through Supabase; never place it in source files, VITE_ variables, or chat-shared archives. If that password has been shared, rotate it.
2. Run `admin-access.sql` in Supabase SQL Editor. This installs a server-checked `vemilo_is_admin` function.
3. Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` using `.env.example` as a guide. The anon/publishable key is not a secret; never put the service-role key in frontend code.
4. Test Admin Login with the approved account, and with a separate normal user. Other users should be denied admin mode, while normal user login continues working.
5. Protect every privileged admin database action with Supabase RLS policies or an Edge Function checking `vemilo_is_admin()`. This archive does not contain an admin data backend, so this is required before granting any sensitive capabilities.

# Loading
The HTML now paints a branded screen before React loads and React shows the same screen while session recovery completes. Google Fonts are non-render-blocking. This removes the blank white state, but actual interactive startup time still depends on JavaScript download, device performance and Supabase connectivity. Test with Chrome DevTools mobile throttling and on real devices.
