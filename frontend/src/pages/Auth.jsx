import { useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';

export function Auth({ onAuthSuccess }) {
  const { login, signup } = useAuth();
  const [isLogin, setIsLogin] = useState(true);
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  function update(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  async function submit(event) {
    event.preventDefault();
    setLoading(true);
    setError('');

    try {
      if (isLogin) {
        await login(form.email, form.password);
      } else {
        await signup(form.name, form.email, form.password);
      }
      if (onAuthSuccess) {
        onAuthSuccess();
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-container">
      <div className="auth-card panel">
        <div className="auth-tabs">
          <button
            type="button"
            className={isLogin ? 'auth-tab active' : 'auth-tab'}
            onClick={() => {
              setIsLogin(true);
              setError('');
            }}
          >
            Sign In
          </button>
          <button
            type="button"
            className={!isLogin ? 'auth-tab active' : 'auth-tab'}
            onClick={() => {
              setIsLogin(false);
              setError('');
            }}
          >
            Register
          </button>
        </div>

        <form onSubmit={submit} className="auth-form">
          <h2>{isLogin ? 'Welcome Back' : 'Create an Account'}</h2>
          <p className="subtitle">
            {isLogin ? 'Enter your details to sign in to your account' : 'Provide your details to get started'}
          </p>

          {error && <div className="alert">{error}</div>}

          {!isLogin && (
            <label>
              Name
              <input
                type="text"
                required
                placeholder="Your Name"
                value={form.name}
                onChange={(e) => update('name', e.target.value)}
              />
            </label>
          )}

          <label>
            Email Address
            <input
              type="email"
              required
              placeholder="customer@example.com"
              value={form.email}
              onChange={(e) => update('email', e.target.value)}
            />
          </label>

          <label>
            Password
            <input
              type="password"
              required
              placeholder="••••••••"
              minLength={6}
              value={form.password}
              onChange={(e) => update('password', e.target.value)}
            />
          </label>

          <button type="submit" className="primary wide" disabled={loading}>
            {loading ? 'Please wait...' : isLogin ? 'Sign In' : 'Sign Up'}
          </button>
        </form>
      </div>
    </div>
  );
}
