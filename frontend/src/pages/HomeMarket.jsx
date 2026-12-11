// The Agro shop's home page in its market look (brand.js style 'market', a farm-supply store): a
// large banner with two offer tiles beside it, every category as a photo tile, bestsellers with a
// tab per category, what to sow this season, a band to ask for advice, new arrivals and buyers'
// reviews. Finished banner designs (Admin › Home banners) are shown whole, as on Kurinji Roots'.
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
import ScienceOutlinedIcon from '@mui/icons-material/ScienceOutlined';
import WhatsAppIcon from '@mui/icons-material/WhatsApp';
import { useCategoryTree, useLoad, useMoney } from '../hooks.js';
import { fetchFeatured, fetchLatest } from '../slices/productSlice.js';
import { listProducts } from '../services/productService.js';
import { fallbackBanner } from '../components/HomeBanner.jsx';
import { ProductGrid, ProductGridSkeleton } from '../components/ProductCard.jsx';
import { chatProps, whatsappNumber } from '../components/WhatsAppButton.jsx';
import LovedBy from '../components/LovedBy.jsx';
import { Reveal } from '../components/motion.jsx';
import { ErrorAlert } from '../components/ui.jsx';
import { condensed, MarketTitle } from '../components/market.jsx';
import { ease } from '../theme.js';
import { brand } from '../brand.js';
import { Hero, pointsOf, shownWhole, useProductPhotos } from './Home.jsx';

