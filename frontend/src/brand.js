// The look of each shop: colours, fonts, shapes and the picture in its logo mark. theme.js and the
// shop's components take every brand colour from here, so changing a value restyles the shop.
//
//   Agro (shop)    leaf green and sun orange on white with mint, cream and sky panels, rounded type, pills
//   Kurinji Roots  the violet of the Kurinji flower that blooms on the hills, with honey gold,
//                  on warm cream; a soft serif for headings, pill-shaped buttons, hills
//
// The panels (PANELS below) take a shop's colours: the seller panel this project's shop's, the
// admin panel those of the shop it is working on.
import { currentStore, HOME, SITE } from './site.js';

const BRANDS = {
  // The Agro shop's own look (kurinjiagro.com; its admin and seller panels take its colours too):
  // sunny and friendly, for farmers and home gardeners alike. Fresh leaf green with sun orange
  // for what to press (add to cart, offers), as in its KA logo, on white with soft mint, cream
  // and sky panels; rounded type (Poppins headings, Nunito to read), pill buttons, large soft
  // corners (Layout.jsx, pages/HomeSunny.jsx)
  sunny: {
    primary: { main: '#1f9d55', dark: '#0f6b37', light: '#4cc27e', mid: '#17874a', contrastText: '#fff' },
    secondary: { main: '#ff8a1f', dark: '#d26a0b', light: '#ffb547', contrastText: '#fff' },
    // The offer on a product (its "-20%")
    offer: '#ff8a1f',
    deep: '#0f6b37',
    deepest: '#0f3d24',
    bg: '#fff',
    paper: '#fff',
    ink: '#1d2b22',
    muted: '#64746a',
    line: '#e3ebe6',
    // The soft panels: mint, cream (sun) and sky
    mint: '#e9f9ef',
    sun: '#fff3df',
    sky: '#e7f4fe',
    // The light grey-green of the search box and the menu's pills
    field: '#f2f6f3',
    tint: '#e9f9ef',
    tintSoft: '#f4fcf7',
    tintMid: '#eefaf2',
    tintBubble: '#e9f9ef',
    tintCard: '#f7fdf9',
    tintLine: '#d6efdf',
    lineStrong: '#d5e0da',
    lineSoft: '#edf2ef',
    canvas: '#f2f6f3',
    track: '#d8f0e1',
    photoBg: '#f2f6f3',
    selection: '#ffe2c4',
    rgb: {
      primary: '31,157,85', primaryLight: '76,194,126', primaryDark: '15,107,55', secondary: '255,138,31',
      shadow: '20,60,35', menuShadow: '20,60,35', overlay: '15,61,36', ink: '29,43,34', glow: '255,181,71',
    },
    fonts: {
      display: 'Poppins, system-ui, -apple-system, "Segoe UI", Arial, sans-serif',
      body: '"Nunito Variable", Nunito, system-ui, -apple-system, "Segoe UI", Arial, sans-serif',
      button: '"Nunito Variable", Nunito, system-ui, -apple-system, "Segoe UI", Arial, sans-serif',
      headingWeight: 700,
      headingSpacing: '-.02em',
    },
    buttonRadius: 999,
    markRadius: '50%',
    mark: 'leaf',
    // The logo (brand/kurinji-roots-agro): the KA monogram in a hexagon, the name and the line beneath
    logo: { name: 'Kurinji Agro', tag: 'Seeds · Tools · Chemicals' },
    // 'sunny': this layout (pill menu, rounded panels, pages/HomeSunny.jsx). 'modern': the clean
    // premium layout (Layout.jsx, pages/Home.jsx). 'boutique': Kurinji Roots' own (components/boutique)
    style: 'sunny',
    topStrip: '#1f9d55',
    nav: { bg: '#fff', text: '#1d2b22', active: '#fff', hoverBg: '#e9f9ef', openBg: '#e9f9ef', underline: '#1f9d55', border: '#e3ebe6' },
    footer: '#0f3d24',
    banner: 'linear-gradient(120deg, #0f3d24, #0f6b37, #1f9d55, #0f6b37)',
    loaderBar: 'linear-gradient(90deg, #ffb547 0%, #ff8a1f 45%, #1f9d55 100%)',
    loaderGlow: '0 0 10px rgba(255,138,31,.6), 0 0 4px rgba(31,157,85,.6)',
    categoryTones: [
      ['#e9f9ef', '#f4fcf7', '#1f9d55'],
      ['#fff3df', '#fffaf1', '#d26a0b'],
      ['#e7f4fe', '#f4faff', '#2b84c4'],
      ['#fde8e4', '#fff6f4', '#d2553d'],
      ['#f1ecfb', '#faf8fe', '#7a5cc9'],
      ['#fdf6d6', '#fffcee', '#a8870f'],
    ],
    photoTones: [
      { bgcolor: '#e9f9ef', color: '#1f9d55' },
      { bgcolor: '#fff3df', color: '#d26a0b' },
      { bgcolor: '#e7f4fe', color: '#2b84c4' },
      { bgcolor: '#fdf6d6', color: '#a8870f' },
      { bgcolor: '#f1ecfb', color: '#7a5cc9' },
    ],
    benefitTones: ['#1f9d55', '#ff8a1f', '#2b84c4', '#7a5cc9'],
  },

  hills: {
    primary: { main: '#5b3d8f', dark: '#3e2866', light: '#8b6cc4', mid: '#6d4ca6', contrastText: '#fff' },
    secondary: { main: '#d9a441', dark: '#9a6a12', light: '#ecc56f', contrastText: '#2b1c03' },
    deep: '#2b1d47',
    deepest: '#1c1230',
    bg: '#fbf9f5',
    paper: '#fff',
    ink: '#2a2233',
    muted: '#6b6275',
    line: '#e9e1d6',
    tint: '#efe8f8',
    tintSoft: '#f8f4fc',
    tintMid: '#f2ecf9',
    tintBubble: '#f1ebf7',
    tintCard: '#faf7fd',
    tintLine: '#e6dcf2',
    lineStrong: '#ddd2c3',
    lineSoft: '#ebe4d9',
    canvas: '#f1ece3',
    track: '#e6dcf2',
    photoBg: '#f1ebe1',
    selection: '#e3d6f3',
    rgb: {
      primary: '91,61,143', primaryLight: '139,108,196', primaryDark: '62,40,102', secondary: '217,164,65',
      shadow: '43,29,71', menuShadow: '43,29,71', overlay: '28,18,48', ink: '28,18,48', glow: '236,197,111',
    },
    fonts: {
      display: '"Fraunces Variable", Georgia, "Times New Roman", serif',
      body: '"DM Sans Variable", system-ui, -apple-system, "Segoe UI", Arial, sans-serif',
      button: '"DM Sans Variable", system-ui, -apple-system, "Segoe UI", Arial, sans-serif',
      headingWeight: 600,
      headingSpacing: '-.01em',
    },
    buttonRadius: 999,
    markRadius: '50%',
    mark: 'hills',
    // The logo (brand/kurinji-roots): the KR monogram with a bloom, the name and the line beneath
    logo: { name: 'Kurinji Roots', tag: 'From the hills' },
    style: 'modern',
    topStrip: '#2b1d47',
    nav: { bg: '#fff', text: '#3a3045', active: '#5b3d8f', hoverBg: 'rgba(91,61,143,.05)', openBg: 'rgba(91,61,143,.06)', underline: '#5b3d8f', border: '#eee8f0' },
    footer: '#2b1d47',
    banner: 'linear-gradient(120deg, #1c1230, #3e2866, #6d4ca6, #3e2866)',
    loaderBar: 'linear-gradient(90deg, #ecc56f 0%, #d9a441 45%, #8b6cc4 100%)',
    loaderGlow: '0 0 10px rgba(217,164,65,.7), 0 0 4px rgba(139,108,196,.6)',
    categoryTones: [
      ['#efe8f8', '#faf7fd', '#6d4ca6'],
      ['#f6ecd6', '#fdf9ef', '#b07d1a'],
      ['#e3eee3', '#f6faf5', '#3f7350'],
      ['#f7e3da', '#fdf6f2', '#b65c3a'],
      ['#e2e8f3', '#f6f8fc', '#4a6492'],
      ['#f5e1ea', '#fdf5f8', '#a64d79'],
    ],
    photoTones: [
      { bgcolor: '#efe8f8', color: '#8b6cc4' },
      { bgcolor: '#f6ecd6', color: '#c2963c' },
      { bgcolor: '#e3eee3', color: '#5b8c63' },
      { bgcolor: '#f3e6dc', color: '#b07a5a' },
      { bgcolor: '#ebe4f2', color: '#7d6a9e' },
    ],
    benefitTones: ['#6d4ca6', '#3f7350', '#b07d1a', '#b65c3a'],
  },
};

