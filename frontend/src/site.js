/* global __SITE__, __SITE_URLS__, __HOME_SHOP__ */
// Which site this build is, set by vite.config.mjs from the mode it was built or run in:
//   'agro'   the Agro shop       (kurinjiagro.com), agricultural products
//   'admin'  the admin panel     (admin.kurinjiagro.com)
//   'seller' the seller panel    (seller.kurinjiagro.com)
export const SITE = __SITE__;
// The shop this project is (vite.config.mjs): the panels are its
export const HOME = __HOME_SHOP__;

// The shop, with its catalogue, banners, orders and settings. (The server can run more than one shop
// and names each request's; this site is only the Agro shop's.)
export const STORES = [
  { id: 'agro', name: 'Agro', description: 'Agricultural shopping' },
];
export const storeLabel = (id) => (STORES.find((store) => store.id === id) || STORES[0]).name;

export const isShop = SITE === 'agro';

// Wording that depends on what the shop sells. `brands`: the shop shows its products' brands (the
// "Brands" menu and filter).
const COPY = {
  agro: {
    brands: true,
    search: 'Search seeds, tools, crop chemicals…',
    quality: 'Genuine seeds, tools and chemicals',
    browse: 'Seeds, tools and chemicals for every season',
    featured: 'Popular with growers this season',
    aboutTitle: 'Seeds, tools and crop chemicals you can rely on, delivered to your door',
    about: 'is an online store for farmers, growers and home gardeners. We bring together quality seeds, farm tools and crop chemicals in one place, so you can order what the season needs without travelling from shop to shop.',
    noReturns: 'Opened seed packets and crop chemicals cannot be returned unless faulty.',
  },
};
export const shopCopy = COPY.agro;

// The business behind the shop and its panels
export const BUSINESS_NAME = 'Kurinji Agro';

// Opened on this computer as <name>.localhost (see backend/src/config/sites.js)? Then links to the
// other sites stay on this computer too: kurinjiagro.com -> kurinjiagro.localhost:3000
const onThisComputer = typeof window !== 'undefined' && window.location.hostname.endsWith('.localhost');

// The address of a site, with `path` added: siteUrl('seller', '/register')
export function siteUrl(site, path = '') {
  const url = __SITE_URLS__[site];
  if (!onThisComputer) return `${url}${path}`;
  const { protocol, port } = window.location;
  const host = new URL(url).hostname.replace(/\.[^.]+$/, '.localhost');
  return `${protocol}//${host}${port ? `:${port}` : ''}${path}`;
}

// ---- The shop the admin panel is working on, chosen at the top of the panel ----

const ADMIN_STORE_KEY = 'adminStore';

function savedAdminStore() {
  try {
    // A link that names the shop (?shop=agro, in the store's new order emails) opens the panel on it
    const asked = new URLSearchParams(window.location.search).get('shop');
    if (STORES.some((store) => store.id === asked)) localStorage.setItem(ADMIN_STORE_KEY, asked);
    const saved = localStorage.getItem(ADMIN_STORE_KEY);
    return STORES.some((store) => store.id === saved) ? saved : HOME;
  } catch {
    return HOME;
  }
}

// The shop that API calls are about: a shop is always itself; the admin panel works on the
// shop chosen at the top; the seller panel names a shop per product and is otherwise Agro.
export const currentStore = () => (isShop ? SITE : SITE === 'admin' ? savedAdminStore() : 'agro');

// Switches the admin panel to another shop. Everything on screen belongs to the shop it was
// loaded for, so the panel starts again at `path` with the other shop's data.
export function switchAdminStore(id, path = '/') {
  try { localStorage.setItem(ADMIN_STORE_KEY, id); } catch { /* ignore */ }
  window.location.assign(path);
}
