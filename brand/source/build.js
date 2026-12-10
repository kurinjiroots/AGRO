// Builds the logos of Kurinji Roots (the KR monogram in an arch) and Kurinji Roots Agro (the KA
// monogram in a hexagon) and every file made from them. Run it after changing anything below (the
// name, the lines, the colours):
//
//   cd brand/source && npm install && npm run build
//
// Writes brand/<shop>/ (logo files), frontend/public/<shop>/ (favicons, app icon, the logo Google
// shows, the share picture, the logo in emails), frontend/src/components/logoArt.<shop>.js (the logo the sites draw)
// and icon-paths.json (the one-colour bloom, sprig and garlic bulb). npm run build then runs pack.js, which makes
// the logo packs to send out (brand/logo-pack/). Then rebuild the sites (npm run build in frontend/).
const fs = require('fs');
const path = require('path');
const sharp = require('sharp');
const { F, text, measure, lens, n } = require('./lib');

const ROOT = path.join(__dirname, '..', '..');
// The two shops: names, monogram letters, colours and the line beneath (shops.js)
const { SHOPS } = require('./shops');

const g = (body, x, y, s = 1) => `<g transform="translate(${n(x)} ${n(y)}) scale(${n(s)})">${body}</g>`;
const svgDoc = (body, w, h, { bg } = {}) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${n(w)} ${n(h)}">${bg ? `<rect width="${n(w)}" height="${n(h)}" fill="${bg}"/>` : ''}${body}</svg>\n`;
const bloom = (cx, cy, r0, r1, w, fill) => Array.from({ length: 5 }, (_, i) => `<path d="${lens(cx, cy, r0, r1, w, i * 72)}" fill="${fill}"/>`).join('');
const sprig = (cx, cy, r0, r1, w, fill) => [0, 1, 2].map((i) => `<path d="${lens(cx, cy, r0, r1, w, -58 + i * 58)}" fill="${fill}"/>`).join('');

// A garlic bulb (Agro's hills are known for their garlic): three cloves with fine gaps between
// them, a tapering neck that bends a little at its tip, and roots beneath. Centre cx, the neck's
// tip at yt, the bulb's base at yb, w wide. Returns { body, roots }: the cloves and neck (one
// path), and the roots (one path, drawn as a fine line; left out of icons).
function garlicBulb(cx, yt, yb, w) {
  const H = yb - yt;
  const bt = yt + H * 0.36; // the top of the bulb
  const bh = yb - bt;
  const X = (u) => n(cx + (u * w) / 2); // u from -1 to 1 across the bulb
  const Y = (v) => n(bt + v * bh); // v from 0 to 1 down the bulb
  const centre = `M${X(0)} ${Y(-0.03)}C${X(0.42)} ${Y(0.14)} ${X(0.5)} ${Y(0.55)} ${X(0.4)} ${Y(0.8)}C${X(0.33)} ${Y(0.95)} ${X(0.16)} ${Y(1)} ${X(0)} ${Y(1)}C${X(-0.16)} ${Y(1)} ${X(-0.33)} ${Y(0.95)} ${X(-0.4)} ${Y(0.8)}C${X(-0.5)} ${Y(0.55)} ${X(-0.42)} ${Y(0.14)} ${X(0)} ${Y(-0.03)}Z`;
  const side = (k) => `M${X(k * 0.1)} ${Y(0.04)}C${X(k * 0.72)} ${Y(0.12)} ${X(k * 1.02)} ${Y(0.42)} ${X(k * 0.98)} ${Y(0.64)}C${X(k * 0.94)} ${Y(0.86)} ${X(k * 0.7)} ${Y(0.99)} ${X(k * 0.32)} ${Y(1.01)}C${X(k * 0.46)} ${Y(0.9)} ${X(k * 0.58)} ${Y(0.78)} ${X(k * 0.6)} ${Y(0.6)}C${X(k * 0.62)} ${Y(0.36)} ${X(k * 0.5)} ${Y(0.16)} ${X(k * 0.1)} ${Y(0.04)}Z`;
  const nw = w * 0.11; const nb = bt + bh * 0.14; const L = bt - yt;
  const neck = `M${n(cx - nw)} ${n(nb)}C${n(cx - nw * 0.95)} ${n(bt - L * 0.3)} ${n(cx - nw * 0.15)} ${n(yt + L * 0.38)} ${n(cx + w * 0.07)} ${n(yt)}C${n(cx + nw * 0.5)} ${n(yt + L * 0.42)} ${n(cx + nw * 0.95)} ${n(bt - L * 0.25)} ${n(cx + nw)} ${n(nb)}Z`;
  const roots = [-0.3, -0.15, 0, 0.15, 0.3].map((u) => `M${X(u * 0.55)} ${n(yb + 0.3)}Q${X(u * 0.75)} ${n(yb + 1.6)} ${X(u * 1.05)} ${n(yb + 2.6 - Math.abs(u) * 1.5)}`).join('');
  return { body: centre + side(-1) + side(1) + neck, roots };
}
const garlic = (fill, { roots = true } = {}) => {
  const b = garlicBulb(50, 11.5, 34, 19.5);
  return `<path d="${b.body}" fill="${fill}"/>` + (roots ? `<path d="${b.roots}" stroke="${fill}" stroke-width=".55" stroke-linecap="round" fill="none"/>` : '');
};

