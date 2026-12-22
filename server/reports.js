const PDF = require('pdfkit'); const Excel = require('exceljs');
const { Expense, Labour, Income } = require('./models');
const MN = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const day = d => new Date(d).toISOString().slice(0, 10);
const sum = a => a.reduce((s, x) => s + x.amount, 0);
const grp = (a, k) => a.reduce((o, x) => { const key = k(x); o[key] = (o[key] || 0) + x.amount; return o; }, {});

// Normalised ledger: expenses (incl. wages paid) and income between two dates
async function ledger(user, from, to) {
  const date = { $gte: from, $lte: to };
  const [e, l, i] = await Promise.all([
    Expense.find({ user, date }).populate('farm', 'name').lean(),
    Labour.find({ user, date, paid: { $gt: 0 } }).populate('farm', 'name').lean(),
    Income.find({ user, date }).populate('farm', 'name').lean(),
  ]);
  const fn = x => x.farm?.name || 'No farm';
  return {
    expenses: [...e.map(x => ({ date: x.date, farm: fn(x), category: x.category, description: x.description || '', amount: x.amount })),
      ...l.map(x => ({ date: x.date, farm: fn(x), category: 'Labour', description: 'Wages - ' + x.name, amount: x.paid }))],
    income: i.map(x => ({ date: x.date, farm: fn(x), amount: x.total })),
  };
}

async function buildReport(type, q, user) {
  const now = new Date(), year = +q.year || now.getUTCFullYear(), month = +q.month || now.getUTCMonth() + 1, d = q.date || day(now);
  let from = new Date(Date.UTC(year, 0, 1)), to = new Date(Date.UTC(year, 11, 31, 23, 59, 59, 999)), period = String(year);
  if (type === 'daily') { from = new Date(d + 'T00:00:00Z'); to = new Date(d + 'T23:59:59.999Z'); period = d; }
  if (type === 'monthly') { from = new Date(Date.UTC(year, month - 1, 1)); to = new Date(Date.UTC(year, month, 0, 23, 59, 59, 999)); period = `${MN[month - 1]} ${year}`; }
  const { expenses, income } = await ledger(user, from, to);
  const pairs = o => Object.entries(o).sort();
  const total = (rows, label = 'Total') => [...rows, [label, ...Array(rows[0] ? rows[0].length - 2 : 0).fill(''), rows.reduce((s, r) => s + r[r.length - 1], 0)]];
  const R = {
    daily: { title: 'Daily Expense Report', columns: ['Date', 'Farm', 'Category', 'Description', 'Amount'],
      rows: total(expenses.map(x => [day(x.date), x.farm, x.category, x.description, x.amount])) },
    monthly: { title: 'Monthly Expense Report', columns: ['Category', 'Amount'], rows: total(pairs(grp(expenses, x => x.category))) },
    yearly: { title: 'Yearly Expense Report', columns: ['Month', 'Amount'],
      rows: total(MN.map((n, i) => [n, sum(expenses.filter(x => new Date(x.date).getUTCMonth() === i))])) },
    farm: { title: 'Farm-wise Expense Report', columns: ['Farm', 'Amount'], rows: total(pairs(grp(expenses, x => x.farm))) },
    'income-expense': { title: 'Income vs Expense Report', columns: ['Month', 'Income', 'Expense', 'Net'],
      rows: MN.map((n, i) => { const inc = sum(income.filter(x => new Date(x.date).getUTCMonth() === i)), ex = sum(expenses.filter(x => new Date(x.date).getUTCMonth() === i)); return [n, inc, ex, inc - ex]; }) },
    'profit-loss': { title: 'Profit & Loss Report', columns: ['Item', 'Amount'], rows: [] },
  };
  if (type === 'income-expense') { const r = R[type].rows; r.push(['Total', ...[1, 2, 3].map(c => r.reduce((s, x) => s + x[c], 0))]); }
  if (type === 'profit-loss') {
    const inc = sum(income), ex = sum(expenses);
    R[type].rows = [['Total income', inc], ...pairs(grp(expenses, x => x.category)).map(([k, v]) => ['Expense: ' + k, -v]), ['Total expenses', -ex], [inc - ex >= 0 ? 'Net profit' : 'Net loss', inc - ex]];
  }
  if (!R[type]) return null;
  return { ...R[type], title: `${R[type].title} (${period})` };
}

function render(res, rep, format) {
  const file = rep.title.replace(/[^a-z0-9]+/gi, '_');
  const cell = v => typeof v === 'number' ? v.toFixed(2) : String(v ?? '');
  if (format === 'xlsx') {
    const wb = new Excel.Workbook(), ws = wb.addWorksheet('Report');
    ws.addRow([rep.title]).font = { bold: true, size: 14 }; ws.addRow([]);
    const h = ws.addRow(rep.columns); h.font = { bold: true, color: { argb: 'FFFFFFFF' } };
    h.eachCell(c => { c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF15803D' } }; });
    rep.rows.forEach(r => ws.addRow(r)); ws.columns.forEach(c => { c.width = 22; });
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', `attachment; filename="${file}.xlsx"`);
    return wb.xlsx.write(res).then(() => res.end());
  }
  const doc = new PDF({ margin: 40, size: 'A4' });
  res.setHeader('Content-Type', 'application/pdf'); res.setHeader('Content-Disposition', `attachment; filename="${file}.pdf"`);
  doc.pipe(res);
  doc.font('Helvetica-Bold').fontSize(15).fillColor('#166534').text(rep.title, 40, 40); doc.moveDown();
  const w = (doc.page.width - 80) / rep.columns.length;
  const row = (cells, bold) => {
    if (doc.y > 760) doc.addPage();
    const y = doc.y; doc.font(bold ? 'Helvetica-Bold' : 'Helvetica').fontSize(9).fillColor('#111');
    cells.forEach((c, i) => doc.text(cell(c), 40 + i * w, y, { width: w - 8, lineBreak: false, ellipsis: true }));
    doc.y = y + 16;
  };
  row(rep.columns, true); rep.rows.forEach((r, i) => row(r, i === rep.rows.length - 1));
  doc.end();
}
module.exports = { ledger, buildReport, render };
