import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useSelector } from 'react-redux';
import { Link as RouterLink, Outlet, useLocation, useNavigate } from 'react-router';
import AppBar from '@mui/material/AppBar';
import Autocomplete from '@mui/material/Autocomplete';
import Badge from '@mui/material/Badge';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Container from '@mui/material/Container';
import Divider from '@mui/material/Divider';
import Drawer from '@mui/material/Drawer';
import IconButton from '@mui/material/IconButton';
import InputBase from '@mui/material/InputBase';
import Link from '@mui/material/Link';
import List from '@mui/material/List';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemText from '@mui/material/ListItemText';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import Toolbar from '@mui/material/Toolbar';
import Typography from '@mui/material/Typography';
import useScrollTrigger from '@mui/material/useScrollTrigger';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import FavoriteBorderIcon from '@mui/icons-material/FavoriteBorder';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import LocalShippingOutlinedIcon from '@mui/icons-material/LocalShippingOutlined';
import MenuIcon from '@mui/icons-material/Menu';
import PhoneOutlinedIcon from '@mui/icons-material/PhoneOutlined';
import SearchIcon from '@mui/icons-material/Search';
import ShoppingCartOutlinedIcon from '@mui/icons-material/ShoppingCartOutlined';
import Logo from './Logo.jsx';
import { chatProps } from './WhatsAppButton.jsx';
import EmailOutlinedIcon from '@mui/icons-material/EmailOutlined';
import ChatBubbleOutlineIcon from '@mui/icons-material/ChatBubbleOutlineOutlined';
import { shopCopy } from '../site.js';
import { useCategoryTree, useMoney } from '../hooks.js';
import { selectCartCount } from '../slices/cartSlice.js';
import { displayFont, ease } from '../theme.js';
import { categoryPath, flatCategories } from '../utils/format.js';
import AccountMenu from './AccountMenu.jsx';
import { fromPrice } from './ProductCard.jsx';
import { listProducts } from '../services/productService.js';
import { Enter } from './motion.jsx';
import Footer from './Footer.jsx';
import { brand } from '../brand.js';
import { sunny, wide } from './sunny.jsx';
import { photoProps } from '../utils/photos.js';