// ---- The monograms. Each is drawn in its own box (`box`: the frame with its stroke). ----
//   arch     K and R in Cormorant Garamond inside a double-lined arch, a bloom at its crown (76.6 × 92.6)
//   hexagon  K and A, the A leaning into the K, inside a hexagon (a nut for the tools, a ring for
//            the chemicals) with a gold line inside it, a garlic bulb (the hills' crop) above the letters
//            and a gold rule with a diamond below them. Two colours only (85.94 × 98.8)
const BOX = { arch: { w: 76.6, h: 92.6 }, hexagon: { w: 85.94, h: 98.8 } };
// A hexagon standing on a point, of radius r round (50, 50)
const hex = (r) => `${Array.from({ length: 6 }, (_, i) => { const t = ((-90 + i * 60) * Math.PI) / 180; return `${i ? 'L' : 'M'}${n(50 + r * Math.cos(t))} ${n(50 + r * Math.sin(t))}`; }).join('')}Z`;
const box = (shop) => BOX[shop.mark];
function archLetters(shop, fill) {
  const [first, second] = shop.letters;
  const kw = measure(F.garamondBold, first, 56);
  const rw = measure(F.garamondBold, second, 56);
  const x0 = 50 - (kw + rw - 7) / 2;
  const k = text(F.garamondBold, first, { size: 56, x: x0, y: 79 });
  const r = text(F.garamondBold, second, { size: 56, x: x0 + kw - 7, y: 79 });
  return `<path d="${k.d}${r.d}" fill="${fill}"/>`;
}
// The typefaces of a shop's name and monogram letters (shops.js `fonts`; Cormorant Garamond if none)
const face = (shop) => ({
  name: F[shop.fonts?.name || 'garamond'], track: shop.fonts?.track ?? NAME_TRACK, letters: F[shop.fonts?.letters || 'garamondBold'],
});
// The two letters by their drawn edges (not their advance widths), centred, overlapping by
// `overlap` of the size, their capitals `cap` high whatever the typeface
function badgeLetters(shop, fill, { cap = 27, base = 68, overlap = 0.12 } = {}) {
  const f = face(shop).letters;
  const size = cap / (f.tables.os2.sCapHeight / f.unitsPerEm);
  const s = size / f.unitsPerEm;
  const [b1, b2] = shop.letters.map((ch) => f.charToGlyph(ch).getBoundingBox());
  const w1 = (b1.x2 - b1.x1) * s; const w2 = (b2.x2 - b2.x1) * s;
  const left = 50 - (w1 + w2 - size * overlap) / 2;
  const one = text(f, shop.letters[0], { size, x: left - b1.x1 * s, y: base });
  const two = text(f, shop.letters[1], { size, x: left + w1 - size * overlap - b2.x1 * s, y: base });
  return `<path d="${one.d}${two.d}" fill="${fill}"/>`;
}
// A fine rule across (x1 to x2) at y, broken by a small diamond in the middle
const rule = (y, x1, x2, fill, width = 0.7, d = 1.6) => `<path d="M${x1} ${y}H${n(48.4 - d)}M${n(51.6 + d)} ${y}H${x2}" stroke="${fill}" stroke-width="${width}" stroke-linecap="round"/><path d="M50 ${n(y - d)}L${n(50 + d)} ${y}L50 ${n(y + d)}L${n(50 - d)} ${y}Z" fill="${fill}"/>`;
const ARCH = 'M13 98V45A37 37 0 0 1 87 45V98Z';
const INNER = 'M17.5 94V45.5A32.5 32.5 0 0 1 82.5 45.5V94Z';
// Outline: for light and dark backgrounds (`frame`: the hexagon's colour, if not the letters')
function monogram(shop, { ink = shop.ink, accent = shop.accent, frame = ink } = {}) {
  if (shop.mark === 'hexagon') {
    return g(`<path d="${hex(48)}" fill="none" stroke="${frame}" stroke-width="2.8" stroke-linejoin="round"/><path d="${hex(43.4)}" fill="none" stroke="${accent}" stroke-width=".8" stroke-linejoin="round"/>${garlic(accent)}${badgeLetters(shop, ink)}${rule(76, 34, 66, accent)}`, -7.03, -0.6);
  }
  return g(`<path d="${ARCH}" fill="none" stroke="${ink}" stroke-width="2.6"/><path d="${INNER}" fill="none" stroke="${ink}" stroke-width=".9"/>${archLetters(shop, ink)}${bloom(50, 24, 1.3, 8.2, 4.4, accent)}`, -11.7, -6.7);
}
// Solid: the frame filled, for icons and small sizes
function monogramSolid(shop, { fill = shop.ink, ink = '#ffffff', accent = shop.accent } = {}) {
  if (shop.mark === 'hexagon') {
    const c = shop.solid;
    return g(`<path d="${hex(48.9)}" fill="${fill}" stroke="${fill}" stroke-width="1" stroke-linejoin="round"/><path d="${hex(43.6)}" fill="none" stroke="${c.accent}" stroke-width=".9" stroke-linejoin="round"/>${garlic(c.accent, { roots: false })}${badgeLetters(shop, c.ink)}${rule(76, 34, 66, c.accent, 0.9, 1.8)}`, -7.03, -0.6);
  }
  return g(`<path d="${ARCH}" fill="${fill}" stroke="${fill}" stroke-width="2.6"/><path d="${INNER}" fill="none" stroke="${ink}" stroke-width="1.1" opacity=".75"/>${archLetters(shop, ink)}${bloom(50, 24, 1.3, 8.2, 4.4, accent)}`, -11.7, -6.7);
}

