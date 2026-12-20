#!/bin/sh
# Disposable PostgreSQL cluster with minimal Supabase auth fixtures.
set -eu
tmp=$(mktemp -d /tmp/pinone-db.XXXXXXXX)
trap 'pg_ctl -D "$tmp/data" -m immediate stop >/dev/null 2>&1 || true; rm -rf "$tmp"' EXIT
initdb -D "$tmp/data" -A trust -U postgres >/dev/null
pg_ctl -D "$tmp/data" -o "-k $tmp -c listen_addresses=''" -l "$tmp/log" start
psql -X -h "$tmp" -U postgres -v ON_ERROR_STOP=1 <<'SQL'
create role authenticated;
create role anon;
create schema auth;
create table auth.users(id uuid primary key);
insert into auth.users values ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa'), ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb');
create function auth.uid() returns uuid language sql as
  $$select current_setting('test.uid', true)::uuid$$;
grant usage on schema auth to authenticated;
\i supabase/migrations/202612180001_progress.sql
\i supabase/migrations/202612200001_unclear_reports.sql
set role anon;
select report_unclear('#guest','anonymous');
set role authenticated;
set test.uid = 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa';
select report_unclear('#account','signed in');
reset role;
do $$ begin
  assert (select user_id is null from unclear_reports where page='#guest');
  assert (select user_id = auth.uid() from unclear_reports where page='#account');
  assert not has_table_privilege('anon','unclear_reports','select');
  assert not has_table_privilege('authenticated','unclear_reports','select');
  assert not has_table_privilege('authenticated','unclear_reports','insert');
end $$;
set role authenticated;
select * from sync_progress(auth.uid(), '[{"item":"charge","value":true,"changed":1}]');
select * from sync_progress(auth.uid(), '[{"item":"charge","value":false,"changed":3}]');
select * from sync_progress(auth.uid(), '[{"item":"charge","value":true,"changed":2},{"item":"@last","value":"charge","changed":4}]');
do $$ begin
  assert (select value = 'false'::jsonb from learning_progress where item='charge');
  assert (select count(*)=2 from learning_progress);
  assert not has_function_privilege('anon','sync_progress(uuid,jsonb)','execute');
  begin
    perform sync_progress('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb','[]');
    raise exception 'Wrong owner allowed';
  exception when insufficient_privilege then null;
  end;
end $$;
set test.uid = 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb';
do $$ begin
  assert not exists(select from sync_progress(auth.uid(),'[]'));
  begin
    insert into learning_progress values ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa','test','true',5);
    raise exception 'Cross-account insert allowed';
  exception when insufficient_privilege then null;
  end;
end $$;
SQL
for attempt in 1 2; do
  printf '%s\n' '{"page":"#old","passage":"one\ntwo","created":"2026-12-01T10:00:00Z"}' |
    psql -X -h "$tmp" -U postgres -v ON_ERROR_STOP=1 -f infra/import-reports.sql
done
psql -X -h "$tmp" -U postgres -v ON_ERROR_STOP=1 <<'SQL'
delete from auth.users where id='aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa';
do $$ begin
  assert (select count(*)=3 from unclear_reports where user_id is null);
  assert (select passage=E'one\ntwo' and created_at='2026-12-01T10:00:00Z' from unclear_reports where page='#old');
end $$;
SQL
