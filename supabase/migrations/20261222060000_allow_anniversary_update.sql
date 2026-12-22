grant update (name, date) on public.anniversaries to authenticated;

create policy anniversaries_update_owned on public.anniversaries
  for update to authenticated
  using (owner_id = (select auth.uid()))
  with check (owner_id = (select auth.uid()));
