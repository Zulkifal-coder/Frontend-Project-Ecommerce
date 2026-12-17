// Name: YOUR NAME | Reg No: YOUR-REG-NO
import { createSlice, createSelector } from '@reduxjs/toolkit';
import { makeThunk } from './thunkUtils';
import { cartApi } from '../api/cartApi';
import { placeOrder } from './ordersSlice';

export const fetchCart = makeThunk('cart/fetch', (userId) => cartApi.get(userId));

// H3 (optimistic update): one thunk for every cart change. The slice shows the
// change AT ONCE (see `pending`), the fake API answers later, and a failed
// answer removes the change again (rollback, see `rejected`).
export const applyCartOp = makeThunk('cart/op', (op) => {
  if (op.type === 'add') return cartApi.add(op.userId, op.productId, op.qty);
  if (op.type === 'setQty') return cartApi.setQty(op.userId, op.productId, op.qty);
  return cartApi.remove(op.userId, op.productId);
});

let opCounter = 0;
export const newOp = (fields) => ({ ...fields, opId: `op-${Date.now()}-${opCounter++}` });

// Applies one operation to a list of cart lines (pure function, no side effects).
function applyOp(lines, op) {
  if (op.type === 'add') {
    const has = lines.some((l) => l.productId === op.productId);
    return has
      ? lines.map((l) => (l.productId === op.productId ? { ...l, qty: l.qty + op.qty } : l))
      : [...lines, { productId: op.productId, qty: op.qty }];
  }
  if (op.type === 'setQty') {
    return op.qty <= 0
      ? lines.filter((l) => l.productId !== op.productId)
      : lines.map((l) => (l.productId === op.productId ? { ...l, qty: op.qty } : l));
  }
  return lines.filter((l) => l.productId !== op.productId);
}

// confirmed = what the server really has. pending = changes sent but not answered yet.
const initialState = { confirmed: [], pending: [], status: 'idle', error: null };

const slice = createSlice({
  name: 'cart',
  initialState,
  reducers: { resetCart: () => initialState },
  extraReducers: (b) => {
    b.addCase(fetchCart.pending, (s) => { s.status = 'loading'; s.error = null; })
      .addCase(fetchCart.fulfilled, (s, a) => { s.status = 'succeeded'; s.confirmed = a.payload; })
      .addCase(fetchCart.rejected, (s, a) => { s.status = 'failed'; s.error = a.payload; })

      .addCase(applyCartOp.pending, (s, a) => { s.pending.push(a.meta.arg); })
      .addCase(applyCartOp.fulfilled, (s, a) => {
        s.confirmed = a.payload;
        s.pending = s.pending.filter((o) => o.opId !== a.meta.arg.opId);
      })
      .addCase(applyCartOp.rejected, (s, a) => { // ROLLBACK: just forget the change
        s.pending = s.pending.filter((o) => o.opId !== a.meta.arg.opId);
      })
      .addCase(placeOrder.fulfilled, (s) => { s.confirmed = []; s.pending = []; });
  },
});

export const { resetCart } = slice.actions;
export default slice.reducer;

// What the screen shows = confirmed lines + every pending change on top (memoised selector).
export const selectCartLines = createSelector(
  [(s) => s.cart.confirmed, (s) => s.cart.pending],
  (confirmed, pending) => pending.reduce(applyOp, confirmed)
);
export const selectCartCount = createSelector([selectCartLines], (lines) => lines.reduce((n, l) => n + l.qty, 0));
