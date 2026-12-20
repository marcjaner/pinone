create table public.unclear_reports (
  id uuid primary key default gen_random_uuid(),
  page text not null check (length(page) between 1 and 150),
  passage text not null check (length(passage) between 1 and 1200),
  user_id uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  resolved_at timestamptz
);

alter table public.unclear_reports enable row level security;
revoke all on public.unclear_reports from public, anon, authenticated;

-- Only the verified request can supply an identity. Guests have no subject.
create function public.report_unclear(page text, passage text)
returns void language sql security definer set search_path = '' as $$
  insert into public.unclear_reports (page, passage, user_id)
  values ($1, $2, auth.uid());
$$;
revoke execute on function public.report_unclear(text,text) from public;
grant execute on function public.report_unclear(text,text) to anon, authenticated;
