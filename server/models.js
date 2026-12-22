const m = require('mongoose'); const { Schema } = m; const ID = Schema.Types.ObjectId;
const owner = { type: ID, ref: 'User', required: true, index: true };
const farm = { type: ID, ref: 'Farm' };
const num = (extra = {}) => ({ type: Number, required: true, min: 0, ...extra });
const CATEGORIES = ['Seeds','Fertilizers','Pesticides','Labour','Tractor & Machinery','Irrigation','Transportation','Land Preparation','Harvesting','Other Expenses'];
const STAGES = ['Nursery','Land Preparation','Transplanting','Growing','Topping & Suckering','Harvesting','Curing','Grading & Marketing','Completed'];
const PAY = ['Cash','UPI','Bank Transfer','Cheque','Credit','Not Paid'];
const t = { timestamps: true };

const User = m.model('User', new Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true, select: false },
}, t));

const Farm = m.model('Farm', new Schema({
  user: owner, name: { type: String, required: true, trim: true }, location: { type: String, required: true, trim: true },
  area: num({ min: 0.01 }), variety: { type: String, required: true, trim: true },
  plantingDate: Date, harvestDate: Date, stage: { type: String, enum: STAGES, required: true },
}, t));

const Expense = m.model('Expense', new Schema({
  user: owner, farm, date: { type: Date, required: true, index: true },
  category: { type: String, enum: CATEGORIES, required: true }, description: { type: String, trim: true },
  amount: num(), quantity: { type: Number, min: 0 }, vendor: { type: String, trim: true },
  paymentMethod: { type: String, enum : PAY,  required: true }, receipt: String,
}, t));

const labour = new Schema({
  user: owner, farm, name: { type: String, required: true, trim: true }, phone: { type: String, trim: true },
  date: { type: Date, required: true, index: true }, dailyWage: num(), days: num(), paid: { type: Number, min: 0, default: 0 }, total: Number,
}, t);
labour.pre('validate', function (n) {
  this.total = (this.dailyWage || 0) * (this.days || 0);
  if (this.paid > this.total) this.invalidate('paid', 'Paid amount cannot exceed total payment');
  n();
});
const Labour = m.model('Labour', labour);

const income = new Schema({
  user: owner, farm, buyer: { type: String, required: true, trim: true }, date: { type: Date, required: true, index: true },
  quantity: num({ min: 0.01 }), pricePerKg: num(), total: Number,
  status: { type: String, enum: ['Paid', 'Partial', 'Pending'], required: true },
}, t);
income.pre('validate', function (n) { this.total = (this.quantity || 0) * (this.pricePerKg || 0); n(); });
const Income = m.model('Income', income);

module.exports = { User, Farm, Expense, Labour, Income, CATEGORIES, STAGES, PAY };
