import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../components/Toast.jsx';
import AuthShell from '../components/AuthShell.jsx';
import { Icon } from '../components/Icon.jsx';

const strength = (p) => {
  let s = 0;
  if (p.length >= 6) s++;
  if (p.length >= 10) s++;
  if (/[A-Z]/.test(p) && /[a-z]/.test(p)) s++;
  if (/\d/.test(p) && /[^A-Za-z0-9]/.test(p)) s++;
  return s;
};
const LABELS = ['Too short', 'Weak', 'Okay', 'Good', 'Strong'];

export default function Register() {
  const { user, register } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [show, setShow] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  if (user) return <Navigate to="/app" replace />;

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });
  const score = strength(form.password);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (form.password.length < 6) return setError('Password must be at least 6 characters');
    setBusy(true);
    try {
      await register(form.name, form.email, form.password);
      toast('Account created', `Welcome to NoteSpace, ${form.name.split(' ')[0]}!`);
      navigate('/app', { replace: true });
    } catch (err) {
      setError(err.message === 'Failed to fetch' ? "Can't reach the server. Is the backend running?" : err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthShell
      title="Start your first page."
      sub="Free, quick, and your notes stay yours."
      footer={<>Already registered? <Link to="/login">Log in</Link></>}
    >
      <form onSubmit={handleSubmit} className="form">
        {error && <p className="err" role="alert">{error}</p>}
        <label>Name
          <input className="in" name="name" value={form.name} onChange={handleChange} required autoComplete="name" placeholder="Your name" />
        </label>
        <label>Email
          <input className="in" type="email" name="email" value={form.email} onChange={handleChange} required autoComplete="email" placeholder="you@example.com" />
        </label>
        <label>Password
          <span className="pw">
            <input className="in" type={show ? 'text' : 'password'} name="password" value={form.password} onChange={handleChange} required autoComplete="new-password" placeholder="At least 6 characters" />
            <button type="button" className="ib" onClick={() => setShow(!show)} aria-label={show ? 'Hide password' : 'Show password'}><Icon n={show ? 'eyeOff' : 'eye'} /></button>
          </span>
        </label>
        {form.password && (
          <div className="meter" aria-live="polite">
            <div className="bars">{[1, 2, 3, 4].map((i) => <i key={i} className={i <= score ? `on s${score}` : ''} />)}</div>
            <small>{LABELS[score]}</small>
          </div>
        )}
        <button className="btn brand-btn full" disabled={busy}>{busy ? 'Creating…' : 'Create account'}</button>
      </form>
    </AuthShell>
  );
}
