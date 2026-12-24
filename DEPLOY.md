# Kurinji Roots Agro: sites and deployment

| Site   | Address                 | What it is                                   | Built from                |
|--------|-------------------------|----------------------------------------------|---------------------------|
| Agro   | kurinjiagro.com         | The shop: seeds, fertilizers, farm supplies  | `frontend/` mode `agro`   |
| Admin  | admin.kurinjiagro.com   | Its admin panel                              | `frontend/` mode `admin`  |
| Seller | seller.kurinjiagro.com  | Its seller panel                             | `frontend/` mode `seller` |
| API    | api.kurinjiagro.com     | Its backend on its own (payment webhooks)    | `backend/`                |

The Agro shop is a business and a project of its own since 10 Dec 2026. Until then it was part
of the Kurinji Roots project, at agro.kurinjiroots.com, an address no longer used (taken out on
13 Dec 2026). Kurinji Roots (kurinjiroots.com) is the other project, on the same server, with its
own repository, app and database.

All four sites run from **one Node app** (`backend/`) on the BigRock VPS (64.247.186.38), in
`/var/www/agrokurinji/app` on port 3100, run by **PM2** as the `deploy` user under the name
`agrokurinji`; nginx sends the five addresses (with www.kurinjiagro.com) to it. The app looks at
the domain of each request to decide which site to serve (`backend/src/config/sites.js`); on the
server it runs the Agro shop only (`SHOP=agro` in its `backend/.env`).

**The code still knows both shops.** It came from the Kurinji Roots project and is shared with
it: on your own computer (without `SHOP`) one app runs both shops, and the tests check both.
Taking Kurinji Roots' parts out of this project is a later step.

## On your own computer

The first time, connect the server to your MongoDB (`MONGODB_URI` in `backend/.env`, see
`backend/.env.example`), then:

```sh
npm run install:all     # first time only
npm run build           # builds the sites
npm start               # starts the server on port 3000
```

| Site          | Address on your computer                     |
|---------------|----------------------------------------------|
| Agro          | http://kurinjiagro.localhost:3000            |
| Admin         | http://admin.kurinjiagro.localhost:3000      |
| Seller        | http://seller.kurinjiagro.localhost:3000     |
| API           | http://api.kurinjiagro.localhost:3000        |
| Kurinji Roots | http://kurinjiroots.localhost:3000 (the other shop, only on your computer) |

For live reloading while you change the frontend, `npm run dev` runs the API and the sites on
http://localhost:5173 (Agro), 5175 (Admin), 5176 (Seller) and 5174 (Kurinji Roots).

`npm test --prefix backend` runs the checks (`backend/test/e2e.js` and `backend/test/shops.js`),
each on a throwaway MongoDB of its own.

## The database

The shop's MongoDB database is `agrokurinji`, with a database user of its own, `agroApp`. The
first time the app starts on the server it fills it, once, with every Agro record from
`kurinjiroots`, the database both shops shared until 10 Dec 2026 (`IMPORT_FROM=kurinjiroots` in
its `.env`; `backend/src/config/importShop.js`): products, categories, orders, customers and their
addresses, banners, discount codes, reviews, support requests, enquiries, stock, accounts, the
Agro shop's settings, and the numbers handed out so far. `kurinjiroots` is only read, never changed.
The database is then marked as made and never filled again; one that has records no copy made is
never touched (the app then refuses to start, saying so).

The logins:

| Login | Panel |
|---|---|
| admin@agrinanban.com | admin.kurinjiagro.com, the main admin login |
| sales@agrinanban.com | seller.kurinjiagro.com, the shop's own products |

They start with the passwords admin@kurinjiroots.com and sales@kurinjiroots.com had on the day the
database was filled: **change them** after signing in (top right › Change password). The main
login adds the shop's other logins under **Logins**. Sellers who sold in both shops are in both,
with the same email and password; each shop pays its own sellers.

