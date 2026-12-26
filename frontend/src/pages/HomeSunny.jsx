// The Agro shop's home page in its sunny look (brand.js style 'sunny', a bright and friendly farm
// shop): a soft mint banner with the photo in a rounded blob and little cards floating on it, a
// card for each of seeds, tools and chemicals, the farmers' favourites, what to sow this season, an
// orange band to ask for advice, new arrivals and buyers' reviews. Finished banner designs (Admin ›
// Home banners) are shown whole.
import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { Link as RouterLink } from 'react-router';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import ChatBubbleOutlineIcon from '@mui/icons-material/ChatBubbleOutlineOutlined';
import CheckIcon from '@mui/icons-material/Check';
import ConstructionOutlinedIcon from '@mui/icons-material/ConstructionOutlined';
import GrassOutlinedIcon from '@mui/icons-material/GrassOutlined';
import LocalShippingOutlinedIcon from '@mui/icons-material/LocalShippingOutlined';
import ScienceOutlinedIcon from '@mui/icons-material/ScienceOutlined';
import WbSunnyOutlinedIcon from '@mui/icons-material/WbSunnyOutlined';
import WhatsAppIcon from '@mui/icons-material/WhatsApp';
import { useCategoryTree, useLoad, useMoney } from '../hooks.js';
import { fetchFeatured, fetchLatest } from '../slices/productSlice.js';
import { listProducts } from '../services/productService.js';
import { fallbackBanner } from '../components/HomeBanner.jsx';
import { fromPrice, ProductGrid, ProductGridSkeleton } from '../components/ProductCard.jsx';
import { chatProps, whatsappNumber } from '../components/WhatsAppButton.jsx';
import LovedBy from '../components/LovedBy.jsx';
import { Reveal } from '../components/motion.jsx';
import { ErrorAlert } from '../components/ui.jsx';
import { display, Dot, pill, SunnyTitle } from '../components/sunny.jsx';
import { ease } from '../theme.js';
import { brand } from '../brand.js';
import { Hero, pointsOf, shownWhole, useProductPhotos } from './Home.jsx';
import { photoProps } from '../utils/photos.js';

