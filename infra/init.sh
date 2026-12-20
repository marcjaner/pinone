#!/bin/sh
set -eu
psql -v ON_ERROR_STOP=1 -U postgres -v authpass="$AUTH_PASSWORD" -v restpass="$REST_PASSWORD" <<'SQL'
create role anon nologin;
create role authenticated nologin;
create role service_role nologin bypassrls;
create role authenticator login noinherit password :'restpass';
grant anon, authenticated to authenticator;
create role supabase_auth_admin login password :'authpass';
create schema auth authorization supabase_auth_admin;
alter role supabase_auth_admin set search_path = auth;
grant usage on schema auth to authenticated;
SQL