Product and banner photos are files in `/var/www/agrokurinji/data/uploads` (`DATA_DIR`), outside
the app folder, so deploys never touch them; the set-up copied them from Kurinji Roots' folder.

## Going live (once)

Every push to `main` runs `.github/workflows/deploy.yml`: it installs, builds the sites and runs
the checks, and only when they pass copies the code and the built sites to the server, writes the
repository's settings secrets into the server's `backend/.env`, and restarts the app. Pull
requests are tested but not deployed. A deploy can also be started by hand from the **Actions**
tab (**Test and deploy** › **Run workflow**).

### 1. The addresses (DNS)

Where kurinjiagro.com was bought, add these **A records**, each pointing to the VPS,
64.247.186.38:

| Type | Host     | Points to      |
|------|----------|----------------|
| A    | `@`      | 64.247.186.38  |
| A    | `www`    | 64.247.186.38  |
| A    | `admin`  | 64.247.186.38  |
| A    | `seller` | 64.247.186.38  |
| A    | `api`    | 64.247.186.38  |

They can take from a few minutes to a few hours to be seen. Check with
`nslookup admin.kurinjiagro.com`: it should answer 64.247.186.38.

### 2. The GitHub repository

Make an empty repository for this project on GitHub (no README), and add under **Settings ›
Secrets and variables › Actions** the same four secrets the Kurinji Roots repository has, with
the same values: `VPS_HOST`, `VPS_USER` (`deploy`), `VPS_SSH_KEY` and `VPS_KNOWN_HOSTS`. The
deploy signs in to the server with them. Then push the project to it.

The first deploy runs the checks, then stops at **Check the server is set up for the Agro shop**:
it has put the set-up script in the deploy user's home folder on the server.

### 3. Setting up the server

Sign in to the server and run the script once, as root:

```sh
ssh deploy@64.247.186.38
sudo bash ~/agrokurinji-setup.sh
```

It (`deploy/setup-server.sh`):

1. checks the five addresses point to the server;
2. makes `/var/www/agrokurinji/app` and `/var/www/agrokurinji/data` (the deploy user's), and copies
   the product photos from Kurinji Roots' folder;
3. makes the MongoDB user `agroApp` (readWrite on `agrokurinji`, read on `kurinjiroots`), and lets
   Kurinji Roots' database user use Kurinji Roots' own database, `kurinjiroots_shop`, too. When
   MongoDB asks for sign-in, it asks for a **MongoDB admin user's name and password** (the one
   made with role `root` when MongoDB was set up, e.g. `kurinjiAdmin`): typed, never shown or kept;
4. writes the app's `backend/.env`: a copy of Kurinji Roots' settings (mailboxes, payment keys,
   contact details, ...) with its own port (3100), `SHOP=agro`, database, photos folder and session
   secret;
5. adds the nginx site for the five addresses and gets their HTTPS certificate (Let's Encrypt,
   renewed by certbot by itself). nginx is checked before every reload; a site it does not accept
   is taken out again, so Kurinji Roots' sites are never affected.

It can be run again: what is done already is skipped. If the addresses do not point to the server
yet, it does the rest and stops before step 5: run it again once they do.

### 4. Deploy again

**Actions › Test and deploy › Run workflow.** The app starts (as the PM2 app `agrokurinji`), fills
its database, and https://kurinjiagro.com, https://admin.kurinjiagro.com and
https://seller.kurinjiagro.com answer.

### 5. Then Kurinji Roots

Run **Kurinji Roots' deploy** the same way (its repository › Actions › Run workflow). Seeing
kurinjiagro.com answer, it moves Kurinji Roots onto its own database. Do it right after step 4:
anything changed in the Agro shop at its old address between the two (in the old admin panel) is
not carried over.

### 6. After it is live

