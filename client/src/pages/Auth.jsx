import { useState } from 'react'; import { Link, useNavigate } from 'react-router-dom'; import toast from 'react-hot-toast'; import api, { msg } from '../api';
export default function Auth({ mode }) {
  const reg = mode === 'register', go = useNavigate(), [v, setV] = useState({ name: '', email: '', password: '' }), [busy, setBusy] = useState(false);
  const set = k => e => setV({ ...v, [k]: e.target.value });
  const submit = async e => {
    e.preventDefault();
    if (reg && !v.name.trim()) return toast.error('Enter your name');
    if (!/^\S+@\S+\.\S+$/.test(v.email)) return toast.error('Enter a valid email address');
    if (v.password.length < 6) return toast.error('Password must be at least 6 characters');
    setBusy(true);
    try { const { data } = await api.post('/auth/' + mode, v); localStorage.setItem('token', data.token); localStorage.setItem('user', JSON.stringify(data.user)); toast.success(reg ? 'Account created' : 'Welcome back'); go('/'); }
    catch (er) { toast.error(await msg(er)); } finally { setBusy(false); }
  };
  return (
    <div className="flex min-h-screen items-center justify-center bg-green-50 p-4">
      <form onSubmit={submit} className="card w-full max-w-sm space-y-4 p-6">
        <div><h1 className="text-xl font-bold text-green-800">Tobacco Farming Expense &amp; Management System</h1><p className="text-sm text-gray-500">{reg ? 'Create your account' : 'Log in to your farm records'}</p></div>
        {reg && <input className="inp" placeholder="Full name" value={v.name} onChange={set('name')} />}
        <input className="inp" type="email" placeholder="Email" value={v.email} onChange={set('email')} />
        <input className="inp" type="password" placeholder="Password (min 6 characters)" value={v.password} onChange={set('password')} />
        <button className="btn w-full" disabled={busy}>{busy ? 'Please wait...' : reg ? 'Create account' : 'Log in'}</button>
        <p className="text-center text-sm">{reg ? <>Have an account? <Link className="text-green-700 underline" to="/login">Log in</Link></> : <>New here? <Link className="text-green-700 underline" to="/register">Create an account</Link></>}</p>
      </form>
    </div>);
}
