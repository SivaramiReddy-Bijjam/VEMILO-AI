-- Run in Supabase SQL editor. Anonymous feedback insert only; no public read access.
create table if not exists public.feedback (
 id uuid primary key default gen_random_uuid(),
 created_at timestamptz not null default now(),
 name text not null default '', email text,
 rating integer not null check (rating between 1 and 5),
 category text not null check (category in ('Suggestion','Bug report','Feature request','Compliment')),
 message text not null check (char_length(message) between 10 and 2000)
);
alter table public.feedback enable row level security;
create policy "Public can submit feedback" on public.feedback for insert to anon, authenticated with check (true);
grant insert on public.feedback to anon, authenticated;
-- Read feedback privately using Supabase dashboard/service role only.
-- For production: add CAPTCHA, rate limiting and anti-spam protection via a server endpoint.