const AUTOPLAY_MS = 6500;
const linkProps = (link) => (link.startsWith('/') ? { component: RouterLink, to: link } : { component: 'a', href: link, rel: 'noopener' });
const fillImg = { position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', display: 'block' };
const flat = (categories) => categories.flatMap((c) => [c, ...c.children]);
// The slugs a product counts under: its category and the ones above it
const slugsOf = (p) => [p.top_category_slug, p.parent_category_slug, p.category_slug];
// As many products as fill whole rows of `columns` (two rows at most), so no row ends half empty
const wholeRows = (list, columns) => list.slice(0, list.length >= columns ? Math.min(2, Math.floor(list.length / columns)) * columns : list.length);
// The photo's rounded blob shape
const BLOB = '58% 42% 46% 54% / 52% 44% 56% 48%';
// A green pill button with a soft green glow, and a white one beside it
const greenButton = {
  minHeight: 54, px: 3.5, borderRadius: 99, fontWeight: 800, fontSize: '1rem', backgroundImage: 'none',
  boxShadow: `0 10px 24px rgba(${brand.rgb.primary},.3)`, '&:hover': { bgcolor: 'primary.dark', backgroundImage: 'none', boxShadow: `0 12px 28px rgba(${brand.rgb.primary},.36)` },
};
const whiteButton = {
  minHeight: 54, px: 3.5, borderRadius: 99, fontWeight: 800, fontSize: '1rem', bgcolor: '#fff', color: 'text.primary', boxShadow: 'none',
  '&:hover': { bgcolor: '#fff', color: 'primary.dark', boxShadow: `0 8px 20px rgba(${brand.rgb.shadow},.1)` },
};

// What the shop supplies. A category whose name has one of `words` is that kind; the shop shows a
// search for the kind when it has no such category yet.
const SUPPLIES = [
  { key: 'seeds', title: 'Seeds', search: 'seed', icon: GrassOutlinedIcon, words: /seed/, text: 'Vegetable, fruit and field crop seeds for every season.' },
  { key: 'tools', title: 'Tools', search: 'tool', icon: ConstructionOutlinedIcon, words: /tool|equipment|implement|sprayer/, text: 'Hand tools, sprayers and farm equipment built to last.' },
  { key: 'chemicals', title: 'Chemicals', search: 'chemical', icon: ScienceOutlinedIcon, words: /chemical|protection|pesticide|insecticide|fungicide|herbicide|fertili[sz]er|nutrition/, text: 'Crop protection and plant nutrition, used the right way.' },
];
const SUPPLY_TONES = [brand.mint, brand.sun, brand.sky];
const categoryFor = (categories, words) => flat(categories).find((c) => words.test(c.slug) || words.test(c.name.toLowerCase()));
const supplyLink = (categories, s) => {
  const category = categoryFor(categories, s.words);
  return category ? `/shop?category=${category.slug}` : `/shop?q=${encodeURIComponent(s.search)}`;
};

// The Indian growing season this month is in, and what is sown in it. Months count from 0 (January).
const SEASONS = [
  { name: 'Kharif', months: [5, 6, 7, 8], when: 'June – September', note: 'Sown with the monsoon rains and harvested in autumn.',
    crops: ['Paddy', 'Maize', 'Cotton', 'Groundnut', 'Chilli', 'Okra', 'Brinjal'] },
  { name: 'Rabi', months: [9, 10, 11, 0, 1], when: 'October – February', note: 'Sown as the weather cools and harvested in spring.',
    crops: ['Wheat', 'Mustard', 'Chickpea', 'Peas', 'Onion', 'Garlic', 'Carrot', 'Cabbage', 'Tomato'] },
  { name: 'Zaid', months: [2, 3, 4], when: 'March – May', note: 'Quick summer crops grown between the two main seasons.',
    crops: ['Cucumber', 'Watermelon', 'Muskmelon', 'Bitter gourd', 'Pumpkin', 'Ridge gourd'] },
];
const seasonNow = () => SEASONS.find((s) => s.months.includes(new Date().getMonth()));

// A title in two parts at its first comma or full stop ("Grow more, worry less."): the second part
// goes on its own line in green. A title without one stays whole.
function splitTitle(title) {
  const at = String(title || '').search(/[,.!?–:]\s/);
  return at > 0 && at < title.length - 2 ? [title.slice(0, at + 1), title.slice(at + 2)] : [title, ''];
}

// A small white card floating on the banner
function FloatCard({ children, to, sx }) {
  return (
    <Box {...(to ? { component: RouterLink, to } : {})} data-float-card
      sx={{ position: 'absolute', zIndex: 3, display: { xs: 'none', lg: 'flex' }, alignItems: 'center', gap: 1.5, p: 1.5, pr: 2.25, bgcolor: '#fff', borderRadius: '20px', color: 'text.primary', textDecoration: 'none',
        boxShadow: `0 16px 40px rgba(${brand.rgb.shadow},.14)`, animation: `fadeUp .8s ${ease} .35s both`, transition: 'transform .3s', '&:hover': to ? { transform: 'translateY(-3px)' } : {}, ...sx }}>
      {children}
    </Box>
  );
}

// ---- The banner: a soft mint panel, the words on the left and the photo in a blob on the right ----
function SunnyHero({ banners, settings, photos, spot, seedsLink }) {
  const money = useMoney();
  const slides = banners.length ? banners : [fallbackBanner(settings)];
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    if (slides.length < 2 || paused) return undefined;
    const timer = setInterval(() => setIndex((i) => (i + 1) % slides.length), AUTOPLAY_MS);
    return () => clearInterval(timer);
  }, [slides.length, paused]);
  // A finished banner design is a picture with its words drawn in: shown whole, as designed
  if (slides.some(shownWhole)) return <Hero banners={banners} settings={settings} photos={photos} />;

  const slide = slides[index % slides.length];
  const season = seasonNow();
  const image = slide.image || photos[0];
  const [first, second] = splitTitle(slide.title || settings.store_name);
  const points = pointsOf(slide).length ? pointsOf(slide) : ['Genuine brands', 'Secure payment', whatsappNumber(settings) ? 'Help on WhatsApp' : 'Expert advice'];
  const freeOver = settings.free_shipping_over > 0 ? money(settings.free_shipping_over).replace(/\.00$/, '') : '';

  return (
    <Box component="section" aria-label="Highlights" data-hero="sunny" aria-roledescription={slides.length > 1 ? 'carousel' : undefined}
      onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}
      sx={{ position: 'relative', overflow: 'hidden', bgcolor: brand.mint, borderRadius: { xs: '28px', md: '36px' },
        display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, alignItems: 'center', minHeight: { md: 470, lg: 500 },
        p: { xs: 3, sm: 4.5, md: '48px 0 56px 56px', lg: '56px 0 56px 64px' } }}>
      <Dot size={90} color="#ffd27a" sx={{ right: 40, top: 30, display: { xs: 'none', md: 'block' } }} />
      <Dot size={38} color={brand.secondary.main} sx={{ left: { md: '47%' }, right: { xs: 24, md: 'auto' }, top: { xs: 24, md: 44 } }} />
      <Dot size={24} color={brand.primary.main} sx={{ right: 30, bottom: 60, display: { xs: 'none', md: 'block' } }} />

      <Box key={`words-${slide.id}`} sx={{ position: 'relative', zIndex: 2, minWidth: 0, maxWidth: 560, animation: `fadeUp .7s ${ease} both` }}>
        <Box component="span" sx={{ ...pill, bgcolor: '#fff', color: 'secondary.dark', fontSize: '.88rem', px: 2, py: 1, boxShadow: `0 4px 14px rgba(${brand.rgb.secondary},.15)`, '& svg': { fontSize: 18 } }}>
          <WbSunnyOutlinedIcon />{slide.badge || `${season.name} season is here`}
        </Box>
        <Typography component="h1" sx={{ ...display, fontSize: 'clamp(2.3rem, 1.1rem + 3.4vw, 3.9rem)', lineHeight: 1.08, mt: { xs: 2.25, md: 2.75 }, mb: 2, overflowWrap: 'anywhere' }}>
          {first}{second && <><br /><Box component="span" sx={{ color: 'primary.main' }}>{second}</Box></>}
        </Typography>
        {slide.text && <Typography sx={{ fontSize: { xs: '1rem', md: '1.12rem' }, color: 'text.secondary', lineHeight: 1.6, maxWidth: 440 }}>{slide.text}</Typography>}
        <Stack direction="row" sx={{ flexWrap: 'wrap', gap: 1.5, mt: { xs: 3, md: 3.75 } }}>
          <Button {...linkProps(slide.button_link || '/shop')} variant="contained" endIcon={<ArrowForwardIcon />} sx={greenButton}>{slide.button_text || 'Shop now'}</Button>
          {slide.button2_text
            ? <Button {...linkProps(slide.button2_link || '/shop')} sx={whiteButton}>{slide.button2_text}</Button>
            : <Button component={RouterLink} to={seedsLink} sx={whiteButton}>Seeds for this season</Button>}
        </Stack>
        <Stack direction="row" sx={{ flexWrap: 'wrap', columnGap: 2.75, rowGap: 1, mt: { xs: 3, md: 3.5 } }}>
          {points.map((point) => (
            <Stack key={point} direction="row" spacing={0.75} sx={{ alignItems: 'center', fontWeight: 700, fontSize: '.92rem', color: 'text.primary' }}>
              <CheckIcon sx={{ fontSize: 19, color: 'primary.main', strokeWidth: 1.2, stroke: 'currentColor' }} /><span>{point}</span>
            </Stack>
          ))}
        </Stack>
      </Box>

      {/* The photo in its blob, with the little cards on it */}
      <Box sx={{ position: 'relative', alignSelf: 'stretch', minHeight: { xs: 0, md: 360 }, mt: { xs: 3.5, md: 0 } }}>
        <Box key={image || 'none'} data-hero-photo
          sx={{ position: { xs: 'relative', md: 'absolute' }, right: { md: 28, lg: '7%' }, top: { md: '50%' }, transform: { md: 'translateY(-50%)' },
            width: { xs: '100%', md: 400, lg: 'min(82%, 530px)' }, maxWidth: { md: 'calc(100% - 40px)' }, aspectRatio: { xs: '6 / 5', md: '50 / 42' },
            borderRadius: BLOB, overflow: 'hidden', bgcolor: brand.track, boxShadow: `0 30px 60px rgba(${brand.rgb.primaryDark},.2)`, animation: `fadeIn .9s ${ease} both` }}>
          {image
            ? <Box component="img" {...photoProps(image, 'blob', { priority: true })} alt="" sx={fillImg} />
            : <Box sx={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', color: 'primary.main', '& svg': { fontSize: 120 } }}><GrassOutlinedIcon /></Box>}
        </Box>
        <FloatCard sx={{ right: 32, top: 4 }}>
          <Box sx={{ width: 40, height: 40, borderRadius: '50%', bgcolor: brand.mint, color: 'primary.main', display: 'grid', placeItems: 'center', flexShrink: 0 }}><LocalShippingOutlinedIcon sx={{ fontSize: 22 }} /></Box>
          <Box>
            <Typography sx={{ fontWeight: 800, fontSize: '.95rem', lineHeight: 1.3 }}>Delivered to your door</Typography>
            <Typography sx={{ color: 'text.secondary', fontSize: '.82rem', fontWeight: 600 }}>{settings.free_delivery_all ? 'Free on every order' : freeOver ? `Free over ${freeOver}` : 'Packed with care'}</Typography>
          </Box>
        </FloatCard>
        {spot && (
          <FloatCard to={`/product/${spot.slug}`} sx={{ left: -36, bottom: 0, maxWidth: 290 }}>
            <Box component="img" {...photoProps(spot.image, 'thumb')} alt="" sx={{ width: 56, height: 56, borderRadius: '14px', objectFit: 'cover', flexShrink: 0 }} />
            <Box sx={{ minWidth: 0 }}>
              <Typography noWrap sx={{ fontWeight: 800, fontSize: '.95rem', lineHeight: 1.3 }}>{spot.name}</Typography>
              <Typography sx={{ color: 'primary.main', fontWeight: 800 }}>{fromPrice(spot) ? 'From ' : ''}{money(spot.price).replace(/\.00$/, '')}</Typography>
            </Box>
          </FloatCard>
        )}
      </Box>

      {slides.length > 1 && (
        <Stack direction="row" spacing={1} role="tablist" aria-label="Choose a slide" sx={{ position: 'absolute', zIndex: 3, left: { xs: 24, sm: 36, md: 56, lg: 64 }, bottom: { xs: 16, md: 24 } }}>
          {slides.map((s, i) => (
            <Box key={s.id} component="button" type="button" role="tab" aria-selected={i === index} aria-label={`Slide ${i + 1}`} onClick={() => setIndex(i)}
              sx={{ width: i === index ? 26 : 10, height: 10, p: 0, border: 0, borderRadius: 99, cursor: 'pointer', bgcolor: i === index ? 'primary.main' : `rgba(${brand.rgb.primary},.25)`, transition: `width .3s ${ease}, background-color .3s` }} />
          ))}
        </Stack>
      )}
    </Box>
  );
}

