// Name: YOUR NAME | Reg No: YOUR-REG-NO
import { request } from './db';
import { ApiError } from './ApiError';
import { now } from './clock';
import { FREE_SHIPPING_FROM, SHIPPING_FEE, ORDER_COOLDOWN_MINUTES } from './config';
import { cooldownRemainingMs } from '../rules';
import { validateCheckout, hasErrors } from '../validation';

export const ORDER_STATUSES = ['placed', 'shipped', 'delivered', 'cancelled'];

export const ordersApi = {
  // Admin sees all orders, a customer only his own.
  list: ({ userId, role }) => request((db) => {
    const all = role === 'admin' ? db.orders : db.orders.filter((o) => o.userId === userId);
    return [...all].sort((a, b) => b.createdAt - a.createdAt);
  }),

  create: ({ userId, userName, ...form }) => request((db) => {
    const errors = validateCheckout(form);
    if (hasErrors(errors)) throw new ApiError(400, 'Please fix the highlighted fields', errors);

    const cart = db.carts[userId] || [];
    if (cart.length === 0) throw new ApiError(400, 'Your cart is empty');

    // SPECIAL RULE (Cooldown): one order per ORDER_COOLDOWN_MINUTES per customer (app clock).
    const mine = db.orders.filter((o) => o.userId === userId);
    const lastOrderAt = mine.length ? Math.max(...mine.map((o) => o.createdAt)) : 0;
    const wait = cooldownRemainingMs(lastOrderAt, now());
    if (wait > 0) {
      const mins = Math.ceil(wait / 60000);
      throw new ApiError(409, `Cooldown: you ordered recently. Please wait ${mins} more minute(s) (rule: 1 order every ${ORDER_COOLDOWN_MINUTES} minutes).`);
    }

    const items = cart.map((line) => {
      const p = db.products.find((x) => x.id === line.productId);
      if (!p) throw new ApiError(409, 'A product in your cart no longer exists. Remove it and try again.');
      if (line.qty > p.stock) throw new ApiError(409, `Only ${p.stock} of ${p.name} left in stock`);
      return { productId: p.id, name: p.name, emoji: p.emoji, price: p.price, qty: line.qty, categoryId: p.categoryId };
    });
    items.forEach((i) => { db.products.find((p) => p.id === i.productId).stock -= i.qty; });

    const subtotal = items.reduce((sum, i) => sum + i.price * i.qty, 0);
    const shipping = subtotal >= FREE_SHIPPING_FROM ? 0 : SHIPPING_FEE;
    const order = {
      id: db.nextId.order++, userId, userName, items, subtotal, shipping, total: subtotal + shipping,
      address: form.address.trim(), phone: form.phone.trim(), payment: form.payment,
      note: (form.note || '').trim(), status: 'placed', createdAt: now(),
    };
    db.orders.push(order);
    db.carts[userId] = [];
    return order;
  }),

  // Admin may set any status. A customer may only cancel his own order while it is still "placed".
  updateStatus: (id, status, actor) => request((db) => {
    const order = db.orders.find((o) => o.id === Number(id));
    if (!order) throw new ApiError(404, `Order ${id} was not found`);
    if (!ORDER_STATUSES.includes(status)) throw new ApiError(400, 'Unknown status');
    if (actor.role !== 'admin') {
      if (order.userId !== actor.id) throw new ApiError(403, 'This is not your order');
      if (!(order.status === 'placed' && status === 'cancelled')) throw new ApiError(403, 'You can only cancel an order that is still "placed"');
    }
    if (order.status === 'cancelled') throw new ApiError(409, 'A cancelled order cannot be changed');
    if (status === 'cancelled') { // put the stock back
      order.items.forEach((i) => {
        const p = db.products.find((x) => x.id === i.productId);
        if (p) p.stock += i.qty;
      });
    }
    order.status = status;
    return order;
  }),
};
