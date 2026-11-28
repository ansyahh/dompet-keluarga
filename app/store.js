// The household's expense ledger: seeded from data.js, kept in localStorage
// when the browser allows it, and in memory when it does not.
import { SEED_EXPENSES } from './data.js';

const KEY = 'dompetkeluarga-expenses-v1';

let memory = null;

function readStored() {
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return null;
    return parsed.filter((e) => e && e.date && e.desc && e.category && Number.isFinite(e.amount));
  } catch {
    return null;
  }
}

function writeStored(list) {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(list));
  } catch {
    // Private mode or blocked storage: memory still holds the list.
  }
}

export function loadExpenses() {
  if (memory) return memory;
  const stored = readStored();
  memory = stored || SEED_EXPENSES.map((e) => ({ ...e }));
  if (!stored) writeStored(memory);
  return memory;
}

export function saveExpenses(list) {
  memory = list;
  writeStored(list);
}

export function addExpense(entry) {
  const list = loadExpenses();
  list.push(entry);
  list.sort((a, b) => (a.date < b.date ? 1 : -1));
  saveExpenses(list);
  return list;
}

export function removeExpense(index) {
  const list = loadExpenses();
  list.splice(index, 1);
  saveExpenses(list);
  return list;
}

export function resetExpenses() {
  memory = SEED_EXPENSES.map((e) => ({ ...e }));
  saveExpenses(memory);
  return memory;
}
