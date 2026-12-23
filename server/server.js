require('dotenv').config();
const express = require('express'), mongoose = require('mongoose'), cors = require('cors'), helmet = require('helmet');
const rate = require('express-rate-limit'), path = require('path'), fs = require('fs'), crypto = require('crypto');
const jwt = require('jsonwebtoken'), bcrypt = require('bcryptjs'), multer = require('multer');
const { User, Farm, Expense, Labour, Income } = require('./models');
const { ledger, buildReport, render } = require('./reports');

if (!process.env.JWT_SECRET || !process.env.MONGO_URI) { console.error('Set MONGO_URI and JWT_SECRET in .env'); process.exit(1); }
const app = express(), h = f => (a, b, c) => Promise.resolve(f(a, b, c)).catch(c);
app.use(helmet({ crossOriginResourcePolicy: false }));
app.use(cors({
  origin: ['https://tobacco-farming.vercel.app', 'http://localhost:5173'],
  credentials: true
}));

app.use(express.json({ limit: '1mb' }));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

const sign = u => jwt.sign({ id: u._id }, process.env.JWT_SECRET, { expiresIn: '7d' });
const auth = h(async (req, res, next) => {
  const t = (req.headers.authorization || '').replace('Bearer ', '');
  try { req.user = jwt.verify(t, process.env.JWT_SECRET); } catch { return res.status(401).json({ message: 'Please log in again' }); }
  next();
});

// ---- Auth ----
const limiter = rate({ windowMs: 15 * 60 * 1000, max: 50, message: { message: 'Too many attempts, try again later' } });
app.post('/api/auth/register', limiter, h(async (req, res) => {
  const { name, email, password } = req.body;
  const cleanEmail = String(email || '').trim().toLowerCase();
  if (!name?.trim() || !/^\S+@\S+\.\S+$/.test(cleanEmail) || (password || '').length < 6) {
    return res.status(400).json({ message: 'Enter a name, a valid email and a password of at least 6 characters' });
  }
  const u = await User.create({ name: name.trim(), email: cleanEmail, password: await bcrypt.hash(password, 12) });
  res.status(201).json({ token: sign(u), user: { id: u._id, name: u.name, email: u.email } });
}));

app.post('/api/auth/login', limiter, h(async (req, res) => {
  const cleanEmail = String(req.body.email || '').trim().toLowerCase();
  const u = await User.findOne({ email: cleanEmail }).select('+password');
  if (!u || !(await bcrypt.compare(String(req.body.password || ''), u.password))) {
    return res.status(401).json({ message: 'Incorrect email or password' });
  }
  res.json({ token: sign(u), user: { id: u._id, name: u.name, email: u.email } });
}));


// ---- Generic user-scoped CRUD with search, filters, date range, pagination ----
const upload = multer({
  storage: multer.diskStorage({ destination: path.join(__dirname, 'uploads'), filename: (r, f, cb) => cb(null, crypto.randomBytes(16).toString('hex') + path.extname(f.originalname).toLowerCase()) }),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (r, f, cb) => cb(/\.(jpe?g|png|pdf)$/i.test(f.originalname) ? null : new Error('Only JPG, PNG or PDF files are allowed'), true),
});
const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
function crud(Model, { search = [], filters = [], files = false, sort = '-date' }) {
  const r = express.Router();
  const clean = req => {
    const o = {}; for (const [k, v] of Object.entries(req.body)) if (!['user', '_id', 'total', 'receipt', 'createdAt', 'updatedAt'].includes(k)) o[k] = v === '' ? undefined : v;
    if (req.file) o.receipt = req.file.filename; return o;
  };
  const checkFarm = async (req, o) => { if (o.farm && !(await Farm.exists({ _id: o.farm, user: req.user.id }))) throw Object.assign(new Error('Farm not found'), { status: 400 }); };
  const up = files ? upload.single('receipt') : (q, s, n) => n();
  r.use(auth);
  r.get('/', h(async (req, res) => {
    const { page = 1, limit = 10, q, from, to } = req.query, f = { user: req.user.id };
    filters.forEach(k => { if (req.query[k]) f[k] = req.query[k]; });
    if (from || to) f.date = { ...(from && { $gte: new Date(from) }), ...(to && { $lte: new Date(to + 'T23:59:59.999Z') }) };
    if (q) f.$or = search.map(k => ({ [k]: new RegExp(esc(String(q)), 'i') }));
    const lim = Math.min(+limit || 10, 100), total = await Model.countDocuments(f);
    const q2 = Model.find(f).sort(sort + ' -createdAt').skip((Math.max(+page, 1) - 1) * lim).limit(lim);
    if (Model !== Farm) q2.populate('farm', 'name');
    res.json({ data: await q2.lean(), total, page: +page, pages: Math.ceil(total / lim) || 1 });
  }));
  r.post('/', up, h(async (req, res) => { const o = clean(req); await checkFarm(req, o); res.status(201).json(await Model.create({ ...o, user: req.user.id })); }));
  r.put('/:id', up, h(async (req, res) => {
    const doc = await Model.findOne({ _id: req.params.id, user: req.user.id });
    if (!doc) return res.status(404).json({ message: 'Record not found' });
    const o = clean(req); await checkFarm(req, o);
    if (req.file && doc.receipt) fs.unlink(path.join(__dirname, 'uploads', doc.receipt), () => {});
    doc.set(o); await doc.save(); res.json(doc);
  }));
  r.delete('/:id', h(async (req, res) => {
    const doc = await Model.findOneAndDelete({ _id: req.params.id, user: req.user.id });
    if (!doc) return res.status(404).json({ message: 'Record not found' });
    if (doc.receipt) fs.unlink(path.join(__dirname, 'uploads', doc.receipt), () => {});
    if (Model === Farm) await Promise.all([Expense, Labour, Income].map(M => M.updateMany({ user: req.user.id, farm: doc._id }, { $unset: { farm: 1 } })));
    res.json({ ok: true });
  }));
  return r;
}
app.use('/api/farms', crud(Farm, { search: ['name', 'location', 'variety'], filters: ['stage'], sort: '-createdAt' }));
app.use('/api/expenses', crud(Expense, { search: ['description', 'vendor'], filters: ['category', 'farm', 'paymentMethod'], files: true }));
app.use('/api/labour', crud(Labour, { search: ['name', 'phone'], filters: ['farm'] }));
app.use('/api/income', crud(Income, { search: ['buyer'], filters: ['status', 'farm'] }));

