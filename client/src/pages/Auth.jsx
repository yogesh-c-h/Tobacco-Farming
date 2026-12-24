import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import api, { msg } from '../api';

export default function Auth({ mode }) {
  const reg = mode === 'register';
  const go = useNavigate();
  const [v, setV] = useState({ name: '', email: '', password: '' });
  const [busy, setBusy] = useState(false);

  const set = (k) => (e) => setV({ ...v, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    if (reg && !v.name.trim()) return toast.error('Enter your name');
    if (!/^\S+@\S+\.\S+$/.test(v.email)) return toast.error('Enter a valid email address');
    if (v.password.length < 6) return toast.error('Password must be at least 6 characters');
    setBusy(true);
    try {
      const { data } = await api.post('/auth/' + mode, v);
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
      toast.success(reg ? 'Account created' : 'Welcome back');
      go('/');
    } catch (er) {
      toast.error(await msg(er));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 md:p-8">
      {/* Pure Liquid Glass Split Card */}
      <div className="w-full max-w-4xl liquid-glass rounded-[32px] overflow-hidden grid grid-cols-1 md:grid-cols-2 shadow-2xl">
        
        {/* Left Side: Farm Image Banner (Desktop) */}
        <div className="relative hidden md:block min-h-[480px]">
          <img
            src="https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1000&q=80"
            alt="Tobacco Farm"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-emerald-950/60 via-emerald-900/15 to-transparent flex flex-col justify-end p-8 text-white">
            <span className="w-fit rounded-full bg-white/30 backdrop-blur-md border border-white/50 px-3 py-1 text-xs font-semibold mb-3">
              Season 2026–27
            </span>
            <h2 className="text-2xl font-bold leading-snug">
              Tobacco Farming Expense &amp; Management System
            </h2>
            <p className="text-xs text-white/85 mt-2">
              Track your farm fields, daily labour wages, expenses, and income cleanly in one place.
            </p>
          </div>
        </div>

        {/* Right Side: Pure Liquid Glass Form */}
        <form onSubmit={submit} className="p-7 md:p-10 flex flex-col justify-center space-y-4">
          {/* Mobile Header Image */}
          <div className="md:hidden mb-2 flex items-center gap-3">
            <img
              src="https://images.unsplash.com/photo-1523348837708-15d4a09cfac2?auto=format&fit=crop&w=120&q=80"
              alt="Farm Logo"
              className="w-11 h-11 rounded-2xl object-cover ring-2 ring-white/80 shadow-sm shrink-0"
            />
            <div>
              <h1 className="text-sm font-bold text-emerald-950 leading-tight">
                Tobacco Farm Manager
              </h1>
              <p className="text-[11px] text-emerald-900/70">Expense &amp; Management</p>
            </div>
          </div>

          <div>
            <h1 className="text-2xl font-bold text-emerald-950">
              {reg ? 'Create Account 🌿' : 'Welcome Back 👋'}
            </h1>
            <p className="text-xs text-emerald-900/75 mt-1">
              {reg ? 'Create your account to get started' : 'Log in to your farm records'}
            </p>
          </div>

          {reg && (
            <input
              className="inp"
              placeholder="Full name"
              value={v.name}
              onChange={set('name')}
            />
          )}

          <input
            className="inp"
            type="email"
            placeholder="Email"
            value={v.email}
            onChange={set('email')}
          />

          <input
            className="inp"
            type="password"
            placeholder="Password (min 6 characters)"
            value={v.password}
            onChange={set('password')}
          />

          <button className="btn w-full !py-3 mt-1" disabled={busy}>
            {busy ? 'Please wait...' : reg ? 'Create account' : 'Log in'}
          </button>

          <p className="text-center text-xs text-emerald-950/80 pt-2">
            {reg ? (
              <>
                Have an account?{' '}
                <Link className="font-bold text-emerald-700 hover:text-emerald-900 underline" to="/login">
                  Log in
                </Link>
              </>
            ) : (
              <>
                New here?{' '}
                <Link className="font-bold text-emerald-700 hover:text-emerald-900 underline" to="/register">
                  Create an account
                </Link>
              </>
            )}
          </p>
        </form>
      </div>
    </div>
  );
}
