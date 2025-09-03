-- Supabase setup for Pictionary demo
-- Run this in the Supabase SQL editor for your project

-- Enable pgcrypto for gen_random_uuid (usually enabled already)
create extension if not exists pgcrypto;
create extension if not exists pg_cron;

-- Rooms table (minimal)
create table if not exists public.rooms (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  created_at timestamptz not null default now()
);

-- Row Level Security policies for demo (public read/insert)
alter table public.rooms enable row level security;

-- Allow anyone (anon) to read rooms
drop policy if exists "Rooms are readable by anon" on public.rooms;
create policy "Rooms are readable by anon"
  on public.rooms for select
  to anon, authenticated
  using (true);

-- Allow anyone (anon) to insert rooms
drop policy if exists "Rooms can be inserted by anon" on public.rooms;
create policy "Rooms can be inserted by anon"
  on public.rooms for insert
  to anon, authenticated
with check (true);

-- Optional: limit rooms to last N or add rate limiting at edge (not included here)

-- Members presence table (very lightweight heartbeat)
create table if not exists public.room_members (
  id uuid primary key default gen_random_uuid(),
  room_id uuid not null references public.rooms(id) on delete cascade,
  member_key text not null,
  nickname text,
  role text check (role in ('host','guesser')),
  last_seen timestamptz not null default now(),
  unique(room_id, member_key)
);

alter table public.room_members enable row level security;

-- Simplified demo policies: open R/W for anon + authenticated
drop policy if exists "Members readable" on public.room_members;
create policy "Members readable"
  on public.room_members for select
  to anon, authenticated using (true);

drop policy if exists "Members upsertable" on public.room_members;
create policy "Members upsertable"
  on public.room_members for insert
  to anon, authenticated with check (true);

drop policy if exists "Members updatable" on public.room_members;
create policy "Members updatable"
  on public.room_members for update
  to anon, authenticated using (true) with check (true);

drop policy if exists "Members deletable" on public.room_members;
create policy "Members deletable"
  on public.room_members for delete
  to anon, authenticated using (true);

-- Cleanup function: deletes rooms with no active members or only one inactive member
create or replace function public.cleanup_empty_rooms(max_inactive_minutes int default 10)
returns int
language plpgsql
as $$
declare
  v_deleted int := 0;
begin
  -- Delete stale memberships
  delete from public.room_members m
  where m.last_seen < now() - (make_interval(mins => max_inactive_minutes));

  -- Delete rooms with no members
  delete from public.rooms r
  where not exists (
    select 1 from public.room_members m where m.room_id = r.id
  )
  and r.created_at < now() - (make_interval(mins => max_inactive_minutes))
  returning 1 into v_deleted;

  return coalesce(v_deleted, 0);
end;
$$;

-- Optional: schedule cleanup every 5 minutes (requires pg_cron privileges)
-- select cron.schedule('cleanup_rooms_every_5m', '*/5 * * * *', $$select public.cleanup_empty_rooms(10);$$);
