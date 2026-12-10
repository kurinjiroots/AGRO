#!/usr/bin/env bash
# Sets up the VPS (64.247.186.38) for the Agro shop, kurinjiagro.com, once. Run it as root:
#
#   sudo bash ~/agrokurinji-setup.sh
#
# (The first deploy puts it in the deploy user's home folder; it is deploy/setup-server.sh in the
# repository.) Each step is skipped when it is done already, so it can be run again, e.g. once the
# addresses point to the server. It changes nothing of Kurinji Roots' app, settings or nginx site;
# in MongoDB it gives Kurinji Roots' database user one more database, its own (kurinjiroots_shop),
# which Kurinji Roots' deploy moves it onto.
#
#   1. the five addresses (kurinjiagro.com, www., admin., seller., api.) point to this server
#   2. the app's folders, /var/www/agrokurinji/app and /var/www/agrokurinji/data (the deploy user's),
#      with a copy of the product photos from Kurinji Roots' folder
#   3. MongoDB: a database user of the Agro shop's own, agroApp (its database agrokurinji, and
#      reading kurinjiroots, which the Agro shop's records are copied from once). When MongoDB asks
#      for sign-in, a MongoDB admin user's name and password are asked for: typed, never shown or kept.
#   4. the Agro app's settings (backend/.env): a copy of Kurinji Roots' (mailboxes, payment keys, ...)
#      with its own port (3100), database, photos folder and session secret, and SHOP=agro
#   5. nginx for the five addresses, with an HTTPS certificate (Let's Encrypt)
set -euo pipefail

NAMES="kurinjiagro.com www.kurinjiagro.com admin.kurinjiagro.com seller.kurinjiagro.com api.kurinjiagro.com"
SERVER_IP=64.247.186.38
APP_USER=deploy
AGRO_ROOT=/var/www/agrokurinji
APP_DIR=$AGRO_ROOT/app
DATA_DIR=$AGRO_ROOT/data
AGRO_ENV=$APP_DIR/backend/.env
PORT=3100
AGRO_DB=agrokurinji
KURINJI_OWN_DB=kurinjiroots_shop
KURINJI_BACKEND=/var/www/kurinjiroots/app/backend
KURINJI_ENV=$KURINJI_BACKEND/.env
ACME_ROOT=/var/www/letsencrypt

step() { printf '\n== %s\n' "$*"; }
done_() { printf '   %s\n' "$*"; }
fail() { printf '\nSTOPPED: %s\n' "$*" >&2; exit 1; }

# A setting's value in a .env file (quotes taken off), or nothing
env_value() {
  grep -E "^[[:space:]]*(export[[:space:]]+)?$2=" "$1" 2>/dev/null | tail -n 1 \
    | sed -E "s/^[^=]*=//; s/^[[:space:]]+//; s/[[:space:]]+$//; s/^'(.*)'\$/\\1/; s/^\"(.*)\"\$/\\1/" || true
}

[ "$(id -u)" -eq 0 ] || fail "Run it as root: sudo bash $0"
id "$APP_USER" >/dev/null 2>&1 || fail "There is no '$APP_USER' user on this server (the one GitHub deploys as)."
[ -f "$KURINJI_ENV" ] || fail "Kurinji Roots' settings are not at $KURINJI_ENV."
[ -d "$KURINJI_BACKEND/node_modules/mongodb" ] || fail "Kurinji Roots' app has no node_modules in $KURINJI_BACKEND."
NODE=$(command -v node 2>/dev/null || su - "$APP_USER" -c 'command -v node' 2>/dev/null || true)
[ -n "$NODE" ] || fail "Node.js is not installed."
for tool in nginx certbot openssl rsync getent; do
  command -v "$tool" >/dev/null 2>&1 || fail "$tool is not installed (apt install $tool)."
done
TMPD=$(mktemp -d)
chmod 700 "$TMPD"
trap 'rm -rf "$TMPD"' EXIT

# ---- 1. Addresses ----
step "1/5 The addresses point to this server"
HERE=" $(hostname -I 2>/dev/null || true) $SERVER_IP "
MISSING=""
for name in $NAMES; do
  ip=$(getent ahostsv4 "$name" 2>/dev/null | awk 'NR == 1 { print $1 }' || true)
  if [ -n "$ip" ] && [[ "$HERE" == *" $ip "* ]]; then done_ "$name -> $ip"
  else MISSING="$MISSING $name"; done_ "$name -> ${ip:-nothing yet}"; fi
done

