
import { errorMessage } from '../lib/feedback';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Register() {
  const { register, loading } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    confirm: ''
  });

  const [error, setError] = useState('');

  const updateField = (event) => {
    const { name, value } = event.target;

    setForm((current) => ({
      ...current,
      [name]: value
    }));

    setError('');
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');

    const name = form.name.trim();
    const email = form.email.trim();
    const phone = form.phone.trim();

    if (!name || !email || !phone) {
      setError('Please complete all required fields.');
      return;
    }

    if (form.password.length < 8) {
      setError('Password must be at least 8 characters.');
      return;
    }

    if (form.password !== form.confirm) {
      setError('Passwords do not match.');
      return;
    }

    try {
      await register(name, email, form.password, phone);
      navigate('/packages');
    } catch (failure) {
      setError(errorMessage(failure));
    }
  };

  return (
    <section className="auth-page">
      <form
        className="form-card auth-card"
        onSubmit={handleSubmit}
      >
        <span className="eyebrow">
          BEGIN YOUR JOURNEY WITH BEYOND ATLAS
        </span>

        <h1>Create your account</h1>

        <p className="muted">
          Sign up to explore destinations and manage your travel plans.
        </p>

        <label>
          Full name
          <input
            required
            maxLength={150}
            name="name"
            autoComplete="name"
            value={form.name}
            onChange={updateField}
            placeholder="Enter your full name"
          />
        </label>

        <label>
          Email address
          <input
            required
            maxLength={254}
            type="email"
            name="email"
            autoComplete="email"
            value={form.email}
            onChange={updateField}
            placeholder="you@example.com"
          />
        </label>

        <label>
          Phone number
          <input
            required
            maxLength={30}
            type="tel"
            pattern="[0-9+ ()\-]{8,30}"
            name="phone"
            autoComplete="tel"
            value={form.phone}
            onChange={updateField}
            placeholder="+91 98765 43210"
          />
        </label>

        <label>
          Password
          <input
            required
            minLength={8}
            type="password"
            name="password"
            autoComplete="new-password"
            value={form.password}
            onChange={updateField}
            placeholder="At least 8 characters"
          />
        </label>

        <label>
          Confirm password
          <input
            required
            minLength={8}
            type="password"
            name="confirm"
            autoComplete="new-password"
            value={form.confirm}
            onChange={updateField}
            placeholder="Enter your password again"
          />
        </label>

        {error && (
          <p className="form-error" role="alert">
            {error}
          </p>
        )}

        <button
          className="button full"
          type="submit"
          disabled={loading}
        >
          {loading ? 'Creating account...' : 'Create account'}
        </button>

        <p>
          Already have an account?{' '}
          <Link className="text-link" to="/login">
            Sign in
          </Link>
        </p>
      </form>
    </section>
  );
}