const AUTOPLAY_MS = 6500;
const linkProps = (link) => (link.startsWith('/') ? { component: RouterLink, to: link } : { component: 'a', href: link, rel: 'noopener' });
const photo = (name) => `/uploads/${name}`;
const fillImg = { position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', display: 'block' };
const flat = (categories) => categories.flatMap((c) => [c, ...c.children]);
// The slugs a product counts under: its category and the ones above it
const slugsOf = (p) => [p.top_category_slug, p.parent_category_slug, p.category_slug];
// As many products as fill whole rows of `columns` (two rows at most), so no row ends half empty
const wholeRows = (list, columns) => list.slice(0, list.length >= columns ? Math.min(2, Math.floor(list.length / columns)) * columns : list.length);

// What the shop supplies. A category whose name has one of `words` is that kind; the shop shows a
// search for the kind when it has no such category yet.
const SUPPLIES = [
  { key: 'seeds', title: 'Seeds', search: 'seed', icon: GrassOutlinedIcon, words: /seed/, eyebrow: 'For every season' },
  { key: 'tools', title: 'Tools', search: 'tool', icon: ConstructionOutlinedIcon, words: /tool|equipment|implement|sprayer/, eyebrow: 'Built for the field' },
  { key: 'chemicals', title: 'Chemicals', search: 'chemical', icon: ScienceOutlinedIcon, words: /chemical|protection|pesticide|insecticide|fungicide|herbicide|fertili[sz]er|nutrition/, eyebrow: 'Crop protection & nutrition' },
];
const categoryFor = (categories, words) => flat(categories).find((c) => words.test(c.slug) || words.test(c.name.toLowerCase()));
const supplyLink = (categories, s) => {
  const category = categoryFor(categories, s.words);
  return category ? `/shop?category=${category.slug}` : `/shop?q=${encodeURIComponent(s.search)}`;
};

// ---- The banner: the slide on a photo darkened to green at the left, two offer tiles beside it ----
function MarketHero({ banners, settings, photos, tiles }) {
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
  const points = pointsOf(slide);
  const image = slide.image || photos[0];
  return (
    <Box component="section" aria-label="Highlights" data-hero="market"
      sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'minmax(0, 1fr) 340px', lg: 'minmax(0, 1fr) 390px' }, gap: { xs: 1.5, md: 2 } }}>
      <Box aria-roledescription={slides.length > 1 ? 'carousel' : undefined} onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}
        sx={{ position: 'relative', minHeight: { xs: 360, md: 440 }, overflow: 'hidden', borderRadius: 1, color: '#fff', background: brand.banner, display: 'flex', alignItems: 'center' }}>
        {image && <Box key={image} component="img" src={photo(image)} alt="" sx={{ ...fillImg, animation: `fadeIn .9s ${ease} both` }} />}
        <Box aria-hidden sx={{ position: 'absolute', inset: 0,
          background: { xs: `linear-gradient(180deg, rgba(${brand.rgb.overlay},.55), rgba(${brand.rgb.overlay},.9))`, sm: `linear-gradient(90deg, rgba(${brand.rgb.overlay},.94) 0%, rgba(${brand.rgb.overlay},.62) 55%, rgba(${brand.rgb.overlay},.05) 85%)` } }} />
        <Box key={`words-${slide.id}`} sx={{ position: 'relative', p: { xs: 3, sm: 4.5, md: 6 }, pb: { xs: 5.5, md: 7 }, maxWidth: 620, minWidth: 0, animation: `fadeUp .7s ${ease} both` }}>
          {slide.badge && <Box component="span" sx={{ display: 'inline-block', bgcolor: 'secondary.main', color: 'secondary.contrastText', ...condensed, fontSize: '.92rem', px: 1.5, py: 0.4, mb: 2 }}>{slide.badge}</Box>}
          <Typography component="h1" sx={{ ...condensed, fontWeight: 800, fontSize: 'clamp(2.3rem, 1.5rem + 3vw, 4.1rem)', lineHeight: 0.98, letterSpacing: '.01em', mb: 2, overflowWrap: 'anywhere' }}>
            {slide.title || settings.store_name}
          </Typography>
          {slide.text && <Typography sx={{ fontSize: { xs: '1rem', md: '1.15rem' }, color: 'rgba(255,255,255,.88)', lineHeight: 1.55, maxWidth: 470 }}>{slide.text}</Typography>}
          {points.length > 0 && (
            <Stack spacing={0.75} sx={{ mt: 2 }}>
              {points.map((point) => (
                <Stack key={point} direction="row" spacing={1} sx={{ alignItems: 'center' }}>
                  <CheckIcon sx={{ fontSize: 20, color: 'secondary.main' }} /><Typography>{point}</Typography>
                </Stack>
              ))}
            </Stack>
          )}
          <Stack direction="row" sx={{ flexWrap: 'wrap', gap: 1.5, mt: 3.5 }}>
            {slide.button_text && (
              <Button {...linkProps(slide.button_link || '/shop')} variant="contained" color="secondary" size="large" endIcon={<ArrowForwardIcon />}
                sx={{ px: 3.5, py: 1.3, fontSize: '1.12rem', backgroundImage: 'none', '&:hover': { bgcolor: 'secondary.light', boxShadow: 'none' } }}>{slide.button_text}</Button>
            )}
            {slide.button2_text && (
              <Button {...linkProps(slide.button2_link || '/shop')} variant="outlined" size="large"
                sx={{ px: 3.5, py: 1.3, fontSize: '1.12rem', color: '#fff', borderColor: 'rgba(255,255,255,.6)', '&:hover': { borderColor: '#fff', bgcolor: 'rgba(255,255,255,.08)' } }}>{slide.button2_text}</Button>
            )}
          </Stack>
        </Box>
        {slides.length > 1 && (
          <Stack direction="row" spacing={1} role="tablist" aria-label="Choose a slide" sx={{ position: 'absolute', left: { xs: 24, sm: 36, md: 48 }, bottom: 22 }}>
            {slides.map((s, i) => (
              <Box key={s.id} component="button" type="button" role="tab" aria-selected={i === index} aria-label={`Slide ${i + 1}`} onClick={() => setIndex(i)}
                sx={{ width: 30, height: 4, p: 0, border: 0, cursor: 'pointer', bgcolor: i === index ? 'secondary.main' : 'rgba(255,255,255,.45)', transition: 'background-color .3s' }} />
            ))}
          </Stack>
        )}
      </Box>

      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr 1fr', md: '1fr' }, gridTemplateRows: { md: '1fr 1fr' }, gap: { xs: 1.5, md: 2 } }}>
        {tiles.map((tile, i) => <OfferTile key={tile.key} tile={tile} tone={i ? brand.categoryTones[1] : brand.categoryTones[0]} />)}
      </Box>
    </Box>
  );
}