// ---- Lockups (monogram 100 high). Each returns { body, w, h }. ----
const NAME_SIZE = 46; const NAME_TRACK = 0.14; const TAG_SIZE = 12; const TAG_TRACK = 0.34;
const capOf = (f, size) => (f.tables.os2.sCapHeight / f.unitsPerEm) * size;
function nameBlock(shop, x, top, colours, withTag) {
  if (shop.accentWord) return fineNameBlock(shop, x, top, colours, withTag);
  const nameCap = capOf(F.garamond, NAME_SIZE);
  const nm = text(F.garamond, shop.name, { size: NAME_SIZE, x, y: top + nameCap, tracking: NAME_TRACK });
  let out = `<path d="${nm.d}" fill="${colours.name}"/>`;
  let bottom = top + nameCap;
  if (withTag) {
    const tagCap = capOf(F.manrope, TAG_SIZE);
    const tw = measure(F.manrope, shop.tag, TAG_SIZE, TAG_TRACK);
    const tx = x + (nm.width - tw) / 2;
    const base = top + nameCap + 16 + tagCap;
    const tag = text(F.manrope, shop.tag, { size: TAG_SIZE, x: tx, y: base, tracking: TAG_TRACK });
    const ry = base - tagCap / 2;
    out += `<path d="${tag.d}" fill="${colours.tag}"/><path d="M${n(x)} ${n(ry)}H${n(tx - 12)}M${n(tx + tw + 12)} ${n(ry)}H${n(x + nm.width)}" stroke="${colours.rule}" stroke-width="1.3"/>`;
    bottom = base;
  }
  return { body: out, width: nm.width, height: bottom - top };
}
// Agro's: the name in two colours (`accentWord` in gold), and the line beneath set as words with
// small gold diamonds between them and fine gold rules out to the name's width, each ending in a
// diamond next to the words:  ───◆ SEEDS ◆ TOOLS ◆ CHEMICALS ◆───
const diamond = (cx, cy, d) => `M${n(cx)} ${n(cy - d)}L${n(cx + d)} ${n(cy)}L${n(cx)} ${n(cy + d)}L${n(cx - d)} ${n(cy)}Z`;
function fineNameBlock(shop, x, top, colours, withTag) {
  const { name: f, track } = face(shop);
  const nameCap = capOf(f, NAME_SIZE);
  const nm = text(f, shop.name, { size: NAME_SIZE, x, y: top + nameCap, tracking: track });
  const from = shop.name.lastIndexOf(shop.accentWord);
  const part = (keep) => nm.glyphs.filter((_, i) => keep(i >= from)).map((gl) => gl.d).join('');
  let out = `<path d="${part((accent) => !accent)}" fill="${colours.name}"/><path d="${part((accent) => accent)}" fill="${colours.nameAccent}"/>`;
  let bottom = top + nameCap;
  if (withTag) {
    const tagCap = capOf(F.manrope, TAG_SIZE);
    const words = shop.tag.split('·').map((w) => w.trim());
    const gap = 24; const d = 2.1;
    const widths = words.map((w) => measure(F.manrope, w, TAG_SIZE, TAG_TRACK));
    const tw = widths.reduce((a, b) => a + b, 0) + gap * (words.length - 1);
    const tx = x + (nm.width - tw) / 2;
    const base = top + nameCap + 16 + tagCap;
    const ry = base - tagCap / 2;
    let at = tx; let tagD = ''; let marks = diamond(tx - gap / 2, ry, d) + diamond(tx + tw + gap / 2, ry, d);
    words.forEach((w, i) => {
      tagD += text(F.manrope, w, { size: TAG_SIZE, x: at, y: base, tracking: TAG_TRACK }).d;
      at += widths[i];
      if (i < words.length - 1) { marks += diamond(at + gap / 2, ry, d); at += gap; }
    });
    out += `<path d="${tagD}" fill="${colours.tag}"/><path d="${marks}" fill="${colours.rule}"/>`
      + `<path d="M${n(x)} ${n(ry)}H${n(tx - gap / 2 - d - 4)}M${n(tx + tw + gap / 2 + d + 4)} ${n(ry)}H${n(x + nm.width)}" stroke="${colours.rule}" stroke-width="1"/>`;
    bottom = base;
  }
  return { body: out, width: nm.width, height: bottom - top };
}
// The monogram's colours on dark backgrounds
const onDark = (shop) => ({ ink: shop.dark.ink, accent: shop.dark.accent || shop.accent, frame: shop.dark.frame || shop.dark.ink });
function horizontal(shop, { dark = false, withTag = true } = {}) {
  const colours = dark
    ? { mono: shop.dark.ink, name: shop.dark.ink, nameAccent: shop.dark.accent, tag: shop.dark.tag, rule: shop.dark.tag }
    : { mono: shop.ink, name: shop.deep, nameAccent: shop.accent, tag: shop.tagInk, rule: shop.accent };
  const { w: MONO_W, h: MONO_H } = box(shop);
  const s = 100 / MONO_H;
  const monoW = MONO_W * s;
  const x = monoW + 26;
  const probe = nameBlock(shop, x, 0, colours, withTag);
  const top = (100 - probe.height) / 2;
  const block = nameBlock(shop, x, top, colours, withTag);
  const body = g(monogram(shop, dark ? onDark(shop) : {}), 0, 0, s) + block.body;
  return { body, w: x + block.width + 2, h: 100 };
}
function stacked(shop, { dark = false } = {}) {
  const colours = dark
    ? { mono: shop.dark.ink, name: shop.dark.ink, nameAccent: shop.dark.accent, tag: shop.dark.tag, rule: shop.dark.tag }
    : { mono: shop.ink, name: shop.deep, nameAccent: shop.accent, tag: shop.tagInk, rule: shop.accent };
  const { w: MONO_W, h: MONO_H } = box(shop);
  const nameW = measure(face(shop).name, shop.name, NAME_SIZE, face(shop).track);
  const w = Math.max(nameW, 120) + 4;
  const s = 110 / MONO_H;
  const mono = g(monogram(shop, dark ? onDark(shop) : {}), (w - MONO_W * s) / 2, 0, s);
  const block = nameBlock(shop, (w - nameW) / 2, 110 + 26, colours, true);
  return { body: mono + block.body, w, h: 110 + 26 + block.height + 4 };
}
// The app icon (phones' home screens): the monogram in light colours on the shop's colour
function appIcon(shop) {
  const { w, h } = box(shop);
  const [colours, scale] = shop.mark === 'hexagon' ? [{ ink: shop.solid.ink, accent: shop.solid.accent, frame: shop.solid.accent }, 0.78] : [{ ink: '#ffffff', accent: shop.accent }, 0.7];
  return svgDoc(`<rect width="100" height="100" fill="${shop.ink}"/>${g(monogram(shop, colours), 50 - (w * scale) / 2, 50 - (h * scale) / 2, scale)}`, 100, 100);
}

