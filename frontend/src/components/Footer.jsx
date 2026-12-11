import { useSelector } from 'react-redux';
import { Link as RouterLink } from 'react-router';
import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import Divider from '@mui/material/Divider';
import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import EmailOutlinedIcon from '@mui/icons-material/EmailOutlined';
import PhoneOutlinedIcon from '@mui/icons-material/PhoneOutlined';
import StorefrontOutlinedIcon from '@mui/icons-material/StorefrontOutlined';
import LocalShippingOutlinedIcon from '@mui/icons-material/LocalShippingOutlined';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import SupportAgentOutlinedIcon from '@mui/icons-material/SupportAgentOutlined';
import VerifiedOutlinedIcon from '@mui/icons-material/VerifiedOutlined';
import Logo from './Logo.jsx';
import PaymentMethods from './PaymentMethods.jsx';
import { useCategoryTree, useMoney } from '../hooks.js';
import { shopCopy, SITE, siteUrl, STORES } from '../site.js';
import { brand } from '../brand.js';
import { condensed, market } from './market.jsx';

const muted = 'rgba(255,255,255,.72)';
// The other shop of the two, for a link to it
const otherShop = STORES.find((store) => store.id !== SITE);

function Column({ title, children }) {
  return (
    <Box>
      <Typography component="h2" sx={{ color: '#fff', fontWeight: 700, fontSize: '.8rem', letterSpacing: '.08em', textTransform: 'uppercase', mb: 1.5,
        ...(market && { ...condensed, fontSize: '1.08rem', letterSpacing: '.06em', color: brand.secondary.main }) }}>
        {title}
      </Typography>
      <Stack spacing={1} sx={{ alignItems: 'flex-start' }}>{children}</Stack>
    </Box>
  );
}

// `to` is a page of this shop; `href` a page of another site
const FooterLink = ({ to, href, children }) => (
  <Link {...(href ? { href } : { component: RouterLink, to })} underline="hover" variant="body2" sx={{ color: muted, '&:hover': { color: '#fff' } }}>{children}</Link>
);

// A line of information with an icon in front
function Info({ icon, href, children }) {
  const text = href
    ? <Link href={href} underline="hover" sx={{ color: 'inherit', wordBreak: 'break-word' }}>{children}</Link>
    : children;
  return (
    <Stack direction="row" spacing={1.25} sx={{ alignItems: 'flex-start', color: muted, '& svg': { fontSize: 20, mt: '1px', color: 'secondary.light', flexShrink: 0 } }}>
      {icon}
      <Typography variant="body2">{text}</Typography>
    </Stack>
  );
}

// The Agro shop's promises, in a green band above its footer on every page
function Promises({ settings }) {
  const money = useMoney();
  const items = [
    [LocalShippingOutlinedIcon, 'Free delivery', settings.free_shipping_over > 0 ? `On orders over ${money(settings.free_shipping_over)}` : 'Packed and sent with care'],
    [VerifiedOutlinedIcon, 'Genuine products', shopCopy.quality],
    [LockOutlinedIcon, 'Secure payment', 'UPI, cards & net banking'],
    [SupportAgentOutlinedIcon, 'Expert help', 'Ask us before you buy'],
  ];
  return (
    <Box data-promises sx={{ bgcolor: 'primary.main', color: '#fff' }}>
      <Container maxWidth="lg" sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr 1fr', md: 'repeat(4, 1fr)' }, gap: { xs: 2.5, md: 3 }, py: { xs: 3, md: 3.75 } }}>
        {items.map(([Icon, title, text]) => (
          <Stack key={title} direction="row" spacing={{ xs: 1.25, md: 1.75 }} sx={{ alignItems: 'center', minWidth: 0 }}>
            <Box sx={{ width: { xs: 40, md: 52 }, height: { xs: 40, md: 52 }, borderRadius: '50%', bgcolor: 'secondary.main', color: 'primary.dark', display: 'grid', placeItems: 'center', flexShrink: 0, '& svg': { fontSize: { xs: 21, md: 26 } } }}>
              <Icon />
            </Box>
            <Box sx={{ minWidth: 0 }}>
              <Typography component="p" sx={{ ...condensed, fontSize: { xs: '.98rem', md: '1.2rem' }, lineHeight: 1.15 }}>{title}</Typography>
              <Typography variant="body2" sx={{ color: 'rgba(255,255,255,.8)', fontSize: { xs: '.78rem', md: '.88rem' } }}>{text}</Typography>
            </Box>
          </Stack>
        ))}
      </Container>
    </Box>
  );
}