// The admin and seller panels' look ("Deep brand", chosen on 13 Dec 2026): the shop's own deep
// colour down the side menu, warm paper behind white cards, Inter to read with figures that line
// up, and the shop's display face for page titles and the big figures. `side*` are the side
// menu's; `accent` marks the page you are on and the counts; `thead` is the top row of a table;
// `well` the pale tile behind a small icon; `up` and `upBg` a figure that went up.
const PANELS = {
  agro: {
    side: 'linear-gradient(180deg, #0e2c1d 0%, #07180f 100%)', sideTop: '#0e2c1d', accent: '#f08a24', accentInk: '#24170a',
    canvas: '#f4f5f1', line: '#e3e6df', rowLine: '#eef0eb', ink: '#132019', muted: '#667068', thead: '#f8f9f6', well: '#edf3ee',
    up: '#137a3f', upBg: '#e6f4ea', grid: '#edefe9', shadowRgb: '30,25,10',
  },
  hills: {
    side: 'linear-gradient(180deg, #24193c 0%, #130d21 100%)', sideTop: '#24193c', accent: '#d9a441', accentInk: '#24170a',
    canvas: '#f6f3ee', line: '#e7e0d5', rowLine: '#f0ebe3', ink: '#1e1828', muted: '#6f6779', thead: '#faf7f2', well: '#f1ecf6',
    up: '#6a4d12', upBg: '#f6ecd6', grid: '#efe9e0', shadowRgb: '30,25,10',
  },
};
const PANEL_TYPE = {
  display: '"Plus Jakarta Sans Variable", "Inter Variable", system-ui, sans-serif',
  body: '"Inter Variable", Inter, system-ui, -apple-system, "Segoe UI", Arial, sans-serif',
  button: '"Inter Variable", Inter, system-ui, -apple-system, "Segoe UI", Arial, sans-serif',
  headingWeight: 600,
  headingSpacing: '-.02em',
};

function pick() {
  if (SITE === 'hills') return BRANDS.hills;
  if (SITE === 'agro') return BRANDS.sunny;
  // The admin panel wears the colours of the shop it is working on, so it is plain which one
  // that is (and banner previews look as they will in the shop). The seller panel wears this
  // project's shop's (HOME). Both take the shop's colours and its display face, in the panels'
  // own type and shapes.
  const shop = (SITE === 'seller' ? HOME : currentStore()) === 'hills' ? 'hills' : 'agro';
  const colours = shop === 'hills' ? BRANDS.hills : BRANDS.sunny;
  const display = shop === 'hills' ? BRANDS.hills.fonts.display : PANEL_TYPE.display;
  return {
    ...colours, fonts: { ...PANEL_TYPE, display }, buttonRadius: 9, markRadius: 2.5, style: 'modern',
    // Inside the panels the line and the canvas are the panel's own
    bg: PANELS[shop].canvas, line: PANELS[shop].line, ink: PANELS[shop].ink, muted: PANELS[shop].muted,
    panel: PANELS[shop],
  };
}

export const brand = pick();
