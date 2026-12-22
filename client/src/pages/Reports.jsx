import { useState } from 'react'; import toast from 'react-hot-toast'; import api, { money, msg } from '../api';
const TYPES = [['daily', 'Daily expense report'], ['monthly', 'Monthly expense report'], ['yearly', 'Yearly expense report'], ['farm', 'Farm-wise expense report'], ['income-expense', 'Income vs expense report'], ['profit-loss', 'Profit & loss report']];
const now = new Date();
export default function Reports() {
  const [type, setType] = useState('daily'), [p, setP] = useState({ date: now.toISOString().slice(0, 10), month: now.getMonth() + 1, year: now.getFullYear() }), [rep, setRep] = useState(null), [busy, setBusy] = useState(false);
  const run = async format => {
    setBusy(true);
    try {
      if (!format) { setRep((await api.get('/reports/' + type, { params: p })).data); return; }
      const { data } = await api.get('/reports/' + type, { params: { ...p, format }, responseType: 'blob' });
      const a = document.createElement('a'); a.href = URL.createObjectURL(data); a.download = `${type}-report.${format}`; a.click(); URL.revokeObjectURL(a.href);
    } catch (e) { toast.error(await msg(e)); } finally { setBusy(false); }
  };
  const num = v => typeof v === 'number' ? money(v) : v;
  return (
    <div className="space-y-4"><h1 className="text-2xl font-bold text-green-900">Reports</h1>
      <div className="card flex flex-wrap items-end gap-3">
        <label className="text-sm">Report<select className="inp mt-1" value={type} onChange={e => { setType(e.target.value); setRep(null); }}>{TYPES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></label>
        {type === 'daily' && <label className="text-sm">Date<input type="date" className="inp mt-1" value={p.date} onChange={e => setP({ ...p, date: e.target.value })} /></label>}
        {type === 'monthly' && <label className="text-sm">Month<select className="inp mt-1" value={p.month} onChange={e => setP({ ...p, month: +e.target.value })}>{Array.from({ length: 12 }, (_, i) => <option key={i} value={i + 1}>{new Date(2000, i).toLocaleString('en', { month: 'long' })}</option>)}</select></label>}
        {type !== 'daily' && <label className="text-sm">Year<input type="number" className="inp mt-1 !w-28" value={p.year} onChange={e => setP({ ...p, year: +e.target.value })} /></label>}
        <button className="btn" disabled={busy} onClick={() => run()}>Preview</button><button className="btn2" disabled={busy} onClick={() => run('pdf')}>Download PDF</button><button className="btn2" disabled={busy} onClick={() => run('xlsx')}>Download Excel</button>
      </div>
      {rep && <div className="card overflow-x-auto"><h2 className="mb-3 font-semibold text-green-900">{rep.title}</h2>
        <table className="w-full text-sm"><thead><tr className="border-b text-left">{rep.columns.map(c => <th key={c} className="px-2 py-1">{c}</th>)}</tr></thead>
          <tbody>{rep.rows.map((r, i) => <tr key={i} className={`border-b ${i === rep.rows.length - 1 ? 'font-bold' : ''}`}>{r.map((v, j) => <td key={j} className="px-2 py-1">{num(v)}</td>)}</tr>)}</tbody></table>
        {!rep.rows.length && <p className="py-4 text-gray-500">No data for this period.</p>}</div>}
    </div>);
}
