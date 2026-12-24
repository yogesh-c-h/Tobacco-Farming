import { useState } from 'react';
import toast from 'react-hot-toast';
import api, { money, msg } from '../api';

const TYPES = [
  ['daily', 'Daily expense report'],
  ['monthly', 'Monthly expense report'],
  ['yearly', 'Yearly expense report'],
  ['farm', 'Farm-wise expense report'],
  ['income-expense', 'Income vs expense report'],
  ['profit-loss', 'Profit & loss report'],
];
const now = new Date();

export default function Reports() {
  const [type, setType] = useState('daily');
  const [p, setP] = useState({
    date: now.toISOString().slice(0, 10),
    month: now.getMonth() + 1,
    year: now.getFullYear(),
  });
  const [rep, setRep] = useState(null);
  const [busy, setBusy] = useState(false);

  const run = async (format) => {
    setBusy(true);
    try {
      if (!format) {
        setRep((await api.get('/reports/' + type, { params: p })).data);
        return;
      }
      const { data } = await api.get('/reports/' + type, {
        params: { ...p, format },
        responseType: 'blob',
      });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(data);
      a.download = `${type}-report.${format}`;
      a.click();
      URL.revokeObjectURL(a.href);
    } catch (e) {
      toast.error(await msg(e));
    } finally {
      setBusy(false);
    }
  };

  const num = (v) => (typeof v === 'number' ? money(v) : v);

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="text-2xl font-bold text-emerald-950">📊 Reports</h1>
          <p className="text-xs text-emerald-900/75 mt-0.5">
            Preview, download PDF or Excel reports for your tobacco farm.
          </p>
        </div>
      </div>

      {/* Filters Card */}
      <div className="card flex flex-wrap items-end gap-3">
        <label className="text-xs font-semibold text-emerald-950">
          Report
          <select
            className="inp mt-1 min-w-[200px]"
            value={type}
            onChange={(e) => {
              setType(e.target.value);
              setRep(null);
            }}
          >
            {TYPES.map(([v, l]) => (
              <option key={v} value={v} className="text-emerald-950">
                {l}
              </option>
            ))}
          </select>
        </label>

        {type === 'daily' && (
          <label className="text-xs font-semibold text-emerald-950">
            Date
            <input
              type="date"
              className="inp mt-1"
              value={p.date}
              onChange={(e) => setP({ ...p, date: e.target.value })}
            />
          </label>
        )}

        {type === 'monthly' && (
          <label className="text-xs font-semibold text-emerald-950">
            Month
            <select
              className="inp mt-1"
              value={p.month}
              onChange={(e) => setP({ ...p, month: +e.target.value })}
            >
              {Array.from({ length: 12 }, (_, i) => (
                <option key={i} value={i + 1} className="text-emerald-950">
                  {new Date(2000, i).toLocaleString('en', { month: 'long' })}
                </option>
              ))}
            </select>
          </label>
        )}

        {type !== 'daily' && (
          <label className="text-xs font-semibold text-emerald-950">
            Year
            <input
              type="number"
              className="inp mt-1 !w-28"
              value={p.year}
              onChange={(e) => setP({ ...p, year: +e.target.value })}
            />
          </label>
        )}

        <button className="btn" disabled={busy} onClick={() => run()}>
          {busy ? 'Loading...' : 'Preview'}
        </button>
        <button className="btn2" disabled={busy} onClick={() => run('pdf')}>
          Download PDF
        </button>
        <button className="btn2" disabled={busy} onClick={() => run('xlsx')}>
          Download Excel
        </button>
      </div>

      {/* Report Table */}
      {rep && (
        <div className="card overflow-x-auto !p-0">
          <div className="px-5 py-4 border-b border-white/60">
            <h2 className="text-base font-bold text-emerald-950">{rep.title}</h2>
          </div>
          <table className="w-full text-left text-sm">
            <thead className="bg-emerald-600/15 text-emerald-950 border-b border-white/60">
              <tr>
                {rep.columns.map((c) => (
                  <th key={c} className="whitespace-nowrap px-4 py-3 font-semibold text-xs uppercase tracking-wider">
                    {c}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-white/40 text-emerald-950">
              {rep.rows.map((r, i) => (
                <tr
                  key={i}
                  className={`transition hover:bg-white/40 ${
                    i === rep.rows.length - 1
                      ? 'bg-emerald-500/15 font-bold text-emerald-950'
                      : ''
                  }`}
                >
                  {r.map((v, j) => (
                    <td key={j} className="whitespace-nowrap px-4 py-3">
                      {num(v)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
          {!rep.rows.length && (
            <p className="py-8 text-center text-sm text-emerald-900/70">
              No data for this period.
            </p>
          )}
        </div>
      )}
    </div>
  );
}