// The search box of the header. As the shopper types, the server suggests a few products (open one
// with a tap); Enter or the button shows every product found. In the Agro shop's sunny look it is a
// soft grey-green pill with a round green button.
function SearchBox({ sx }) {
  const navigate = useNavigate();
  const money = useMoney();
  const [query, setQuery] = useState('');
  const [found, setFound] = useState([]);
  const [loading, setLoading] = useState(false);
  const typed = query.trim();
  useEffect(() => {
    if (typed.length < 2) { setFound([]); setLoading(false); return undefined; }
    let live = true;
    setLoading(true);
    const wait = setTimeout(() => {
      listProducts({ q: typed, limit: 6 })
        .then((list) => { if (live) setFound(list); })
        .catch(() => { if (live) setFound([]); })
        .finally(() => { if (live) setLoading(false); });
    }, 250);
    return () => { live = false; clearTimeout(wait); };
  }, [typed]);

  function search(event) {
    event.preventDefault();
    navigate(typed ? `/shop?q=${encodeURIComponent(typed)}` : '/shop');
  }

  return (
    <Paper component="form" role="search" onSubmit={search}
      sx={{
        display: 'flex', alignItems: 'center', pl: 2, pr: 0.5, height: 44, borderRadius: 99, bgcolor: 'background.default', border: 1, borderColor: 'divider',
        transition: 'border-color .2s, box-shadow .2s, background-color .2s',
        '&:focus-within': { borderColor: 'primary.main', bgcolor: 'background.paper', boxShadow: `0 0 0 4px rgba(${brand.rgb.primary},.12)` },
        ...(sunny && {
          height: { xs: 48, md: 52 }, pl: 2.75, pr: 0.75, border: 0, bgcolor: brand.field, boxShadow: 'none',
          '&:focus-within': { bgcolor: '#fff', boxShadow: `0 0 0 2px ${brand.primary.main}, 0 0 0 6px rgba(${brand.rgb.primary},.12)` },
        }),
        ...sx,
      }}>
      <Autocomplete freeSolo fullWidth value={null} options={found} filterOptions={(x) => x} inputValue={query} loading={loading} sx={{ flex: 1 }}
        onInputChange={(event, text, reason) => { if (reason !== 'reset') setQuery(text); }}
        getOptionLabel={(option) => (typeof option === 'string' ? option : option.name)}
        onChange={(event, chosen) => { if (chosen && typeof chosen === 'object') { setQuery(''); navigate(`/product/${chosen.slug}`); } }}
        slotProps={{ paper: { sx: { mt: 1.25, borderRadius: 3, boxShadow: '0 12px 32px rgba(0,0,0,.12)' } }, popper: { sx: { minWidth: 300 } } }}
        renderOption={(props, product) => {
          const { key, ...rest } = props;
          return (
            <li key={key} {...rest} data-suggestion={product.slug}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, width: '100%' }}>
                <Box sx={{ width: 44, height: 44, flexShrink: 0, borderRadius: 2, overflow: 'hidden', bgcolor: 'background.default' }}>
                  {product.image && <Box component="img" {...photoProps(product.image, 'thumb')} alt="" sx={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />}
                </Box>
                <Box sx={{ flex: 1, minWidth: 0 }}>
                  <Typography noWrap sx={{ fontWeight: 600, fontSize: '.95rem' }}>{product.name}</Typography>
                  {product.brand && <Typography noWrap variant="body2" color="text.secondary">{product.brand}</Typography>}
                </Box>
                <Typography sx={{ fontWeight: 700, fontSize: '.92rem', whiteSpace: 'nowrap' }}>{fromPrice(product) ? 'From ' : ''}{money(product.price)}</Typography>
              </Box>
            </li>
          );
        }}
        renderInput={(params) => (
          <InputBase ref={params.slotProps.input.ref} type="search" placeholder={shopCopy.search} sx={{ width: '100%' }}
            inputProps={{ ...params.slotProps.htmlInput, 'aria-label': 'Search products' }} />
        )} />
      {sunny ? (
        <IconButton type="submit" aria-label="Search"
          sx={{ width: { xs: 38, md: 42 }, height: { xs: 38, md: 42 }, flexShrink: 0, bgcolor: 'primary.main', color: '#fff', '&:hover': { bgcolor: 'primary.dark' } }}>
          <SearchIcon />
        </IconButton>
      ) : (
        <IconButton type="submit" color="primary" aria-label="Search"><SearchIcon /></IconButton>
      )}
    </Paper>
  );
}