# ---- 2. Folders and photos ----
step "2/5 Folders"
install -d -o "$APP_USER" -g "$APP_USER" "$AGRO_ROOT" "$APP_DIR" "$APP_DIR/backend" "$APP_DIR/frontend" "$DATA_DIR" "$DATA_DIR/uploads"
done_ "$APP_DIR (the app, replaced by every deploy) and $DATA_DIR (its photos)"
KURINJI_DATA=$(env_value "$KURINJI_ENV" DATA_DIR)
[ -n "$KURINJI_DATA" ] || KURINJI_DATA=$KURINJI_BACKEND/data
if [ -d "$KURINJI_DATA/uploads" ]; then
  rsync -a --ignore-existing "$KURINJI_DATA/uploads/" "$DATA_DIR/uploads/"
  chown -R "$APP_USER:$APP_USER" "$DATA_DIR"
  done_ "product photos copied from $KURINJI_DATA/uploads (those there already kept)"
else
  done_ "no photos at $KURINJI_DATA/uploads to copy"
fi

# ---- 3 and 4. Database user and settings ----
cat > "$TMPD/db.js" <<'JS'
// probe: how MongoDB is reached (from Kurinji Roots' address, on standard input)
// users: the Agro shop's database user, and Kurinji Roots' own database for Kurinji Roots' user
const { MongoClient } = require('mongodb');
const [kurinjiUri = '', adminUser = '', adminPassword = '', agroPassword = ''] = require('fs').readFileSync(0, 'utf8').split('\n').map((l) => l.replace(/\r$/, ''));
const [mode, agroDb, sharedDb, kurinjiOwnDb] = process.argv.slice(2);
const scrub = (text) => String(text || '').replace(/\/\/[^@/\s]*@/g, '//…@');
const refused = (err) => err.code === 13 || err.code === 18 || /requires authentication|not authorized|authentication failed/i.test(err.message || '');
(async () => {
  const options = new MongoClient(kurinjiUri).options;
  if (options.srvHost) throw new Error('Kurinji Roots uses a mongodb+srv:// address (MongoDB Atlas): set up the Agro database user there by hand (DEPLOY.md)');
  const hosts = options.hosts.map(String).join(',');
  const credentials = options.credentials;
  if (mode === 'probe') {
    const bare = new MongoClient(`mongodb://${hosts}/`, { serverSelectionTimeoutMS: 8000 });
    let auth = 'on';
    try {
      await bare.connect();
      await bare.db('admin').command({ listDatabases: 1, nameOnly: true });
      auth = 'off';
    } catch (err) {
      if (!refused(err)) throw err;
    } finally {
      await bare.close();
    }
    console.log(`auth=${auth}`);
    console.log(`hosts=${hosts}`);
    console.log(`user=${credentials && credentials.username ? credentials.username : ''}`);
    console.log(`source=${credentials && credentials.username ? credentials.source : ''}`);
    return;
  }
  const admin = new MongoClient(`mongodb://${encodeURIComponent(adminUser)}:${encodeURIComponent(adminPassword)}@${hosts}/admin?authSource=admin`, { serverSelectionTimeoutMS: 8000 });
  try {
    await admin.connect();
    const roles = [{ role: 'readWrite', db: agroDb }, { role: 'read', db: sharedDb }];
    const known = (await admin.db('admin').command({ usersInfo: 'agroApp' })).users.length > 0;
    await admin.db('admin').command(known ? { updateUser: 'agroApp', pwd: agroPassword, roles } : { createUser: 'agroApp', pwd: agroPassword, roles });
    console.log(`   MongoDB user agroApp ${known ? 'given a new password and' : 'made, with'} readWrite on ${agroDb} and read on ${sharedDb}`);
    if (credentials && credentials.username) {
      await admin.db(credentials.source).command({ grantRolesToUser: credentials.username, roles: [{ role: 'readWrite', db: kurinjiOwnDb }] });
      console.log(`   Kurinji Roots' user ${credentials.username} may now use ${kurinjiOwnDb} too`);
    }
  } finally {
    await admin.close();
  }
  // As the Agro app will: its own database, and reading the shared one
  const agro = new MongoClient(`mongodb://agroApp:${encodeURIComponent(agroPassword)}@${hosts}/${agroDb}?authSource=admin`, { serverSelectionTimeoutMS: 8000 });
  try {
    await agro.connect();
    await agro.db(agroDb).command({ listCollections: 1, nameOnly: true });
    await agro.db(sharedDb).collection('settings').findOne({});
    console.log('   agroApp signs in and reaches both');
  } finally {
    await agro.close();
  }
})().catch((err) => {
  console.error(refused(err) ? 'MongoDB refused that user name or password (nothing was changed)' : scrub(err.message));
  process.exit(1);
});
JS
run_db() { NODE_PATH="$KURINJI_BACKEND/node_modules" "$NODE" "$TMPD/db.js" "$@"; }

