begin;

alter table public.polls
  add column if not exists futsal_date date,
  add column if not exists start_time time,
  add column if not exists venue text,
  add column if not exists status text not null default 'scheduled',
  add column if not exists deleted_at timestamptz,
  add column if not exists deleted_by uuid references auth.users(id);

update public.polls
set futsal_date = (created_at at time zone 'UTC')::date
where futsal_date is null;

alter table public.polls alter column futsal_date set not null;

alter table public.polls drop constraint if exists polls_status_check;
alter table public.polls
  add constraint polls_status_check
  check (status in ('scheduled', 'cancelled', 'archived'));

alter table public.users drop constraint if exists users_position_check;
alter table public.users
  add constraint users_position_check
  check (position in ('goalkeeper', 'defender', 'midfielder', 'forward', 'flexible'));

alter table public.votes drop constraint if exists votes_position_check;
alter table public.votes
  add constraint votes_position_check
  check (position in ('goalkeeper', 'defender', 'midfielder', 'forward', 'flexible'));

create unique index if not exists votes_poll_user_idx
  on public.votes (poll_id, user_id);
create index if not exists polls_active_date_idx
  on public.polls (futsal_date desc, start_time)
  where deleted_at is null;
create index if not exists votes_poll_id_idx on public.votes (poll_id);
create index if not exists teams_poll_id_idx on public.teams (poll_id);

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.users
    where id = auth.uid() and role = 'ADMIN'
  );
$$;

revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to authenticated;

alter table public.polls enable row level security;
alter table public.votes enable row level security;
alter table public.teams enable row level security;
alter table public.users enable row level security;

drop policy if exists "authenticated read active polls" on public.polls;
create policy "authenticated read active polls" on public.polls
  for select to authenticated
  using (deleted_at is null or public.is_admin());
drop policy if exists "admins create polls" on public.polls;
create policy "admins create polls" on public.polls
  for insert to authenticated
  with check (public.is_admin() and created_by = auth.uid());
drop policy if exists "admins update polls" on public.polls;
create policy "admins update polls" on public.polls
  for update to authenticated
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists "authenticated read votes" on public.votes;
create policy "authenticated read votes" on public.votes
  for select to authenticated using (
    exists (select 1 from public.polls where polls.id = poll_id and deleted_at is null)
  );
drop policy if exists "players create own votes" on public.votes;
create policy "players create own votes" on public.votes
  for insert to authenticated with check (
    user_id = auth.uid() and exists (
      select 1 from public.polls
      where polls.id = poll_id and deleted_at is null and is_active
    )
  );
drop policy if exists "players update own votes" on public.votes;
create policy "players update own votes" on public.votes
  for update to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());

drop policy if exists "authenticated read teams" on public.teams;
create policy "authenticated read teams" on public.teams
  for select to authenticated using (
    exists (select 1 from public.polls where polls.id = poll_id and deleted_at is null)
  );
drop policy if exists "admins manage teams" on public.teams;
create policy "admins manage teams" on public.teams
  for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists "authenticated read profiles" on public.users;
create policy "authenticated read profiles" on public.users
  for select to authenticated using (true);
drop policy if exists "players create own profile" on public.users;
create policy "players create own profile" on public.users
  for insert to authenticated
  with check (id = auth.uid() and role = 'USER');
drop policy if exists "players update own profile" on public.users;
create policy "players update own profile" on public.users
  for update to authenticated
  using (id = auth.uid()) with check (id = auth.uid());

revoke update on public.users from authenticated;
grant update (name, position, avatar_url, updated_at) on public.users to authenticated;

commit;