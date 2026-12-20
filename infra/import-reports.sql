-- Read the original append-only JSONL file verbatim, including JSON escapes.
begin;
create temporary table legacy_reports (line bigint generated always as identity, entry jsonb) on commit drop;
\copy legacy_reports(entry) from pstdin with (format csv, quote E'\x01', delimiter E'\x02')
-- Stable IDs preserve identical submissions on separate lines across retries.
insert into public.unclear_reports (id, page, passage, created_at)
select md5('reports.jsonl/' || line || '/' || entry::text)::uuid,
       entry->>'page', entry->>'passage', (entry->>'created')::timestamptz
from legacy_reports
on conflict (id) do nothing;
commit;
