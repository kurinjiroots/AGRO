// The two shops of the logos: their names, monograms, the line beneath, and their colours (the
// sites' own, frontend/src/brand.js). Used by build.js (the logo files) and pack.js (the logo packs).
//   name     the name in the logo, in spaced capitals
//   letters  the two letters of the monogram
//   accentWord  the word of the name in the accent colour (Agro's AGRO, in gold)
//   fonts    the typefaces of the name and letters (lib.js F), if not Cormorant Garamond
//   mark     'arch': the letters in a double-lined arch, a bloom at its crown (Kurinji Roots)
//            'hexagon': the letters in a hexagon with a gold line inside, a garlic bulb above them, a gold rule below (Agro)
const SHOPS = {
  hills: {
    folder: 'kurinji-roots', title: 'Kurinji Roots', name: 'KURINJI ROOTS', letters: ['K', 'R'], mark: 'arch',
    tag: 'FROM THE HILLS', site: 'kurinjiroots.com',
    ink: '#5b3d8f', deep: '#3e2866', accent: '#d9a441', tagInk: '#9a6a12', bg: '#f8f4ec',
    dark: { bg: '#2b1d47', ink: '#f8f4ec', tag: '#ecc56f' },
  },
  // Espresso brown and gold on warm paper. solid: the colours on the filled-in monogram
  // (icons); dark: on dark backgrounds (frame: the hexagon's colour there)
  agro: {
    folder: 'kurinji-roots-agro', title: 'Kurinji Roots Agro', name: 'KURINJI AGRO', letters: ['K', 'A'], mark: 'hexagon',
    tag: 'SEEDS  ·  TOOLS  ·  CHEMICALS', accentWord: 'AGRO', site: 'kurinjiagro.com',
    // Roman inscription capitals (lib.js): the name, and the letters in the hexagon
    fonts: { name: 'cinzel', letters: 'cinzelBold', track: 0.1 },
    ink: '#3d2617', deep: '#3d2617', accent: '#b8862f', tagInk: '#8f6420', bg: '#f6efe2',
    solid: { ink: '#fbf6ea', accent: '#dcb15c' },
    dark: { bg: '#2a1a0f', ink: '#fbf6ea', tag: '#dcb15c', accent: '#dcb15c', frame: '#dcb15c' },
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
  ['Espresso brown', '#3d2617', 'the monogram and the name; the main colour'],
  ['Night brown', '#2a1a0f', 'dark backgrounds'],
  ['Garlic gold', '#b8862f', 'the garlic bulb and the fine lines'],
  ['Dark gold', '#8f6420', 'the line beneath the name; small text'],
  ['Light gold', '#dcb15c', 'the hexagon, the garlic and the line beneath the name on dark backgrounds'],
  ['Warm paper', '#f6efe2', 'light backgrounds'],
];

module.exports = { SHOPS };