// The Agro shop's header icons: in soft mint circles, the count on the circle's corner
const roundIcon = { width: { xs: 40, md: 46 }, height: { xs: 40, md: 46 }, bgcolor: brand.mint, color: 'primary.dark', '&:hover': { bgcolor: brand.tintLine } };
const roundBadge = { '& .MuiBadge-badge': { animation: `pop .45s ${ease}`, fontWeight: 800, border: '2px solid #fff', minWidth: 22, height: 22, borderRadius: 11 } };
// A link of the Agro shop's menu: a pill, green for the open page, soft mint while its panel is open
const pillSx = (active, open) => ({
  px: 2.5, py: 1, borderRadius: 99, whiteSpace: 'nowrap', flexShrink: 0, fontFamily: brand.fonts.body, fontWeight: 700, fontSize: '.95rem', letterSpacing: 0, textTransform: 'none',
  color: active ? '#fff' : open ? 'primary.dark' : 'text.primary', bgcolor: active ? 'primary.main' : open ? brand.mint : brand.field, '& .MuiButton-endIcon': { ml: 0.25 },
  '&:hover': { bgcolor: active ? 'primary.dark' : brand.mint, color: active ? '#fff' : 'primary.dark', transform: 'none' },
});
// A link of the menu bar: a pill in the sunny look, else an underlined word
const barLinkSx = (active, open) => (sunny ? pillSx(active, open) : {
  color: active || open ? brand.nav.active : brand.nav.text, px: 1.75, py: 1.5, borderRadius: 0, whiteSpace: 'nowrap', flexShrink: 0, position: 'relative',
  fontSize: '.88rem', fontWeight: 600, letterSpacing: '.02em',
  bgcolor: open ? brand.nav.openBg : 'transparent', '& .MuiButton-endIcon': { ml: 0.25 },
  // Underline that grows from the middle on hover and stays for the open page
  '&::after': {
    content: '""', position: 'absolute', left: 14, right: 14, bottom: 0, height: 2, borderRadius: 2, bgcolor: brand.nav.underline,
    transform: active || open ? 'scaleX(1)' : 'scaleX(0)', transition: `transform .3s ${ease}`,
  },
  '&:hover': { color: brand.nav.active, bgcolor: brand.nav.hoverBg, transform: 'none' },
  '&:hover::after': { transform: 'scaleX(1)' },
});
const BAR_GAP = sunny ? 1.25 : 0;

