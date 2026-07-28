-- Run in Supabase Dashboard -> SQL Editor after the Prisma schema exists.
-- Replace the email address before execution if a different account is admin.

alter table public."Book" enable row level security;
alter table public."Author" enable row level security;
alter table public."Publisher" enable row level security;
alter table public."Category" enable row level security;

drop policy if exists "authenticated users can read books" on public."Book";
drop policy if exists "authenticated users can read authors" on public."Author";
drop policy if exists "authenticated users can read publishers" on public."Publisher";
drop policy if exists "authenticated users can read categories" on public."Category";
drop policy if exists "administrator manages books" on public."Book";
drop policy if exists "administrator manages authors" on public."Author";
drop policy if exists "administrator manages publishers" on public."Publisher";
drop policy if exists "administrator manages categories" on public."Category";

create policy "authenticated users can read books" on public."Book" for select to authenticated using (true);
create policy "authenticated users can read authors" on public."Author" for select to authenticated using (true);
create policy "authenticated users can read publishers" on public."Publisher" for select to authenticated using (true);
create policy "authenticated users can read categories" on public."Category" for select to authenticated using (true);

create policy "administrator manages books" on public."Book" for all to authenticated
using ((auth.jwt() ->> 'email') = 'uchance0510@gmail.com')
with check ((auth.jwt() ->> 'email') = 'uchance0510@gmail.com');
create policy "administrator manages authors" on public."Author" for all to authenticated
using ((auth.jwt() ->> 'email') = 'uchance0510@gmail.com')
with check ((auth.jwt() ->> 'email') = 'uchance0510@gmail.com');
create policy "administrator manages publishers" on public."Publisher" for all to authenticated
using ((auth.jwt() ->> 'email') = 'uchance0510@gmail.com')
with check ((auth.jwt() ->> 'email') = 'uchance0510@gmail.com');
create policy "administrator manages categories" on public."Category" for all to authenticated
using ((auth.jwt() ->> 'email') = 'uchance0510@gmail.com')
with check ((auth.jwt() ->> 'email') = 'uchance0510@gmail.com');
