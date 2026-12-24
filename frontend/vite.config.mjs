import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { LOGO_ART as AGRO_ART } from './src/components/logoArt.agro.js';

// The Agro shop's three sites. The mode picks which one is built or run:
//   vite --mode agro         runs the Agro shop on http://localhost:5173
//   vite build --mode admin  builds the admin panel into dist/admin
// The backend serves each dist/<site> folder on that site's domain (see backend/src/app.js).
const SITES = ['agro', 'admin', 'seller'];
const PORTS = { agro: 5173, admin: 5175, seller: 5176 };
// The shop (kurinjiagro.com): its panels wear its name, colours and logo, at its domain
const HOME = 'agro';
const DOMAIN = 'kurinjiagro.com';
const DOMAINS = {
  agro: `https://${DOMAIN}`,
  admin: `https://admin.${DOMAIN}`,
  seller: `https://seller.${DOMAIN}`,
};

// The backend (see ../backend), which serves the API, uploaded images and payment webhooks
const API = 'http://localhost:3000';

// What index.html shows before the app starts (tab title, icon, loader) differs per site.
// The colours match src/brand.js. The loader shows the shop's KA monogram, as the app's own
// loader does once it has started.
const SHOP_PAGE = {
  agro: { title: 'Kurinji Agro', colour: '#1f9d55', track: '#d8f0e1', bg: '#ffffff', text: '#64746a', mark: AGRO_ART.mark },
};
// The panels wear the shop's colour on their own warm paper (src/brand.js PANELS)
const PANEL_PAPER = { agro: { bg: '#f4f5f1', text: '#667068' } };
const panelPage = (name) => ({ ...SHOP_PAGE[HOME], ...PANEL_PAPER[HOME], title: `${name} · ${SHOP_PAGE[HOME].title}` });
const PAGE = { ...SHOP_PAGE, admin: panelPage('Admin'), seller: panelPage('Seller panel') };
// The shop whose icons and logo a site uses: the panels use the shop's
const shopOf = () => HOME;
const iconsOf = shopOf;
// A file or folder next to this config, wherever the build is started from
const here = (relative) => fileURLToPath(new URL(relative, import.meta.url));
// The icons are files in public/<shop>/ (favicon.svg, favicon-48.png, apple-touch-icon.png,
// icon-512.png), made with the logo (brand/source/build.js); the panels use the shop's
const ICONS = '<link rel="icon" href="/favicon.svg" type="image/svg+xml" />\n    <link rel="icon" href="/favicon-48.png" type="image/png" sizes="48x48" />\n    <link rel="apple-touch-icon" href="/apple-touch-icon.png" />';
const sitePage = (site) => ({
  name: 'site-page',
  transformIndexHtml(html) {
    const p = PAGE[site];
    const page = fs.existsSync(here(`public/${iconsOf(site)}/favicon.svg`)) ? html.replace(/<link rel="icon"[^>]*>/, ICONS) : html;
    return page
      .replace('<title>Store</title>', `<title>${p.title}</title>`)
      .replace('</title>', `</title>\n    <meta name="theme-color" content="${p.colour}" />`)
      .replace(/<svg class="boot-leaf"[^>]*>[\s\S]*?<\/svg>/, () => `<svg class="boot-leaf" viewBox="${p.mark.viewBox}" aria-hidden="true">${p.mark.body}</svg>`)
      .replaceAll('%230f766e', encodeURIComponent(p.colour)).replaceAll('#0f766e', p.colour)
      .replaceAll('#d3ebe7', p.track).replaceAll('#f3f7f6', p.bg).replaceAll('#566a69', p.text);
  },
});

export default defineConfig(({ command, mode }) => {
  const site = SITES.includes(mode) ? mode : 'agro';
  // Where each site is, for links from one to another: the dev servers while developing,
  // the real domains (or AGRO_URL, ADMIN_URL, ... when set) in a build
  const urls = Object.fromEntries(SITES.map((name) => [
    name,
    command === 'serve' ? `http://localhost:${PORTS[name]}` : (process.env[`${name.toUpperCase()}_URL`] || DOMAINS[name]).replace(/\/+$/, ''),
  ]));

  return {
    plugins: [react(), sitePage(site)],
    define: {
      __SITE__: JSON.stringify(site),
      __HOME_SHOP__: JSON.stringify(HOME),
      __SITE_URLS__: JSON.stringify(urls),
    },
    server: {
      port: PORTS[site],
      strictPort: true,
      proxy: { '/api': API, '/uploads': API, '/webhooks': API },
    },
    // Files copied into the site as they are (the icons, public/agro)
    publicDir: fs.existsSync(here(`public/${iconsOf(site)}`)) ? here(`public/${iconsOf(site)}`) : false,
    // The logo drawn in the site's header and footer
    resolve: { alias: { '@logo-art': here(`src/components/logoArt.${shopOf(site)}.js`) } },
    build: { outDir: `dist/${site}`, emptyOutDir: true },
  };
});
