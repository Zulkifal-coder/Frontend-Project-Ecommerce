// Name: YOUR NAME | Reg No: YOUR-REG-NO
import { createSlice } from '@reduxjs/toolkit';
import { makeThunk } from './thunkUtils';
import { productsApi } from '../api/productsApi';

export const fetchProducts = makeThunk('products/fetchAll', () => productsApi.list());
export const fetchProduct = makeThunk('products/fetchOne', (id) => productsApi.get(id));
export const createProduct = makeThunk('products/create', (values) => productsApi.create(values));
export const updateProduct = makeThunk('products/update', ({ id, values }) => productsApi.update(id, values));
export const deleteProduct = makeThunk('products/delete', (id) => productsApi.remove(id));
export const reorderProducts = makeThunk('products/reorder', (ids) => productsApi.reorder(ids));

const initialState = {
  items: [],
  status: 'idle', // idle | loading | succeeded | failed
  error: null,
  detail: { id: null, status: 'idle', error: null }, // product shown on the details page
};

const slice = createSlice({
  name: 'products',
  initialState,
  reducers: {
    resetProducts: () => initialState, // makes pages load fresh data again
  },
  extraReducers: (b) => {
    b.addCase(fetchProducts.pending, (s) => { s.status = 'loading'; s.error = null; })
      .addCase(fetchProducts.fulfilled, (s, a) => { s.status = 'succeeded'; s.items = a.payload; })
      .addCase(fetchProducts.rejected, (s, a) => { s.status = 'failed'; s.error = a.payload; })

      .addCase(fetchProduct.pending, (s, a) => { s.detail = { id: a.meta.arg, status: 'loading', error: null }; })
      .addCase(fetchProduct.fulfilled, (s, a) => {
        s.detail = { id: a.meta.arg, status: 'succeeded', error: null };
        const i = s.items.findIndex((p) => p.id === a.payload.id);
        if (i >= 0) s.items[i] = a.payload; else s.items.push(a.payload);
      })
      .addCase(fetchProduct.rejected, (s, a) => { s.detail = { id: a.meta.arg, status: 'failed', error: a.payload }; })

      .addCase(createProduct.fulfilled, (s, a) => { s.items.push(a.payload); })
      .addCase(updateProduct.fulfilled, (s, a) => {
        const i = s.items.findIndex((p) => p.id === a.payload.id);
        if (i >= 0) s.items[i] = a.payload;
      })
      .addCase(deleteProduct.fulfilled, (s, a) => { s.items = s.items.filter((p) => p.id !== a.payload.id); })
      .addCase(reorderProducts.fulfilled, (s, a) => { s.items = a.payload; });
  },
});

export const { resetProducts } = slice.actions;
export default slice.reducer;

// Selectors (C12: derive values, never store them twice)
export const selectProducts = (s) => s.products.items;
export const selectProductById = (id) => (s) => s.products.items.find((p) => p.id === Number(id));
