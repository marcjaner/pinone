#!/bin/bash
set -euo pipefail
cd /srv/pinone
umask 077
mkdir -p backups
file=backups/progress-$(date -u +%F).dump
docker compose exec -T db pg_dump -U postgres -Fc postgres > "$file.tmp"
docker compose exec -T db pg_restore -l < "$file.tmp" >/dev/null
mv "$file.tmp" "$file"
find backups -type f -name 'progress-*.dump' -mtime +6 -delete