- Change the passwords of admin@agrinanban.com and sales@agrinanban.com.
- **Razorpay** (the Agro business's own account): set the webhook URL to
  `https://kurinjiagro.com/webhooks/payment`.
- **Google Search Console:** add kurinjiagro.com as a property (Domain, verified with a TXT
  record where it was bought) and submit `https://kurinjiagro.com/sitemap.xml`. Google follows the
  old address's redirects by itself.
- The settings secrets below, so the Agro shop sends from its own mailboxes and takes payments
  into its own account.
- If the set-up's last lines said PM2 is not set to start the apps when the server restarts, run
  the command it printed, once.

**Undoing a deploy:** every file a deploy replaces or removes is kept on the server in
`/var/www/agrokurinji/app/.deploy-backups/<date-time>/` (the last 5 deploys). Copy the `backend`
and `frontend-dist` folders from there back over `backend/` and `frontend/dist/`, then run
`npm ci --omit=dev` in `backend/` and `pm2 restart agrokurinji`.

### Emails, WhatsApp, Shiprocket and Razorpay

Until these are set up the shop works as before and simply sends nothing. In this repository the
plain names below are the Agro shop's own (the names with `AGRO_` in front work too). Until they
are set, the Agro app uses the ones its settings were first made with: a copy of Kurinji Roots'
(`deploy/setup-server.sh`), so its emails come from Kurinji Roots' mailboxes and its payments go
to the Razorpay account set there. Set the Agro business's own to keep the two apart. Everything below can
be set as **repository secrets** on GitHub (**Settings › Secrets and variables › Actions**): the
next deploy (a push, or **Run workflow** in the Actions tab) writes them into the server's
`backend/.env` and restarts the app. They can also be written into that file by hand.

**Email (Titan, the mailboxes of the Agro business's domain).** The DNS records Titan gave (MX, SPF, DKIM)
must be in place, so mail from the shop is not taken for spam. Emails come from two mailboxes:
one for everything about orders, one for registration welcomes and offers. In Titan, make the
two, for example `orders@kurinjiagro.com` and `hello@kurinjiagro.com`. Titan lets a mailbox be
used outside its own webmail (as the store's server does) only once **Enable Titan on other apps**
(third-party app access) is turned on for that mailbox: do it for each of the two, in Titan's
settings. Without it the mailbox works in webmail but the server's login is refused (535). Then
add the secrets:

| Secret                 | Value                                                              |
|------------------------|--------------------------------------------------------------------|
| `SMTP_USER`            | the orders mailbox, e.g. `orders@kurinjiagro.com`: order confirmed, shipped, delivered and cancelled, and new order alerts to the shop and sellers |
| `SMTP_PASSWORD`        | its password                                                       |
| `SMTP_OFFERS_USER`     | the mailbox for welcomes to new customers and sellers, and offers, e.g. `hello@kurinjiagro.com` (left out, these come from the orders mailbox) |
| `SMTP_OFFERS_PASSWORD` | its password                                                       |
| `MAIL_FROM`, `MAIL_OFFERS_FROM` | only if either should show another address of the same domain |

The server sends through `smtp.titan.email` on port 465 (SSL). Replies go to each shop's
contact email. In the admin panel, **Settings › Notifications › Email** shows which address sends
what, and **Send test** (from either mailbox) shows whether it works, or the mail server's
reason why not. Titan limits how many emails a mailbox sends a
day (see your plan): a large offer counts against it.

**Sales inbox (sales@kurinjiagro.com in the admin panel).** Admin › **Sales inbox** shows the
sales mailbox's emails (Inbox, Sent, Spam, Trash), opens them with their attachments, and answers
or writes emails from it; a copy of each goes into the mailbox's Sent folder, so Titan's webmail
shows the same. It reads the mailbox from `imap.titan.email` (port 993) and sends through
`smtp.titan.email`. Turn on **Enable Titan on other apps** for the sales mailbox too, then add:

| Secret                | Value                                         |
|-----------------------|-----------------------------------------------|
| `SALES_MAIL_USER`     | `sales@kurinjiagro.com`                      |
| `SALES_MAIL_PASSWORD` | its password                                  |

Nothing from the mailbox is stored on the server: each page asks the mail server.

**WhatsApp (Meta's WhatsApp Cloud API).** It sends from a WhatsApp Business number of your own:

1. At business.facebook.com, open **WhatsApp Manager** and add the number to send from (one
   not used in the WhatsApp app, or moved over from it), verify the business, and add a
   payment method: Meta charges for each conversation the business starts.
2. **Business settings › Users › System users:** add an admin system user, give it the WhatsApp
   account, and generate a token that does not expire with the permissions
   `whatsapp_business_messaging` and `whatsapp_business_management`.
3. Add the secrets `WHATSAPP_TOKEN` (that token) and `WHATSAPP_PHONE_NUMBER_ID` (the number's
   **Phone number ID**, under WhatsApp Manager › API setup).
4. In **WhatsApp Manager › Message templates**, create the six templates listed in the admin
   panel under **Settings › Notifications** (with copy buttons): exactly those names, categories
   and texts, language **English**. Meta approves most within minutes; until then those messages
   fail and say so in the panel's list.
5. **Settings › Notifications › WhatsApp › Send test** sends Meta's own `hello_world` message.

**Shiprocket** can be set the same way: the secrets `SHIPROCKET_EMAIL` and
`SHIPROCKET_PASSWORD` (the API user). Whether couriers are really booked is chosen in the admin
panel (below); `SHIPROCKET_MODE` is no longer used.

**Delhivery**, booked directly on the shop's own account, the same way: `DELHIVERY_TOKEN` (the live
API token from Delhivery One › Settings › API setup). The rest is set in the admin panel under
Settings › Shipping: Delhivery's service, the exact name of the pickup location registered in
Delhivery, whether delivery is charged by Delhivery's prices, and whether the shop uses Shiprocket
at all.

**Shadowfax**, booked directly on the shop's own account, the same way: `SHADOWFAX_TOKEN` (the
production API token from the Shadowfax 360 portal, shadowfax360.in › Resources). Its rates need a
prepaid Shadowfax account, paid from its wallet. Shadowfax collects each parcel from its pickup
point's address, so there is no pickup location to register. Settings › Shipping › Delivery charge
can charge by Shadowfax's prices, or by **the cheaper of Delhivery and Shadowfax** for each parcel:
the customer pays the lower price, and the order's page books that partner ("Cheapest"). Live
delivery that way needs at least one of the two tokens; a partner without its token is left out.

**Meta ads** (Facebook and Instagram): the shop's Meta Pixel ID goes in the admin panel under
Settings › Meta ads, and the shop's pages then record visits, products viewed, carts, checkout and
purchases for the pixel. For each paid order to be sent from the server too (the Conversions API,
so purchases still count where a browser blocks the pixel), add `META_CAPI_TOKEN` the same way:
Meta Events Manager › the pixel › Settings › Conversions API › Generate access token. "Test
connection" on that settings page says whether it works. Orders paid with test keys are never sent.
The catalogue for product ads is the shop's `/product-feed.xml` (Commerce Manager › Catalogue ›
Data sources › Data feed › scheduled, from that address).

**Continue with Google** (customers sign in or register with their Google account) the same way:
the secrets `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET`. Until both are set the button is not
shown. To make them, signed in to Google with the shop's own Google account:

1. At **console.cloud.google.com** make a project for the shop (e.g. "Kurinji Agro").
2. **Google Auth Platform › Branding** (older screens: **APIs & Services › OAuth consent
   screen**): app name "Kurinji Agro", the support email, the logo if you like, and
   `kurinjiagro.com` under authorized domains. **Audience**: External, then **Publish app**
   (it asks only for the name and email address, so Google does not need to review it).
3. **Clients › Create client** (older: **Credentials › Create credentials › OAuth client ID**):
   type **Web application**, and under **Authorized redirect URIs** exactly
   `https://kurinjiagro.com/api/account/google/callback`.
4. Copy the **Client ID** (ends `.apps.googleusercontent.com`) into the secret
   `GOOGLE_CLIENT_ID` and the **Client secret** into `GOOGLE_CLIENT_SECRET`, then deploy again.

Kurinji Roots does the same in its own repository, with its own project and
`https://kurinjiroots.com/api/account/google/callback`, so Google shows each shop's own name.

**Razorpay** too, with both kinds of keys from the Razorpay dashboard (**Account & Settings ›
API keys**): the secrets `RAZORPAY_TEST_KEY_ID` (starts `rzp_test_`) and
`RAZORPAY_TEST_KEY_SECRET`, made with the dashboard in Test Mode, and `RAZORPAY_LIVE_KEY_ID`
(starts `rzp_live_`) and `RAZORPAY_LIVE_KEY_SECRET`, made with Test Mode off once the account is
activated. The Key Secret is shown only once, when the keys are made. One pair under the older
names `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET` still works, as test or live keys by what its
key id starts with. The server's `PAYMENT_PROVIDER` stays `razorpay`.

### Online orders, test and live

Everything is in the admin panel's **Settings › Online orders**. It starts as it was when the two
shops still shared these settings:

- **Take orders on the website** starts **off**: shoppers can browse the shop and fill their
  carts, but there is no checkout, no "Buy now" and no paying for an order (the server refuses
  them too); the shop says online ordering opens soon. There is no cash on delivery.
- **Payments: test or live** picks which Razorpay keys are used. In test no real money moves
  (on Razorpay's page, pay by UPI with the ID `success@razorpay`). Live can be chosen once the
  live keys are on the server. Each order remembers which keys it was paid with, and is marked
  **Test** in the orders list when they were the test keys.
- **Delivery: test or live** says whether booking a courier is real. In test nothing is booked
  or charged and tracking numbers start with `TEST`; rates and PIN code checks are still the real
  ones when the Shiprocket login is set. Live can be chosen once the login is on the server.
- **Test customers**: emails of customers who can always order, even while orders are off or
  payments are in test, in that shop (each shop has its own list). Register in the shop with that email
  and sign in to try the checkout.

Shoppers can order only when online orders are **on and payments are live**: with test payments,
anyone who knows Razorpay's published test cards could "pay" for real goods, so until then only
the test customers can. The way to open a shop:

1. Add the test keys and the Shiprocket login as secrets, and run the deploy.
2. Add your own email as a test customer, and place an order with test payments
   and test delivery. Book its courier from the order's page.
3. Add the live keys, run the deploy, switch payments to live and place one small real order
   as a test customer. Switch delivery to live and book its courier.
4. Switch **Take orders on the website** on. It can be switched off again at any time.

### A forgotten admin password

On GitHub, add a repository secret named `ADMIN_RESET_PASSWORD` holding the new password (8
characters or more). The next deploy gives it to `admin@agrinanban.com` and to the seller-panel
login `sales@agrinanban.com`. Each password is applied only once, so leaving the secret does not
undo a later change; delete it afterwards all the same. On the server itself, `cd` to
`/var/www/agrokurinji/app/backend` and run `node scripts/set-password.js`, then type the password.

### Backups

The whole shop is the `agrokurinji` database plus the photos in `/var/www/agrokurinji/data/uploads`.
A nightly copy of the database, kept for two weeks in `/var/www/agrokurinji/data/backups` (add with
`crontab -e` as the deploy user; `mongodump` comes with MongoDB; the password is agroApp's, in
the app's `backend/.env`):

```cron
40 2 * * * mkdir -p /var/www/agrokurinji/data/backups && mongodump --quiet --uri="mongodb://agroApp:THE-PASSWORD@127.0.0.1:27017/agrokurinji?authSource=admin" --gzip --archive=/var/www/agrokurinji/data/backups/agrokurinji-$(date +\%F).gz; find /var/www/agrokurinji/data/backups -name '*.gz' -mtime +14 -delete
```

To bring one back: `mongorestore --uri="..." --gzip --archive=<file> --drop`.
Copy the backups and `uploads/` off the server now and then too.
