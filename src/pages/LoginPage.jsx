/**
 * Login form with validation, loading state and friendly error messages.
 * Layout follows designs/login-and-register.png.
 */
import { ArrowRight, Lock, Mail } from 'lucide-react';
import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import Alert from '../components/common/Alert';
import Button from '../components/common/Button';
import FormField from '../components/common/FormField';
import AuthLayout from '../components/layout/AuthLayout';
import { useAuth } from '../hooks/useAuth';
import { getFirebaseErrorMessage } from '../utils/firebaseErrors';
import { focusFirstError } from '../utils/focusFirstError';
import { hasNoErrors, validateEmail, validateRequired } from '../utils/validators';

function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { isFirebaseConfigured, login } = useAuth();

  const [form, setForm] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Page the user tried to open before being redirected here (see ProtectedRoute).
  const redirectTo = location.state?.from || '/explore';

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((previous) => ({ ...previous, [name]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const newErrors = {
      email: validateEmail(form.email),
      password: validateRequired(form.password, 'Password'),
    };
    setErrors(newErrors);
    if (!hasNoErrors(newErrors)) {
      focusFirstError(newErrors, { email: 'email', password: 'password' });
      return;
    }

    setSubmitting(true);
    setSubmitError('');
    try {
      await login(form);
      navigate(redirectTo, { replace: true });
    } catch (error) {
      setSubmitError(getFirebaseErrorMessage(error));
      setSubmitting(false);
    }
  }

  return (
    <AuthLayout
      title="Welcome back"
      subtitle="Log in with your VibeTrip account to save places and plan outings."
      photoText="Pick up your saved Saudi outings right where you left off."
    >
      <form className="card auth-card form" onSubmit={handleSubmit} noValidate>
        {!isFirebaseConfigured && <Alert type="info">Accounts are disabled until Firebase is configured.</Alert>}
        <Alert type="error">{submitError}</Alert>
        <FormField
          id="email"
          name="email"
          type="email"
          label="Email address"
          icon={Mail}
          placeholder="you@example.com"
          autoComplete="email"
          value={form.email}
          onChange={handleChange}
          error={errors.email}
        />
        <FormField
          id="password"
          name="password"
          type="password"
          label="Password"
          icon={Lock}
          placeholder="Enter your password"
          autoComplete="current-password"
          value={form.password}
          onChange={handleChange}
          error={errors.password}
        />
        <Button type="submit" block disabled={submitting || !isFirebaseConfigured}>
          {submitting ? 'Logging in...' : 'Log in'}
          <ArrowRight size={16} aria-hidden="true" />
        </Button>
      </form>

      <p className="auth-switch">
        New to VibeTrip?
        <Link to="/register" state={location.state}>
          Create an account
        </Link>
      </p>
    </AuthLayout>
  );
}

export default LoginPage;
