// The Agro shop's home page in its earthy look (brand.js style 'earthy'): a banner with photos cut
// as hexagons like its KA logo, what it supplies (seeds, tools, chemicals), what to sow this
// season, bestsellers, its promises, an offer band, new arrivals, why growers buy from it, and
// buyers' reviews. Finished banner designs (Admin › Home banners) are shown as on Kurinji Roots'.
import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { Link as RouterLink } from 'react-router';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import ChatBubbleOutlineIcon from '@mui/icons-material/ChatBubbleOutlineOutlined';
import ConstructionOutlinedIcon from '@mui/icons-material/ConstructionOutlined';
import GrassOutlinedIcon from '@mui/icons-material/GrassOutlined';
import LocalShippingOutlinedIcon from '@mui/icons-material/LocalShippingOutlined';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import ScienceOutlinedIcon from '@mui/icons-material/ScienceOutlined';
import SupportAgentOutlinedIcon from '@mui/icons-material/SupportAgentOutlined';
import VerifiedOutlinedIcon from '@mui/icons-material/VerifiedOutlined';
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
import { Diamond, EarthyTitle, Eyebrow, GoldRule, HexPhoto, gold } from '../components/earthy.jsx';
import { ease } from '../theme.js';
import { shopCopy } from '../site.js';
import { brand } from '../brand.js';
import { Hero, pointsOf, shownWhole, useProductPhotos } from './Home.jsx';