// One .ico holding a PNG
function ico(png, size) {
  const h = Buffer.alloc(6); h.writeUInt16LE(1, 2); h.writeUInt16LE(1, 4);
  const e = Buffer.alloc(16); e.writeUInt8(size, 0); e.writeUInt8(size, 1); e.writeUInt16LE(1, 4); e.writeUInt16LE(32, 6); e.writeUInt32LE(png.length, 8); e.writeUInt32LE(22, 12);
  return Buffer.concat([h, e, png]);
}
const png = (doc, w, h) => sharp(Buffer.from(doc), { density: 600 }).resize(w, h, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } }).png({ compressionLevel: 9 });

// One-colour icons (24×24) for the sites: the bloom, the sprig, and the garlic bulb from the KA monogram
function iconPaths() {
  const bloomD = Array.from({ length: 5 }, (_, i) => lens(12, 12, 2.4, 11.6, 5.6, i * 72)).join('') + 'M12 10.3a1.7 1.7 0 1 0 0 3.4a1.7 1.7 0 1 0 0-3.4Z';
  const sprigD = [0, 1, 2].map((i) => lens(12, 15.5, 1, 14.5, 6.6, -58 + i * 58)).join('') + 'M11.1 16v6.4a.9.9 0 0 0 1.8 0V16Z';
  // The garlic bulb of the monogram (11.5 to 34 high there), fitted in 1 to 23
  const garlicD = garlicBulb(12, 1, 23, 19.5 * (22 / 22.5)).body;
  return { bloom: bloomD, sprig: sprigD, garlic: garlicD };
}

