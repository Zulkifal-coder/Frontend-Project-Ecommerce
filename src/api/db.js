// Name: YOUR NAME | Reg No: YOUR-REG-NO
import { DB_KEY, DB_VERSION, FAILURE_RATE, MIN_DELAY, MAX_DELAY } from './config';
import { ApiError } from './ApiError';
import { seedData } from './seed';

export function saveDb(db) {
  try {
    localStorage.setItem(DB_KEY, JSON.stringify({ ...db, version: DB_VERSION }));
  } catch { /* storage full or blocked: the app keeps working for this call */ }
}

// Reads the saved database. If the save is missing, old (wrong version) or
// broken by hand-editing, we throw it away and start again from seed data.
export function loadDb() {
  try {
    const saved = JSON.parse(localStorage.getItem(DB_KEY));
    const ok = saved && saved.version === DB_VERSION
      && Array.isArray(saved.products) && Array.isArray(saved.categories) && Array.isArray(saved.orders)
      && saved.carts && typeof saved.carts === 'object' && saved.nextId;
    if (ok) return saved;
  } catch { /* JSON was broken: fall through */ }
  const fresh = seedData();
  saveDb(fresh);
  return fresh;
}

export function resetDb() {
  saveDb(seedData());
}

// The fake network. `work(db)` runs after a 300-800 ms delay, may mutate `db`
// (we save it afterwards) and returns the result. Throw an ApiError to reject.
// With probability FAILURE_RATE the call fails with status 500 instead.
export function request(work) {
  const delay = MIN_DELAY + Math.random() * (MAX_DELAY - MIN_DELAY);
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (Math.random() < FAILURE_RATE) {
        reject(new ApiError(500, 'Server busy, try again'));
        return;
      }
      try {
        const db = loadDb();
        const result = work(db);
        saveDb(db); // only reached when work did not throw
        resolve(result);
      } catch (err) {
        reject(err);
      }
    }, delay);
  });
}