// A tile beside the banner: one of the things the shop supplies, its lowest price, and a photo
function OfferTile({ tile, tone }) {
  const [bg, , accent] = tone;
  const Icon = tile.icon;
  return (
    <Box component={RouterLink} to={tile.to} data-offer-tile={tile.key}
      sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 2, p: { xs: 2, md: 2.75 }, bgcolor: bg, color: 'text.primary', textDecoration: 'none', borderRadius: 1, overflow: 'hidden', minWidth: 0,
        '&:hover img': { transform: 'scale(1.06)' }, '&:hover .tile-go': { borderBottomColor: accent } }}>
      <Box sx={{ minWidth: 0 }}>
        <Typography sx={{ ...condensed, fontSize: { xs: '.78rem', md: '.9rem' }, color: accent, lineHeight: 1.2 }}>{tile.from ? `${tile.title} from` : tile.eyebrow}</Typography>
        <Typography sx={{ ...condensed, fontWeight: 800, fontSize: { xs: '1.7rem', md: '2.3rem' }, lineHeight: 1, my: { xs: 0.75, md: 1 }, letterSpacing: '.01em' }}>{tile.from || tile.title}</Typography>
        <Box component="span" className="tile-go" sx={{ fontWeight: 700, fontSize: '.88rem', color: 'primary.dark', borderBottom: '2px solid', borderBottomColor: 'secondary.main', pb: '2px', transition: 'border-color .2s' }}>Shop {tile.title.toLowerCase()}</Box>
      </Box>
      <Box sx={{ position: 'relative', width: { xs: 0, sm: 110, md: 140 }, aspectRatio: '1', flexShrink: 0, overflow: 'hidden', borderRadius: 1, display: { xs: 'none', sm: 'block' }, bgcolor: 'rgba(255,255,255,.6)' }}>
        {tile.image
          ? <Box component="img" src={photo(tile.image)} alt="" loading="lazy" sx={{ ...fillImg, transition: `transform .7s ${ease}` }} />
          : <Box sx={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', color: accent, '& svg': { fontSize: 56 } }}><Icon /></Box>}
      </Box>
    </Box>
  );
}

