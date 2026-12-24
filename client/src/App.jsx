/*import { useState } from 'react'; import { NavLink, Navigate, Route, Routes, useNavigate } from 'react-router-dom';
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
*/
import { useState } from 'react';
import { NavLink, Navigate, Route, Routes, useNavigate } from 'react-router-dom';
import Auth from './pages/Auth';
import Dashboard from './pages/Dashboard';
import Resource from './pages/Resource';
import Reports from './pages/Reports';
import { resources } from './resources';

const nav = [
  ['/', 'Dashboard', '🏠'],
  ['/farms', 'Farms', '🌿'],
  ['/expenses', 'Expenses', '💸'],
  ['/labour', 'Labour', '👷'],
  ['/income', 'Income', '💰'],
  ['/reports', 'Reports', '📊'],
];

function Layout({ children }) {
  const [open, setOpen] = useState(false);
  const go = useNavigate();
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const logout = () => {
    localStorage.clear();
    go('/login');
  };

  return (
    <div className="min-h-screen flex flex-col md:flex-row p-3 md:p-5 gap-4">
      {/* Mobile Liquid Glass Header */}
      <header className="flex items-center justify-between liquid-glass rounded-2xl p-3.5 text-emerald-950 md:hidden">
        <div className="flex items-center gap-2.5">
          <img
            src="https://images.unsplash.com/photo-1523348837708-15d4a09cfac2?auto=format&fit=crop&w=100&q=80"
            alt="Farm Logo"
            className="w-8 h-8 rounded-xl object-cover ring-2 ring-white/80"
          />
          <b className="text-sm font-bold">Tobacco Farm Manager</b>
        </div>
        <button
          onClick={() => setOpen(!open)}
          aria-label="Menu"
          className="btn2 !px-3 !py-1.5 !rounded-xl text-xs font-semibold"
        >
          {open ? 'Close' : 'Menu'}
        </button>
      </header>

      {/* Pure Liquid Glass Side Menu */}
      <aside
        className={`${
          open ? 'flex' : 'hidden'
        } md:flex flex-col justify-between w-full shrink-0 liquid-glass rounded-[28px] p-5 md:sticky md:top-5 md:h-[calc(100vh-2.5rem)] md:w-64 transition-all duration-300 z-30`}
      >
        <div>
          {/* Logo & Brand */}
          <div className="mb-6 hidden md:flex items-center gap-3 pb-5 border-b border-white/60">
            <img
              src="https://images.unsplash.com/photo-1523348837708-15d4a09cfac2?auto=format&fit=crop&w=120&q=80"
              alt="Farm Logo"
              className="w-11 h-11 rounded-2xl object-cover ring-2 ring-white/80 shadow-sm shrink-0"
            />
            <div>
              <div className="text-base font-bold leading-tight text-emerald-950">
                Tobacco Farm
              </div>
              <div className="text-[11px] font-medium text-emerald-900/70">
                Management System
              </div>
            </div>
          </div>

          {/* Working React Router Links */}
          <nav className="space-y-2">
            {nav.map(([to, l, icon]) => (
              <NavLink
                key={to}
                to={to}
                end={to === '/'}
                onClick={() => setOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-medium transition-all duration-300 ${
                    isActive
                      ? 'bg-gradient-to-r from-emerald-500 to-green-600 text-white shadow-lg shadow-emerald-600/30'
                      : 'text-emerald-950 hover:bg-white/55'
                  }`
                }
              >
                <span className="text-lg">{icon}</span>
                <span>{l}</span>
              </NavLink>
            ))}
          </nav>
        </div>

        {/* User Profile & Logout */}
        <div className="mt-6 rounded-2xl bg-white/45 border border-white/75 p-3.5 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-full bg-emerald-600 text-white flex items-center justify-center font-bold text-sm shrink-0">
              {user.name ? user.name[0].toUpperCase() : 'Y'}
            </div>
            <div className="truncate text-xs font-semibold text-emerald-950">
              {user.name || 'User'}
            </div>
          </div>
          <button
            onClick={logout}
            className="text-xs font-semibold text-emerald-900 hover:text-red-600 transition underline shrink-0"
          >
            Log out
          </button>
        </div>
      </aside>

      {/* Main Content Area (Renders Dashboard, Farms, Expenses, Labour, Income, Reports) */}
      <main className="min-w-0 flex-1">{children}</main>
    </div>
  );
}

const Private = ({ children }) =>
  localStorage.getItem('token') ? <Layout>{children}</Layout> : <Navigate to="/login" replace />;

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Auth mode="login" />} />
      <Route path="/register" element={<Auth mode="register" />} />
      <Route
        path="/"
        element={
          <Private>
            <Dashboard />
          </Private>
        }
      />
      {Object.keys(resources).map((n) => (
        <Route
          key={n}
          path={'/' + n}
          element={
            <Private>
              <Resource name={n} />
            </Private>
          }
        />
      ))}
      <Route
        path="/reports"
        element={
          <Private>
            <Reports />
          </Private>
        }
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}      


