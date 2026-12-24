import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import api, { money, msg } from '../api';

const COLORS = [
  '#10b981',
  '#f59e0b',
  '#06b6d4',
  '#8b5cf6',
  '#ec4899',
  '#0369a1',
  '#84cc16',
  '#ef4444',
  '#64748b',
  '#14b8a6',
];

const cards = [
  ['totalExpenses', 'Total farming expenses', '💸', 'from-amber-400/20 to-orange-400/10'],
  ['labour', 'Labour expenses', '👷', 'from-sky-400/20 to-blue-400/10'],
  ['fertilizer', 'Fertilizer expenses', '🌱', 'from-emerald-400/20 to-green-400/10'],
  ['pesticide', 'Pesticide expenses', '🧪', 'from-violet-400/20 to-purple-400/10'],
  ['machinery', 'Machinery expenses', '🚜', 'from-slate-400/20 to-gray-400/10'],
  ['other', 'Other expenses', '📦', 'from-rose-400/20 to-pink-400/10'],
  ['totalIncome', 'Total income', '💰', 'from-teal-400/20 to-emerald-400/10'],
  ['net', 'Net profit / loss', '📈', 'from-green-400/25 to-emerald-500/15'],
];

const Chart = ({ title, data, x }) => (
  <div className="card">
    <h3 className="mb-4 text-base font-bold text-emerald-950">{title}</h3>
    <ResponsiveContainer width="100%" height={270}>
      <BarChart data={data}>
        <CartesianGrid strokeDasharray="3 3" stroke="rgba(16, 60, 42, 0.12)" />
        <XAxis dataKey={x} tick={{ fill: '#064e3b', fontSize: 12 }} />
        <YAxis width={60} tick={{ fill: '#064e3b', fontSize: 12 }} />
        <Tooltip
          formatter={money}
          contentStyle={{
            background: 'rgba(255, 255, 255, 0.85)',
            backdropFilter: 'blur(12px)',
            border: '1px solid rgba(255, 255, 255, 0.9)',
            borderRadius: '14px',
            color: '#064e3b',
          }}
        />
        <Legend />
        <Bar dataKey="expense" name="Expenses" fill="#f59e0b" radius={[6, 6, 0, 0]} />
        <Bar dataKey="income" name="Income" fill="#10b981" radius={[6, 6, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  </div>
);

export default function Dashboard() {
  const [year, setYear] = useState(new Date().getFullYear());
  const [d, setD] = useState(null);
  const user = JSON.parse(localStorage.getItem('user') || '{}');

  useEffect(() => {
    api
      .get('/dashboard', { params: { year } })
      .then((r) => setD(r.data))
      .catch(async (e) => toast.error(await msg(e)));
  }, [year]);

  if (!d) {
    return (
      <div className="card flex items-center justify-center py-16">
        <p className="text-sm font-medium text-emerald-900 animate-pulse">
          Loading dashboard...
        </p>
      </div>
    );
  }

  const years = [...new Set([...d.yearly.map((y) => y.year), new Date().getFullYear()])].sort();

  return (
    <div className="space-y-5">
      {/* Pure Liquid Glass Hero Banner with Farm Image */}
      <div className="card !p-0 relative h-44 md:h-52 overflow-hidden">
        <img
          src="https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1400&q=80"
          alt="Tobacco Farm Banner"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-white/80 via-white/45 to-transparent backdrop-blur-[2px] flex flex-wrap items-center justify-between gap-4 px-6 md:px-8">
          <div>
            <span className="inline-block rounded-full bg-white/75 border border-white px-3 py-1 text-xs font-semibold text-emerald-800 mb-2">
              Season {year}
            </span>
            <h1 className="text-2xl md:text-3xl font-bold text-emerald-950">
              Welcome back{user.name ? `, ${user.name}` : ''}!
            </h1>
            <p className="text-xs md:text-sm text-emerald-950/80 mt-1 max-w-md">
              Live overview of your tobacco farming expenses, labour wages, and income.
            </p>
          </div>

          <div className="flex items-center gap-2 bg-white/60 backdrop-blur-md border border-white/80 rounded-2xl p-2 shadow-sm">
            <span className="text-xs font-semibold text-emerald-950 pl-2">Year:</span>
            <select
              className="inp !w-auto !py-1.5 !px-3 !rounded-xl !bg-white/80 font-semibold text-emerald-950 cursor-pointer"
              value={year}
              onChange={(e) => setYear(+e.target.value)}
            >
              {years.map((y) => (
                <option key={y} value={y} className="text-emerald-950">
                  {y}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Pending Labour Alert (Liquid Glass Style) */}
      {d.pendingLabour > 0 && (
        <div className="liquid-glass rounded-2xl px-5 py-3.5 flex items-center justify-between gap-3 border-amber-300/80 bg-amber-100/45">
          <div className="flex items-center gap-2.5 text-sm text-amber-950">
            <span className="text-lg">⚠️</span>
            <span>
              Pending labour payments: <b className="font-bold">{money(d.pendingLabour)}</b>
            </span>
          </div>
        </div>
      )}

      {/* 8 Pure Liquid Glass Stats Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map(([k, l, icon, bgTint]) => (
          <div
            key={k}
            className={`card flex items-start justify-between gap-3 bg-gradient-to-br ${bgTint}`}
          >
            <div className="min-w-0">
              <p className="text-xs font-medium text-emerald-900/75">
                {l} ({year})
              </p>
              <p
                className={`mt-2 text-2xl font-bold truncate ${
                  k === 'net'
                    ? d.totals.net >= 0
                      ? 'text-emerald-700'
                      : 'text-red-600'
                    : 'text-emerald-950'
                }`}
              >
                {money(d.totals[k])}
              </p>
            </div>
            <div className="w-11 h-11 rounded-2xl bg-white/65 border border-white/85 flex items-center justify-center text-xl shadow-sm shrink-0">
              {icon}
            </div>
          </div>
        ))}
      </div>

      {/* Monthly & Yearly Bar Charts */}
      <div className="grid gap-4 lg:grid-cols-2">
        <Chart title={`Monthly expenses & income, ${year}`} data={d.monthly} x="month" />
        <Chart title="Yearly expenses & income" data={d.yearly} x="year" />
      </div>

      {/* Expenses by Category Pie Chart */}
      <div className="card">
        <h3 className="mb-3 text-base font-bold text-emerald-950">
          Expenses by category, {year}
        </h3>
        {d.categories.length ? (
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={d.categories}
                dataKey="value"
                nameKey="name"
                outerRadius={100}
                innerRadius={52}
                paddingAngle={3}
                label={(e) => e.name}
              >
                {d.categories.map((_, i) => (
                  <Cell key={i} fill={COLORS[i % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip
                formatter={money}
                contentStyle={{
                  background: 'rgba(255, 255, 255, 0.85)',
                  backdropFilter: 'blur(12px)',
                  border: '1px solid rgba(255, 255, 255, 0.9)',
                  borderRadius: '14px',
                  color: '#064e3b',
                }}
              />
            </PieChart>
          </ResponsiveContainer>
        ) : (
          <p className="text-sm text-emerald-900/70 py-6 text-center">
            No expenses recorded for {year}. Add a farm, then record your first expense.
          </p>
        )}
      </div>
    </div>
  );
}