const AUTOPLAY_MS = 6500;
const display = brand.fonts.display;
// A section as wide as the screen, out of the page's centred column
const fullWidth = { width: '100vw', ml: 'calc(50% - 50vw)' };
const inner = { maxWidth: 1200, mx: 'auto', px: { xs: 2.5, md: 3 } };
const linkProps = (link) => (link.startsWith('/') ? { component: RouterLink, to: link } : { component: 'a', href: link, rel: 'noopener' });
const photo = (name) => `/uploads/${name}`;
const fillImg = { position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', display: 'block' };
// Small spaced capitals, for links like "Shop seeds"
const capsLink = { fontWeight: 700, fontSize: '.74rem', letterSpacing: '.16em', textTransform: 'uppercase' };

// ---- The banner: the slide's words on warm paper, photos cut as hexagons beside them ----
function EarthyHero({ banners, settings, photos }) {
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
  // The slide's own photo in the large hexagon; the shop's product photos fill the rest
  const pics = [slide.image || photos[0], ...photos.slice(slide.image ? 0 : 1)].filter(Boolean).slice(0, 3).map(photo);
  return (
    <Box component="section" aria-roledescription={slides.length > 1 ? 'carousel' : undefined} aria-label="Highlights" data-hero="earthy"
      onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}
      sx={{ ...fullWidth, position: 'relative', overflow: 'hidden',
        background: `radial-gradient(circle at 82% 28%, rgba(${brand.rgb.glow},.22), transparent 55%), linear-gradient(180deg, ${brand.tintSoft} 0%, ${brand.bg} 100%)`,
        borderBottom: `1px solid ${brand.line}` }}>
      <Box sx={{ ...inner, display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1.05fr .95fr' }, alignItems: 'center', gap: { xs: 4, md: 6 }, py: { xs: 5, md: 9 } }}>
        <Box key={`words-${slide.id}`} sx={{ animation: `fadeUp .7s ${ease} both`, minWidth: 0 }}>
          <Eyebrow align="left">{slide.badge || 'Seeds · Tools · Chemicals'}</Eyebrow>
          <Typography component="h1" sx={{ fontFamily: display, fontWeight: 600, fontSize: 'clamp(2.1rem, 1.3rem + 2.8vw, 3.6rem)', lineHeight: 1.1, letterSpacing: '.02em', color: 'text.primary', overflowWrap: 'anywhere' }}>
            {slide.title || settings.store_name}
          </Typography>
          <GoldRule align="left" width={72} sx={{ my: 2.5 }} />
          {slide.text && <Typography sx={{ fontSize: { xs: '1.02rem', md: '1.12rem' }, lineHeight: 1.75, color: 'text.secondary', mb: 3, maxWidth: 520 }}>{slide.text}</Typography>}
          {points.length > 0 && (
            <Stack spacing={1} sx={{ mb: 3.5 }}>
              {points.map((point) => (
                <Stack key={point} direction="row" spacing={1.5} sx={{ alignItems: 'center' }}>
                  <Diamond size={6} /><Typography>{point}</Typography>
                </Stack>
              ))}
            </Stack>
          )}
          <Stack direction="row" sx={{ flexWrap: 'wrap', gap: 1.5 }}>
            {slide.button_text && <Button {...linkProps(slide.button_link || '/shop')} variant="contained" size="large" endIcon={<ArrowForwardIcon />} sx={{ px: 3.5, py: 1.5 }}>{slide.button_text}</Button>}
            {slide.button2_text && <Button {...linkProps(slide.button2_link || '/shop')} variant="outlined" size="large" sx={{ px: 3.5, py: 1.5 }}>{slide.button2_text}</Button>}
          </Stack>
          {slides.length > 1 && (
            <Stack direction="row" spacing={1.25} role="tablist" aria-label="Choose a slide" sx={{ mt: 4 }}>
              {slides.map((s, i) => (
                <Box key={s.id} component="button" type="button" role="tab" aria-selected={i === index} aria-label={`Slide ${i + 1}`} onClick={() => setIndex(i)}
                  sx={{ width: 10, height: 10, p: 0, border: `1px solid ${gold}`, cursor: 'pointer', transform: 'rotate(45deg)', bgcolor: i === index ? gold : 'transparent', transition: 'background-color .3s' }} />
              ))}
            </Stack>
          )}
        </Box>

        {/* The honeycomb: a large hexagon, a smaller one overlapping its foot, a small one above */}
        <Box aria-hidden sx={{ position: 'relative', height: { xs: 330, sm: 420, md: 520 }, minWidth: 0 }}>
          <HexPhoto key={`hex-${slide.id}`} src={pics[0]} width={{ xs: 230, sm: 290, md: 340 }}
            sx={{ position: 'absolute', right: { xs: '6%', md: 24 }, top: 0, animation: `fadeIn .9s ${ease} both` }} />
          {pics[1] && <HexPhoto src={pics[1]} width={{ xs: 120, sm: 150, md: 180 }} shift={[-12, 12]} sx={{ position: 'absolute', left: { xs: '4%', md: 8 }, bottom: 0 }} />}
          {pics[2] && <HexPhoto src={pics[2]} width={{ xs: 62, md: 88 }} outline={false} sx={{ position: 'absolute', left: { xs: '18%', md: 70 }, top: { xs: 12, md: 36 } }} />}
        </Box>
      </Box>
    </Box>
  );
}

// ---- What the shop supplies: seeds, tools and chemicals, each with its category ----
const SUPPLIES = [
  { key: 'seeds', title: 'Seeds', icon: GrassOutlinedIcon, words: /seed/, text: 'Quality seeds for vegetables, fruits and field crops, ready for the season ahead.' },
  { key: 'tools', title: 'Tools', icon: ConstructionOutlinedIcon, words: /tool|equipment|implement/, text: 'Hand tools and farm equipment built for everyday work in the field.' },
  { key: 'chemicals', title: 'Chemicals', icon: ScienceOutlinedIcon, words: /chemical|protection|pesticide|insecticide|fungicide|herbicide|fertili[sz]er|nutrition/, text: 'Crop protection and crop nutrition from trusted brands.' },
];
const categoryFor = (categories, words) => categories.find((c) => words.test(c.slug) || words.test(c.name.toLowerCase()));

function Supplies({ categories, categoryPhotos }) {
  return (
    <Box component="section" data-supplies>
      <Reveal><EarthyTitle eyebrow="What we supply" title="Seeds, tools and chemicals" text={shopCopy.browse} /></Reveal>
      <Box sx={{ display: 'grid', gap: { xs: 2.5, md: 3.5 }, gridTemplateColumns: { xs: '1fr', sm: 'repeat(3, minmax(0, 1fr))' } }}>
        {SUPPLIES.map((s, i) => {
          const category = categoryFor(categories, s.words);
          const to = category ? `/shop?category=${category.slug}` : `/shop?q=${encodeURIComponent(s.title.toLowerCase())}`;
          const image = category && categoryPhotos[category.slug];
          const Icon = s.icon;
          const [bg, light, accent] = brand.categoryTones[i % brand.categoryTones.length];
          return (
            <Reveal key={s.key} delay={i * 90}>
              <Box component={RouterLink} to={to} data-supply={s.key}
                sx={{ display: 'flex', flexDirection: 'column', height: '100%', textDecoration: 'none', color: 'text.primary', bgcolor: 'background.paper', border: `1px solid ${brand.lineStrong}`,
                  transition: `transform .3s ${ease}, box-shadow .3s, border-color .3s`,
                  '&:hover': { transform: 'translateY(-5px)', borderColor: gold, boxShadow: `0 20px 40px rgba(${brand.rgb.shadow},.12)` },
                  '&:hover img': { transform: 'scale(1.06)' }, '&:hover .supply-go': { gap: 1.5 } }}>
                <Box sx={{ position: 'relative', aspectRatio: '4 / 3', overflow: 'hidden', ...(image ? { bgcolor: brand.photoBg } : { background: `linear-gradient(150deg, ${light}, ${bg})` }) }}>
                  {image
                    ? <Box component="img" src={photo(image)} alt="" loading="lazy" sx={{ ...fillImg, transition: `transform .8s ${ease}` }} />
                    : <Box sx={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', color: accent, '& svg': { fontSize: 64 } }}><Icon /></Box>}
                  <Typography aria-hidden sx={{ position: 'absolute', left: 0, bottom: 0, px: 2, py: 0.75, bgcolor: 'background.paper', fontFamily: display, fontWeight: 700, color: gold, letterSpacing: '.08em' }}>
                    {String(i + 1).padStart(2, '0')}
                  </Typography>
                </Box>
                <Box sx={{ p: { xs: 2.5, md: 3 }, display: 'flex', flexDirection: 'column', flex: 1 }}>
                  <Typography component="h3" sx={{ fontFamily: display, fontWeight: 600, fontSize: '1.55rem', letterSpacing: '.04em', mb: 1 }}>{s.title}</Typography>
                  <Typography color="text.secondary" sx={{ lineHeight: 1.7, mb: 2.5, flex: 1 }}>{s.text}</Typography>
                  <Stack className="supply-go" direction="row" sx={{ alignItems: 'center', gap: 1, color: 'secondary.dark', transition: `gap .3s ${ease}`, ...capsLink }}>
                    Shop {s.title.toLowerCase()}<ArrowForwardIcon sx={{ fontSize: 16 }} />
                  </Stack>
                </Box>
              </Box>
            </Reveal>
          );
        })}
      </Box>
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
    listProducts({ category: seeds.slug, limit: 4 }).then((list) => { if (live) setProducts(list); }).catch(() => { if (live) setProducts([]); });
    return () => { live = false; };
  }, [seeds && seeds.slug]);
  const shopSeeds = seeds ? `/shop?category=${seeds.slug}` : '/shop?q=seeds';
  return (
    <Box component="section" data-sow-now={season.name}>
      <Reveal>
        <Box sx={{ position: 'relative', bgcolor: brand.deep, color: '#fff', p: { xs: 3, md: 5 }, overflow: 'hidden',
          background: `radial-gradient(circle at 100% 0%, rgba(${brand.rgb.glow},.2), transparent 50%), ${brand.deep}` }}>
          {/* A fine gold frame just inside the edge */}
          <Box aria-hidden sx={{ position: 'absolute', inset: { xs: 8, md: 12 }, border: `1px solid rgba(${brand.rgb.glow},.4)`, pointerEvents: 'none' }} />
          <Box sx={{ position: 'relative', display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1.1fr' }, gap: { xs: 3, md: 6 }, alignItems: 'center' }}>
            <Box>
              <Eyebrow light align="left">What to sow now</Eyebrow>
              <Typography component="h2" sx={{ fontFamily: display, fontWeight: 600, fontSize: { xs: '1.9rem', md: '2.5rem' }, lineHeight: 1.1, letterSpacing: '.03em' }}>{season.name} season</Typography>
              <Typography sx={{ color: brand.secondary.light, ...capsLink, mt: 1 }}>{season.when}</Typography>
              <GoldRule align="left" color={brand.secondary.light} sx={{ my: 2.25 }} />
              <Typography sx={{ color: 'rgba(255,255,255,.8)', lineHeight: 1.75, maxWidth: 440 }}>{season.note} Here is what growers sow now; tap a crop to find its seeds.</Typography>
            </Box>
            <Box>
              <Stack direction="row" sx={{ flexWrap: 'wrap', gap: 1.25, mb: 3 }}>
                {season.crops.map((crop) => (
                  <Box key={crop} component={RouterLink} to={`/shop?q=${encodeURIComponent(crop)}`} data-crop={crop}
                    sx={{ display: 'inline-flex', alignItems: 'center', gap: 1, px: 1.75, py: 0.9, color: '#fff', textDecoration: 'none', border: `1px solid rgba(${brand.rgb.glow},.45)`,
                      fontSize: '.9rem', transition: 'background-color .2s, border-color .2s', '&:hover': { bgcolor: `rgba(${brand.rgb.glow},.14)`, borderColor: brand.secondary.light } }}>
                    <Diamond size={5} color={brand.secondary.light} />{crop}
                  </Box>
                ))}
              </Stack>
              <Button component={RouterLink} to={shopSeeds} variant="contained" color="secondary" size="large" endIcon={<ArrowForwardIcon />} sx={{ px: 3.5 }}>Shop seeds</Button>
            </Box>
          </Box>
        </Box>
      </Reveal>
      {seeds && !products && <Box sx={{ mt: 4 }}><ProductGridSkeleton count={4} /></Box>}
      {products && products.length > 0 && <Box sx={{ mt: { xs: 3, md: 4 } }}><ProductGrid products={products.slice(0, 4)} /></Box>}
    </Box>
  );
}

function Products({ eyebrow, title, products, failed }) {
  return (
    <Box component="section">
      <Reveal><EarthyTitle eyebrow={eyebrow} title={title} /></Reveal>
      {failed && <ErrorAlert>Could not load products.</ErrorAlert>}
      {!products && !failed && <ProductGridSkeleton count={4} />}
      {products && products.length === 0 && <Typography color="text.secondary" sx={{ textAlign: 'center' }}>New products are on their way. Check back soon.</Typography>}
      {products && products.length > 0 && <ProductGrid products={products.slice(0, 8)} />}
      <Box sx={{ textAlign: 'center', mt: { xs: 3, md: 4.5 } }}>
        <Button component={RouterLink} to="/shop" variant="outlined" size="large" endIcon={<ArrowForwardIcon />} sx={{ px: 4 }}>Shop all products</Button>
      </Box>
    </Box>
  );
}

// ---- The shop's promises: gold icons in diamonds, between fine rules ----
function Promises({ settings, money }) {
  const items = [
    [LocalShippingOutlinedIcon, 'Free delivery', settings.free_shipping_over > 0 ? `On orders over ${money(settings.free_shipping_over)}` : 'Packed and sent with care'],
    [VerifiedOutlinedIcon, 'Genuine products', shopCopy.quality],
    [LockOutlinedIcon, 'Secure payment', 'UPI, cards & net banking'],
    [SupportAgentOutlinedIcon, 'Real support', 'Talk to us any time'],
  ];
  return (
    <Box component="section" aria-label="Our promises" sx={{ ...fullWidth, bgcolor: 'background.paper', borderTop: `1px solid ${brand.line}`, borderBottom: `1px solid ${brand.line}` }}>
      <Box sx={{ ...inner, display: 'grid', gridTemplateColumns: { xs: '1fr 1fr', md: 'repeat(4, 1fr)' } }}>
        {items.map(([Icon, title, text], i) => (
          <Stack key={title} spacing={1.5} sx={{ alignItems: 'center', textAlign: 'center', py: { xs: 3, md: 4 }, px: 1.5, borderLeft: { md: i ? `1px solid ${brand.line}` : 0 }, borderTop: { xs: i > 1 ? `1px solid ${brand.line}` : 0, md: 0 } }}>
            <Box sx={{ width: 46, height: 46, display: 'grid', placeItems: 'center', border: `1px solid ${gold}`, transform: 'rotate(45deg)', mb: 0.5 }}>
              <Icon sx={{ transform: 'rotate(-45deg)', color: 'secondary.dark', fontSize: 22 }} />
            </Box>
            <Typography sx={{ fontFamily: display, fontWeight: 600, fontSize: { xs: '.92rem', md: '1rem' }, letterSpacing: '.06em' }}>{title}</Typography>
            <Typography variant="body2" color="text.secondary" sx={{ fontSize: { xs: '.78rem', md: '.86rem' } }}>{text}</Typography>
          </Stack>
        ))}
      </Box>
    </Box>
  );
}

// ---- A band across the screen: free delivery, and a chat on WhatsApp ----
function OfferBand({ settings, money }) {
  return (
    <Box component="section" data-offer-band sx={{ ...fullWidth, position: 'relative', overflow: 'hidden', color: '#fff', background: brand.banner }}>
      <Box aria-hidden sx={{ position: 'absolute', inset: { xs: 10, md: 16 }, border: `3px double rgba(${brand.rgb.glow},.45)`, pointerEvents: 'none' }} />
      <Box sx={{ ...inner, position: 'relative', textAlign: 'center', py: { xs: 6, md: 8 } }}>
        <Eyebrow light>For every season</Eyebrow>
        <Typography sx={{ fontFamily: display, fontWeight: 600, fontSize: { xs: '1.7rem', md: '2.5rem' }, lineHeight: 1.15, letterSpacing: '.03em', maxWidth: 820, mx: 'auto' }}>
          {settings.free_shipping_over > 0 ? `Free delivery on orders over ${money(settings.free_shipping_over)}` : 'Delivered to your door, across India'}
        </Typography>
        <GoldRule color={brand.secondary.light} sx={{ my: 3 }} />
        <Stack direction="row" sx={{ justifyContent: 'center', flexWrap: 'wrap', gap: 1.5 }}>
          <Button component={RouterLink} to="/shop" variant="contained" color="secondary" size="large" endIcon={<ArrowForwardIcon />} sx={{ px: 3.5 }}>Shop now</Button>
          <Button {...chatProps(settings)} variant="outlined" size="large" startIcon={whatsappNumber(settings) ? <WhatsAppIcon /> : <ChatBubbleOutlineIcon />}
            sx={{ color: '#fff', borderColor: `rgba(${brand.rgb.glow},.6)`, '&:hover': { borderColor: brand.secondary.light, bgcolor: 'rgba(255,255,255,.06)' } }}>Chat with us</Button>
        </Stack>
      </Box>
    </Box>
  );
}

// ---- Why growers buy here: a photo cut as a hexagon beside the shop's words ----
const PILLARS = [
  ['Genuine brands', 'Bought from makers and authorised dealers.'],
  ['Right for the season', 'Seeds, tools and chemicals growers need now.'],
  ['To your door', 'Packed safely and delivered.'],
];
function WhyUs({ settings, images }) {
  return (
    <Box component="section" sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, gap: { xs: 5, md: 8 }, alignItems: 'center' }}>
      <Reveal>
        <Box sx={{ position: 'relative', height: { xs: 360, sm: 440, md: 500 }, maxWidth: 520, mx: 'auto' }}>
          <HexPhoto src={images[0] ? photo(images[0]) : null} width={{ xs: 250, sm: 300, md: 340 }} sx={{ position: 'absolute', left: { xs: '4%', md: 0 }, top: 0 }} />
          {images[1] && <HexPhoto src={photo(images[1])} width={{ xs: 140, md: 170 }} shift={[12, 12]} sx={{ position: 'absolute', right: { xs: '4%', md: 10 }, bottom: 0 }} />}
        </Box>
      </Reveal>
      <Box>
        <EarthyTitle align="left" eyebrow="Why growers choose us" title="Seeds, tools and chemicals you can trust" sx={{ mb: 2.5 }} />
        <Typography color="text.secondary" sx={{ fontSize: '1.02rem', lineHeight: 1.8, mb: 3 }}>
          {settings.store_name} {shopCopy.about}
        </Typography>
        <Stack spacing={2} sx={{ mb: 3.5 }}>
          {PILLARS.map(([title, text]) => (
            <Stack key={title} direction="row" spacing={1.75} sx={{ alignItems: 'baseline' }}>
              <Diamond size={7} sx={{ mt: 0.5 }} />
              <Box><Typography sx={{ fontWeight: 700 }}>{title}</Typography><Typography variant="body2" color="text.secondary">{text}</Typography></Box>
            </Stack>
          ))}
        </Stack>
        <Button component={RouterLink} to="/about" variant="outlined" size="large" endIcon={<ArrowForwardIcon />}>Read our story</Button>
      </Box>
    </Box>
  );
}

export default function HomeEarthy() {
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
  const categoryPhotos = Object.fromEntries(categories.map((c) => {
    const p = ordered.find((x) => [x.top_category_slug, x.parent_category_slug, x.category_slug].includes(c.slug));
    return [c.slug, p ? p.image : null];
  }).filter(([, image]) => image));
  const allPhotos = [...new Set(ordered.map((p) => p.image))];

  return (
    <Stack spacing={{ xs: 7, md: 10 }} useFlexGap data-home="earthy" sx={{ mt: { xs: -2.5, md: -4 }, pb: { xs: 2, md: 4 } }}>
      <Box>
        <EarthyHero banners={banners} settings={settings} photos={allPhotos.slice(0, 3)} />
        <Promises settings={settings} money={money} />
      </Box>
      <Supplies categories={categories} categoryPhotos={categoryPhotos} />
      <SowNow categories={categories} />
      <Products eyebrow={hasFeatured ? 'Bestsellers' : 'Just in'} title={hasFeatured ? 'Our bestsellers' : 'New arrivals'} products={picked} failed={failed} />
      <OfferBand settings={settings} money={money} />
      {newest.length > 0 && <Products eyebrow="Just in" title="New arrivals" products={newest} />}
      <WhyUs settings={settings} images={allPhotos.slice(3, 5).length ? allPhotos.slice(3, 5) : allPhotos.slice(0, 2)} />
      <LovedBy />
    </Stack>
  );
}
