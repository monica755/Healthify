import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { CheckCircle2, Eye, EyeOff, Lock, LogOut, Mail, Sparkles } from 'lucide-react';
import AuthLayout from '../components/AuthLayout';
import Button from '../components/Button';
import FormInput from '../components/FormInput';
import { useAuth } from '../context/AuthContext';
import { validateLoginForm } from '../utils/validation';

/**
 * Login page with Email and Password fields, validation, show/hide toggle,
 * localStorage demo auth, and redirect to Health Tracker on success.
 */
export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, isAuthenticated, login, logout } = useAuth();

  const registeredEmail = location.state?.registeredEmail ?? '';
  const justRegistered = Boolean(location.state?.justRegistered);

  const [email, setEmail] = useState(registeredEmail);
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [authError, setAuthError] = useState('');

  const handleFieldChange = (field, value) => {
    if (field === 'email') setEmail(value);
    if (field === 'password') setPassword(value);
    setFieldErrors((prev) => ({ ...prev, [field]: '' }));
    setAuthError('');
  };

  const fillDemoCredentials = () => {
    setEmail('alex@healthify.com');
    setPassword('Password123');
    setFieldErrors({});
    setAuthError('');
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    setAuthError('');

    const errors = validateLoginForm({ email, password });
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    const result = login({ email, password });
    if (!result.ok) {
      setAuthError(result.error);
      return;
    }

    navigate('/health-tracker');
  };

  return (
    <AuthLayout
      badge="Member Sign In"
      title="Welcome back"
      subtitle="Sign in with your email and password to open your Health Tracker."
      footer={
        <>
          New to Healthify?{' '}
          <Link to="/register" className="font-semibold text-[#2D6A4F] hover:text-[#1B4332]">
            Create an account
          </Link>
        </>
      }
    >
      {isAuthenticated ? (
        <div className="rounded-2xl border border-[#CBE5D1] bg-[#EDF8F0] p-6 text-center">
          <CheckCircle2 className="mx-auto h-10 w-10 text-[#2D6A4F]" />
          <h2 className="mt-3 font-display text-xl font-semibold text-[#1B4332]">
            Signed in as {user.fullName}
          </h2>
          <p className="mt-1 text-sm text-[#4C6156]">{user.email}</p>
          <div className="mt-5 flex flex-wrap justify-center gap-3">
            <Link to="/health-tracker">
              <Button>Go to Health Tracker</Button>
            </Link>
            <Button variant="outline" onClick={logout}>
              <LogOut className="h-4 w-4" />
              Logout
            </Button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          {justRegistered && (
            <div className="rounded-xl border border-[#CBE5D1] bg-[#EDF8F0] px-3.5 py-2.5 text-xs font-medium text-[#1B4332]">
              Account created successfully! Sign in below to continue.
            </div>
          )}

          {authError && (
            <div
              role="alert"
              className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700"
            >
              {authError}
            </div>
          )}

          <FormInput
            id="login-email"
            type="email"
            label="Email"
            icon={Mail}
            placeholder="alex@healthify.com"
            value={email}
            onChange={(e) => handleFieldChange('email', e.target.value)}
            error={fieldErrors.email}
            autoComplete="email"
            required
          />

          <FormInput
            id="login-password"
            type={showPassword ? 'text' : 'password'}
            label="Password"
            icon={Lock}
            placeholder="Enter your password"
            value={password}
            onChange={(e) => handleFieldChange('password', e.target.value)}
            error={fieldErrors.password}
            autoComplete="current-password"
            required
            rightElement={
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="text-[#64786D] hover:text-[#1B4332] cursor-pointer"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            }
          />

          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#E6DEC8] bg-[#FAF7F2] px-3.5 py-2.5 text-xs">
            <span className="text-[#4C6156]">
              Demo: <strong className="text-[#1B4332]">alex@healthify.com</strong> /{' '}
              <strong className="text-[#1B4332]">Password123</strong>
            </span>
            <button
              type="button"
              onClick={fillDemoCredentials}
              className="inline-flex items-center gap-1 font-semibold text-[#2D6A4F] hover:text-[#1B4332] cursor-pointer"
            >
              <Sparkles className="h-3.5 w-3.5" />
              Fill Demo
            </button>
          </div>

          <Button type="submit" size="lg" className="w-full">
            Login
          </Button>
        </form>
      )}
    </AuthLayout>
  );
}
