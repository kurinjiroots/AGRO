// Runs the project on this computer to try it out, with nothing to set up: a throwaway MongoDB
// (filled with the sample shops, products and photos, as an empty database always is) and the API
// serving the built sites. Nothing is sent anywhere: payments are test ones, emails and WhatsApp
// messages are only written to this window. Everything is thrown away when it stops (Ctrl+C).
//   npm run install:all   (once)
//   npm run build         (once, and again after each change to the sites)
//   npm run local
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawn } = require('child_process');
const { MongoMemoryServer } = require('mongodb-memory-server');

const PORT = process.env.PORT || '3000';
const ADMIN = { email: 'admin@example.com', password: 'try-it-locally' };

(async () => {
  console.log('Starting a throwaway database (the first time downloads MongoDB, which takes a minute)...');
  const mongo = await MongoMemoryServer.create({ instance: { launchTimeout: 90000 } });
  const dataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'agro-local-'));
  const env = {
    ...process.env, PORT, NODE_ENV: 'development', DATA_DIR: dataDir, SESSION_SECRET: 'local-only',
    MONGODB_URI: `${mongo.getUri()}agrokurinji`, MONGODB_DB: '', SHOP: '', IMPORT_FROM: '',
    ADMIN_EMAIL: ADMIN.email, ADMIN_PASSWORD: ADMIN.password,
    PAYMENT_PROVIDER: 'mock', MAIL_MODE: 'log', WHATSAPP_MODE: 'log', SHIPROCKET_EMAIL: '', SHIPROCKET_PASSWORD: '',
    AGRO_URL: '', HILLS_URL: '', ADMIN_URL: '', SELLER_URL: '', API_URL: '', BASE_URL: '', DEFAULT_SITE: '',
  };
  const server = spawn(process.execPath, ['server.js'], { cwd: path.join(__dirname, '..'), env, stdio: 'inherit' });
  setTimeout(() => {
    console.log(`
  Try it in Chrome or Edge:
    Agro shop      http://kurinjiagro.localhost:${PORT}
    Admin panel    http://admin.kurinjiagro.localhost:${PORT}   (${ADMIN.email} / ${ADMIN.password})
    Seller panel   http://seller.kurinjiagro.localhost:${PORT}
    Kurinji Roots  http://kurinjiroots.localhost:${PORT}
  Sample data only, not the live shop's. Ctrl+C stops it and throws everything away.
`);
  }, 4000);

  let stopping = false;
  const stop = async () => {
    if (stopping) return;
    stopping = true;
    server.kill();
    await mongo.stop();
    fs.rmSync(dataDir, { recursive: true, force: true });
    process.exit(0);
  };
  process.on('SIGINT', stop);
  process.on('SIGTERM', stop);
  server.on('exit', stop);
})().catch((err) => {
  console.error('Could not start:', err.message);
  process.exit(1);
});
