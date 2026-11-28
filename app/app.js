// HearthLedger — routing and views.
// Hash routes: #/ dashboard, #/transactions, #/budget, #/goals.
// State lives in this module only: the transaction list starts as the
// household's November rows and the add-expense form appends to it, so every
// view (totals, charts, budget bars) updates from the same list.

import {
  BILLS, CATEGORIES, GOALS, HOUSEHOLD, INCOME, TRANSACTIONS,
  categoryById, money, spentByCategory, totalIncome, totalSpent, weeklyTotals,
} from './data.js';
import { drawBudgetBars, drawDonut } from './charts.js';

const state = { transactions: [...TRANSACTIONS], filter: 'all' };
const app = document.getElementById('app');

function plannedSavings() {
  const budgetTotal = CATEGORIES.reduce((sum, c) => sum + c.budget, 0);
  return totalIncome() - budgetTotal;
}

function headerStats() {
  const income = totalIncome();
  const spent = totalSpent(state.transactions);
  const left = income - spent;
  const pct = Math.round((spent / income) * 100);
  return { income, spent, left, pct };
}

function viewDashboard() {
  const s = headerStats();
  const totals = spentByCategory(state.transactions);
  const top = [...totals.entries()].sort((a, b) => b[1] - a[1]).slice(0, 3);
  const over = CATEGORIES.filter((c) => (totals.get(c.id) ?? 0) > c.budget);
  const recent = [...state.transactions].sort((a, b) => b.day - a.day).slice(0, 5);
  return `
  <section class="cards">
    <div class="card"><h3>Income — ${HOUSEHOLD.monthLabel}</h3><p class="big">${money(s.income)}</p>
      <p class="note">${INCOME.map((i) => `${i.source}: ${money(i.amount)}`).join('<br>')}</p></div>
    <div class="card"><h3>Spent so far</h3><p class="big">${money(s.spent)}</p>
      <p class="note">${s.pct}% of income is out the door. The month’s budgets add up to ${money(CATEGORIES.reduce((a, c) => a + c.budget, 0))}, leaving a planned saving of ${money(plannedSavings())}.</p></div>
    <div class="card accent"><h3>Left to spend</h3><p class="big">${money(s.left)}</p>
      <p class="note">Four days left in the month, so the safe pace is <strong>${money(s.left / 4)} a day</strong> and still land on the planned saving. December’s big bills are already listed on the <a href="#/goals">Goals &amp; bills</a> page — none of them is a surprise.</p></div>
  </section>
  <section class="panel">
    <h2>Week by week</h2>
    <table class="tx">
      <tr><th>Week</th><th class="num">Spent</th><th>What drove it</th></tr>
      <tr><td>Week 1 · Nov 1–7</td><td class="num">${money(weeklyTotals(state.transactions)[0].total)}</td><td>Rent and the monthly bills land here — always the heavy week.</td></tr>
      <tr><td>Week 2 · Nov 8–14</td><td class="num">${money(weeklyTotals(state.transactions)[1].total)}</td><td>Plumber, dentist and Lena’s winter shoes.</td></tr>
      <tr><td>Week 3 · Nov 15–21</td><td class="num">${money(weeklyTotals(state.transactions)[2].total)}</td><td>The quiet week: one shop, insurance, a birthday gift.</td></tr>
      <tr><td>Week 4 · Nov 22–30</td><td class="num">${money(weeklyTotals(state.transactions)[3].total)}</td><td>Swimming course, the last weekly shop and phone plans so far.</td></tr>
    </table>
  </section>
  <section class="panel">
    <h2>Where the money went</h2>
    <div class="chart-row">
      <canvas id="donut" width="220" height="220" aria-label="Donut chart of spending by category"></canvas>
      <ul class="legend">
        ${CATEGORIES.map((c) => `<li><span class="swatch" style="background:${c.color}"></span>${c.label} — <strong>${money(totals.get(c.id) ?? 0)}</strong> of ${money(c.budget)}</li>`).join('')}
      </ul>
    </div>
    <p class="note">Biggest categories: ${top.map(([id, v]) => `${categoryById(id).label} (${money(v)})`).join(', ')}.
    ${over.length ? `Over budget: ${over.map((c) => c.label).join(', ')} — see the <a href="#/budget">budget page</a> for the fix.` : 'No category is over its budget yet.'}</p>
  </section>
  <section class="panel">
    <h2>Most recent spending</h2>
    <table class="tx">
      <tr><th>Day</th><th>What</th><th>Category</th><th class="num">Amount</th></tr>
      ${recent.map((t) => `<tr><td>Nov ${t.day}</td><td>${t.label}</td><td>${categoryById(t.category).label}</td><td class="num">${money(t.amount)}</td></tr>`).join('')}
    </table>
    <p><a href="#/transactions">See all ${state.transactions.length} transactions and add a new one →</a></p>
  </section>`;
}

