-- Run in Supabase SQL Editor. This checks the verified Supabase Auth user,
-- not an email string supplied by the browser. Keep admin credentials out of code.
create or replace function public.vemilo_is_admin()
returns boolean
language sql
security definer
stable
set search_path = ''
as $$
  select exists (
    select 1 from auth.users
    where id = (select auth.uid())
      and lower(email) = 'sivaramireddy.bijjam.03@gmail.com'
      and email_confirmed_at is not null
  );
$$;
revoke all on function public.vemilo_is_admin() from public, anon;
grant execute on function public.vemilo_is_admin() to authenticated;

-- IMPORTANT: Every admin-only table, storage bucket, or privileged endpoint
-- must also enforce authorization on the server (RLS/Edge Function).
-- Hiding the admin UI alone is NOT sufficient authorization.