export default function Layout() {
  const settings = useSelector((state) => state.store.settings);
  const brands = useSelector((state) => state.store.brands) || [];
  const cartCount = useSelector(selectCartCount);
  // The wishlist is a signed-in customer's
  const wishCount = useSelector((state) => (state.account.customer ? state.wishlist.ids.length : 0));
  const categories = useCategoryTree();
  const money = useMoney();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  // The category whose subcategories are showing under the menu bar (its key), or null
  const [flyout, setFlyout] = useState(null);
  const closing = useRef(null);
  const scrolled = useScrollTrigger({ disableHysteresis: true, threshold: 8 });

  useEffect(() => {
    setMenuOpen(false);
    setFlyout(null);
    window.scrollTo(0, 0);
  }, [location.pathname, location.search]);

  // Opens at once; closes a moment after the pointer leaves, so moving from the
  // menu bar down into the panel does not shut it on the way
  function showFlyout(key) {
    clearTimeout(closing.current);
    setFlyout(key);
  }
  function hideFlyout() {
    clearTimeout(closing.current);
    closing.current = setTimeout(() => setFlyout(null), 140);
  }

  const query = new URLSearchParams(location.search);
  const openCategory = query.get('category');
  const openBrand = query.get('brand');
  // A category stays highlighted while anything inside it is open
  const openPath = openCategory ? categoryPath(categories, openCategory) : [];
  const categoryLink = (c) => `/shop?category=${c.slug}`;
  const item = (c) => ({ key: c.id, label: c.name, to: categoryLink(c), active: c.slug === openCategory });

  // The columns that open under a category. Each group inside it is a column with its kinds
  // listed below; anything directly inside the category with nothing below it goes in one more column.
  function categoryColumns(c) {
    const groups = c.children.filter((child) => child.children.length);
    const loose = c.children.filter((child) => !child.children.length);
    const columns = groups.map((group) => ({ key: group.id, title: group.name, to: categoryLink(group), active: group.slug === openCategory, items: group.children.map(item) }));
    if (loose.length) columns.push({ key: 'loose', title: groups.length ? `More ${c.name}` : `All ${c.name}`, to: categoryLink(c), items: loose.map(item) });
    return columns;
  }

  // Under "Brands": a column per main category with the brands that sell in it, most products first
  // (only in a shop that shows brands)
  const brandColumns = !shopCopy.brands ? [] : categories
    .map((c) => ({
      key: c.id, title: c.name, to: categoryLink(c),
      items: brands.filter((brand) => brand.category_id === c.id).slice(0, 14)
        // (a stray ": " typed before a name is not shown)
        .map((brand) => ({ key: brand.name, label: brand.name.replace(/^[\s:;,.|-]+/, ''), to: `/shop?brand=${encodeURIComponent(brand.name)}&category=${c.slug}`, active: openBrand === brand.name && openPath[0] === c })),
    }))
    .filter((column) => column.items.length);

  const navLinks = [
    { key: 'home', to: '/', label: 'Home', active: location.pathname === '/' },
    { key: 'all', to: '/shop', label: 'All products', active: location.pathname === '/shop' && !openCategory && !openBrand },
    ...(brandColumns.length ? [{ key: 'brands', to: '/shop', label: 'Brands', active: !!openBrand, columns: brandColumns }] : []),
    ...categories.map((c) => ({ key: c.id, to: categoryLink(c), label: c.name, active: openPath[0] === c && !openBrand, columns: categoryColumns(c), tree: c.children })),
    { key: 'story', to: '/about', label: 'Our story', active: location.pathname === '/about' },
  ];

  // The menu bar shows the links that fit on one line and puts the rest under "More", so it never
  // scrolls sideways. A hidden copy of the bar (navRuler) measures every link and the "More" one.
  const navRow = useRef(null);
  const navRuler = useRef(null);
  const [fitting, setFitting] = useState(Infinity);
  const navLabels = navLinks.map((link) => link.label).join('|');
  useLayoutEffect(() => {
    const row = navRow.current;
    const ruler = navRuler.current;
    if (!row || !ruler || typeof ResizeObserver === 'undefined') return undefined;
    const fit = () => {
      if (!row.clientWidth) return; // the bar is hidden on phones
      const widths = [...ruler.children].map((child) => child.getBoundingClientRect().width);
      const more = widths.pop();
      const gap = parseFloat(getComputedStyle(ruler).columnGap) || 0;
      const room = row.clientWidth - 1;
      const across = (n) => widths.slice(0, n).reduce((sum, width) => sum + width, 0) + gap * Math.max(0, n - 1);
      let n = widths.length;
      if (across(n) > room) {
        n -= 1;
        while (n > 1 && across(n) + gap + more > room) n -= 1;
      }
      setFitting(n >= widths.length ? Infinity : n);
    };
    fit();
    const watch = new ResizeObserver(fit);
    watch.observe(row);
    watch.observe(ruler); // the fonts arriving change the links' widths
    return () => watch.disconnect();
  }, [navLabels]);
  const overflow = navLinks.slice(fitting);
  const barLinks = !overflow.length ? navLinks : [
    ...navLinks.slice(0, fitting),
    {
      key: 'more', to: '/shop', label: 'More', active: overflow.some((link) => link.active),
      columns: overflow.map((link) => ({ key: link.key, title: link.label, to: link.to, active: link.active, items: (link.tree || []).map(item) })),
    },
  ];

  return (
    // overflow-x clip: the home page's full-width sections never make the page scroll sideways
    <Box sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', overflowX: 'clip' }}>
      {/* A thin strip above the header: the delivery offer, and how to reach the store */}
      <Box data-top-strip sx={{ color: 'rgba(255,255,255,.9)', fontSize: '.82rem', background: brand.topStrip, ...(sunny && { color: '#fff', fontWeight: 700, fontSize: '.88rem' }) }}>
        <Container maxWidth="lg" sx={{ ...wide, display: 'flex', alignItems: 'center', justifyContent: sunny ? 'center' : { xs: 'center', md: 'space-between' }, gap: 2, minHeight: 36 }}>
          <Stack direction="row" spacing={1} sx={{ alignItems: 'center', '& svg': { fontSize: 18, color: sunny ? '#fff' : 'secondary.light' } }}>
            <LocalShippingOutlinedIcon />
            <span>{settings.free_delivery_all ? 'Free delivery on every order' : settings.free_shipping_over > 0 ? `Free delivery on orders over ${money(settings.free_shipping_over)}` : 'Delivered to your door'}</span>
          </Stack>
          <Stack direction="row" spacing={2.5} sx={{ display: { xs: 'none', md: sunny ? 'none' : 'flex' }, alignItems: 'center', '& a': { color: 'inherit', '&:hover': { color: '#fff' } }, '& svg': { fontSize: 16, mr: 0.5, verticalAlign: '-3px', color: 'secondary.light' } }}>
            {settings.contact_phone && <Link href={`tel:${settings.contact_phone}`} underline="hover"><PhoneOutlinedIcon />{settings.contact_phone}</Link>}
            {settings.contact_email && <Link href={`mailto:${settings.contact_email}`} underline="hover" sx={{ display: { md: 'none', lg: 'inline' } }}><EmailOutlinedIcon />{settings.contact_email}</Link>}
            <Link component={RouterLink} to="/about" underline="hover">About us</Link>
            <Link {...chatProps(settings)} underline="hover" data-top-chat><ChatBubbleOutlineIcon />Chat with us</Link>
          </Stack>
        </Container>
      </Box>

      {/* Turns into frosted glass with a shadow once the page is scrolled */}
      <AppBar position="sticky" color="inherit" elevation={0}
        sx={{
          borderBottom: sunny ? 0 : 1, borderColor: 'divider', transition: 'box-shadow .3s, background-color .3s',
          bgcolor: scrolled ? 'rgba(255,255,255,.88)' : 'background.paper',
          backdropFilter: scrolled ? 'saturate(160%) blur(12px)' : 'none',
          boxShadow: scrolled ? `0 8px 28px rgba(${brand.rgb.shadow},.12)` : 'none',
        }}>
        <Container maxWidth="lg" sx={wide}>
          {sunny ? (
            // The Agro shop: the logo, the pill search and its icons in soft mint circles
            <Toolbar disableGutters data-header="sunny" sx={{ gap: { xs: 1, md: 4 }, minHeight: { xs: 66, md: 92 } }}>
              <IconButton edge="start" aria-label="Open menu" onClick={() => setMenuOpen(true)} sx={{ display: { md: 'none' }, color: 'primary.dark' }}>
                <MenuIcon />
              </IconButton>
              <Link component={RouterLink} to="/" underline="none" aria-label={`${settings.store_name}, home`} sx={{ minWidth: 0, flexShrink: 1 }}>
                <Logo height={{ xs: 36, sm: 42, md: 50 }} />
              </Link>
              <SearchBox sx={{ display: { xs: 'none', md: 'flex' }, flex: 1, maxWidth: { md: 620, lg: 720 }, mx: 'auto' }} />
              <Box sx={{ flex: 1, display: { md: 'none' } }} />
              <Stack direction="row" spacing={{ xs: 0.75, md: 1.25 }} sx={{ alignItems: 'center', flexShrink: 0 }}>
                <AccountMenu round />
                <Badge key={`w${wishCount}`} badgeContent={wishCount} color="error" overlap="circular" sx={roundBadge}>
                  <IconButton component={RouterLink} to="/wishlist" aria-label={`Wishlist, ${wishCount} items`} sx={roundIcon}><FavoriteBorderIcon /></IconButton>
                </Badge>
                <Badge key={`c${cartCount}`} badgeContent={cartCount} color="secondary" overlap="circular" sx={roundBadge}>
                  <IconButton component={RouterLink} to="/cart" aria-label={`Cart, ${cartCount} items`} sx={roundIcon}><ShoppingCartOutlinedIcon /></IconButton>
                </Badge>
              </Stack>
            </Toolbar>
          ) : (
            <Toolbar disableGutters sx={{ gap: { xs: 0.5, sm: 2 }, minHeight: { xs: 62, md: 80 } }}>
              <IconButton edge="start" aria-label="Open menu" onClick={() => setMenuOpen(true)} sx={{ display: { md: 'none' } }}>
                <MenuIcon />
              </IconButton>
              <Link component={RouterLink} to="/" underline="none" aria-label={`${settings.store_name}, home`} sx={{ minWidth: 0, flexShrink: 1 }}>
                <Logo />
              </Link>
              <SearchBox sx={{ display: { xs: 'none', md: 'flex' }, flex: 1, maxWidth: 520, mx: 'auto' }} />
              <Box sx={{ flex: 1, display: { md: 'none' } }} />
              <AccountMenu />
              <IconButton component={RouterLink} to="/wishlist" color="primary" aria-label={`Wishlist, ${wishCount} items`}>
                <Badge key={wishCount} badgeContent={wishCount} color="error" sx={{ '& .MuiBadge-badge': { animation: `pop .45s ${ease}` } }}>
                  <FavoriteBorderIcon />
                </Badge>
              </IconButton>
              <IconButton component={RouterLink} to="/cart" color="primary" aria-label={`Cart, ${cartCount} items`}>
                {/* The key restarts the bump animation every time the number changes */}
                <Badge key={cartCount} badgeContent={cartCount} color="secondary" sx={{ '& .MuiBadge-badge': { animation: `pop .45s ${ease}` } }}>
                  <ShoppingCartOutlinedIcon />
                </Badge>
              </IconButton>
            </Toolbar>
          )}
          <SearchBox sx={{ display: { xs: 'flex', md: 'none' }, mb: 1.5 }} />
        </Container>

        <Box component="nav" aria-label="Categories" onMouseLeave={hideFlyout} onKeyDown={(event) => { if (event.key === 'Escape') setFlyout(null); }}
          sx={{ bgcolor: brand.nav.bg, borderTop: sunny ? 0 : `1px solid ${brand.nav.border}`, display: { xs: 'none', md: 'block' }, position: 'relative' }}>
          <Container maxWidth="lg" sx={wide}>
            <Stack ref={navRuler} direction="row" aria-hidden
              sx={{ position: 'absolute', top: 0, left: 0, width: 'max-content', height: 0, overflow: 'hidden', visibility: 'hidden', pointerEvents: 'none', gap: BAR_GAP }}>
              {[...navLinks, { key: 'more', label: 'More', columns: [{}] }].map((link) => (
                <Button key={link.key} component="span" tabIndex={-1} endIcon={link.columns && link.columns.length ? <KeyboardArrowDownIcon /> : undefined} sx={barLinkSx(false, false)}>
                  {link.label}
                </Button>
              ))}
            </Stack>
            <Stack ref={navRow} direction="row" sx={sunny ? { overflowX: 'clip', gap: BAR_GAP, pt: 0.25, pb: 2.25 } : { overflowX: 'clip', mx: -1.5, justifyContent: { md: 'center' } }}>
              {barLinks.map((link) => {
                const hasMenu = !!(link.columns && link.columns.length);
                const open = flyout === link.key;
                return (
                  <Button key={link.key} component={RouterLink} to={link.to} data-nav={link.label}
                    aria-haspopup={hasMenu ? 'true' : undefined} aria-expanded={hasMenu ? open : undefined}
                    onMouseEnter={() => (hasMenu ? showFlyout(link.key) : hideFlyout())} onFocus={() => (hasMenu ? showFlyout(link.key) : setFlyout(null))}
                    endIcon={hasMenu ? <KeyboardArrowDownIcon sx={{ transform: open ? 'rotate(180deg)' : 'none', transition: `transform .25s ${ease}` }} /> : undefined}
                    sx={barLinkSx(link.active, open)}>
                    {link.label}
                  </Button>
                );
              })}
            </Stack>
          </Container>

          {/* What is inside the entry under the pointer, in columns across the full width */}
          {barLinks.filter((link) => link.columns && link.columns.length).map((link) => {
            const open = flyout === link.key;
            return (
              <Box key={link.key} data-flyout={link.label} data-open={open} onMouseEnter={() => showFlyout(link.key)}
                sx={{
                  position: 'absolute', left: 0, right: 0, top: '100%', zIndex: 2, bgcolor: 'background.paper', color: 'text.primary',
                  borderBottom: 1, borderColor: 'divider', boxShadow: `0 22px 40px rgba(${brand.rgb.shadow},.16)`, maxHeight: 'calc(100vh - 190px)', overflowY: 'auto',
                  ...(sunny && { borderBottom: 0, borderRadius: '0 0 28px 28px' }),
                  visibility: open ? 'visible' : 'hidden', opacity: open ? 1 : 0, transform: open ? 'none' : 'translateY(-8px)', pointerEvents: open ? 'auto' : 'none',
                  transition: `opacity .2s, transform .25s ${ease}, visibility .2s`,
                }}>
                {/* Newspaper columns: each list goes under the one before it wherever there is room,
                    so a short list never leaves a gap under it while a long one beside it goes on */}
                <Container maxWidth="lg" sx={{ ...wide, pt: 3, pb: 2.5, columnWidth: '200px', columnGap: '32px' }}>
                  {link.columns.map((column) => (
                    <Box key={column.key} data-flyout-column={column.title} sx={{ minWidth: 0, breakInside: 'avoid', mb: 3 }}>
                      <Link component={RouterLink} to={column.to} tabIndex={open ? 0 : -1} underline="hover"
                        sx={{ display: 'block', mb: 1, fontFamily: displayFont, fontWeight: 800, fontSize: '.86rem', letterSpacing: '.06em', textTransform: 'uppercase', color: column.active ? 'secondary.dark' : 'primary.main',
                          ...(sunny && { fontWeight: 600, fontSize: '1rem', letterSpacing: 0, textTransform: 'none', color: column.active ? 'secondary.dark' : 'primary.dark' }) }}>
                        {column.title}
                      </Link>
                      {column.items.map((entry) => (
                        <Link key={entry.key} component={RouterLink} to={entry.to} tabIndex={open ? 0 : -1} underline="none"
                          sx={{
                            display: 'block', py: 0.85, borderBottom: 1, borderColor: 'divider', color: entry.active ? 'primary.main' : 'text.primary', fontWeight: entry.active ? 700 : 400,
                            fontSize: '.88rem', letterSpacing: '.03em', textTransform: 'uppercase', overflowWrap: 'anywhere', transition: `color .2s, padding-left .25s ${ease}`,
                            '&:hover, &:focus-visible': { color: 'primary.main', pl: 0.75 },
                            ...(sunny && { fontSize: '.95rem', letterSpacing: 0, textTransform: 'none', borderColor: brand.lineSoft }),
                          }}>
                          {entry.label}
                        </Link>
                      ))}
                    </Box>
                  ))}
                </Container>
              </Box>
            );
          })}
        </Box>
      </AppBar>

      <Drawer open={menuOpen} onClose={() => setMenuOpen(false)} sx={{ '& .MuiDrawer-paper': { width: 290 } }}>
        <Box sx={{ p: 2 }}>
          <Logo />
        </Box>
        <Divider />
        <List component="nav" aria-label="Categories">
          {navLinks.map((link) => [
            <ListItemButton key={link.key} component={RouterLink} to={link.to} selected={link.active}>
              <ListItemText primary={link.label} />
            </ListItemButton>,
            ...flatCategories(link.tree || []).map((child) => (
              <ListItemButton key={child.id} component={RouterLink} to={`/shop?category=${child.slug}`} selected={child.slug === openCategory} sx={{ pl: 4 + child.depth * 2, py: 0.5 }}>
                <ListItemText secondary={child.name} slotProps={{ secondary: { sx: { fontWeight: child.depth === 0 && child.children.length ? 600 : 400 } } }} />
              </ListItemButton>
            )),
          ])}
        </List>
      </Drawer>

      <Container component="main" maxWidth="lg" sx={{ ...wide, flex: 1, py: { xs: 2.5, md: 4 } }}>
        <Enter id={location.pathname}><Outlet /></Enter>
      </Container>

      <Footer />
    </Box>
  );
}
