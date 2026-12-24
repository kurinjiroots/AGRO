// A section's title with its small ornament (the product page's and the reviews' headings)
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { brand } from '../brand.js';

// A small flower: five round petals around a centre in the second colour
function Bloom({ size = 14, colour = brand.primary.light }) {
  return (
    <Box component="svg" viewBox="-10 -10 20 20" sx={{ width: size, height: size, flexShrink: 0 }} aria-hidden>
      {[0, 72, 144, 216, 288].map((turn) => <circle key={turn} cx="0" cy="-4.6" r="3.6" fill={colour} transform={`rotate(${turn})`} />)}
      <circle r="2.6" fill={brand.secondary.main} />
    </Box>
  );
}

// ── ✿ ── under a heading
export function Ornament({ sx }) {
  const line = { width: 42, height: '1px', bgcolor: brand.lineStrong };
  return (
    <Stack direction="row" spacing={1.25} sx={{ alignItems: 'center', justifyContent: 'center', ...sx }} aria-hidden>
      <Box sx={line} /><Bloom /><Box sx={line} />
    </Stack>
  );
}

// A section's title, centred: a small label above, the title, the ornament and a line of text
// `as` makes the title another heading level, e.g. h1 when it is the page's title
export function SectionHeading({ eyebrow, title, text, light = false, as = 'h2', sx }) {
  return (
    <Box sx={{ textAlign: 'center', mb: { xs: 3.5, md: 5 }, ...sx }}>
      {eyebrow && (
        <Typography sx={{ color: light ? brand.secondary.light : 'secondary.dark', fontWeight: 600, fontSize: '.74rem', letterSpacing: '.24em', textTransform: 'uppercase', mb: 1 }}>{eyebrow}</Typography>
      )}
      <Typography variant="h2" component={as} sx={{ fontSize: { xs: '1.75rem', md: '2.4rem' }, fontWeight: 600, letterSpacing: '-.01em', color: light ? '#fff' : 'text.primary' }}>{title}</Typography>
      <Ornament sx={{ my: 1.75 }} />
      {text && <Typography sx={{ color: light ? 'rgba(255,255,255,.78)' : 'text.secondary', maxWidth: 560, mx: 'auto' }}>{text}</Typography>}
    </Box>
  );
}
