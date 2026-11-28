// HearthLedger — the household's own numbers for November 2026.
// One fictional-but-realistic household: two earners, one child, a rented
// three-room flat. Every figure the site shows is computed from these rows,
// so the dashboard, the budget page and the transaction list always agree.

export const HOUSEHOLD = {
  name: 'The Alvarez Household',
  monthLabel: 'November 2026',
  currency: '$',
  members: ['Marta (teacher)', 'Jonas (technician)', 'Lena, age 9'],
};

export const INCOME = [
  { source: 'Marta — teaching salary', amount: 2860, day: 1 },
  { source: 'Jonas — technician salary', amount: 2540, day: 1 },
  { source: 'Child benefit', amount: 190, day: 5 },
  { source: 'Jonas — weekend repair jobs', amount: 240, day: 16 },
];

export const CATEGORIES = [
  { id: 'housing', label: 'Housing & utilities', budget: 1650, color: '#b3543f' },
  { id: 'groceries', label: 'Groceries', budget: 720, color: '#4d7c4d' },
  { id: 'dining', label: 'Eating out', budget: 180, color: '#d99a3d' },
  { id: 'transport', label: 'Transport', budget: 260, color: '#4a6fa5' },
  { id: 'health', label: 'Health & pharmacy', budget: 150, color: '#7a5ea8' },
  { id: 'kids', label: 'Kids & school', budget: 220, color: '#c2607e' },
  { id: 'home', label: 'Home & repairs', budget: 160, color: '#8a6d4b' },
  { id: 'fun', label: 'Fun & streaming', budget: 140, color: '#3d8a8a' },
  { id: 'other', label: 'Other', budget: 120, color: '#777770' },
];

// date is the day of November 2026; amount is money out, in dollars.
export const TRANSACTIONS = [
  { day: 1, label: 'Rent — November', category: 'housing', amount: 1350 },
  { day: 2, label: 'Electricity bill (Oct usage)', category: 'housing', amount: 86 },
  { day: 2, label: 'Water & heating share', category: 'housing', amount: 64 },
  { day: 3, label: 'Weekly shop — FreshMart', category: 'groceries', amount: 118.4 },
  { day: 4, label: 'Internet — fibre 300', category: 'housing', amount: 39 },
  { day: 5, label: 'Monthly transit passes ×2', category: 'transport', amount: 98 },
  { day: 6, label: 'Pharmacy — cold medicine, vitamins', category: 'health', amount: 27.6 },
  { day: 7, label: 'School lunch card top-up', category: 'kids', amount: 45 },
  { day: 8, label: 'Pizza night — family', category: 'dining', amount: 42 },
  { day: 9, label: 'Fuel — 32 litres', category: 'transport', amount: 58.2 },
  { day: 10, label: 'Weekly shop — FreshMart', category: 'groceries', amount: 132.75 },
  { day: 11, label: 'Lena — new winter shoes', category: 'kids', amount: 54.9 },
  { day: 12, label: 'Cinema — three tickets', category: 'fun', amount: 31.5 },
  { day: 13, label: 'Plumber — kitchen tap repair', category: 'home', amount: 85 },
  { day: 14, label: 'Dentist — Marta check-up share', category: 'health', amount: 60 },
  { day: 15, label: 'Streaming bundle (music + film)', category: 'fun', amount: 17.98 },
  { day: 17, label: 'Weekly shop — market & bakery', category: 'groceries', amount: 104.3 },
  { day: 18, label: 'Car insurance — monthly share', category: 'transport', amount: 71 },
  { day: 19, label: 'Birthday gift — Jonas’s mother', category: 'other', amount: 35 },
  { day: 20, label: 'Coffee & cake with friends', category: 'dining', amount: 24.6 },
  { day: 21, label: 'Light bulbs & cleaning supplies', category: 'home', amount: 19.8 },
  { day: 22, label: 'Lena — swimming course fee', category: 'kids', amount: 38 },
  { day: 24, label: 'Weekly shop — FreshMart', category: 'groceries', amount: 121.55 },
  { day: 25, label: 'Phone plans ×2', category: 'housing', amount: 28 },
  { day: 26, label: 'Bookshop — Lena’s birthday book', category: 'kids', amount: 16.5 },
];

export const BILLS = [
  { label: 'Rent — December', due: 'Dec 1', amount: 1350, note: 'Standing order, leaves account automatically' },
  { label: 'Electricity (Nov usage)', due: 'Dec 9', amount: 92, note: 'Estimate from the meter reading on Nov 30' },
  { label: 'Car insurance — monthly share', due: 'Dec 18', amount: 71, note: 'Annual policy $852, paid monthly' },
  { label: 'Internet — fibre 300', due: 'Dec 4', amount: 39, note: 'Direct debit' },
];

export const GOALS = [
  { label: 'Emergency cushion', saved: 3400, target: 5000, note: 'Three months of essentials is $4,950 — nearly there.' },
  { label: 'Summer trip fund', saved: 620, target: 1500, note: '$110 a month from January gets there by July.' },
  { label: 'Replace the washing machine', saved: 210, target: 480, note: 'The old one still runs; buying in the January sales saves ~$70.' },
];

export function totalIncome() {
  return INCOME.reduce((sum, row) => sum + row.amount, 0);
}

export function spentByCategory(transactions) {
  const totals = new Map(CATEGORIES.map((c) => [c.id, 0]));
  for (const t of transactions) totals.set(t.category, (totals.get(t.category) ?? 0) + t.amount);
  return totals;
}

export function totalSpent(transactions) {
  return transactions.reduce((sum, t) => sum + t.amount, 0);
}

// November split into four spending weeks (days 1–7, 8–14, 15–21, 22–30),
// so the household can see a heavy week coming while it can still act on it.
export function weeklyTotals(transactions) {
  const weeks = [
    { label: 'Week 1 · Nov 1–7', from: 1, to: 7, total: 0 },
    { label: 'Week 2 · Nov 8–14', from: 8, to: 14, total: 0 },
    { label: 'Week 3 · Nov 15–21', from: 15, to: 21, total: 0 },
    { label: 'Week 4 · Nov 22–30', from: 22, to: 30, total: 0 },
  ];
  for (const t of transactions) {
    const week = weeks.find((w) => t.day >= w.from && t.day <= w.to);
    if (week) week.total += t.amount;
  }
  return weeks;
}

export function categoryById(id) {
  return CATEGORIES.find((c) => c.id === id) ?? CATEGORIES[CATEGORIES.length - 1];
}

export function money(value) {
  const rounded = Math.round(value * 100) / 100;
  const text = Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(2);
  return '$' + text.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}
