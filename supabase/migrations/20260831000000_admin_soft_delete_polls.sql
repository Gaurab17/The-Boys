begin;

-- Soft-delete updates deleted_at. Postgres/PostgREST RETURNING then checks
-- SELECT policies against the new row; if admins cannot see deleted polls,
-- the update is rejected with 42501 (new row violates RLS).
drop policy if exists "authenticated read active polls" on public.polls;
create policy "authenticated read active polls" on public.polls
  for select to authenticated
  using (deleted_at is null or public.is_admin());

commit;
