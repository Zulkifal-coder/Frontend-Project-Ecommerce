// Name: YOUR NAME | Reg No: YOUR-REG-NO
import { request } from './db';
import { ApiError } from './ApiError';

// Every function returns the FULL cart of that user: [{ productId, qty }].
function findProduct(db, productId) {
  const p = db.products.find((x) => x.id === Number(productId));
  if (!p) throw new ApiError(404, 'This product no longer exists');
  return p;
}

export const cartApi = {
  get: (userId) => request((db) => db.carts[userId] || []),

  add: (userId, productId, qty) => request((db) => {
    if (!Number.isInteger(qty) || qty < 1) throw new ApiError(400, 'Quantity must be 1 or more');
    const p = findProduct(db, productId);
    const cart = db.carts[userId] || [];
    const line = cart.find((l) => l.productId === p.id);
    const newQty = (line ? line.qty : 0) + qty;
    if (newQty > p.stock) throw new ApiError(409, p.stock === 0 ? `${p.name} is out of stock` : `Only ${p.stock} of ${p.name} in stock`);
    if (line) line.qty = newQty; else cart.push({ productId: p.id, qty });
    db.carts[userId] = cart;
    return cart;
  }),

  setQty: (userId, productId, qty) => request((db) => {
    const p = findProduct(db, productId);
    let cart = db.carts[userId] || [];
    if (qty <= 0) cart = cart.filter((l) => l.productId !== p.id);
    else {
      if (qty > p.stock) throw new ApiError(409, `Only ${p.stock} of ${p.name} in stock`);
      cart = cart.map((l) => (l.productId === p.id ? { ...l, qty } : l));
    }
    db.carts[userId] = cart;
    return cart;
  }),

  remove: (userId, productId) => request((db) => {
    db.carts[userId] = (db.carts[userId] || []).filter((l) => l.productId !== Number(productId));
    return db.carts[userId];
  }),
};