step "3/5 Database"
if [ -f "$AGRO_ENV" ]; then
  done_ "set up already ($AGRO_ENV exists): nothing changed"
else
  KURINJI_URI=$(env_value "$KURINJI_ENV" MONGODB_URI)
  [ -n "$KURINJI_URI" ] || fail "Kurinji Roots' settings have no MONGODB_URI."
  # The database both shops shared: the one Kurinji Roots' app was filled from, else the one it uses
  SHARED_DB=$(env_value "$KURINJI_ENV" IMPORT_FROM)
  [ -n "$SHARED_DB" ] || SHARED_DB=$(env_value "$KURINJI_ENV" MONGODB_DB)
  if [ -z "$SHARED_DB" ]; then
    SHARED_DB=$(printf '%s' "$KURINJI_URI" | sed -E 's#^mongodb://[^/]*/?##; s#\?.*$##')
    [ -n "$SHARED_DB" ] || SHARED_DB=kurinjiroots
  fi
  PROBE=$(printf '%s\n' "$KURINJI_URI" | run_db probe "$AGRO_DB" "$SHARED_DB" "$KURINJI_OWN_DB") || fail "Could not reach MongoDB (above)."
  AUTH=$(printf '%s\n' "$PROBE" | sed -n 's/^auth=//p')
  HOSTS=$(printf '%s\n' "$PROBE" | sed -n 's/^hosts=//p')
  done_ "MongoDB at $HOSTS, sign-in $AUTH; the Agro shop's records come from $SHARED_DB"
  if [ "$AUTH" = "on" ]; then
    echo "   MongoDB asks for sign-in. A MongoDB admin user (made in the admin database, e.g. kurinjiAdmin)"
    echo "   makes the Agro shop's user. What you type is not shown or kept."
    read -rp "   MongoDB admin user name: " ADMIN_USER
    read -rsp "   Its password: " ADMIN_PASSWORD
    echo
    AGRO_PASSWORD=$(openssl rand -hex 24)
    printf '%s\n%s\n%s\n%s\n' "$KURINJI_URI" "$ADMIN_USER" "$ADMIN_PASSWORD" "$AGRO_PASSWORD" | run_db users "$AGRO_DB" "$SHARED_DB" "$KURINJI_OWN_DB" \
      || fail "The database user was not made (above). Run this again."
    unset ADMIN_PASSWORD
    AGRO_URI="mongodb://agroApp:$AGRO_PASSWORD@$HOSTS/$AGRO_DB?authSource=admin"
  else
    done_ "no sign-in: the Agro app uses $AGRO_DB on the same MongoDB"
    AGRO_URI="mongodb://$HOSTS/$AGRO_DB"
  fi

  step "4/5 The Agro app's settings"
  if ss -ltnH 2>/dev/null | awk '{ print $4 }' | grep -qE "[:.]$PORT\$"; then fail "Port $PORT is in use by another program."; fi
  {
    echo "# The Agro shop's app (kurinjiagro.com). Made by deploy/setup-server.sh on $(date -u +%F) from"
    echo "# Kurinji Roots' settings; its own below. The deploy writes its GitHub secrets into it."
    grep -vE '^[[:space:]]*(export[[:space:]]+)?(PORT|NODE_ENV|MONGODB_URI|MONGODB_DB|IMPORT_FROM|SHOP|SEPARATE_SHOPS|DATA_DIR|SESSION_SECRET|ADMIN_EMAIL|ADMIN_PASSWORD|DEFAULT_SITE|BASE_URL|AGRO_URL|HILLS_URL|ADMIN_URL|SELLER_URL|API_URL|HILLS_[A-Z0-9_]*)=' "$KURINJI_ENV" || true
    echo
    echo "# The Agro shop's own"
    echo "NODE_ENV=production"
    echo "PORT=$PORT"
    echo "SHOP=agro"
    echo "MONGODB_URI=$AGRO_URI"
    echo "IMPORT_FROM=$SHARED_DB"
    echo "DATA_DIR=$DATA_DIR"
    echo "SESSION_SECRET=$(openssl rand -hex 32)"
  } > "$TMPD/env"
  install -m 600 -o "$APP_USER" -g "$APP_USER" "$TMPD/env" "$AGRO_ENV"
  unset AGRO_URI AGRO_PASSWORD
  done_ "$AGRO_ENV written (port $PORT, database $AGRO_DB, photos in $DATA_DIR)"
