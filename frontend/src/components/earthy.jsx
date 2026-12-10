// The Agro shop's own touches (brand.js style 'earthy'), taken from its KA logo: the fine gold rule
// broken by a diamond, small spaced capitals between diamonds above a title, titles in its Roman
// capitals, and photos cut as hexagons with a gold outline beside them.
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { brand } from '../brand.js';

export const earthy = brand.style === 'earthy';
export const gold = brand.secondary.main;

// A small diamond
export const Diamond = ({ size = 7, color = gold, sx }) => (
  <Box aria-hidden sx={{ width: size, height: size, bgcolor: color, transform: 'rotate(45deg)', flexShrink: 0, ...sx }} />
);

// A fine rule broken by a diamond:  ──◆──
export function GoldRule({ width = 56, color = gold, align = 'center', sx }) {
  const line = { width, height: '1px', bgcolor: color, opacity: 0.85 };
  return (
    <Stack direction="row" spacing={1.25} aria-hidden sx={{ alignItems: 'center', justifyContent: align === 'center' ? 'center' : 'flex-start', ...sx }}>
      {align === 'center' && <Box sx={line} />}<Diamond color={color} /><Box sx={line} />
    </Stack>
  );
}

// Small spaced capitals between two diamonds, above a title
export function Eyebrow({ children, light = false, align = 'center', sx }) {
  const color = light ? brand.secondary.light : brand.secondary.dark;
  return (
    <Stack direction="row" spacing={1.25} sx={{ alignItems: 'center', justifyContent: align === 'center' ? 'center' : 'flex-start', mb: 1.25, ...sx }}>
      <Diamond size={5} color={color} />
      <Typography component="span" sx={{ fontWeight: 700, fontSize: '.72rem', letterSpacing: '.28em', textTransform: 'uppercase', color }}>{children}</Typography>
      <Diamond size={5} color={color} />
    </Stack>
  );
}

// A section's title: the eyebrow, the title in Roman capitals, the gold rule and a line of text.
// `as` makes the title another heading level (h1 for a page's own title).
export function EarthyTitle({ eyebrow, title, text, light = false, align = 'center', as = 'h2', size = 'md', sx }) {
  const sizes = size === 'lg' ? { xs: '1.9rem', md: '2.6rem' } : { xs: '1.6rem', md: '2.15rem' };
  return (
    <Box sx={{ textAlign: align, mb: { xs: 3, md: 4.5 }, ...sx }}>
      {eyebrow && <Eyebrow light={light} align={align}>{eyebrow}</Eyebrow>}
      <Typography component={as} sx={{ fontFamily: brand.fonts.display, fontWeight: 600, fontSize: sizes, lineHeight: 1.15, letterSpacing: '.03em', color: light ? '#fff' : 'text.primary', overflowWrap: 'anywhere' }}>
        {title}
      </Typography>
      <GoldRule align={align} color={light ? brand.secondary.light : gold} sx={{ mt: 1.75, mb: text ? 1.75 : 0 }} />
      {text && <Typography sx={{ color: light ? 'rgba(255,255,255,.8)' : 'text.secondary', maxWidth: 580, mx: align === 'center' ? 'auto' : 0, lineHeight: 1.75 }}>{text}</Typography>}
    </Box>
  );
}

// A hexagon standing on a point (as in the logo), for clip-path: as wide as 0.866 of its height
export const HEX_CLIP = 'polygon(50% 0, 100% 25%, 100% 75%, 50% 100%, 0 75%, 0 25%)';

// A photo cut as a hexagon, with a gold outline of the same hexagon set a little to one side.
// `width` is any CSS width (responsive values work); the height follows.
export function HexPhoto({ src, width, outline = true, shift = [14, -14], sx, children }) {
  return (
    <Box sx={{ position: 'relative', width, aspectRatio: '0.866', flexShrink: 0, ...sx }}>
      {outline && (
        <Box component="svg" viewBox="0 0 86.6 100" preserveAspectRatio="none" aria-hidden
          sx={{ position: 'absolute', inset: 0, width: '100%', height: '100%', overflow: 'visible', transform: `translate(${shift[0]}px, ${shift[1]}px)` }}>
          <polygon points="43.3,0.8 85.8,25.4 85.8,74.6 43.3,99.2 0.8,74.6 0.8,25.4" fill="none" stroke={gold} strokeWidth="1.2" vectorEffect="non-scaling-stroke" />
        </Box>
      )}
      <Box sx={{ position: 'absolute', inset: 0, clipPath: HEX_CLIP, bgcolor: brand.photoBg, ...(src ? {} : { background: brand.banner }) }}>
        {src && <Box component="img" src={src} alt="" loading="lazy" sx={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />}
        {children}
      </Box>
    </Box>
  );
}
