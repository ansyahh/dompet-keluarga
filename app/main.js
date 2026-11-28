// Boot and routing for DompetKeluarga: hash routes, the planner's live state,
// and the expense form. Nothing here fetches from the network.
import { HOUSEHOLD, PLAN_GROUPS, groupTotal, EXPENSE_CATEGORIES } from './data.js';
import { renderHome, renderPlanner, renderExpenses, renderGoals, renderGuide, NAV } from './views.js';
import { addExpense, removeExpense, resetExpenses } from './store.js';

const app = document.getElementById('app');

function plannerState() {
  return {
    income: HOUSEHOLD.income,
    groups: PLAN_GROUPS.map((g) => ({
      key: g.key, label: g.label, targetPct: g.targetPct, color: g.color, amount: groupTotal(g),
    })),
  };
}

let planner = plannerState();
let expenseFilter = 'semua';

const PRESETS = {
  pratama: { income: 12000000, needs: 6000000, wants: 3600000, savings: 2400000 },
  lajang: { income: 6000000, needs: 3300000, wants: 1500000, savings: 1200000 },
  mapan: { income: 20000000, needs: 9500000, wants: 5500000, savings: 5000000 },
};

function route() {
  const hash = window.location.hash || '#/';
  const path = hash.replace(/^#\/?/, '').split('/')[0] || 'home';
  const page = NAV[path] ? path : 'home';
  document.querySelectorAll('[data-nav]').forEach((a) => {
    a.classList.toggle('active', a.dataset.nav === page);
  });
  if (page === 'home') app.innerHTML = renderHome();
  else if (page === 'anggaran') { app.innerHTML = renderPlanner(planner); wirePlanner(); }
  else if (page === 'pengeluaran') { app.innerHTML = renderExpenses({ filter: expenseFilter }); wireExpenses(); }
  else if (page === 'tabungan') app.innerHTML = renderGoals();
  else if (page === 'panduan') app.innerHTML = renderGuide();
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

function wirePlanner() {
  const incomeInput = document.getElementById('income');
  incomeInput.addEventListener('input', () => {
    planner.income = Math.max(0, Number(incomeInput.value) || 0);
    refreshPlanner();
  });
  planner.groups.forEach((g, i) => {
    document.getElementById(`group-${i}`).addEventListener('input', (ev) => {
      planner.groups[i].amount = Number(ev.target.value) || 0;
      refreshPlanner();
    });
  });
  document.querySelectorAll('[data-preset]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const p = PRESETS[btn.dataset.preset];
      planner = {
        income: p.income,
        groups: PLAN_GROUPS.map((g) => ({
          key: g.key, label: g.label, targetPct: g.targetPct, color: g.color,
          amount: p[g.key],
        })),
      };
      app.innerHTML = renderPlanner(planner);
      wirePlanner();
    });
  });
}

function refreshPlanner() {
  const scroll = window.scrollY;
  app.innerHTML = renderPlanner(planner);
  wirePlanner();
  window.scrollTo(0, scroll);
}

function wireExpenses() {
  document.getElementById('filter-cat').addEventListener('change', (ev) => {
    expenseFilter = ev.target.value;
    app.innerHTML = renderExpenses({ filter: expenseFilter });
    wireExpenses();
  });
  document.getElementById('expense-form').addEventListener('submit', (ev) => {
    ev.preventDefault();
    const desc = document.getElementById('exp-desc').value.trim();
    const amount = Number(document.getElementById('exp-amount').value);
    const date = document.getElementById('exp-date').value;
    const category = document.getElementById('exp-cat').value;
    if (!desc || !amount || amount <= 0 || !date) return;
    addExpense({ date, desc, category, amount: Math.round(amount) });
    app.innerHTML = renderExpenses({ filter: expenseFilter });
    wireExpenses();
  });
  document.getElementById('reset-expenses').addEventListener('click', () => {
    resetExpenses();
    app.innerHTML = renderExpenses({ filter: expenseFilter });
    wireExpenses();
  });
  document.querySelectorAll('[data-delete]').forEach((btn) => {
    btn.addEventListener('click', () => {
      removeExpense(Number(btn.dataset.delete));
      app.innerHTML = renderExpenses({ filter: expenseFilter });
      wireExpenses();
    });
  });
}

window.addEventListener('hashchange', route);
route();
