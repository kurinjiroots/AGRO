// The shop's look: colours, fonts, shapes and the picture in its logo mark. theme.js and the
// shop's components take every brand colour from here, so changing a value restyles the shop:
// leaf green and sun orange on white with mint, cream and sky panels, rounded type, pills.
//
// The admin and seller panels (PANELS below) take the shop's colours.
import { SITE } from './site.js';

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
    // The logo (brand/kurinji-agro): the KA monogram in a hexagon, the name and the line beneath
    logo: { name: 'Kurinji Agro', tag: 'Seeds · Tools · Chemicals' },
    // 'sunny': this layout (pill menu, rounded panels, pages/HomeSunny.jsx). The panels are 'modern'.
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
};
const PANEL_TYPE = {
  display: '"Plus Jakarta Sans Variable", "Inter Variable", system-ui, sans-serif',
  body: '"Inter Variable", Inter, system-ui, -apple-system, "Segoe UI", Arial, sans-serif',
  button: '"Inter Variable", Inter, system-ui, -apple-system, "Segoe UI", Arial, sans-serif',
  headingWeight: 600,
  headingSpacing: '-.02em',
};

function pick() {
  if (SITE === 'agro') return BRANDS.sunny;
  // The admin and seller panels take the shop's colours (so banner previews look as they will in
  // the shop), in the panels' own type and shapes
  return {
    ...BRANDS.sunny, fonts: { ...PANEL_TYPE }, buttonRadius: 9, markRadius: 2.5, style: 'modern',
    // Inside the panels the line and the canvas are the panel's own
    bg: PANELS.agro.canvas, line: PANELS.agro.line, ink: PANELS.agro.ink, muted: PANELS.agro.muted,
    panel: PANELS.agro,
  };
}

export const brand = pick();
