// The two shops of the logos: their names, monograms, the line beneath, and their colours (the
// sites' own, frontend/src/brand.js). Used by build.js (the logo files) and pack.js (the logo packs).
//   name     the name in the logo, in spaced capitals
//   letters  the two letters of the monogram
//   accentWord  the word of the name in the accent colour (Agro's AGRO, in orange)
//   fonts    the typefaces of the name and letters (lib.js F), if not Cormorant Garamond
//   mark     'arch': the letters in a double-lined arch, a bloom at its crown (Kurinji Roots)
//            'hexagon': the letters in a hexagon with a fine line inside, a garlic bulb above them, a rule below (Agro)
const SHOPS = {
  hills: {
    folder: 'kurinji-roots', title: 'Kurinji Roots', name: 'KURINJI ROOTS', letters: ['K', 'R'], mark: 'arch',
    tag: 'FROM THE HILLS', site: 'kurinjiroots.com',
    ink: '#5b3d8f', deep: '#3e2866', accent: '#d9a441', tagInk: '#9a6a12', bg: '#f8f4ec',
    dark: { bg: '#2b1d47', ink: '#f8f4ec', tag: '#ecc56f' },
  },
  // Leaf green with sun orange, as its shop (frontend/src/brand.js 'sunny'); a deeper orange for
  // the small line beneath the name on light backgrounds. solid: the colours on the filled-in
  // monogram (icons); dark: on green and dark backgrounds, as in the shop's header (frame: the
  // hexagon's colour there). The app icon and the email logo stand on `ink`.
  agro: {
    folder: 'kurinji-roots-agro', title: 'Kurinji Roots Agro', name: 'KURINJI AGRO', letters: ['K', 'A'], mark: 'hexagon',
    tag: 'SEEDS  ·  TOOLS  ·  CHEMICALS', accentWord: 'AGRO', site: 'kurinjiagro.com',
    // Roman inscription capitals (lib.js): the name, and the letters in the hexagon
    fonts: { name: 'cinzel', letters: 'cinzelBold', track: 0.1 },
    ink: '#0f6b37', deep: '#0f6b37', accent: '#ff8a1f', tagInk: '#d26a0b', bg: '#e9f9ef',
    solid: { ink: '#ffffff', accent: '#ffb547' },
    dark: { bg: '#0f3d24', ink: '#ffffff', tag: '#ffb547', accent: '#ffb547', frame: '#ffffff' },
  },
};

// The colours as the logo packs list them: [name, hex, what it is for]
SHOPS.hills.palette = [
  ['Kurinji violet', '#5b3d8f', 'the monogram; the main colour'],
  ['Deep violet', '#3e2866', 'the name'],
  ['Night violet', '#2b1d47', 'dark backgrounds'],
  ['Honey gold', '#d9a441', 'the bloom and the fine lines'],
  ['Dark gold', '#9a6a12', 'the line beneath the name; small text'],
  ['Light gold', '#ecc56f', 'the line beneath the name on dark backgrounds'],
  ['Cream', '#f8f4ec', 'light backgrounds'],
];
SHOPS.agro.palette = [
  ['Leaf green', '#0f6b37', 'the monogram and the name; the main colour; behind the app icon and email logo'],
  ['Fresh green', '#1f9d55', 'buttons and links on the site'],
  ['Forest night', '#0f3d24', 'dark backgrounds'],
  ['Sun orange', '#ff8a1f', 'the garlic, the fine lines and AGRO on light backgrounds'],
  ['Light orange', '#ffb547', 'the garlic, the fine lines and AGRO on green and dark backgrounds'],
  ['Deep orange', '#d26a0b', 'the line beneath the name; small text'],
  ['Mint', '#e9f9ef', 'light backgrounds'],
];

module.exports = { SHOPS };
