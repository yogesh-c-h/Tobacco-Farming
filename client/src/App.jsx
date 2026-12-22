import { useState } from 'react'; import { NavLink, Navigate, Route, Routes, useNavigate } from 'react-router-dom';
import Auth from './pages/Auth'; import Dashboard from './pages/Dashboard'; import Resource from './pages/Resource'; import Reports from './pages/Reports';
import { resources } from './resources';

const nav = [['/', 'Dashboard'], ['/farms', 'Farms'], ['/expenses', 'Expenses'], ['/labour', 'Labour'], ['/income', 'Income'], ['/reports', 'Reports']];
function Layout({ children }) {
  const [open, setOpen] = useState(false), go = useNavigate(), user = JSON.parse(localStorage.getItem('user') || '{}');
  const logout = () => { localStorage.clear(); go('/login'); };
  return (
    <div className="min-h-screen md:flex">
      <header className="flex items-center justify-between bg-green-800 p-3 text-white md:hidden">
        <b>Tobacco Farm Manager</b><button onClick={() => setOpen(!open)} aria-label="Menu" className="rounded border border-green-600 px-3 py-1">Menu</button>
      </header>
      <aside className={`${open ? 'block' : 'hidden'} w-full shrink-0 bg-green-800 p-4 text-green-50 md:block md:min-h-screen md:w-60`}>
        <div className="mb-6 hidden text-lg font-bold md:block">Tobacco Farming<br />Management</div>
        <nav className="space-y-1">{nav.map(([to, l]) => (
          <NavLink key={to} to={to} end={to === '/'} onClick={() => setOpen(false)} className={({ isActive }) => `block rounded-lg px-3 py-2 text-sm ${isActive ? 'bg-white font-semibold text-green-800' : 'hover:bg-green-700'}`}>{l}</NavLink>))}</nav>
        <div className="mt-6 border-t border-green-700 pt-4 text-sm"><div className="truncate">{user.name}</div><button onClick={logout} className="mt-2 underline">Log out</button></div>
      </aside>
      <main className="min-w-0 flex-1 p-4 md:p-8">{children}</main>
    </div>);
}
const Private = ({ children }) => localStorage.getItem('token') ? <Layout>{children}</Layout> : <Navigate to="/login" replace />;
export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Auth mode="login" />} /><Route path="/register" element={<Auth mode="register" />} />
      <Route path="/" element={<Private><Dashboard /></Private>} />
      {Object.keys(resources).map(n => <Route key={n} path={'/' + n} element={<Private><Resource name={n} /></Private>} />)}
      <Route path="/reports" element={<Private><Reports /></Private>} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>);
}
