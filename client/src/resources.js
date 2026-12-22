export const CATEGORIES = ['Seeds','Fertilizers','Pesticides','Labour','Tractor & Machinery','Irrigation','Transportation','Land Preparation','Harvesting','Other Expenses'];
export const STAGES = ['Nursery','Land Preparation','Transplanting','Growing','Topping & Suckering','Harvesting','Curing','Grading & Marketing','Completed'];
const PAY = ['Cash','UPI','Bank Transfer','Cheque','Credit','Not Paid'];
const farm = { k: 'farm', l: 'Farm', t: 'farm' };
// t: text | number | money | date | select | farm | file. cols: field keys or extra column objects
export const resources = {
  farms: { title: 'Farms', single: 'farm', url: '/farms', filters: [{ k: 'stage', l: 'All stages', opts: STAGES }],
    fields: [{ k: 'name', l: 'Farm name', req: 1 }, { k: 'location', l: 'Land location', req: 1 }, { k: 'area', l: 'Total land area (acres)', t: 'number', req: 1, min: 0.01 },
      { k: 'variety', l: 'Tobacco variety', req: 1 }, { k: 'plantingDate', l: 'Planting date', t: 'date' }, { k: 'harvestDate', l: 'Expected harvest date', t: 'date' },
      { k: 'stage', l: 'Current farming stage', t: 'select', opts: STAGES, req: 1 }],
    cols: ['name', 'location', 'area', 'variety', 'plantingDate', 'harvestDate', 'stage'] },
  expenses: { title: 'Expenses', single: 'expense', url: '/expenses', dates: true,
    filters: [{ k: 'category', l: 'All categories', opts: CATEGORIES }, { k: 'farm', l: 'All farms', farm: true }],
    fields: [{ k: 'date', l: 'Expense date', t: 'date', req: 1 }, { k: 'category', l: 'Expense category', t: 'select', opts: CATEGORIES, req: 1 }, farm,
      { k: 'description', l: 'Description' }, { k: 'amount', l: 'Amount', t: 'money', req: 1, min: 0, input: 'number' }, { k: 'quantity', l: 'Quantity', t: 'number', min: 0 },
      { k: 'vendor', l: 'Vendor name' }, { k: 'paymentMethod', l: 'Payment method', t: 'select', opts: PAY, req: 1 }, { k: 'receipt', l: 'Bill / receipt (JPG, PNG, PDF)', t: 'file' }],
    cols: ['date', 'category', 'farm', 'description', 'amount', 'vendor', 'paymentMethod', 'receipt'] },
  labour: { title: 'Labour', single: 'labour record', url: '/labour', filters: [{ k: 'farm', l: 'All farms', farm: true }],
    fields: [{ k: 'name', l: 'Labourer name', req: 1 }, { k: 'phone', l: 'Phone' }, farm, { k: 'date', l: 'Date', t: 'date', req: 1 },
      { k: 'dailyWage', l: 'Daily wage', t: 'money', req: 1, min: 0, input: 'number' }, { k: 'days', l: 'Working days', t: 'number', req: 1, min: 0 },
      { k: 'paid', l: 'Amount paid so far', t: 'money', min: 0, input: 'number' }],
    cols: ['name', 'farm', 'date', 'dailyWage', 'days', { k: 'total', l: 'Total payment', t: 'money' }, 'paid', { k: 'pending', l: 'Pending', t: 'money', f: r => r.total - r.paid }] },
  income: { title: 'Income', single: 'sale', url: '/income', dates: true, filters: [{ k: 'status', l: 'All statuses', opts: ['Paid', 'Partial', 'Pending'] }, { k: 'farm', l: 'All farms', farm: true }],
    fields: [{ k: 'buyer', l: 'Buyer name', req: 1 }, { k: 'date', l: 'Sale date', t: 'date', req: 1 }, farm, { k: 'quantity', l: 'Tobacco quantity (kg)', t: 'number', req: 1, min: 0.01 },
      { k: 'pricePerKg', l: 'Price per kg', t: 'money', req: 1, min: 0, input: 'number' }, { k: 'status', l: 'Payment status', t: 'select', opts: ['Paid', 'Partial', 'Pending'], req: 1 }],
    cols: ['buyer', 'date', 'farm', 'quantity', 'pricePerKg', { k: 'total', l: 'Total sale amount', t: 'money' }, 'status'] },
};
