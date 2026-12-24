import { useEffect, useState } from 'react';
import { registered } from '../utils/metaPixel.js';
import { useDispatch, useSelector } from 'react-redux';
import { Link as RouterLink, Navigate, useSearchParams } from 'react-router';
import Alert from '@mui/material/Alert';
import Avatar from '@mui/material/Avatar';
import Button from '@mui/material/Button';
import Checkbox from '@mui/material/Checkbox';
import Divider from '@mui/material/Divider';
import FormControlLabel from '@mui/material/FormControlLabel';
import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import PersonOutlinedIcon from '@mui/icons-material/PersonOutlined';
import { login, register as registerAccount, takeGoogleSignIn } from '../slices/accountSlice.js';
import { ErrorAlert, Loading, Panel } from '../components/ui.jsx';
import PasswordField from '../components/PasswordField.jsx';
import GoogleButton, { GOOGLE_PROBLEMS } from '../components/GoogleButton.jsx';

// The frame of the sign-in pages (this one, and the forgotten-password ones, PasswordReset.jsx): a
// panel with an icon. `onSubmit` makes it a form. `lead` is said under the title.
export function AuthFrame({ title, lead, icon, onSubmit, children, ...props }) {
  const form = onSubmit ? { component: 'form', onSubmit, noValidate: true } : {};
  return (
    <Panel {...form} sx={{ maxWidth: 440, mx: 'auto', mt: { xs: 1, md: 4 }, p: { xs: 2.5, sm: 4 } }} {...props}>
      <Stack spacing={2}>
        <Stack spacing={1} sx={{ alignItems: 'center', textAlign: 'center' }}>
          <Avatar sx={{ bgcolor: 'primary.main', width: 52, height: 52 }}>{icon || <PersonOutlinedIcon />}</Avatar>
          <Typography variant="h1" sx={{ fontSize: '1.6rem' }}>{title}</Typography>
          {lead && <Typography variant="body2" color="text.secondary" sx={{ overflowWrap: 'anywhere' }}>{lead}</Typography>}
        </Stack>
        {children}
      </Stack>
    </Panel>
  );
}

// Sign in, or create an account when `register` is set. Returns to ?next= afterwards.
export default function Login({ register = false }) {
  const dispatch = useDispatch();
  const { customer, checked } = useSelector((state) => state.account);
  // "Continue with Google" is offered once the shop has its Google sign-in set up (googleService)
  const googleOn = useSelector((state) => !!state.store.googleSignIn);
  const [params] = useSearchParams();
  const [form, setForm] = useState({ name: '', email: '', password: '', phone: '', offers: false });
  const [errors, setErrors] = useState({});
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);

  // Only ever return to a page on this site
  const requested = params.get('next') || '';
  const next = requested.startsWith('/') && !requested.startsWith('//') ? requested : '/account';
  // ?for=wishlist: they came from a wishlist heart (the product is added once they are signed in)
  const forWishlist = params.get('for') === 'wishlist';
  const query = requested ? `?next=${encodeURIComponent(requested)}${forWishlist ? '&for=wishlist' : ''}` : '';

  // Back from Google without signing in (?google=cancelled, failed, …): say why
  const googleWhy = params.get('google');
  const googleProblem = GOOGLE_PROBLEMS[googleWhy] || null;
  useEffect(() => {
    if (googleWhy) takeGoogleSignIn(); // the sign-in noted for this tab did not happen
  }, [googleWhy]);

  const update = (event) => setForm({ ...form, [event.target.name]: event.target.value });

  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    setErrors({});
    try {
      const action = register ? registerAccount(form) : login({ email: form.email, password: form.password });
      await dispatch(action).unwrap();
      // A new account, for the shop's Meta Pixel
      if (register) registered();
    } catch (err) {
      setErrors(err.data?.errors || {});
      setError(err.message);
      setBusy(false);
    }
  }

  if (!checked) return <Loading />;
  if (customer) return <Navigate to={next} replace />;

  const fields = (
    <>
        {next === '/checkout' && <Alert severity="info">You need an account to pay for your order. Your cart is kept.</Alert>}
        {forWishlist && <Alert severity="info" data-sign-in-for="wishlist">{register ? 'Create an account' : 'Sign in'} to save products to your wishlist. It is kept with your account, so it is there on any device.</Alert>}
        {error && <ErrorAlert sx={{ mb: 0 }}>{error}</ErrorAlert>}
        {googleProblem && !error && <Alert severity={googleWhy === 'cancelled' ? 'info' : 'error'} data-google-problem={googleWhy}>{googleProblem}</Alert>}
        {googleOn && (
          <>
            <GoogleButton page={register ? 'register' : 'login'} next={next === '/account' ? '' : next} />
            <Divider sx={{ color: 'text.secondary', typography: 'body2', '&::before, &::after': { borderColor: 'divider' } }}>or use your email</Divider>
          </>
        )}
        {register && (
          <TextField name="name" label="Full name" autoComplete="name" required size="medium"
            value={form.name} onChange={update} error={!!errors.name} helperText={errors.name} />
        )}
        <TextField name="email" label="Email" type="email" autoComplete="email" required size="medium"
          value={form.email} onChange={update} error={!!errors.email} helperText={errors.email} />
        <PasswordField name="password" label="Password" autoComplete={register ? 'new-password' : 'current-password'} required size="medium"
          value={form.password} onChange={update} error={!!errors.password} helperText={errors.password || (register ? 'At least 8 characters' : '')} />
        {!register && (
          <Link component={RouterLink} to="/forgot-password" state={{ email: form.email.trim() }} variant="body2"
            sx={{ alignSelf: 'flex-end', mt: '8px !important', fontWeight: 600 }} data-forgot-link>Forgot password?</Link>
        )}
        {register && (
          <>
            <TextField name="phone" label="Mobile number (optional)" type="tel" autoComplete="tel" size="medium" inputProps={{ inputMode: 'tel' }}
              value={form.phone} onChange={update} error={!!errors.phone} helperText={errors.phone || 'For order updates on WhatsApp'} />
            <FormControlLabel sx={{ alignItems: 'flex-start', mr: 0, '& .MuiCheckbox-root': { pt: 0.25 } }}
              control={<Checkbox name="offers" checked={form.offers} onChange={(e) => setForm({ ...form, offers: e.target.checked })} />}
              label={<Typography variant="body2" color="text.secondary">Send me offers and sale news by email and WhatsApp. You can stop them at any time.</Typography>} />
          </>
        )}
        <Button type="submit" variant="contained" size="large" disabled={busy}>{register ? 'Create account' : 'Sign in'}</Button>
        <Typography variant="body2" sx={{ textAlign: 'center' }}>
          {register
            ? <>Already have an account? <Link component={RouterLink} to={`/login${query}`}>Sign in</Link></>
            : <>New here? <Link component={RouterLink} to={`/register${query}`}>Create an account</Link></>}
        </Typography>
    </>
  );

  return (
    <AuthFrame onSubmit={submit} title={register ? 'Create your account' : 'Sign in'}>
      {fields}
    </AuthFrame>
  );
}
