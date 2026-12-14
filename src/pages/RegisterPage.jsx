/**
 * Registration form. Creates a Firebase Auth account and a private profile document.
 * Layout follows designs/login-and-register.png.
 */
import { ArrowRight, Lock, Mail, User } from 'lucide-react';
import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import Alert from '../components/common/Alert';
import Button from '../components/common/Button';
import FormField from '../components/common/FormField';
import AuthLayout from '../components/layout/AuthLayout';
import { useAuth } from '../hooks/useAuth';
import { PROFILE_LIMITS } from '../utils/constants';
import { getFirebaseErrorMessage } from '../utils/firebaseErrors';
import { focusFirstError } from '../utils/focusFirstError';
import {
  PASSWORD_HINT,
  hasNoErrors,
  validateEmail,
  validateMaxLength,
  validatePassword,
  validateRequired,
} from '../utils/validators';

const EMPTY_FORM = { displayName: '', email: '', password: '', confirmPassword: '' };

function RegisterPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { isFirebaseConfigured, register } = useAuth();

  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Page the user tried to open before signing up (see ProtectedRoute).
  const redirectTo = location.state?.from || '/explore';

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((previous) => ({ ...previous, [name]: value }));
  }

  function validate() {
    return {
      displayName:
        validateRequired(form.displayName, 'Full name') ||
        validateMaxLength(form.displayName.trim(), PROFILE_LIMITS.nameMax, 'Full name'),
      email: validateEmail(form.email),
      password: validatePassword(form.password),
      confirmPassword: !form.confirmPassword
        ? 'Please confirm your password.'
        : form.confirmPassword !== form.password
          ? 'Passwords do not match.'
          : '',
    };
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const newErrors = validate();
    setErrors(newErrors);
    if (!hasNoErrors(newErrors)) {
      focusFirstError(newErrors, {
        displayName: 'displayName',
        email: 'email',
        password: 'password',
        confirmPassword: 'confirmPassword',
      });
      return;
    }

    setSubmitting(true);
    setSubmitError('');
    try {
      await register({
        displayName: form.displayName.trim(),
        email: form.email.trim(),
        password: form.password,
      });
      navigate(redirectTo, { replace: true });
    } catch (error) {
      setSubmitError(getFirebaseErrorMessage(error));
      setSubmitting(false);
    }
  }

  return (
    <AuthLayout
      title="Create your account"
      subtitle="Join VibeTrip in under a minute. Your profile stays private."
      photoText="Create your VibeTrip account to bookmark spots across Saudi Arabia."
    >
      <form className="card auth-card form" onSubmit={handleSubmit} noValidate>
        {!isFirebaseConfigured && <Alert type="info">Accounts are disabled until Firebase is configured.</Alert>}
        <Alert type="error">{submitError}</Alert>
        <FormField
          id="displayName"
          name="displayName"
          label="Full name"
          icon={User}
          placeholder="Your name"
          autoComplete="name"
          maxLength={PROFILE_LIMITS.nameMax}
          value={form.displayName}
          onChange={handleChange}
          error={errors.displayName}
        />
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
          placeholder="At least 8 characters"
          autoComplete="new-password"
          hint={PASSWORD_HINT}
          value={form.password}
          onChange={handleChange}
          error={errors.password}
        />
        <FormField
          id="confirmPassword"
          name="confirmPassword"
          type="password"
          label="Confirm password"
          icon={Lock}
          placeholder="Re-enter your password"
          autoComplete="new-password"
          value={form.confirmPassword}
          onChange={handleChange}
          error={errors.confirmPassword}
        />
        <Button type="submit" block disabled={submitting || !isFirebaseConfigured}>
          {submitting ? 'Creating account...' : 'Create Account'}
          <ArrowRight size={16} aria-hidden="true" />
        </Button>
      </form>

      <p className="auth-switch">
        Already have an account?
        <Link to="/login" state={location.state}>
          Log in
        </Link>
      </p>
    </AuthLayout>
  );
}

export default RegisterPage;
