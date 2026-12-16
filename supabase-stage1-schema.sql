-- JNKVV Virtual Language Laboratory — Stage 1 secure account foundation
-- Run this in Supabase Dashboard > SQL Editor > New query.
-- This creates student profiles linked to Supabase Auth. Public registration is disabled separately in Auth settings.

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  roll_number text unique,
  role text not null default 'student' check (role in ('student', 'teacher', 'admin')),
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

-- A signed-in user can read only their own profile.
drop policy if exists "Users can read own profile" on public.profiles;
create policy "Users can read own profile"
  on public.profiles for select
  to authenticated
  using (auth.uid() = id);

-- No client-side INSERT, UPDATE, or DELETE policies are created intentionally.
-- Profile provisioning and role changes are performed by a trusted administrator.

create or replace function public.handle_new_language_lab_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, roll_number, role)
  values (
    new.id,
    nullif(new.raw_user_meta_data ->> 'full_name', ''),
    nullif(new.raw_user_meta_data ->> 'roll_number', ''),
    'student'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created_language_lab on auth.users;
create trigger on_auth_user_created_language_lab
  after insert on auth.users
  for each row execute procedure public.handle_new_language_lab_user();

-- After creating a student in Authentication > Users, update their profile using their Auth user UUID:
-- update public.profiles
-- set full_name = 'Student Full Name', roll_number = 'COLLEGE-ROLL-NUMBER'
-- where id = 'AUTH-USER-UUID';

-- To assign a teacher/admin role, run a controlled SQL update as project owner:
-- update public.profiles set role = 'teacher' where id = 'AUTH-USER-UUID';
-- update public.profiles set role = 'admin' where id = 'AUTH-USER-UUID';
