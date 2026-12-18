-- Each completion and the resume pointer have independent clocks.
create table public.learning_progress (
  user_id uuid not null references auth.users on delete cascade,
  item text not null check (length(item) between 1 and 100),
  value jsonb not null,
  changed bigint not null check (changed > 0),
  primary key (user_id, item),
  check (case when item = '@last' then jsonb_typeof(value) = 'string'
         and length(value #>> '{}') between 1 and 100
         else jsonb_typeof(value) = 'boolean' end)
);

alter table public.learning_progress enable row level security;
revoke all on public.learning_progress from public, anon, authenticated;
grant select, insert, update on public.learning_progress to authenticated;
create policy own_progress on public.learning_progress for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

-- Reject queued requests if the browser switched accounts before dispatch.
create function public.sync_progress(owner_id uuid, changes jsonb)
returns table(item text, value jsonb, changed bigint)
language plpgsql security invoker set search_path = '' as $$
begin
  if auth.uid() is null or auth.uid() is distinct from owner_id then
    raise exception 'Wrong account' using errcode = '42501';
  end if;
  insert into public.learning_progress as current (user_id, item, value, changed)
  select owner_id, c.item, c.value, c.changed
  from jsonb_to_recordset(changes) c(item text, value jsonb, changed bigint)
  order by c.item
  on conflict on constraint learning_progress_pkey do update
    set value = excluded.value, changed = excluded.changed
    where excluded.changed > current.changed;

  return query select p.item, p.value, p.changed
    from public.learning_progress p where p.user_id = owner_id;
end;
$$;
revoke execute on function public.sync_progress(uuid,jsonb) from public, anon;
grant execute on function public.sync_progress(uuid,jsonb) to authenticated;
