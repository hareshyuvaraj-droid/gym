import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

export default function Login() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await login(form.email, form.password);
      toast.success('Welcome back! 💪');
      navigate('/');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed — check your details.');
    } finally { setLoading(false); }
  };

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }}>
      {/* Background glow */}
      <div style={{ position: 'fixed', top: '30%', left: '50%', transform: 'translate(-50%,-50%)', width: 600, height: 600, background: 'radial-gradient(circle, rgba(255,69,0,0.06) 0%, transparent 70%)', pointerEvents: 'none' }} />

      <div style={{ width: '100%', maxWidth: 420, position: 'relative', zIndex: 1 }}>
        {/* Logo */}
        <div style={{ textAlign: 'center', marginBottom: 36 }}>
          <div style={{ fontFamily: 'var(--font-display)', fontSize: 58, letterSpacing: 5, color: 'var(--accent)', lineHeight: 1 }}>APEX</div>
          <div style={{ color: 'var(--text3)', fontSize: 14, marginTop: 6, letterSpacing: 0.3 }}>Everyone starts somewhere. Let's build yours.</div>
        </div>

        <div className="card animate-in" style={{ padding: '28px 28px' }}>
          <h2 style={{ fontSize: 20, fontWeight: 700, marginBottom: 22 }}>Sign In</h2>
          <form onSubmit={handleSubmit}>
            <div style={{ marginBottom: 14 }}>
              <label className="label">Email</label>
              <input className="input" type="email" placeholder="athlete@email.com"
                value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} required />
            </div>
            <div style={{ marginBottom: 22 }}>
              <label className="label">Password</label>
              <input className="input" type="password" placeholder="••••••••"
                value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} required />
            </div>
            <button className="btn btn-primary btn-full btn-lg" type="submit" disabled={loading}>
              {loading ? <><div className="spinner" /> Signing in…</> : '⚡ Let\'s Train'}
            </button>
          </form>
          <p style={{ textAlign: 'center', marginTop: 18, color: 'var(--text2)', fontSize: 14 }}>
            New here? <Link to="/register" style={{ color: 'var(--accent)', fontWeight: 700 }}>Create Account</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