function viewTransactions() {
  const rows = state.transactions
    .filter((t) => state.filter === 'all' || t.category === state.filter)
    .sort((a, b) => a.day - b.day);
  const shown = totalSpent(rows);
  return `
  <section class="panel">
    <h2>Transactions — ${HOUSEHOLD.monthLabel}</h2>
    <p class="note">Filter by category, or add an expense below: the dashboard, the budget bars and this list all read the same rows, so everything updates at once.</p>
    <label>Category
      <select id="filter">
        <option value="all" ${state.filter === 'all' ? 'selected' : ''}>All categories</option>
        ${CATEGORIES.map((c) => `<option value="${c.id}" ${state.filter === c.id ? 'selected' : ''}>${c.label}</option>`).join('')}
      </select>
    </label>
    <table class="tx">
      <tr><th>Day</th><th>What</th><th>Category</th><th class="num">Amount</th></tr>
      ${rows.map((t) => `<tr><td>Nov ${t.day}</td><td>${t.label}</td><td>${categoryById(t.category).label}</td><td class="num">${money(t.amount)}</td></tr>`).join('')}
      <tr class="total"><td colspan="3">Showing ${rows.length} transactions</td><td class="num">${money(shown)}</td></tr>
    </table>
  </section>
  <section class="panel">
    <h2>Add an expense</h2>
    <form id="add-form">
      <label>What was it? <input id="f-label" required maxlength="60" placeholder="e.g. Weekly shop — FreshMart"></label>
      <label>Amount ($) <input id="f-amount" required type="number" min="0.01" step="0.01" placeholder="0.00"></label>
      <label>Day of November <input id="f-day" required type="number" min="1" max="30" value="27"></label>
      <label>Category
        <select id="f-category">${CATEGORIES.map((c) => `<option value="${c.id}">${c.label}</option>`).join('')}</select>
      </label>
      <button type="submit">Add expense</button>
    </form>
    <p class="note" id="add-note">Try it: add “Weekly shop — FreshMart, $96.20, day 27, Groceries” and watch the dashboard totals move.</p>
  </section>`;
}

function viewBudget() {
  const totals = spentByCategory(state.transactions);
  const rows = CATEGORIES.map((c) => ({
    label: c.label, color: c.color, spent: totals.get(c.id) ?? 0, budget: c.budget,
  }));
  return `
  <section class="panel">
    <h2>The November budget, category by category</h2>
    <p class="note">The dark tick on each bar is the month’s budget. A red bar has passed it. Budgets were set on Nov 1 from October’s actual spending, rounded to the nearest $10.</p>
    <canvas id="bars" width="680" height="280" aria-label="Bar chart of spending against budget per category"></canvas>
    <table class="tx">
      <tr><th>Category</th><th class="num">Budget</th><th class="num">Spent</th><th class="num">Left</th><th>Status</th></tr>
      ${rows.map((r) => {
        const left = r.budget - r.spent;
        const pct = Math.round((r.spent / r.budget) * 100);
        return `<tr><td>${r.label}</td><td class="num">${money(r.budget)}</td><td class="num">${money(r.spent)}</td><td class="num">${money(left)}</td><td>${left < 0 ? 'Over by ' + money(-left) : pct + '% used'}</td></tr>`;
      }).join('')}
      <tr class="total"><td>All categories</td><td class="num">${money(rows.reduce((a, r) => a + r.budget, 0))}</td><td class="num">${money(rows.reduce((a, r) => a + r.spent, 0))}</td><td class="num">${money(rows.reduce((a, r) => a + r.budget - r.spent, 0))}</td><td>Income ${money(totalIncome())}</td></tr>
    </table>
  </section>
  <section class="panel">
    <h2>How the household rules work</h2>
    <ul class="rules">
      <li><strong>Pay the future first.</strong> On payday, ${money(plannedSavings())} of planned saving is spoken for before any spending: it is the gap between income and the budgets above.</li>
      <li><strong>One over, one under.</strong> A category that goes over borrows from a named category the same week — eating out over by $12 means $12 less for fun &amp; streaming, written down, not vibes.</li>
      <li><strong>The $25 pause.</strong> Any unplanned buy over $25 waits a day. Half the time, the household decides it did not need it.</li>
      <li><strong>Sunday ten minutes.</strong> The week’s receipts go into this list every Sunday; the budget page is reviewed before Monday, not at month-end.</li>
    </ul>
  </section>`;
}

