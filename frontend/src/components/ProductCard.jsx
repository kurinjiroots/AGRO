import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link as RouterLink, useLocation, useNavigate } from 'react-router';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardActionArea from '@mui/material/CardActionArea';
import CardContent from '@mui/material/CardContent';
import Chip from '@mui/material/Chip';
import IconButton from '@mui/material/IconButton';
import Skeleton from '@mui/material/Skeleton';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import AddIcon from '@mui/icons-material/Add';
import AddShoppingCartIcon from '@mui/icons-material/AddShoppingCart';
import CheckIcon from '@mui/icons-material/Check';
import FavoriteIcon from '@mui/icons-material/Favorite';
import FavoriteBorderIcon from '@mui/icons-material/FavoriteBorder';
import TuneIcon from '@mui/icons-material/Tune';
import { LogoLine } from './Logo.jsx';
import { useMoney } from '../hooks.js';
import { addItem, selectInCart } from '../slices/cartSlice.js';
import Stars from './Stars.jsx';
import { removeWish, selectIsWished, toggleWish, wishAfterSignIn } from '../slices/wishlistSlice.js';
import { displayFont, ease, shadows } from '../theme.js';
import { discountOf, signInPath } from '../utils/format.js';
import { Reveal } from './motion.jsx';
import { brand } from '../brand.js';
import { sunny } from './sunny.jsx';
import { photoProps, tinyPhoto } from '../utils/photos.js';
import { addedToCart } from '../utils/metaPixel.js';

// A product without a photo shows on one of the shop's soft colours
const TONES = brand.photoTones;

