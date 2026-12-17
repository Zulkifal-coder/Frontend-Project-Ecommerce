// Name: YOUR NAME | Reg No: YOUR-REG-NO
import { createSlice } from '@reduxjs/toolkit';
import { makeThunk } from './thunkUtils';
import { ordersApi } from '../api/ordersApi';
import { fetchProducts } from './productsSlice';

export const fetchOrders = makeThunk('orders/fetchAll', (actor) => ordersApi.list(actor));
export const placeOrder = makeThunk('orders/place', (payload) => ordersApi.create(payload));
export const changeOrderStatus = makeThunk('orders/status', ({ id, status, actor }) => ordersApi.updateStatus(id, status, actor));

const initialState = { items: [], status: 'idle', error: null };

const slice = createSlice({
  name: 'orders',
  initialState,
  reducers: { resetOrders: () => initialState },
  extraReducers: (b) => {
    b.addCase(fetchOrders.pending, (s) => { s.status = 'loading'; s.error = null; })
      .addCase(fetchOrders.fulfilled, (s, a) => { s.status = 'succeeded'; s.items = a.payload; })
      .addCase(fetchOrders.rejected, (s, a) => { s.status = 'failed'; s.error = a.payload; })
      .addCase(placeOrder.fulfilled, (s, a) => { s.items.unshift(a.payload); })
      .addCase(changeOrderStatus.fulfilled, (s, a) => {
        const i = s.items.findIndex((o) => o.id === a.payload.id);
        if (i >= 0) s.items[i] = a.payload;
      });
  },
});

export const { resetOrders } = slice.actions;
export default slice.reducer;
export const selectOrders = (s) => s.orders.items;

// Stock changes when an order is placed or cancelled, so the product list must be reloaded.
export const refreshProductsAfter = (dispatch) => dispatch(fetchProducts());