// ---- Dashboard ----
app.get('/api/dashboard', auth, h(async (req, res) => {
  const year = +req.query.year || new Date().getUTCFullYear();
  const [{ expenses, income }, lab] = await Promise.all([ledger(req.user.id, new Date(0), new Date(8.64e15)), Labour.find({ user: req.user.id }).lean()]);
  const inYear = x => new Date(x.date).getUTCFullYear() === year, sum = a => a.reduce((s, x) => s + x.amount, 0);
  const E = expenses.filter(inYear), I = income.filter(inYear), cat = c => sum(E.filter(x => x.category === c));
  const totalExpenses = sum(E), totalIncome = sum(I);
  const labour = cat('Labour'), fertilizer = cat('Fertilizers'), pesticide = cat('Pesticides'), machinery = cat('Tractor & Machinery');
  const MN = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'], mo = (a, i) => sum(a.filter(x => new Date(x.date).getUTCMonth() === i));
  const years = [...new Set([...expenses, ...income].map(x => new Date(x.date).getUTCFullYear()).concat(year))].sort();
  const byCat = {}; E.forEach(x => { byCat[x.category] = (byCat[x.category] || 0) + x.amount; });
  res.json({ year, totals: { totalExpenses, labour, fertilizer, pesticide, machinery, other: totalExpenses - labour - fertilizer - pesticide - machinery, totalIncome, net: totalIncome - totalExpenses },
    pendingLabour: lab.reduce((s, x) => s + (x.total - x.paid), 0),
    monthly: MN.map((month, i) => ({ month, expense: mo(E, i), income: mo(I, i) })),
    yearly: years.map(y => ({ year: y, expense: sum(expenses.filter(x => new Date(x.date).getUTCFullYear() === y)), income: sum(income.filter(x => new Date(x.date).getUTCFullYear() === y)) })),
    categories: Object.entries(byCat).map(([name, value]) => ({ name, value })) });
}));

// ---- Reports ----
app.get('/api/reports/:type', auth, h(async (req, res) => {
  const rep = await buildReport(req.params.type, req.query, req.user.id);
  if (!rep) return res.status(404).json({ message: 'Unknown report' });
  ['pdf', 'xlsx'].includes(req.query.format) ? render(res, rep, req.query.format) : res.json(rep);
}));

app.use('/api', (req, res) => res.status(404).json({ message: 'Not found' }));
app.use((err, req, res, next) => {
  if (err.name === 'ValidationError') return res.status(400).json({ message: Object.values(err.errors).map(e => e.message).join(', ') });
  if (err.name === 'CastError') return res.status(400).json({ message: `Invalid value for ${err.path}` });
if (err.code === 11000) {
  console.error('DUPLICATE KEY ERROR:', err.keyValue);
  return res.status(409).json({ message: `Already exists: ${JSON.stringify(err.keyValue)}` });
}
  if (err instanceof multer.MulterError || err.status === 400 || /Only JPG/.test(err.message)) return res.status(400).json({ message: err.message });
  console.error(err); res.status(500).json({ message: 'Something went wrong on the server' });
});

mongoose.connect(process.env.MONGO_URI).then(() => app.listen(process.env.PORT || 5000, () => console.log('API ready'))).catch(e => { console.error(e.message); process.exit(1); });
