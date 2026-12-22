import { useEffect, useState } from 'react'; import toast from 'react-hot-toast';
import { Bar, BarChart, CartesianGrid, Cell, Legend, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import api, { money, msg } from '../api';
const COLORS = ['#eb5a0c', '#65a30d', '#0d9488', '#ca8a04', '#92400e', '#0369a1', '#7c3aed', '#be123c', '#475569', '#16a34a'];
const cards = [['totalExpenses', 'Total farming expenses'], ['labour', 'Labour expenses'], ['fertilizer', 'Fertilizer expenses'], ['pesticide', 'Pesticide expenses'], ['machinery', 'Machinery expenses'], ['other', 'Other expenses'], ['totalIncome', 'Total income'], ['net', 'Net profit / loss']];
const Chart = ({ title, data, x }) => (
  <div className="card"><h3 className="mb-3 font-semibold text-green-900">{title}</h3>
    <ResponsiveContainer width="100%" height={260}><BarChart data={data}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey={x} /><YAxis width={55} /><Tooltip formatter={money} /><Legend />
      <Bar dataKey="expense" name="Expenses" fill="#b45309" radius={[3, 3, 0, 0]} /><Bar dataKey="income" name="Income" fill="#15803d" radius={[3, 3, 0, 0]} /></BarChart></ResponsiveContainer></div>);
export default function Dashboard() {
  const [year, setYear] = useState(new Date().getFullYear()), [d, setD] = useState(null);
  useEffect(() => { api.get('/dashboard', { params: { year } }).then(r => setD(r.data)).catch(async e => toast.error(await msg(e))); }, [year]);
  if (!d) return <p>Loading dashboard...</p>;
  const years = [...new Set([...d.yearly.map(y => y.year), new Date().getFullYear()])].sort();
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2"><h1 className="text-2xl font-bold text-green-900">Dashboard</h1>
        <select className="inp !w-auto" value={year} onChange={e => setYear(+e.target.value)}>Total {years.map(y => <option key={y}>{y}</option>)}</select></div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map(([k, l]) => <div key={k} className="card"><p className="text-sm text-gray-500">{l} ({year})</p>
          <p className={`mt-1 text-2xl font-bold ${k === 'net' ? (d.totals.net >= 0 ? 'text-green-700' : 'text-red-600') : 'text-green-900'}`}>{money(d.totals[k])}</p></div>)}
      </div>
      {d.pendingLabour > 0 && <p className="rounded-lg bg-amber-50 p-3 text-sm text-amber-800">Pending labour payments: <b>{money(d.pendingLabour)}</b></p>}
      <div className="grid gap-4 lg:grid-cols-2"><Chart title={`Monthly expenses & income, ${year}`} data={d.monthly} x="month" /><Chart title="Yearly expenses & income" data={d.yearly} x="year" /></div>
      <div className="card"><h3 className="mb-3 font-semibold text-green-900">Expenses by category, {year}</h3>
        {d.categories.length ? <ResponsiveContainer width="100%" height={280}><PieChart><Pie data={d.categories} dataKey="value" nameKey="name" outerRadius={95} label={e => e.name}>{d.categories.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}</Pie><Tooltip formatter={money} /></PieChart></ResponsiveContainer>
          : <p className="text-sm text-gray-500">No expenses recorded for {year}. Add a farm, then record your first expense.</p>}</div>
    </div>);
}
