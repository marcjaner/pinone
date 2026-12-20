# Pin One on Hetzner

The private directory /srv/pinone contains the Compose files, IP in ip, and a mode 600 .env with IP, PUBLIC_KEY (sb_publishable_ followed by random hex), DB_PASSWORD, AUTH_PASSWORD, REST_PASSWORD and JWT_SECRET (each independently generated with openssl rand -hex 36). Keep these files outside Git. Only PUBLIC_KEY and the public HTTPS URL go into the Netlify build.

Start db, auth and rest first. After Auth creates auth.users, apply the progress migration once with psql as postgres, notify pgrst to reload its schema, then start gateway. Only the gateway publishes a port. Use docker compose ps to check status. Back up the database before upgrading images.

Root cron runs /usr/local/sbin/pinone-certificate every six hours with EDGE_CONTAINER and EDGE_NETWORK matching the existing Caddy service. It temporarily routes HTTP challenges for the server IP to Certbot when there are less than two days left. Check /var/log/pinone-renewal.log and the served certificate after renewal. The scheduled database dump runs daily at 03:11 server time and retains seven days on the VM. These local dumps do not protect against loss of the VM. Arrange encrypted off-site copies separately. Changes to scripts need reinstalling to /usr/local/sbin.