// ---- Every category and the groups inside it as photo tiles; then any of seeds, tools and
// chemicals the shop has no category for yet, as a search ----
function CategoryStrip({ categories, photoOf }) {
  const tiles = flat(categories).map((c) => ({ key: c.id, name: c.name, to: `/shop?category=${c.slug}`, image: photoOf(c.slug) }));
  SUPPLIES.filter((s) => !categoryFor(categories, s.words)).forEach((s) => tiles.push({ key: s.key, name: s.title, to: supplyLink(categories, s), icon: s.icon }));
  const shown = tiles.slice(0, 12);
  const columns = Math.max(4, Math.min(6, shown.length));
  return (
    <Box component="section" data-category-strip>
      <MarketTitle title="Shop by category" action={{ to: '/categories', label: 'View all' }} />
      <Box sx={{ display: 'grid', gap: { xs: 1.25, md: 1.75 }, gridTemplateColumns: { xs: 'repeat(3, minmax(0, 1fr))', sm: 'repeat(4, minmax(0, 1fr))', md: `repeat(${columns}, minmax(0, 1fr))` } }}>
        {shown.map((t, i) => {
          const [bg, , accent] = brand.categoryTones[i % brand.categoryTones.length];
          const Icon = t.icon || GrassOutlinedIcon;
          return (
            <Reveal key={t.key} delay={(i % 6) * 50}>
              <Box component={RouterLink} to={t.to} data-category-tile={t.name}
                sx={{ display: 'block', height: '100%', bgcolor: 'background.paper', border: 1, borderColor: 'divider', borderRadius: 1, overflow: 'hidden', textDecoration: 'none', color: 'text.primary',
                  transition: 'border-color .2s, box-shadow .25s', '&:hover': { borderColor: 'primary.main', boxShadow: `0 10px 24px rgba(${brand.rgb.shadow},.1)` }, '&:hover img': { transform: 'scale(1.06)' } }}>
                <Box sx={{ position: 'relative', aspectRatio: '1', overflow: 'hidden', bgcolor: t.image ? brand.photoBg : bg }}>
                  {t.image
                    ? <Box component="img" src={photo(t.image)} alt="" loading="lazy" sx={{ ...fillImg, transition: `transform .7s ${ease}` }} />
                    : <Box sx={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', color: accent, '& svg': { fontSize: { xs: 40, md: 56 } } }}><Icon /></Box>}
                </Box>
                <Typography sx={{ textAlign: 'center', fontWeight: 700, fontSize: { xs: '.85rem', md: '1rem' }, px: 1, py: { xs: 1, md: 1.4 }, overflowWrap: 'anywhere' }}>{t.name}</Typography>
              </Box>
            </Reveal>
          );
        })}
      </Box>
    </Box>
  );
}

// ---- A row of products, with a tab for each category they are in ----
function Products({ title, products, failed, categories, columns = 5 }) {
  const [tab, setTab] = useState('all');
  const names = Object.fromEntries(categories.map((c) => [c.slug, c.name]));
  const tabs = products ? [...new Set(products.map((p) => p.top_category_slug).filter((slug) => names[slug]))] : [];
  const list = products && tab !== 'all' ? products.filter((p) => p.top_category_slug === tab) : products;
  const tabSx = (on) => ({ px: { xs: 1.25, md: 2 }, py: 0.75, border: 1, borderColor: on ? 'primary.main' : brand.lineStrong, bgcolor: on ? 'primary.main' : 'background.paper', color: on ? '#fff' : 'text.primary',
    fontFamily: brand.fonts.body, fontWeight: 600, fontSize: '.9rem', cursor: 'pointer', borderRadius: 1, transition: 'background-color .2s, color .2s, border-color .2s', '&:hover': { borderColor: 'primary.main' } });
  return (
    <Box component="section">
      <MarketTitle title={title} action={tabs.length > 1 ? null : { to: '/shop', label: 'View all' }}>
        {tabs.length > 1 && (
          <Stack direction="row" role="tablist" aria-label={`${title} by category`} sx={{ gap: 0.75, flexWrap: 'wrap' }}>
            {['all', ...tabs].map((slug) => (
              <Box key={slug} component="button" type="button" role="tab" aria-selected={tab === slug} onClick={() => setTab(slug)} sx={tabSx(tab === slug)}>
                {slug === 'all' ? 'All' : names[slug]}
              </Box>
            ))}
          </Stack>
        )}
      </MarketTitle>
      {failed && <ErrorAlert>Could not load products.</ErrorAlert>}
      {!products && !failed && <ProductGridSkeleton count={columns} columns={columns} />}
      {products && products.length === 0 && <Typography color="text.secondary">New products are on their way. Check back soon.</Typography>}
      {list && list.length > 0 && <ProductGrid key={tab} products={wholeRows(list, columns)} columns={columns} />}
    </Box>
  );
}

// ---- What to sow now: the Indian growing season this month is in, its crops, and seeds ----
// Months count from 0 (January)
const SEASONS = [
  { name: 'Kharif', months: [5, 6, 7, 8], when: 'June – September', note: 'Sown with the monsoon rains and harvested in autumn.',
    crops: ['Paddy', 'Maize', 'Cotton', 'Groundnut', 'Chilli', 'Okra', 'Brinjal'] },
  { name: 'Rabi', months: [9, 10, 11, 0, 1], when: 'October – February', note: 'Sown as the weather cools and harvested in spring.',
    crops: ['Wheat', 'Mustard', 'Chickpea', 'Peas', 'Onion', 'Garlic', 'Carrot', 'Cabbage', 'Tomato'] },
  { name: 'Zaid', months: [2, 3, 4], when: 'March – May', note: 'Quick summer crops grown between the two main seasons.',
    crops: ['Cucumber', 'Watermelon', 'Muskmelon', 'Bitter gourd', 'Pumpkin', 'Ridge gourd'] },
];

function SowNow({ categories }) {
  const season = SEASONS.find((s) => s.months.includes(new Date().getMonth()));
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
        <Box sx={{ position: 'relative', overflow: 'hidden', color: '#fff', borderRadius: 1, p: { xs: 3, md: 5 },
          background: `linear-gradient(110deg, ${brand.deepest} 0%, ${brand.primary.dark} 55%, ${brand.primary.mid} 100%)` }}>
          <Box sx={{ position: 'relative', display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1.15fr' }, gap: { xs: 3, md: 6 }, alignItems: 'center' }}>
            <Box>
              <Box component="span" sx={{ display: 'inline-block', bgcolor: 'secondary.main', color: 'secondary.contrastText', ...condensed, fontSize: '.88rem', px: 1.25, py: 0.3 }}>What to sow now</Box>
              <Typography component="h2" sx={{ ...condensed, fontWeight: 800, fontSize: { xs: '2.3rem', md: '3.2rem' }, lineHeight: 1, mt: 1.75 }}>{season.name} season</Typography>
              <Typography sx={{ ...condensed, color: 'secondary.main', fontSize: { xs: '1rem', md: '1.15rem' }, mt: 0.75 }}>{season.when}</Typography>
              <Typography sx={{ color: 'rgba(255,255,255,.82)', lineHeight: 1.65, maxWidth: 440, mt: 1.75 }}>{season.note} Here is what growers sow now; tap a crop to find its seeds.</Typography>
            </Box>
            <Box>
              <Stack direction="row" sx={{ flexWrap: 'wrap', gap: 1, mb: 3 }}>
                {season.crops.map((crop) => (
                  <Box key={crop} component={RouterLink} to={`/shop?q=${encodeURIComponent(crop)}`} data-crop={crop}
                    sx={{ px: 1.75, py: 0.8, color: '#fff', textDecoration: 'none', border: '1px solid rgba(255,255,255,.4)', borderRadius: 1, fontWeight: 600, fontSize: '.95rem',
                      transition: 'background-color .2s, color .2s, border-color .2s', '&:hover': { bgcolor: 'secondary.main', borderColor: 'secondary.main', color: 'secondary.contrastText' } }}>
                    {crop}
                  </Box>
                ))}
              </Stack>
              <Button component={RouterLink} to={supplyLink(categories, SUPPLIES[0])} variant="contained" color="secondary" size="large" endIcon={<ArrowForwardIcon />}
                sx={{ px: 3.5, fontSize: '1.08rem', backgroundImage: 'none', '&:hover': { bgcolor: 'secondary.light', boxShadow: 'none' } }}>Shop seeds</Button>
            </Box>
          </Box>
        </Box>
      </Reveal>
      {seeds && !products && <Box sx={{ mt: 2.5 }}><ProductGridSkeleton count={5} columns={5} /></Box>}
      {products && products.length > 0 && <Box sx={{ mt: 2.5 }}><ProductGrid products={products.slice(0, 5)} columns={Math.max(4, Math.min(5, products.length))} /></Box>}
    </Box>
  );
}

// ---- A yellow band: ask for advice before buying ----
function AdviceBand({ settings }) {
  return (
    <Box component="section" data-advice-band
      sx={{ bgcolor: 'secondary.main', color: 'secondary.contrastText', borderRadius: 1, px: { xs: 3, md: 5 }, py: { xs: 3, md: 4 },
        display: 'flex', alignItems: { md: 'center' }, justifyContent: 'space-between', flexDirection: { xs: 'column', md: 'row' }, gap: 2.5 }}>
      <Box>
        <Typography component="h2" sx={{ ...condensed, fontWeight: 800, fontSize: { xs: '1.7rem', md: '2.2rem' }, lineHeight: 1.05 }}>Not sure what your crop needs?</Typography>
        <Typography sx={{ mt: 0.75, fontSize: { md: '1.08rem' } }}>Send us a photo of the problem and we will suggest the right seed, tool or treatment.</Typography>
      </Box>
      <Button {...chatProps(settings)} variant="contained" size="large" startIcon={whatsappNumber(settings) ? <WhatsAppIcon /> : <ChatBubbleOutlineIcon />}
        sx={{ flexShrink: 0, px: 3.5, py: 1.3, fontSize: '1.1rem', alignSelf: { xs: 'flex-start', md: 'center' } }}>Chat with us</Button>
    </Box>
  );
}

export default function HomeMarket() {
  const { settings, banners } = useSelector((state) => state.store);
  const categories = useCategoryTree();
  const money = useMoney();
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

  // The tiles beside the banner: tools and chemicals, each from its lowest price when the shop has it
  const tiles = SUPPLIES.slice(1).map((s) => {
    const category = categoryFor(categories, s.words);
    const inIt = category ? withPhotos.filter((p) => slugsOf(p).includes(category.slug)) : [];
    const lowest = inIt.length ? Math.min(...inIt.map((p) => Number(p.price) || 0)) : 0;
    return { ...s, to: supplyLink(categories, s), image: inIt.length ? inIt[0].image : null, from: lowest > 0 ? money(lowest).replace(/\.00$/, '') : '' };
  });

  return (
    <Stack spacing={{ xs: 5, md: 6.5 }} useFlexGap data-home="market" sx={{ mt: { xs: -0.5, md: -1.5 } }}>
      <MarketHero banners={banners} settings={settings} photos={allPhotos.slice(0, 3)} tiles={tiles} />
      <CategoryStrip categories={categories} photoOf={photoOf} />
      <Products title={hasFeatured ? 'Best sellers' : 'New arrivals'} products={picked} failed={failed} categories={categories} />
      <SowNow categories={categories} />
      <AdviceBand settings={settings} />
      {newest.length > 0 && <Products title="New arrivals" products={newest} categories={categories} />}
      <LovedBy />
    </Stack>
  );
}
