// The Agro shop's own touches (brand.js style 'market', a farm-supply store): titles in bold
// condensed capitals behind a short yellow bar, as on the shop's shelves and in its header
import { Link as RouterLink } from 'react-router';
import Box from '@mui/material/Box';
import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import { brand } from '../brand.js';

export const market = brand.style === 'market';

// Bold condensed capitals, for titles, labels and prices
export const condensed = { fontFamily: brand.fonts.display, fontWeight: 700, letterSpacing: '.04em', textTransform: 'uppercase' };

// The short yellow bar in front of a title
export const TitleBar = ({ sx }) => (
  <Box aria-hidden sx={{ width: 6, height: { xs: 24, md: 30 }, bgcolor: 'secondary.main', flexShrink: 0, ...sx }} />
);

// A section's (or with `as="h1"` a page's) title: the yellow bar and the title, with a link
// (`action`: { to, label }) or anything else (`children`, such as tabs) on the right
export function MarketTitle({ title, as = 'h2', action, light = false, size = 'md', children, sx }) {
  const fontSize = size === 'lg' ? { xs: '1.8rem', md: '2.4rem' } : { xs: '1.55rem', md: '2rem' };
  return (
    <Stack direction="row" data-market-title sx={{ alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', columnGap: 2, rowGap: 1.25, mb: { xs: 2, md: 2.5 }, ...sx }}>
      <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center', minWidth: 0 }}>
        <TitleBar sx={size === 'lg' ? { height: { xs: 28, md: 36 } } : undefined} />
        <Typography component={as} sx={{ ...condensed, fontWeight: 800, fontSize, lineHeight: 1.05, letterSpacing: '.02em', color: light ? '#fff' : 'text.primary', overflowWrap: 'anywhere' }}>
          {title}
        </Typography>
      </Stack>
      {action && (
        <Link component={RouterLink} to={action.to} underline="hover" sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.5, fontWeight: 700, color: light ? 'secondary.main' : 'primary.main' }}>
          {action.label}<ArrowForwardIcon sx={{ fontSize: 18 }} />
        </Link>
      )}
      {children}
    </Stack>
  );
}