export default function Footer() {
  const settings = useSelector((state) => state.store.settings);
  const customer = useSelector((state) => state.account.customer);
  const categories = useCategoryTree();

  return (
    <Box component="footer" sx={{ bgcolor: brand.footer, color: muted, mt: market ? 6 : 4, position: 'relative' }}>
      {market && <Promises settings={settings} />}
      <Container maxWidth="lg" sx={{ py: { xs: 4, md: 6 } }}>
        <Box sx={{ display: 'grid', gap: { xs: 4, md: 5 }, gridTemplateColumns: { xs: '1fr 1fr', sm: 'repeat(3, 1fr)', md: '1.6fr 1fr 1fr 1fr' } }}>
          <Box sx={{ gridColumn: { xs: '1 / -1', md: 'auto' } }}>
            <Box sx={{ mb: 1.5 }}>
              <Logo light />
            </Box>
            <Typography variant="body2" sx={{ maxWidth: 340, mb: 2 }}>{settings.tagline}</Typography>
            <Stack spacing={1}>
              {settings.contact_phone && <Info icon={<PhoneOutlinedIcon />} href={`tel:${settings.contact_phone}`}>{settings.contact_phone}</Info>}
              {settings.contact_email && <Info icon={<EmailOutlinedIcon />} href={`mailto:${settings.contact_email}`}>{settings.contact_email}</Info>}
              {settings.sales_email && settings.sales_email !== settings.contact_email && (
                <Info icon={<StorefrontOutlinedIcon />} href={`mailto:${settings.sales_email}`}>{settings.sales_email} <Box component="span" sx={{ opacity: 0.7 }}>(bulk & business orders)</Box></Info>
              )}
            </Stack>
          </Box>

          <Column title="Shop">
            <FooterLink to="/shop">All products</FooterLink>
            {categories.map((c) => <FooterLink key={c.id} to={`/shop?category=${c.slug}`}>{c.name}</FooterLink>)}
          </Column>

          <Column title="Your account">
            {customer ? (
              <>
                <FooterLink to="/account">My account</FooterLink>
                <FooterLink to="/account?tab=orders">My orders</FooterLink>
                <FooterLink to="/account?tab=reviews">My reviews</FooterLink>
              </>
            ) : (
              <>
                <FooterLink to="/login">Sign in</FooterLink>
                <FooterLink to="/register">Create an account</FooterLink>
              </>
            )}
          </Column>

          <Column title="Company">
            <FooterLink to="/about">About us</FooterLink>
            <FooterLink to="/terms">Terms &amp; conditions</FooterLink>
            <FooterLink to="/delivery">Delivery policy</FooterLink>
            <FooterLink to="/returns">Returns &amp; refunds</FooterLink>
            <FooterLink to="/account?tab=support">Customer support</FooterLink>
            {/* Seller accounts are opened by the store, so a business that wants to sell writes in */}
            {(settings.sales_email || settings.contact_email) && (
              <FooterLink href={`mailto:${settings.sales_email || settings.contact_email}?subject=${encodeURIComponent(`Selling on ${settings.store_name}`)}`}>Sell with us</FooterLink>
            )}
            {otherShop && <FooterLink href={siteUrl(otherShop.id)}>Visit our {otherShop.name} shop</FooterLink>}
          </Column>
        </Box>
      </Container>

      <Divider sx={{ borderColor: 'rgba(255,255,255,.14)' }} />
      <Container maxWidth="lg" sx={{ py: 2, display: 'flex', flexWrap: 'wrap', gap: 1.5, alignItems: 'center', justifyContent: 'space-between' }}>
        <Typography variant="body2">© {new Date().getFullYear()} {settings.store_name}. All rights reserved.</Typography>
        <PaymentMethods />
      </Container>
    </Box>
  );
}