(async () => {
  const art = {};
  for (const [key, shop] of Object.entries(SHOPS)) {
    const dir = path.join(ROOT, 'brand', shop.folder);
    fs.rmSync(dir, { recursive: true, force: true });
    fs.mkdirSync(dir, { recursive: true });
    const { w: MONO_W, h: MONO_H } = box(shop);
    const h = horizontal(shop);
    const hd = horizontal(shop, { dark: true });
    const hn = horizontal(shop, { withTag: false });
    const st = stacked(shop);
    const std = stacked(shop, { dark: true });
    const solid = svgDoc(monogramSolid(shop), MONO_W, MONO_H);
    const files = {
      'logo.svg': svgDoc(h.body, h.w, h.h),
      'logo-on-dark.svg': svgDoc(hd.body, hd.w, hd.h),
      'logo-name.svg': svgDoc(hn.body, hn.w, hn.h),
      'logo-stacked.svg': svgDoc(st.body, st.w, st.h),
      'logo-stacked-on-dark.svg': svgDoc(std.body, std.w, std.h),
      'monogram.svg': svgDoc(monogram(shop), MONO_W, MONO_H),
      'monogram-solid.svg': solid,
      'app-icon.svg': appIcon(shop),
    };
    for (const [name, doc] of Object.entries(files)) fs.writeFileSync(path.join(dir, name), doc);
    await png(files['logo.svg'], 2000).toFile(path.join(dir, 'logo.png'));
    await png(files['logo-on-dark.svg'], 2000).toFile(path.join(dir, 'logo-on-dark.png'));
    await png(files['logo-stacked.svg'], 1400).toFile(path.join(dir, 'logo-stacked.png'));
    await png(files['logo-stacked-on-dark.svg'], 1400).toFile(path.join(dir, 'logo-stacked-on-dark.png'));
    await png(files['monogram.svg'], 1000).toFile(path.join(dir, 'monogram.png'));
    await png(files['monogram-solid.svg'], 1000).toFile(path.join(dir, 'monogram-solid.png'));
    await png(files['app-icon.svg'], 1024, 1024).toFile(path.join(dir, 'app-icon.png'));

    // Share picture (1200×630): the stacked logo on the shop's background inside a fine frame
    const sc = 360 / st.h;
    const share = svgDoc(`<rect width="1200" height="630" fill="${shop.bg}"/><rect x="28" y="28" width="1144" height="574" fill="none" stroke="${shop.accent}" stroke-width="2"/><rect x="38" y="38" width="1124" height="554" fill="none" stroke="${shop.accent}" stroke-width=".8"/>${g(st.body, (1200 - st.w * sc) / 2, (630 - st.h * sc) / 2, sc)}`, 1200, 630);
    fs.writeFileSync(path.join(dir, 'share-image.svg'), share);

    // The site's icons
    const pub = path.join(ROOT, 'frontend', 'public', key);
    fs.mkdirSync(pub, { recursive: true });
    for (const old of ['og-image.png', 'favicon.svg', 'favicon-48.png', 'favicon.ico', 'apple-touch-icon.png', 'icon-512.png']) fs.rmSync(path.join(pub, old), { force: true });
    fs.writeFileSync(path.join(pub, 'favicon.svg'), solid);
    const p48 = await png(solid, 48, 48).toBuffer();
    fs.writeFileSync(path.join(pub, 'favicon-48.png'), p48);
    fs.writeFileSync(path.join(pub, 'favicon.ico'), ico(p48, 48));
    await png(files['app-icon.svg'], 180, 180).toFile(path.join(pub, 'apple-touch-icon.png'));
    // The logo at the top of the shop's emails (backend/src/services/emailLayout.js): the full logo
    // for dark backgrounds on the shop's colour, three times the size it is shown at (400 wide)
    await png(files['logo-on-dark.svg'], 1200).flatten({ background: shop.ink }).toFile(path.join(pub, 'email-logo.png'));
    // The logo Google shows for the business: the solid monogram on white
    await sharp(await png(solid, 400, 400).toBuffer()).extend({ top: 56, bottom: 56, left: 56, right: 56, background: '#ffffff' }).flatten({ background: '#ffffff' }).png().toFile(path.join(pub, 'icon-512.png'));
    await sharp(Buffer.from(share), { density: 150 }).resize(1200, 630).png({ compressionLevel: 9 }).toFile(path.join(pub, 'og-image.png'));

    // For the sites (the letters are outlines, so no font is needed)
    const inner = (doc) => ({ viewBox: doc.match(/viewBox="([^"]+)"/)[1], body: doc.replace(/^<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '') });
    // The monogram in one colour: the colour of the text around it (watermarks, empty photos)
    const line = inner(files['monogram.svg'].replace(/#[0-9a-fA-F]{6}/g, 'currentColor'));
    art[key] = { name: inner(files['logo-name.svg']), fullDark: inner(files['logo-on-dark.svg']), mark: inner(solid), line };
    console.log(key, 'done');
  }
  for (const [key, a] of Object.entries(art)) {
    fs.writeFileSync(path.join(ROOT, 'frontend', 'src', 'components', `logoArt.${key}.js`), [
      `// ${SHOPS[key].title}'s logo (brand/${SHOPS[key].folder}/), as SVG for the site: the letters are`,
      '// outlines, so it looks the same everywhere without loading a font. Generated with the logo files;',
      "// change those, not this. Each site's build includes only its own shop's file ('@logo-art' in",
      '// vite.config.mjs).',
      '//   name      the monogram and the name, for headers on light backgrounds',
      '//   fullDark  with the line beneath ("From the hills"), for dark footers',
      '//   mark      the solid monogram, for small places',
      '//   line      the monogram in one colour (the colour of the text around it), for watermarks',
      `export const LOGO_ART = ${JSON.stringify(a)};`,
      '',
    ].join('\n'));
  }
  // The admin and seller panels manage both shops, so they get both solid monograms (small)
  fs.writeFileSync(path.join(ROOT, 'frontend', 'src', 'components', 'logoMarks.js'), [
    "// Both shops' solid monograms (Kurinji Roots' KR, Agro's KA), for the admin and seller panels.",
    '// Generated with the logo files (brand/source/build.js); change those, not this.',
    `export const LOGO_MARKS = ${JSON.stringify(Object.fromEntries(Object.entries(art).map(([key, a]) => [key, a.mark])))};`,
    '',
  ].join('\n'));
  fs.writeFileSync(path.join(__dirname, 'icon-paths.json'), `${JSON.stringify(iconPaths(), null, 2)}
`);
})();