function viewGoals() {
  return `
  <section class="panel">
    <h2>Savings goals</h2>
    ${GOALS.map((g) => {
      const pct = Math.round((g.saved / g.target) * 100);
      return `<div class="goal">
        <div class="goal-head"><strong>${g.label}</strong><span>${money(g.saved)} of ${money(g.target)} — ${pct}%</span></div>
        <div class="bar"><div class="fill" style="width:${pct}%"></div></div>
        <p class="note">${g.note}</p>
      </div>`;
    }).join('')}
  </section>
  <section class="panel">
    <h2>Coming bills — December</h2>
    <table class="tx">
      <tr><th>Bill</th><th>Due</th><th class="num">Amount</th><th>Note</th></tr>
      ${BILLS.map((b) => `<tr><td>${b.label}</td><td>${b.due}</td><td class="num">${money(b.amount)}</td><td>${b.note}</td></tr>`).join('')}
      <tr class="total"><td colspan="2">Total due in December</td><td class="num">${money(BILLS.reduce((a, b) => a + b.amount, 0))}</td><td>Covered by December pay on Dec 1 (${money(5590)}) plus November’s left-to-spend.</td></tr>
    </table>
    <p class="note">A bill only surprises a household that has not written it down. Every regular bill lands here the month before it is due.</p>
  </section>`;
}

const VIEWS = { '/': viewDashboard, '/transactions': viewTransactions, '/budget': viewBudget, '/goals': viewGoals };

function render() {
  const route = location.hash.replace(/^#/, '') || '/';
  const view = VIEWS[route] ?? viewDashboard;
  app.innerHTML = view();
  document.querySelectorAll('nav a').forEach((a) => {
    a.classList.toggle('active', a.getAttribute('href') === '#' + route);
  });
  if (route === '/') {
    const totals = spentByCategory(state.transactions);
    drawDonut(document.getElementById('donut'), CATEGORIES.map((c) => ({
      value: totals.get(c.id) ?? 0, color: c.color,
    })));
  }
  if (route === '/budget') {
    const totals = spentByCategory(state.transactions);
    drawBudgetBars(document.getElementById('bars'), CATEGORIES.map((c) => ({
      label: c.label, color: c.color, spent: totals.get(c.id) ?? 0, budget: c.budget,
    })));
  }
  if (route === '/transactions') {
    document.getElementById('filter').addEventListener('change', (e) => {
      state.filter = e.target.value;
      render();
    });
    document.getElementById('add-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const label = document.getElementById('f-label').value.trim();
      const amount = Number(document.getElementById('f-amount').value);
      const day = Number(document.getElementById('f-day').value);
      const category = document.getElementById('f-category').value;
      if (!label || !(amount > 0) || day < 1 || day > 30) return;
      state.transactions.push({ day, label, category, amount });
      state.filter = 'all';
      render();
      document.getElementById('add-note').textContent =
        `Added “${label}” — ${money(amount)} on Nov ${day}. The dashboard and budget pages now include it.`;
    });
  }
}

window.addEventListener('hashchange', render);
render();