// ---- What are you looking for: a soft card for each of seeds, tools and chemicals, then any
// other category of the shop ----
function Supplies({ categories, photoOf }) {
  const matched = SUPPLIES.map((s) => categoryFor(categories, s.words)).filter(Boolean);
  const others = categories.filter((c) => !flat([c]).some((x) => matched.includes(x)));
  return (
    <Box component="section" data-supplies>
      <SunnyTitle title="What are you looking for?" center />
      <Box sx={{ display: 'grid', gap: { xs: 2, md: 2.75 }, gridTemplateColumns: { xs: '1fr', md: 'repeat(3, minmax(0, 1fr))' } }}>
        {SUPPLIES.map((s, i) => {
          const category = categoryFor(categories, s.words);
          const image = category ? photoOf(category.slug) : null;
          const Icon = s.icon;
          return (
            <Reveal key={s.key} delay={i * 80}>
              <Box component={RouterLink} to={supplyLink(categories, s)} data-supply={s.key}
                sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 2, height: '100%', minHeight: { md: 230 }, p: { xs: 2.75, md: 3, lg: 3.75 },
                  bgcolor: SUPPLY_TONES[i], borderRadius: '30px', overflow: 'hidden', color: 'text.primary', textDecoration: 'none', transition: `transform .3s ${ease}, box-shadow .3s`,
                  '&:hover': { transform: 'translateY(-4px)', boxShadow: `0 16px 36px rgba(${brand.rgb.shadow},.1)` }, '&:hover .supply-photo': { transform: 'scale(1.05)' }, '&:hover .supply-go svg': { transform: 'translateX(3px)' } }}>
                <Box sx={{ minWidth: 0 }}>
                  <Typography component="h3" sx={{ ...display, fontSize: { xs: '1.5rem', md: '1.75rem' }, lineHeight: 1.2 }}>{s.title}</Typography>
                  <Typography sx={{ color: 'text.secondary', fontSize: '.95rem', lineHeight: 1.5, maxWidth: 200, mt: 0.75, mb: 2.25 }}>{s.text}</Typography>
                  <Box component="span" className="supply-go" sx={{ ...pill, bgcolor: '#fff', color: 'primary.dark', fontSize: '.88rem', px: 2, py: 1, '& svg': { fontSize: 17, transition: 'transform .25s' } }}>
                    Explore<ArrowForwardIcon />
                  </Box>
                </Box>
                <Box sx={{ position: 'relative', width: { xs: 112, sm: 140, md: 118, lg: 170 }, aspectRatio: '1', flexShrink: 0, borderRadius: '50%', overflow: 'hidden', border: '8px solid rgba(255,255,255,.8)', bgcolor: '#fff' }}>
                  {image
                    ? <Box component="img" {...photoProps(image, 'tile')} alt="" className="supply-photo" sx={{ ...fillImg, transition: `transform .7s ${ease}` }} />
                    : <Box sx={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', color: brand.categoryTones[i][2], '& svg': { fontSize: { xs: 46, lg: 64 } } }}><Icon /></Box>}
                </Box>
              </Box>
            </Reveal>
          );
        })}
      </Box>
      {others.length > 0 && (
        <Stack direction="row" data-other-categories sx={{ flexWrap: 'wrap', justifyContent: 'center', alignItems: 'center', gap: 1.25, mt: { xs: 2.5, md: 3.5 } }}>
          <Typography sx={{ color: 'text.secondary', fontWeight: 700, mr: 0.5 }}>Also in the shop:</Typography>
          {others.map((c) => (
            <Box key={c.id} component={RouterLink} to={`/shop?category=${c.slug}`}
              sx={{ ...pill, px: 2.25, py: 1, bgcolor: brand.field, color: 'text.primary', textDecoration: 'none', fontSize: '.95rem', transition: 'background-color .2s, color .2s', '&:hover': { bgcolor: brand.mint, color: 'primary.dark' } }}>
              {c.name}
            </Box>
          ))}
        </Stack>
      )}
    </Box>
  );
}

