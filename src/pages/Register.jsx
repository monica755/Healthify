import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CheckCircle2, Eye, EyeOff, Lock, LogOut, Mail, User } from 'lucide-react';
import AuthLayout from '../components/AuthLayout';
import Button from '../components/Button';
import FormInput from '../components/FormInput';
import { useAuth } from '../context/AuthContext';
import { validateRegisterForm } from '../utils/validation';

/**
 * Register page with Full Name, Email, Password, and Confirm Password fields,
 * form validation, password visibility toggles, and localStorage user persistence.
 */
export default function Register() {
  const navigate = useNavigate();
  const { user, isAuthenticated, register, logout } = useAuth();

  const [form, setForm] = useState({
    fullName: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [authError, setAuthError] = useState('');

  const updateField = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    setFieldErrors((prev) => ({ ...prev, [field]: '' }));
    setAuthError('');
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    setAuthError('');

    const errors = validateRegisterForm(form);
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    const result = register({
      fullName: form.fullName,
      email: form.email,
      password: form.password,
    });

    if (!result.ok) {
      setAuthError(result.error);
      return;
    }

    navigate('/login', {
      state: {
        justRegistered: true,
        registeredEmail: form.email.trim(),
      },
    });
  };

  return (
    <AuthLayout
      badge="Join Healthify"
      title="Create your account"
      subtitle="Register with your details to start tracking your daily wellness."
      footer={
        <>
          Already have an account?{' '}
          <Link to="/login" className="font-semibold text-[#2D6A4F] hover:text-[#1B4332]">
            Sign in here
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
          <p className="mt-1 text-sm text-[#4C6156]">
            Logout first if you want to register a different account.
          </p>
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
          {authError && (
            <div
              role="alert"
              className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700"
            >
              {authError}
            </div>
          )}

          <FormInput
            id="reg-fullname"
            type="text"
            label="Full Name"
            icon={User}
            placeholder="Alex Morgan"
            value={form.fullName}
            onChange={(e) => updateField('fullName', e.target.value)}
            error={fieldErrors.fullName}
            autoComplete="name"
            required
          />

          <FormInput
            id="reg-email"
            type="email"
            label="Email"
            icon={Mail}
            placeholder="alex@example.com"
            value={form.email}
            onChange={(e) => updateField('email', e.target.value)}
            error={fieldErrors.email}
            autoComplete="email"
            required
          />

          <FormInput
            id="reg-password"
            type={showPassword ? 'text' : 'password'}
            label="Password"
            icon={Lock}
            placeholder="At least 6 characters"
            value={form.password}
            onChange={(e) => updateField('password', e.target.value)}
            error={fieldErrors.password}
            autoComplete="new-password"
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

          <FormInput
            id="reg-confirm-password"
            type={showConfirmPassword ? 'text' : 'password'}
            label="Confirm Password"
            icon={Lock}
            placeholder="Re-enter your password"
            value={form.confirmPassword}
            onChange={(e) => updateField('confirmPassword', e.target.value)}
            error={fieldErrors.confirmPassword}
            autoComplete="new-password"
            required
            rightElement={
              <button
                type="button"
                onClick={() => setShowConfirmPassword((prev) => !prev)}
                aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
                className="text-[#64786D] hover:text-[#1B4332] cursor-pointer"
              >
                {showConfirmPassword ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            }
          />

          <Button type="submit" size="lg" className="w-full">
            Create Account
          </Button>
        </form>
      )}
    </AuthLayout>
  );
}
