// The Agro shop's own touches (brand.js style 'sunny', a bright and friendly farm shop): round
// shapes, soft mint, cream and sky panels, fresh green and sun orange
import { Link as RouterLink } from 'react-router';
import Box from '@mui/material/Box';
import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import { brand } from '../brand.js';

export const sunny = brand.style === 'sunny';

// The Agro shop's pages are wider than Kurinji Roots' (1440px on big screens, not 1200px), so
// a wide screen is not left with broad empty margins. Spread into a <Container maxWidth="lg">'s sx.
export const wide = sunny ? { maxWidth: { lg: 1440 } } : {};

// The display type (Poppins), for titles
export const display = { fontFamily: brand.fonts.display, fontWeight: 700, letterSpacing: '-.02em' };

// A soft pill: a small label on a panel or a photo
export const pill = { display: 'inline-flex', alignItems: 'center', gap: 0.75, borderRadius: 99, fontWeight: 800 };

// A section's title, with a link (`action`: { to, label }) or anything else (`children`) on the
// right; `center` puts it in the middle with nothing beside it
export function SunnyTitle({ title, as = 'h2', action, center = false, children, sx }) {
  return (
    <Stack direction="row" data-sunny-title
      sx={{ alignItems: 'center', justifyContent: center ? 'center' : 'space-between', flexWrap: 'wrap', columnGap: 2, rowGap: 1, mb: { xs: 2.25, md: 3.25 }, ...sx }}>
      <Typography component={as} sx={{ ...display, fontSize: { xs: '1.6rem', md: '2.3rem' }, lineHeight: 1.15, textAlign: center ? 'center' : 'left', overflowWrap: 'anywhere' }}>
        {title}
      </Typography>
      {action && (
        <Link component={RouterLink} to={action.to} underline="none"
          sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.75, fontWeight: 800, color: 'primary.main', '& svg': { transition: 'transform .25s' }, '&:hover svg': { transform: 'translateX(3px)' } }}>
          {action.label}<ArrowForwardIcon sx={{ fontSize: 20 }} />
        </Link>
      )}
      {children}
    </Stack>
  );
}

// A round decoration, as on the mock-up's panels
export const Dot = ({ size, color, sx }) => (
  <Box aria-hidden sx={{ position: 'absolute', width: size, height: size, borderRadius: '50%', bgcolor: color, pointerEvents: 'none', ...sx }} />
);
