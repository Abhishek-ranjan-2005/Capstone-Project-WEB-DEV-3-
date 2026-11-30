import { useState } from 'react';
import { Link, Navigate, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../components/Toast.jsx';
import AuthShell from '../components/AuthShell.jsx';
import { Icon } from '../components/Icon.jsx';

export default function Login() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const toast = useToast();
  const [form, setForm] = useState({ email: '', password: '' });
  const [show, setShow] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  if (user) return <Navigate to="/app" replace />;

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      await login(form.email, form.password);
      toast('Welcome back', 'Your notes are ready.');
      navigate(location.state?.from?.pathname || '/app', { replace: true });
    } catch (err) {
      setError(err.message === 'Failed to fetch' ? "Can't reach the server. Is the backend running?" : err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthShell
      title="Welcome back."
      sub="Log in and pick up where you left off."
      footer={<>New here? <Link to="/register">Create an account</Link></>}
    >
      <form onSubmit={handleSubmit} className="form">
        {error && <p className="err" role="alert">{error}</p>}
        <label>Email
          <input className="in" type="email" name="email" value={form.email} onChange={handleChange} required autoComplete="email" placeholder="you@example.com" />
        </label>
        <label>Password
          <span className="pw">
            <input className="in" type={show ? 'text' : 'password'} name="password" value={form.password} onChange={handleChange} required autoComplete="current-password" placeholder="••••••••" />
            <button type="button" className="ib" onClick={() => setShow(!show)} aria-label={show ? 'Hide password' : 'Show password'}><Icon n={show ? 'eyeOff' : 'eye'} /></button>
          </span>
        </label>
        <button className="btn brand-btn full" disabled={busy}>{busy ? 'Logging in…' : 'Log in'}</button>
        <button type="button" className="btn full" onClick={() => setForm({ email: 'demo@notespace.com', password: 'Demo@123' })}>
          <Icon n="spark" /> Fill demo account
        </button>
      </form>
    </AuthShell>
  );
}