fi

# ---- 5. nginx and the certificate ----
step "5/5 nginx and HTTPS"
if [ -n "$MISSING" ]; then
  echo "   Not yet: these addresses do not point to this server:$MISSING"
  echo "   Add these A records where kurinjiagro.com was bought, each pointing to $SERVER_IP:"
  echo "     @   www   admin   seller   api"
  echo "   then run this again (new records can take up to a few hours to be seen)."
  exit 1
fi
if [ -d /etc/nginx/sites-enabled ]; then
  CONF=/etc/nginx/sites-available/agrokurinji
  LINK=/etc/nginx/sites-enabled/agrokurinji
else
  CONF=/etc/nginx/conf.d/agrokurinji.conf
  LINK=""
fi
CERT_DIR=/etc/letsencrypt/live/agrokurinji
install -d "$ACME_ROOT"

# Other nginx sites for these addresses (one made by hand before this script, e.g.) would keep
# their visitors: nginx only warns about two sites with one name. One for these addresses only is
# switched off when this site is written (its link removed, or the file moved to $ASIDE), and
# switched on again if nginx does not accept this site. One that answers for other addresses too
# is left as it is, and the script stops.
ASIDE=/root/agrokurinji-nginx-replaced
server_names() {
  sed 's/#.*//' "$1" | tr '\n' ' ' | grep -oE 'server_name[[:space:]][^;]*;' \
    | sed -E 's/^server_name//; s/;$//' | tr -s ' \t' '\n' | sed '/^$/d' | tr '[:upper:]' '[:lower:]' | sort -u || true
}
OURS=$(printf '%s\n' $NAMES | sort -u)
OTHERS=()
for f in /etc/nginx/sites-enabled/* /etc/nginx/conf.d/*.conf; do
  [ -e "$f" ] || [ -L "$f" ] || continue
  if [ "$f" = "$CONF" ] || [ "$f" = "$LINK" ]; then continue; fi
  names=$(server_names "$f")
  [ -n "$(comm -12 <(printf '%s\n' "$names") <(printf '%s\n' "$OURS"))" ] || continue
  extra=$(comm -23 <(printf '%s\n' "$names") <(printf '%s\n' "$OURS") | tr '\n' ' ')
  if [ -n "${extra// /}" ]; then
    fail "nginx's $f answers for these addresses and for others too ($extra). Take the kurinjiagro.com names out of it, run 'nginx -t && systemctl reload nginx', then run this again."
  fi
  OTHERS+=("$f")
done
switch_off_others() {
  SWITCHED=()
  local f
  for f in ${OTHERS[@]+"${OTHERS[@]}"}; do
    if [ -L "$f" ]; then
      SWITCHED+=("$f|link|$(readlink "$f")"); rm -f "$f"
    else
      install -d -m 700 "$ASIDE"; SWITCHED+=("$f|file|$ASIDE/$(basename "$f")"); mv "$f" "$ASIDE/"
    fi
  done
}
switch_on_others() {
  local entry f how to
  for entry in ${SWITCHED[@]+"${SWITCHED[@]}"}; do
    IFS='|' read -r f how to <<<"$entry"
    if [ "$how" = link ]; then ln -sfn "$to" "$f"; else mv "$to" "$f"; fi
  done
  SWITCHED=()
}

proxy_block() {
  cat <<NGINX
    # A product can have 8 photos of up to 4 MB each
    client_max_body_size 40m;

    location / {
        proxy_pass http://127.0.0.1:$PORT;
        proxy_http_version 1.1;
        proxy_set_header Connection "";
        proxy_set_header Host \$host;
        proxy_set_header X-Forwarded-Host \$host;
        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto \$scheme;
        proxy_read_timeout 60s;
    }
NGINX
}
write_conf() {
  {
    echo "# The Agro shop (kurinjiagro.com): its shop, admin and seller panels and API, one Node app on port $PORT."
    echo "# Made by deploy/setup-server.sh in the agrokurinji repository; run it again rather than editing this."
    echo "server {"
    echo "    listen 80;"
    echo "    server_name $NAMES;"
    echo "    location /.well-known/acme-challenge/ { root $ACME_ROOT; }"
    if [ "$1" = "https" ]; then
      echo "    location / { return 301 https://\$host\$request_uri; }"
      echo "}"
      echo
      echo "server {"
      echo "    listen 443 ssl;"
      echo "    server_name www.kurinjiagro.com;"
      echo "    ssl_certificate     $CERT_DIR/fullchain.pem;"
      echo "    ssl_certificate_key $CERT_DIR/privkey.pem;"
      echo "    return 301 https://kurinjiagro.com\$request_uri;"
      echo "}"
      echo
      echo "server {"
      echo "    listen 443 ssl;"
      echo "    server_name kurinjiagro.com admin.kurinjiagro.com seller.kurinjiagro.com api.kurinjiagro.com;"
      echo "    ssl_certificate     $CERT_DIR/fullchain.pem;"
      echo "    ssl_certificate_key $CERT_DIR/privkey.pem;"
      echo
      proxy_block
      echo "}"
    else
      echo
      proxy_block
      echo "}"
    fi
  } > "$TMPD/nginx"
  # Never left broken: a config nginx does not accept is taken out again, and nginx keeps the one it has
  local before=""
  [ -f "$CONF" ] && before=$(cat "$CONF")
  switch_off_others
  install -m 644 "$TMPD/nginx" "$CONF"
  [ -n "$LINK" ] && ln -sf "$CONF" "$LINK"
  if ! nginx -t >/dev/null 2>&1; then
    if [ -n "$before" ]; then printf '%s\n' "$before" > "$CONF"; else rm -f "$CONF"; [ -n "$LINK" ] && rm -f "$LINK"; fi
    switch_on_others
    nginx -t || true
    fail "nginx did not accept the Agro shop's site (above), so it was taken out again; nothing else changed."
  fi
  systemctl reload nginx
  local entry f how to
  for entry in ${SWITCHED[@]+"${SWITCHED[@]}"}; do
    IFS='|' read -r f how to <<<"$entry"
    if [ "$how" = link ]; then done_ "switched off the earlier nginx site $f for these addresses (to switch it on again: ln -s $to $f)"
    else done_ "moved the earlier nginx site $f for these addresses to $to"; fi
  done
  OTHERS=()
  # Anything else nginx still sends these addresses to (e.g. a site in nginx.conf itself)
  local clash
  clash=$(nginx -t 2>&1 | grep -i 'conflicting server name' | grep -iF -f <(printf '"%s"\n' $NAMES) || true)
  [ -z "$clash" ] || { echo "   WARNING: another nginx site still answers for these addresses:"; printf '     %s\n' "$clash"; }
}

# The certificate is there and names all five addresses (one made for other addresses, e.g. the
# shop's earlier domain agrokurinji.com, is made again)
cert_covers_names() {
  [ -f "$CERT_DIR/fullchain.pem" ] || return 1
  local in_cert
  in_cert=$(openssl x509 -in "$CERT_DIR/fullchain.pem" -noout -text 2>/dev/null | grep -o 'DNS:[^,[:space:]]*' | sed 's/^DNS://') || return 1
  for name in $NAMES; do
    printf '%s\n' "$in_cert" | grep -qxF "$name" || return 1
  done
}

if ! cert_covers_names; then
  write_conf http
  done_ "nginx answers for the five addresses (plain HTTP while the certificate is made)"
  EMAIL_FLAG=""
  ls /etc/letsencrypt/accounts/*/directory/* >/dev/null 2>&1 || EMAIL_FLAG="--register-unsafely-without-email"
  DOMAINS=""
  for name in $NAMES; do DOMAINS="$DOMAINS -d $name"; done
  # shellcheck disable=SC2086
  certbot certonly --webroot -w "$ACME_ROOT" --cert-name agrokurinji $DOMAINS --non-interactive --agree-tos $EMAIL_FLAG \
    || fail "The certificate was not made (above). The sites answer on plain HTTP until it is: run this again."
fi
write_conf https
done_ "HTTPS for the five addresses ($CERT_DIR, renewed by certbot by itself)"

step "Done"
echo "   Now run the Agro shop's deploy: GitHub › the agrokurinji repository › Actions › Test and deploy › Run workflow."
echo "   Its first start fills the Agro shop's database from the shared one. Then run Kurinji Roots' deploy"
echo "   the same way, which moves Kurinji Roots onto its own database and sends agro.kurinjiroots.com"
echo "   on to kurinjiagro.com."
if ! systemctl is-enabled "pm2-$APP_USER" >/dev/null 2>&1; then
  echo
  echo "   Note: PM2 is not set to start the apps when the server restarts. To make it, run once:"
  echo "     sudo env PATH=\$PATH:$(dirname "$NODE") $(su - "$APP_USER" -c 'command -v pm2' 2>/dev/null || echo pm2) startup systemd -u $APP_USER --hp $(getent passwd "$APP_USER" | cut -d: -f6)"
fi