// ---- A row of products ----
function Products({ title, products, failed, columns = 5 }) {
  return (
    <Box component="section">
      <SunnyTitle title={title} action={{ to: '/shop', label: 'See all' }} />
      {failed && <ErrorAlert>Could not load products.</ErrorAlert>}
      {!products && !failed && <ProductGridSkeleton count={columns} columns={columns} />}
      {products && products.length === 0 && <Typography color="text.secondary">New products are on their way. Check back soon.</Typography>}
      {products && products.length > 0 && <ProductGrid products={wholeRows(products, columns)} columns={columns} />}
    </Box>
  );
}

// ---- What to sow now: the season, its crops and seeds, on a warm cream panel ----
function SowNow({ categories }) {
  const season = seasonNow();
  const seeds = categoryFor(categories, SUPPLIES[0].words);
  const [products, setProducts] = useState(null);
  useEffect(() => {
    if (!seeds) return undefined;
    let live = true;
    listProducts({ category: seeds.slug, limit: 5 }).then((list) => { if (live) setProducts(list); }).catch(() => { if (live) setProducts([]); });
    return () => { live = false; };
  }, [seeds && seeds.slug]);
  return (
    <Box component="section" data-sow-now={season.name}>
      <Reveal>
        <Box sx={{ position: 'relative', overflow: 'hidden', bgcolor: brand.sun, borderRadius: { xs: '28px', md: '32px' }, p: { xs: 3, sm: 4, md: 6 } }}>
          <Dot size={160} color="#ffe2b0" sx={{ right: -40, top: -50 }} />
          <Dot size={26} color={brand.primary.main} sx={{ right: 140, bottom: 34, display: { xs: 'none', md: 'block' } }} />
          <Box sx={{ position: 'relative', display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1.15fr' }, gap: { xs: 3, md: 6 }, alignItems: 'center' }}>
            <Box>
              <Box component="span" sx={{ ...pill, bgcolor: '#fff', color: 'secondary.dark', fontSize: '.88rem', px: 2, py: 1, '& svg': { fontSize: 18 } }}><WbSunnyOutlinedIcon />What to sow now</Box>
              <Typography component="h2" sx={{ ...display, fontSize: { xs: '2rem', md: '2.8rem' }, lineHeight: 1.1, mt: 2.25 }}>{season.name} season</Typography>
              <Typography sx={{ color: 'secondary.dark', fontWeight: 800, fontSize: { xs: '1rem', md: '1.1rem' }, mt: 0.75 }}>{season.when}</Typography>
              <Typography sx={{ color: 'text.secondary', lineHeight: 1.65, maxWidth: 440, mt: 1.5 }}>{season.note} Here is what growers sow now; tap a crop to find its seeds.</Typography>
            </Box>
            <Box>
              <Stack direction="row" sx={{ flexWrap: 'wrap', gap: 1.25, mb: 3.5 }}>
                {season.crops.map((crop) => (
                  <Box key={crop} component={RouterLink} to={`/shop?q=${encodeURIComponent(crop)}`} data-crop={crop}
                    sx={{ ...pill, px: 2.25, py: 1.1, bgcolor: '#fff', color: 'text.primary', textDecoration: 'none', fontSize: '.95rem', boxShadow: `0 4px 12px rgba(${brand.rgb.shadow},.06)`,
                      transition: 'background-color .2s, color .2s, transform .2s', '&:hover': { bgcolor: 'primary.main', color: '#fff', transform: 'translateY(-2px)' } }}>
                    {crop}
                  </Box>
                ))}
              </Stack>
              <Button component={RouterLink} to={supplyLink(categories, SUPPLIES[0])} variant="contained" endIcon={<ArrowForwardIcon />} sx={greenButton}>Shop seeds</Button>
            </Box>
          </Box>
        </Box>
      </Reveal>
      {seeds && !products && <Box sx={{ mt: 3 }}><ProductGridSkeleton count={5} columns={5} /></Box>}
      {products && products.length > 0 && <Box sx={{ mt: 3 }}><ProductGrid products={products.slice(0, 5)} columns={Math.max(4, Math.min(5, products.length))} /></Box>}
    </Box>
  );
}

// ---- An orange band: ask for advice before buying ----
function AdviceBand({ settings }) {
  return (
    <Box component="section" data-advice-band
      sx={{ position: 'relative', overflow: 'hidden', color: '#fff', borderRadius: { xs: '28px', md: '32px' }, px: { xs: 3, sm: 4, md: 8 }, py: { xs: 3.5, md: 5 },
        background: `linear-gradient(110deg, ${brand.secondary.dark} 0%, ${brand.secondary.main} 55%, ${brand.secondary.light} 100%)`,
        display: 'flex', alignItems: { md: 'center' }, justifyContent: 'space-between', flexDirection: { xs: 'column', md: 'row' }, gap: 3 }}>
      <Dot size={140} color="rgba(255,255,255,.14)" sx={{ left: -30, top: -40 }} />
      <Dot size={70} color="rgba(255,255,255,.14)" sx={{ right: 220, bottom: -30 }} />
      <Box sx={{ position: 'relative' }}>
        <Typography component="h2" sx={{ ...display, fontSize: { xs: '1.7rem', md: '2.35rem' }, lineHeight: 1.15 }}>Not sure what your crop needs?</Typography>
        <Typography sx={{ mt: 0.75, fontWeight: 700, fontSize: { xs: '1rem', md: '1.15rem' }, opacity: 0.95 }}>Send us a photo of the problem and we will suggest the right seed, tool or treatment.</Typography>
      </Box>
      <Button {...chatProps(settings)} startIcon={whatsappNumber(settings) ? <WhatsAppIcon /> : <ChatBubbleOutlineIcon />}
        sx={{ position: 'relative', flexShrink: 0, alignSelf: { xs: 'flex-start', md: 'center' }, minHeight: 54, px: 3.5, borderRadius: 99, bgcolor: '#fff', color: 'secondary.dark', fontWeight: 800, fontSize: '1.05rem',
          boxShadow: '0 10px 24px rgba(160,70,0,.22)', '&:hover': { bgcolor: '#fff8f0', boxShadow: '0 12px 28px rgba(160,70,0,.28)' } }}>Chat with us</Button>
    </Box>
  );
}

export default function HomeSunny() {
  const { settings, banners } = useSelector((state) => state.store);
  const categories = useCategoryTree();
  const featured = useLoad(fetchFeatured, (state) => state.products.featured);
  const latest = useLoad(fetchLatest, (state) => state.products.latest);
  const withPhotos = useProductPhotos();

  const hasFeatured = !!(featured.data && featured.data.length);
  const picked = hasFeatured ? featured.data : latest.data;
  const failed = !picked && !!(featured.error || latest.error);
  const newest = hasFeatured && latest.data ? latest.data.filter((p) => !featured.data.some((f) => f.id === p.id)) : [];

  // A category's picture is a photo of one of its products (featured ones first)
  const ordered = [...withPhotos].sort((a, b) => (b.featured || 0) - (a.featured || 0));
  const photoOf = (slug) => { const p = ordered.find((x) => slugsOf(x).includes(slug)); return p ? p.image : null; };
  const allPhotos = [...new Set(ordered.map((p) => p.image))];
  // The product on the banner's little card: a favourite with a photo that is in stock
  const spot = (picked || []).find((p) => p.image && p.stock > 0) || ordered.find((p) => p.stock > 0);

  return (
    <Stack spacing={{ xs: 6, md: 8 }} useFlexGap data-home="sunny" sx={{ mt: { xs: -0.5, md: -1.5 } }}>
      <SunnyHero banners={banners} settings={settings} photos={allPhotos.slice(0, 3)} spot={spot} seedsLink={supplyLink(categories, SUPPLIES[0])} />
      <Supplies categories={categories} photoOf={photoOf} />
      <Products title={hasFeatured ? 'Farmers’ favourites' : 'New arrivals'} products={picked} failed={failed} />
      <SowNow categories={categories} />
      <AdviceBand settings={settings} />
      {newest.length > 0 && <Products title="New arrivals" products={newest} />}
      <LovedBy />
    </Stack>
  );
}
