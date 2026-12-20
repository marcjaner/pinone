# Pin One on Hetzner

The private directory /srv/pinone contains the Compose files, IP in ip, and a mode 600 .env with IP, PUBLIC_KEY (sb_publishable_ followed by random hex), DB_PASSWORD, AUTH_PASSWORD, REST_PASSWORD and JWT_SECRET (each independently generated with openssl rand -hex 36). Keep these files outside Git. Only PUBLIC_KEY and the public HTTPS URL go into the Netlify build.

Start db, auth and rest first. After Auth creates auth.users, apply the migrations in filename order once with psql as postgres, notify pgrst to reload its schema, then start gateway. Only the gateway publishes a port. Use docker compose ps to check status. Back up the database before upgrading images.

Root cron runs /usr/local/sbin/pinone-certificate every six hours with EDGE_CONTAINER and EDGE_NETWORK matching the existing Caddy service. It temporarily routes HTTP challenges for the server IP to Certbot when there are less than two days left. Check /var/log/pinone-renewal.log and the served certificate after renewal. The scheduled database dump runs daily at 03:11 server time and retains seven days on the VM. These local dumps do not protect against loss of the VM. Arrange encrypted off-site copies separately. Changes to scripts need reinstalling to /usr/local/sbin.

## Manual production updates

Pushing main deploys the static frontend on Netlify. It does not update Hetzner. Run the following from the repository root in a clean checkout of the intended release. Set PINONE_HOST to the SSH destination for the deploy user. Confirm the host key before the first connection.

### Preflight and backup

```sh
: "${PINONE_HOST:?Set PINONE_HOST to deploy@your-server}"
git status --short
git rev-parse HEAD
node --test *.test.cjs
ssh "$PINONE_HOST" 'set -e
  cd /srv/pinone
  docker compose ps
  df -h .
  sudo /usr/local/sbin/pinone-backup
  release=$(date -u +%Y%m%dT%H%M%SZ)
  mkdir -m 700 -p releases/"$release"
  cp compose.yaml gateway.conf.template init.sh releases/"$release"/
  if test -f reading.mjs; then cp reading.mjs reading-server.mjs releases/"$release"/; fi
  docker compose images > releases/"$release"/images.txt
  echo "Rollback directory releases/$release"'
```

Record the rollback directory. Preserve the VM's .env, ip, certificates, volumes and backup directory. Never sync the entire repository into /srv/pinone. The init script runs only when creating an empty database. Review database upgrades separately.

### Apply changes

Copy only the files for the services being changed. For a Compose or gateway configuration update, run the following. Recreate the gateway when its template changes because the entrypoint renders it at startup. Recreate reading after module changes. For a rollback to a version without reading, omit it from the recreation command and stop the orphaned service.

```sh
scp infra/compose.yaml infra/gateway.conf.template infra/reading.mjs infra/reading-server.mjs "$PINONE_HOST:/srv/pinone/"
ssh "$PINONE_HOST" 'cd /srv/pinone && docker compose config --quiet &&
  docker compose up -d && docker compose up -d --no-deps --force-recreate reading gateway'
```

For a new compatible SQL migration, apply it before deploying code that needs it. The initial progress migration is already installed. Check the target schema first and run each new file once. Substitute its actual filename.

```sh
migration=supabase/migrations/NEW_FILE.sql
ssh "$PINONE_HOST" 'cd /srv/pinone && docker compose exec -T db psql -U postgres -X -v ON_ERROR_STOP=1 -1 -f -' < "$migration" &&
  echo "notify pgrst, 'reload schema';" | ssh "$PINONE_HOST" 'cd /srv/pinone && docker compose exec -T db psql -U postgres -v ON_ERROR_STOP=1'
```

For maintenance script updates, copy backup.sh and certificate.sh from infra to /srv/pinone, then run `sudo install -m 700 backup.sh /usr/local/sbin/pinone-backup` and `sudo install -m 700 certificate.sh /usr/local/sbin/pinone-certificate` from that directory. Check /etc/cron.d/pinone.

### Verify and roll back

```sh
ssh "$PINONE_HOST" 'cd /srv/pinone && docker compose ps'
curl -fsS "https://$(ssh "$PINONE_HOST" 'cat /srv/pinone/ip'):8443/health"
```

Verify login and progress sync from the deployed site. For a failed configuration rollout, restore compose.yaml, gateway.conf.template and any saved reading modules from the recorded release directory, check the previous image versions, then repeat validation, startup and gateway recreation. This does not undo SQL changes. Use a reviewed corrective migration for database issues. Never remove the data volume during rollback.

## Reading service

On the VM, edit the existing private file with `sudo nano /srv/pinone/.env`. Add one line named `OPENROUTER_API_KEY` followed by an equals sign and the key. Keep permissions at 600. Never paste the key into chat, a shell command or the Netlify build. Optionally set `READING_MODEL` to override `openai/gpt-6-luna`. Use a dedicated key with a spending cap. The gateway throttles requests by IP but the public site key does not identify a user.

Install compose.yaml, gateway.conf.template, reading.mjs and reading-server.mjs together in /srv/pinone. From that directory run `docker compose config --quiet`, then `docker compose up -d --no-deps --force-recreate reading gateway`. Only the gateway exposes HTTPS. For key changes recreate just reading. Without the provider key, reports still work and the browser falls back to authored terms.

Apply `supabase/migrations/202612200001_unclear_reports.sql` and reload PostgREST before updating reading. The service calls the internal report_unclear RPC. The gateway does not expose it. PostgreSQL backups include public.unclear_reports. AI requests stay out of this table.

After recreating reading, import the old file on the server from /srv/pinone. Copy infra/import-reports.sql there first. Keep the original volume for rollback. Rerunning against the same append-only file preserves duplicate submissions without importing a line twice.

```sh
docker compose cp import-reports.sql db:/tmp/import-reports.sql
docker compose exec -T reading sh -c 'if test -f /home/node/reports.jsonl; then cat /home/node/reports.jsonl; fi' |
  docker compose exec -T db psql -X -U postgres -v ON_ERROR_STOP=1 -f /tmp/import-reports.sql
```