// Product photo, or a coloured leaf tile when the product has no photo yet. Fills its parent.
// `sizes` is how big it is drawn (utils/photos.js: card, gallery, thumb), so the copy that fits is
// loaded; `priority` loads it at once, for the first picture of a page.
export function ProductImage({ product, cover = false, sizes = 'card', priority = false }) {
  if (product.image && cover) {
    return (
      <Box data-product-photo sx={{ position: 'relative', width: '100%', height: '100%', overflow: 'hidden', bgcolor: brand.photoBg }}>
        <Box component="img" {...photoProps(product.image, sizes, { priority })} alt={product.name}
          sx={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
      </Box>
    );
  }
  if (product.image) {
    // The whole photo is always shown, whatever its shape. The space it leaves at the sides or
    // top is filled with a soft blurred copy of the same photo instead of empty bars (a tiny
    // copy: blurred, it looks the same).
    return (
      <Box data-product-photo sx={{ position: 'relative', width: '100%', height: '100%', overflow: 'hidden', bgcolor: brand.photoBg }}>
        <Box component="img" src={tinyPhoto(product.image)} alt="" aria-hidden {...(priority ? {} : { loading: 'lazy' })}
          sx={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', filter: 'blur(18px) saturate(1.1)', transform: 'scale(1.25)', opacity: 0.55 }} />
        <Box component="img" {...photoProps(product.image, sizes, { priority })} alt={product.name}
          sx={{ position: 'relative', width: '100%', height: '100%', objectFit: 'contain', display: 'block' }} />
      </Box>
    );
  }
  return (
    <Box sx={{ width: '100%', height: '100%', display: 'grid', placeItems: 'center', ...TONES[product.id % TONES.length] }}>
      <LogoLine size="42%" sx={{ opacity: 0.8 }} />
    </Box>
  );
}

// Heart that saves a product to the wishlist or takes it out again. The wishlist is a signed-in
// customer's: anyone else is taken to sign in first, and the product is added once they have.
export function WishButton({ product, sx, size = 'small' }) {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const signedIn = useSelector((state) => !!state.account.customer);
  const wished = useSelector(selectIsWished(product.id)) && signedIn;
  const label = wished ? `Remove ${product.name} from wishlist` : `Add ${product.name} to wishlist`;
  function click() {
    if (signedIn) {
      dispatch(toggleWish(product.id));
      return;
    }
    wishAfterSignIn(product.id);
    navigate(`${signInPath(location.pathname + location.search)}&for=wishlist`);
  }
  return (
    <Tooltip title={wished ? 'Remove from wishlist' : signedIn ? 'Add to wishlist' : 'Sign in to save to your wishlist'}>
      <IconButton size={size} aria-label={label} aria-pressed={wished} onClick={click} data-wish={product.id}
        sx={{ color: wished ? 'error.main' : 'text.secondary', '&:hover': { color: 'error.main' }, ...sx }}>
        {/* The key replays the little bounce each time it is switched on */}
        {wished ? <FavoriteIcon key="on" fontSize="inherit" sx={{ animation: `heart .45s ${ease}` }} /> : <FavoriteBorderIcon fontSize="inherit" />}
      </IconButton>
    </Tooltip>
  );
}

// A sold-out product's button and label are red, so it stands out in a list
const SOLD_OUT_BUTTON = { '&.Mui-disabled': { color: 'error.main', bgcolor: 'rgba(211,47,47,.08)', borderColor: 'rgba(211,47,47,.35)' } };

// Adds one of the product to the cart, for as long as there is stock that is not already in it.
// With `move`, it is the wishlist's "Move to cart": the product also leaves the wishlist.
export function AddToCartButton({ product, move = false, ...props }) {
  const dispatch = useDispatch();
  const inCart = useSelector(selectInCart(product.id));
  const hasSizes = (product.variants || []).length > 0;
  const [added, setAdded] = useState(false);

  // "Added" shows for a moment, then the button is ready again
  useEffect(() => {
    if (!added) return undefined;
    const timer = setTimeout(() => setAdded(false), 1600);
    return () => clearTimeout(timer);
  }, [added]);

  const soldOut = product.stock < 1;
  const allInCart = !soldOut && inCart >= product.stock;

  function add() {
    dispatch(addItem({ id: product.id, qty: 1 }));
    addedToCart(product, null, 1);
    if (move) dispatch(removeWish(product.id));
    else setAdded(true);
  }

  // A product in pack sizes: the size is chosen on its page
  if (hasSizes) {
    return (
      <Button component={RouterLink} to={`/product/${product.slug}`} variant="contained" size="small" fullWidth disabled={soldOut}
        startIcon={<TuneIcon />} aria-label={`Choose a size: ${product.name}`} {...props} sx={{ ...(soldOut ? SOLD_OUT_BUTTON : {}), ...props.sx }}>
        {soldOut ? 'Out of stock' : 'Choose size'}
      </Button>
    );
  }

  let label = move ? 'Move to cart' : 'Add to cart';
  if (soldOut) label = 'Out of stock';
  else if (added) label = 'Added';
  else if (allInCart) label = 'All in cart';

  return (
    <Button variant={added ? 'outlined' : 'contained'} size="small" fullWidth disabled={soldOut || allInCart} onClick={add}
      startIcon={added ? <CheckIcon /> : <AddShoppingCartIcon />} aria-label={`${label}: ${product.name}`} {...props} sx={{ ...(soldOut ? SOLD_OUT_BUTTON : {}), ...props.sx }}>
      {label}
    </Button>
  );
}

// "From ₹60" for a product in several sizes at different prices
export const fromPrice = (product) => {
  const sizes = product.variants || [];
  return sizes.length > 1 && new Set(sizes.map((s) => s.price)).size > 1;
};

// The grid's skeleton follows the old boutique look only if a shop still uses it
const boutique = brand.style === 'boutique';

// `columns` is how many cards go in a row on a computer, `wideColumns` on a big screen
const gridSx = (columns = 4, wideColumns = columns) => ({
  display: 'grid', gridTemplateColumns: { xs: 'repeat(2, minmax(0, 1fr))', sm: 'repeat(3, minmax(0, 1fr))', md: `repeat(${columns}, minmax(0, 1fr))`, lg: `repeat(${wideColumns}, minmax(0, 1fr))` },
  columnGap: { xs: 1.5, sm: 2.5, md: 3 }, rowGap: { xs: 3, sm: 4.5 },
});

// `reveal` fades each card in as it scrolls into view, cards in a row one after another.
// Turn it off where the whole grid is animated instead (the shop's category switch).
// `moveToCart` is for the wishlist page.
export function ProductGrid({ products, reveal = true, moveToCart = false, columns = 4, wideColumns }) {
  const Item = ProductCard;
  return (
    <Box sx={gridSx(columns, wideColumns)}>
      {products.map((p, i) => (reveal
        ? <Reveal key={p.id} delay={(i % 4) * 70}><Item product={p} moveToCart={moveToCart} /></Reveal>
        : <Item key={p.id} product={p} moveToCart={moveToCart} />))}
    </Box>
  );
}


// Grey placeholders in the shape of the grid while products load
export function ProductGridSkeleton({ count = 4, columns = 4, wideColumns }) {
  if (boutique) {
    return (
      <Box sx={gridSx(columns, wideColumns)} role="status" aria-label="Loading products">
        {Array.from({ length: count }, (_, i) => (
          <Box key={i}>
            <Skeleton variant="rounded" animation="wave" sx={{ aspectRatio: '4 / 5', height: 'auto', borderRadius: 4 }} />
            <Skeleton width="35%" sx={{ mt: 1.5 }} />
            <Skeleton width="80%" height={28} />
            <Skeleton width="45%" />
          </Box>
        ))}
      </Box>
    );
  }
  return (
    <Box sx={gridSx(columns, wideColumns)} role="status" aria-label="Loading products">
      {Array.from({ length: count }, (_, i) => (
        <Card key={i} sx={{ borderRadius: sunny ? '24px' : 4 }}>
          <Skeleton variant="rectangular" animation="wave" sx={{ aspectRatio: sunny ? '1 / 1' : '4 / 3', height: 'auto' }} />
          <CardContent>
            <Skeleton width="40%" />
            <Skeleton width="85%" height={28} />
            <Skeleton width="55%" />
            <Skeleton variant="rounded" height={32} sx={{ mt: 1 }} />
          </CardContent>
        </Card>
      ))}
    </Box>
  );
}

// The product card of the shop's look
export default function ProductCard(props) {
  return sunny ? <SunnyCard {...props} /> : <ModernCard {...props} />;
}

// The modern premium card (Kurinji Roots): a tall photo that fills its frame and zooms gently on
// hover, the offer and the heart on it; beneath, the category, the name, the stars, the price and
// an "Add to cart" that is always there
function ModernCard({ product, moveToCart = false }) {
  const money = useMoney();
  const off = discountOf(product);
  const sizes = (product.variants || []).length;
  return (
    <Box data-product-card={product.id} sx={{ position: 'relative', height: '100%', display: 'flex', flexDirection: 'column', '&:hover .product-photo': { transform: 'scale(1.05)' } }}>
      <Box sx={{ position: 'relative', aspectRatio: '4 / 5', borderRadius: 3, overflow: 'hidden', bgcolor: brand.photoBg }}>
        <Box component={RouterLink} to={`/product/${product.slug}`} aria-label={product.name} sx={{ display: 'block', width: '100%', height: '100%' }}>
          <Box className="product-photo" sx={{ width: '100%', height: '100%', transition: `transform .7s ${ease}` }}><ProductImage product={product} cover /></Box>
        </Box>
        {product.stock < 1 && <Box data-sold-out sx={{ position: 'absolute', top: 10, left: 10, px: 1.1, py: 0.4, borderRadius: 1.5, fontSize: '.74rem', fontWeight: 800, color: '#fff', bgcolor: 'error.main', letterSpacing: '.02em' }}>Out of stock</Box>}
        {product.stock > 0 && off > 0 && (
          <Box data-discount={off} sx={{ position: 'absolute', top: 10, left: 10, px: 1.1, py: 0.4, borderRadius: 1.5, fontSize: '.74rem', fontWeight: 800, color: '#fff', bgcolor: '#2f8f4e' }}>{off}% OFF</Box>
        )}
        {product.stock > 0 && !off && product.featured === 1 && (
          <Box sx={{ position: 'absolute', top: 10, left: 10, px: 1.1, py: 0.4, borderRadius: 1.5, fontSize: '.72rem', fontWeight: 700, color: 'primary.dark', bgcolor: 'rgba(255,255,255,.94)' }}>Bestseller</Box>
        )}
        <WishButton product={product} sx={{ position: 'absolute', top: 6, right: 6, fontSize: 20, bgcolor: 'rgba(255,255,255,.92)', '&:hover': { bgcolor: '#fff' } }} />
      </Box>
      <Box sx={{ pt: 1.5, flex: 1, display: 'flex', flexDirection: 'column' }}>
        {product.category_name && (
          <Typography noWrap sx={{ color: 'text.secondary', fontSize: '.7rem', fontWeight: 700, letterSpacing: '.12em', textTransform: 'uppercase', mb: 0.4 }}>{product.category_name}</Typography>
        )}
        <Typography component={RouterLink} to={`/product/${product.slug}`}
          sx={{ color: 'text.primary', textDecoration: 'none', fontWeight: 600, fontSize: { xs: '.95rem', sm: '1.02rem' }, lineHeight: 1.35, mb: 0.5,
            display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden', '&:hover': { color: 'primary.main' } }}>{product.name}</Typography>
        {product.brand && product.brand !== brand.logo.name && <Typography variant="body2" color="text.secondary" data-brand noWrap sx={{ mb: 0.4 }}>{product.brand}</Typography>}
        <Stars rating={product.rating} count={product.rating_count} sx={{ mb: 0.5 }} />
        <Box sx={{ display: 'flex', alignItems: 'baseline', flexWrap: 'wrap', columnGap: 0.75, mt: 'auto' }}>
          <Typography component="span" sx={{ fontWeight: 800, fontSize: '1.08rem', color: 'text.primary' }}>{fromPrice(product) ? 'From ' : ''}{money(product.price)}</Typography>
          {off > 0 && <Typography component="span" variant="body2" color="text.secondary" data-mrp sx={{ textDecoration: 'line-through' }}>{money(product.mrp)}</Typography>}
          {product.unit && <Typography component="span" variant="body2" color="text.secondary" sx={{ whiteSpace: 'nowrap' }}>· {sizes > 1 ? `${sizes} sizes` : product.unit}</Typography>}
        </Box>
        <Box sx={{ mt: 1.25 }}>
          <AddToCartButton product={product} move={moveToCart} variant="outlined"
            sx={{ py: 0.9, borderWidth: 1.5, fontWeight: 700, '&:hover': { borderWidth: 1.5, bgcolor: 'primary.main', color: 'primary.contrastText', borderColor: 'primary.main' } }} />
        </Box>
      </Box>
    </Box>
  );
}

// A pill on the corner of a sunny card's photo
const tagSx = { position: 'absolute', top: 10, left: 10, px: 1.25, py: 0.4, borderRadius: 99, fontSize: '.8rem', fontWeight: 800, lineHeight: 1.4 };

// The sunny card's round orange "+": adds one to the cart (a tick for a moment after), or opens the
// product's page for a product in pack sizes. Greyed when sold out or when all its stock is in the cart.
export function QuickAdd({ product }) {
  const dispatch = useDispatch();
  const inCart = useSelector(selectInCart(product.id));
  const [added, setAdded] = useState(false);
  useEffect(() => {
    if (!added) return undefined;
    const timer = setTimeout(() => setAdded(false), 1600);
    return () => clearTimeout(timer);
  }, [added]);

  const soldOut = product.stock < 1;
  const allInCart = !soldOut && inCart >= product.stock;
  const sx = {
    width: 42, height: 42, flexShrink: 0, color: '#fff', bgcolor: added ? 'primary.main' : 'secondary.main',
    boxShadow: `0 8px 18px rgba(${added ? brand.rgb.primary : brand.rgb.secondary},.35)`, transition: 'background-color .2s, box-shadow .2s, transform .2s',
    '&:hover': { bgcolor: added ? 'primary.dark' : 'secondary.dark', transform: 'scale(1.06)' },
    '&.Mui-disabled': { bgcolor: brand.lineStrong, color: '#fff', boxShadow: 'none' },
  };
  if ((product.variants || []).length > 0) {
    return (
      <IconButton component={RouterLink} to={`/product/${product.slug}`} disabled={soldOut} aria-label={soldOut ? `Out of stock: ${product.name}` : `Choose a size: ${product.name}`} data-quick-add={product.id} sx={sx}>
        <TuneIcon sx={{ fontSize: 21 }} />
      </IconButton>
    );
  }
  let label = `Add to cart: ${product.name}`;
  if (soldOut) label = `Out of stock: ${product.name}`;
  else if (added) label = `Added: ${product.name}`;
  else if (allInCart) label = `All in cart: ${product.name}`;
  return (
    <IconButton onClick={() => { dispatch(addItem({ id: product.id, qty: 1 })); addedToCart(product, null, 1); setAdded(true); }} disabled={soldOut || allInCart} aria-label={label} data-quick-add={product.id} sx={sx}>
      {added ? <CheckIcon key="added" sx={{ fontSize: 22, animation: `pop .45s ${ease}` }} /> : <AddIcon sx={{ fontSize: 24 }} />}
    </IconButton>
  );
}

// The Agro shop's card (its sunny look): a white card with rounded corners and a soft shadow, the
// square photo rounded inside it with the offer in an orange pill and a round white heart; beneath,
// the name, the pack, the price in green and the round orange "+". On the wishlist page the "+" is
// a "Move to cart" across the card.
function SunnyCard({ product, moveToCart = false }) {
  const money = useMoney();
  const off = discountOf(product);
  const sizes = (product.variants || []).length;
  const pack = [product.brand && product.brand !== brand.logo.name ? product.brand : '', sizes > 1 ? `${sizes} sizes` : product.unit].filter(Boolean).join(' · ');
  return (
    <Box data-product-card={product.id}
      sx={{ position: 'relative', height: '100%', display: 'flex', flexDirection: 'column', bgcolor: 'background.paper', borderRadius: { xs: '20px', sm: '24px' }, p: { xs: 1, sm: 1.5 },
        boxShadow: `0 10px 30px rgba(${brand.rgb.shadow},.09)`, transition: `transform .3s ${ease}, box-shadow .3s`,
        '&:hover': { transform: 'translateY(-4px)', boxShadow: `0 18px 40px rgba(${brand.rgb.shadow},.14)` }, '&:hover .product-photo': { transform: 'scale(1.05)' } }}>
      <Box sx={{ position: 'relative', aspectRatio: '1 / 1', overflow: 'hidden', borderRadius: { xs: '14px', sm: '18px' }, bgcolor: brand.photoBg }}>
        <Box component={RouterLink} to={`/product/${product.slug}`} aria-label={product.name} sx={{ display: 'block', width: '100%', height: '100%' }}>
          <Box className="product-photo" sx={{ width: '100%', height: '100%', transition: `transform .7s ${ease}` }}><ProductImage product={product} cover /></Box>
        </Box>
        {product.stock < 1 && <Box data-sold-out sx={{ ...tagSx, color: '#fff', bgcolor: 'error.main' }}>Out of stock</Box>}
        {product.stock > 0 && off > 0 && <Box data-discount={off} sx={{ ...tagSx, color: '#fff', bgcolor: brand.offer }}>-{off}%</Box>}
        {product.stock > 0 && !off && product.featured === 1 && <Box sx={{ ...tagSx, color: 'primary.dark', bgcolor: '#fff' }}>Bestseller</Box>}
        <WishButton product={product} sx={{ position: 'absolute', top: 8, right: 8, width: 36, height: 36, fontSize: 19, color: '#e0533d', bgcolor: '#fff', boxShadow: `0 4px 12px rgba(${brand.rgb.shadow},.12)`, '&:hover': { bgcolor: '#fff', color: 'error.main' } }} />
      </Box>
      <Box sx={{ px: { xs: 0.5, sm: 0.75 }, pt: 1.5, pb: 0.5, flex: 1, display: 'flex', flexDirection: 'column' }}>
        <Typography component={RouterLink} to={`/product/${product.slug}`}
          sx={{ color: 'text.primary', textDecoration: 'none', fontWeight: 800, fontSize: { xs: '.95rem', sm: '1rem' }, lineHeight: 1.3, mb: 0.25,
            display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden', '&:hover': { color: 'primary.main' } }}>{product.name}</Typography>
        {pack && <Typography noWrap data-pack sx={{ color: 'text.secondary', fontSize: '.86rem', fontWeight: 600 }}>{pack}</Typography>}
        <Stars rating={product.rating} count={product.rating_count} sx={{ mt: 0.4 }} />
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1, mt: 'auto', pt: 1.25 }}>
          <Box sx={{ minWidth: 0, display: 'flex', alignItems: 'baseline', flexWrap: 'wrap', columnGap: 0.75 }}>
            <Typography component="span" sx={{ fontWeight: 800, fontSize: { xs: '1.1rem', sm: '1.3rem' }, lineHeight: 1.2, color: 'primary.dark', whiteSpace: 'nowrap' }}>
              {fromPrice(product) ? <Box component="span" sx={{ fontSize: '.7em', fontWeight: 700, mr: 0.4 }}>From</Box> : null}{money(product.price)}
            </Typography>
            {off > 0 && <Typography component="span" data-mrp sx={{ color: 'text.disabled', fontSize: '.86rem', textDecoration: 'line-through', whiteSpace: 'nowrap' }}>{money(product.mrp)}</Typography>}
          </Box>
          {!moveToCart && <QuickAdd product={product} />}
        </Box>
        {moveToCart && (
          <Box sx={{ mt: 1.25 }}>
            <AddToCartButton product={product} move sx={{ py: 0.9, borderRadius: 99, fontWeight: 800, backgroundImage: 'none' }} />
          </Box>
        )}
      </Box>
    </Box>
  );
}
