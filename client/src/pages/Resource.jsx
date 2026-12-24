import { useCallback, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import api, { money, msg } from '../api';
import { resources } from '../resources';

const cell = (f, r) => {
  const v = f.f ? f.f(r) : r[f.k];
  if (v == null || v === '') return '—';
  if (f.t === 'date') return String(v).slice(0, 10);
  if (f.t === 'farm') return v.name || '—';
  if (f.t === 'money') return money(v);
  if (f.t === 'file') {
    return (
      <a
        className="text-emerald-700 font-semibold underline hover:text-emerald-900"
        href={'/uploads/' + v}
        target="_blank"
        rel="noreferrer"
      >
        View
      </a>
    );
  }
  return v;
};

export default function Resource({ name }) {
  const cfg = resources[name];
  const fields = cfg.fields;
  const cols = cfg.cols.map((c) =>
    typeof c === 'string' ? fields.find((f) => f.k === c) : c
  );

  const [rows, setRows] = useState([]);
  const [meta, setMeta] = useState({ page: 1, pages: 1, total: 0 });
  const [page, setPage] = useState(1);
  const [q, setQ] = useState('');
  const [fl, setFl] = useState({});
  const [range, setRange] = useState({});
  const [farms, setFarms] = useState([]);
  const [modal, setModal] = useState(null);
  const [vals, setVals] = useState({});
  const [file, setFile] = useState(null);
  const [errs, setErrs] = useState({});
  const [busy, setBusy] = useState(false);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    if (name !== 'farms') {
      api
        .get('/farms', { params: { limit: 100 } })
        .then((r) => setFarms(r.data.data))
        .catch(() => {});
    }
  }, [name]);

  useEffect(() => {
    const t = setTimeout(
      () =>
        api
          .get(cfg.url, { params: { page, limit: 10, q, ...fl, ...range } })
          .then((r) => {
            setRows(r.data.data);
            setMeta(r.data);
          })
          .catch(async (e) => toast.error(await msg(e))),
      300
    );
    return () => clearTimeout(t);
  }, [page, q, fl, range, tick, cfg.url]);

  const refresh = useCallback(() => setTick((t) => t + 1), []);

  const open = (item) => {
    const v = {};
    fields.forEach((f) => {
      if (f.t === 'file') return;
      const x = item?.[f.k];
      v[f.k] =
        f.t === 'date'
          ? x
            ? String(x).slice(0, 10)
            : ''
          : f.t === 'farm'
          ? x?._id || ''
          : x ?? '';
    });
    setVals(v);
    setFile(null);
    setErrs({});
    setModal(item || {});
  };

  const validate = () => {
    const e = {};
    fields.forEach((f) => {
      const v = vals[f.k];
      if (f.t === 'file') return;
      if (f.req && (v === '' || v == null)) e[f.k] = 'Required';
      else if (
        v !== '' &&
        (f.t === 'number' || f.t === 'money') &&
        (isNaN(v) || +v < (f.min ?? 0))
      ) {
        e[f.k] = `Enter a number of ${f.min ?? 0} or more`;
      }
    });
    if (file && file.size > 5 * 1024 * 1024) e.receipt = 'File must be under 5 MB';
    setErrs(e);
    return !Object.keys(e).length;
  };

  const save = async (ev) => {
    ev.preventDefault();
    if (!validate()) return toast.error('Please fix the highlighted fields');
    let body = vals;
    if (fields.some((f) => f.t === 'file')) {
      body = new FormData();
      Object.entries(vals).forEach(([k, v]) => body.append(k, v ?? ''));
      if (file) body.append('receipt', file);
    }
    setBusy(true);
    try {
      modal._id
        ? await api.put(`${cfg.url}/${modal._id}`, body)
        : await api.post(cfg.url, body);
      toast.success(
        modal._id
          ? 'Changes saved'
          : `${cfg.single[0].toUpperCase() + cfg.single.slice(1)} added`
      );
      setModal(null);
      refresh();
    } catch (er) {
      toast.error(await msg(er));
    } finally {
      setBusy(false);
    }
  };

  const del = async (r) => {
    if (!confirm(`Delete this ${cfg.single}? This cannot be undone.`)) return;
    try {
      await api.delete(`${cfg.url}/${r._id}`);
      toast.success('Deleted');
      if (rows.length === 1 && page > 1) setPage(page - 1);
      else refresh();
    } catch (er) {
      toast.error(await msg(er));
    }
  };

  const opts = (f) =>
    f.t === 'farm' ? farms.map((x) => [x._id, x.name]) : f.opts.map((o) => [o, o]);

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-emerald-950">{cfg.title}</h1>
          <p className="text-xs text-emerald-900/75 mt-0.5">
            Manage and track all your {cfg.title.toLowerCase()} records.
          </p>
        </div>
        <button className="btn" onClick={() => open()}>
          + Add {cfg.single}
        </button>
      </div>

      {/* Search & Filters */}
      <div className="card flex flex-wrap gap-3 items-center">
        <input
          className="inp !w-full sm:!w-60"
          placeholder="Search..."
          value={q}
          onChange={(e) => {
            setQ(e.target.value);
            setPage(1);
          }}
        />
        {cfg.filters.map((f) => (
          <select
            key={f.k}
            className="inp !w-auto"
            value={fl[f.k] || ''}
            onChange={(e) => {
              setFl({ ...fl, [f.k]: e.target.value });
              setPage(1);
            }}
          >
            <option value="" className="text-emerald-950">
              {f.l}
            </option>
            {(f.farm ? farms.map((x) => [x._id, x.name]) : f.opts.map((o) => [o, o])).map(
              ([v, l]) => (
                <option key={v} value={v} className="text-emerald-950">
                  {l}
                </option>
              )
            )}
          </select>
        ))}
        {cfg.dates && (
          <>
            <input
              type="date"
              className="inp !w-auto"
              title="From"
              onChange={(e) => {
                setRange({ ...range, from: e.target.value });
                setPage(1);
              }}
            />
            <input
              type="date"
              className="inp !w-auto"
              title="To"
              onChange={(e) => {
                setRange({ ...range, to: e.target.value });
                setPage(1);
              }}
            />
          </>
        )}
      </div>

      {/* Glass Table */}
      <div className="card overflow-x-auto !p-0">
        <table className="w-full text-left text-sm">
          <thead className="bg-emerald-600/15 text-emerald-950 border-b border-white/60">
            <tr>
              {cols.map((c) => (
                <th
                  key={c.k}
                  className="whitespace-nowrap px-4 py-3.5 font-semibold text-xs uppercase tracking-wider"
                >
                  {c.l}
                </th>
              ))}
              <th className="px-4 py-3.5" />
            </tr>
          </thead>
          <tbody className="divide-y divide-white/40 text-emerald-950">
            {rows.map((r) => (
              <tr key={r._id} className="transition hover:bg-white/40">
                {cols.map((c) => (
                  <td key={c.k} className="whitespace-nowrap px-4 py-3">
                    {cell(c, r)}
                  </td>
                ))}
                <td className="whitespace-nowrap px-4 py-3 text-right">
                  <button
                    className="mr-3 text-xs font-semibold text-emerald-700 hover:text-emerald-900 underline"
                    onClick={() => open(r)}
                  >
                    Edit
                  </button>
                  <button
                    className="text-xs font-semibold text-red-600 hover:text-red-800 underline"
                    onClick={() => del(r)}
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
            {!rows.length && (
              <tr>
                <td
                  colSpan={cols.length + 1}
                  className="px-4 py-10 text-center text-sm text-emerald-900/70"
                >
                  No {cfg.title.toLowerCase()} found. Use “+ Add {cfg.single}” to create the
                  first one.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div className="liquid-glass rounded-2xl px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs font-medium text-emerald-950">
        <span>{meta.total} records</span>
        <div className="flex items-center gap-2">
          <button
            className="btn2 !py-1.5 !px-3 text-xs"
            disabled={page <= 1}
            onClick={() => setPage(page - 1)}
          >
            Previous
          </button>
          <span className="px-1">
            Page {meta.page} of {meta.pages}
          </span>
          <button
            className="btn2 !py-1.5 !px-3 text-xs"
            disabled={page >= meta.pages}
            onClick={() => setPage(page + 1)}
          >
            Next
          </button>
        </div>
      </div>

      {/* Pure Liquid Glass Add/Edit Modal */}
      {modal && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-emerald-950/20 backdrop-blur-sm p-4"
          onClick={() => setModal(null)}
        >
          <form
            onSubmit={save}
            onClick={(e) => e.stopPropagation()}
            className="card my-8 w-full max-w-xl space-y-4 !p-6 shadow-2xl"
          >
            <h2 className="text-lg font-bold text-emerald-950">
              {modal._id ? 'Edit' : 'Add'} {cfg.single}
            </h2>
            <div className="grid gap-3 sm:grid-cols-2">
              {fields.map((f) => (
                <label key={f.k} className="block text-xs font-semibold text-emerald-950">
                  {f.l}
                  {f.req && <span className="text-red-600"> *</span>}
                  {f.t === 'select' || f.t === 'farm' ? (
                    <select
                      className="inp mt-1"
                      value={vals[f.k] ?? ''}
                      onChange={(e) => setVals({ ...vals, [f.k]: e.target.value })}
                    >
                      <option value="" className="text-emerald-950">
                        {f.t === 'farm' ? 'No farm' : 'Select...'}
                      </option>
                      {opts(f).map(([v, l]) => (
                        <option key={v} value={v} className="text-emerald-950">
                          {l}
                        </option>
                      ))}
                    </select>
                  ) : f.t === 'file' ? (
                    <>
                      <input
                        type="file"
                        accept=".jpg,.jpeg,.png,.pdf"
                        className="inp mt-1"
                        onChange={(e) => setFile(e.target.files[0])}
                      />
                      {modal.receipt && !file && (
                        <span className="text-[11px] font-normal text-emerald-900/70">
                          A receipt is already attached; choose a file to replace it.
                        </span>
                      )}
                    </>
                  ) : (
                    <input
                      className="inp mt-1"
                      type={
                        f.t === 'date'
                          ? 'date'
                          : f.t === 'number' || f.t === 'money'
                          ? 'number'
                          : 'text'
                      }
                      step="any"
                      value={vals[f.k] ?? ''}
                      onChange={(e) => setVals({ ...vals, [f.k]: e.target.value })}
                    />
                  )}
                  {errs[f.k] && (
                    <span className="text-[11px] font-medium text-red-600">{errs[f.k]}</span>
                  )}
                </label>
              ))}
            </div>
            <div className="flex justify-end gap-2 pt-3 border-t border-white/50">
              <button type="button" className="btn2" onClick={() => setModal(null)}>
                Cancel
              </button>
              <button className="btn" disabled={busy}>
                {busy ? 'Saving...' : 'Save'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
