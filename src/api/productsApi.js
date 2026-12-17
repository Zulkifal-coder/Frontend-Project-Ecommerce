// Name: YOUR NAME | Reg No: YOUR-REG-NO
import { request, resetDb } from './db';
import { ApiError } from './ApiError';
import { validateProduct, validateProductServerOnly, hasErrors } from '../validation';

const clean = (v) => ({
  name: String(v.name).trim(),
  description: String(v.description).trim(),
  price: Number(v.price),
  stock: Number(v.stock),
  categoryId: Number(v.categoryId),
  condition: v.condition,
  featured: Boolean(v.featured),
});

const byOrder = (a, b) => a.order - b.order;

// The server validates AGAIN (never trust the browser) and answers 400 with field errors.
function check(db, v, selfId = null) {
  const errors = { ...validateProduct(v), ...validateProductServerOnly(v) };
  if (!errors.categoryId && !db.categories.some((c) => c.id === Number(v.categoryId))) errors.categoryId = 'That category does not exist';
  if (hasErrors(errors)) throw new ApiError(400, 'Please fix the highlighted fields', errors);
  const name = String(v.name).trim().toLowerCase();
  if (db.products.some((p) => p.id !== selfId && p.name.toLowerCase() === name)) {
    throw new ApiError(409, 'A product with this name already exists', { name: 'This name is already used' });
  }
}

export const productsApi = {
  list: () => request((db) => [...db.products].sort(byOrder)),

  get: (id) => request((db) => {
    const p = db.products.find((x) => x.id === Number(id));
    if (!p) throw new ApiError(404, `Product ${id} was not found`);
    return p;
  }),

  create: (values) => request((db) => {
    check(db, values);
    const maxOrder = Math.max(0, ...db.products.map((p) => p.order));
    const product = { id: db.nextId.product++, emoji: '📦', order: maxOrder + 1, ...clean(values) };
    db.products.push(product);
    return product;
  }),

  update: (id, values) => request((db) => {
    const p = db.products.find((x) => x.id === Number(id));
    if (!p) throw new ApiError(404, `Product ${id} was not found`);
    check(db, values, p.id);
    Object.assign(p, clean(values));
    return p;
  }),

  remove: (id) => request((db) => {
    const p = db.products.find((x) => x.id === Number(id));
    if (!p) throw new ApiError(404, `Product ${id} was not found`);
    const used = db.orders.filter((o) => o.items.some((i) => i.productId === p.id)).length;
    if (used > 0) {
      throw new ApiError(409, `"${p.name}" is part of ${used} order(s), so it cannot be deleted. Set its stock to 0 instead.`);
    }
    db.products = db.products.filter((x) => x.id !== p.id);
    Object.keys(db.carts).forEach((u) => { db.carts[u] = db.carts[u].filter((l) => l.productId !== p.id); });
    return { id: p.id };
  }),

  // H7: saves the new display order. `ids` is the full list of product ids in the new order.
  reorder: (ids) => request((db) => {
    const wanted = ids.map(Number);
    const same = wanted.length === db.products.length && db.products.every((p) => wanted.includes(p.id));
    if (!same) throw new ApiError(400, 'The product list changed. Reload and try again.');
    wanted.forEach((id, index) => { db.products.find((p) => p.id === id).order = index + 1; });
    return [...db.products].sort(byOrder);
  }),

  resetDemo: () => request(() => { resetDb(); return true; }),
};
