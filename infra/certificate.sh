#!/bin/bash
# Called as root. Only the IP challenge path is routed to the temporary ACME client.
set -euo pipefail
cd /srv/pinone
exec 9>/run/pinone-cert.lock
flock -n 9
ip=$(cat ip)
cert="letsencrypt/live/$ip/fullchain.pem"
if openssl x509 -in "$cert" -checkend 172800 -noout 2>/dev/null; then exit 0; fi
pid=$(docker inspect -f '{{.State.Pid}}' "${EDGE_CONTAINER:?}")
api() {
  nsenter -t "$pid" -n curl -fsS --noproxy '*' "$@" http://127.0.0.1:2019/config/apps/http/servers/pinone_acme
}
route=$(printf '{"listen":[":80"],"routes":[{"match":[{"host":["%s"],"path":["/.well-known/acme-challenge/*"]}],"handle":[{"handler":"reverse_proxy","upstreams":[{"dial":"pinone-acme:80"}]}]}]}' "$ip")
api -X PUT -H 'Content-Type: application/json' --data "$route"
trap 'api -X DELETE' EXIT
docker run --rm --name pinone-acme --network "${EDGE_NETWORK:?}" \
  -v "$PWD/letsencrypt:/etc/letsencrypt" certbot/certbot:latest certonly \
  --standalone --ip-address "$ip" --required-profile shortlived \
  --non-interactive --agree-tos --register-unsafely-without-email --force-renewal
openssl x509 -in "$cert" -noout -dates
if docker ps -q --filter name=^/pinone-gateway-1$ | grep -q .; then
  docker compose exec -T gateway nginx -s reload
fi
