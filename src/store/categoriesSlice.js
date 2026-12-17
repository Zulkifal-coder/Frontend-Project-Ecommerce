// Name: YOUR NAME | Reg No: YOUR-REG-NO
import { createSlice } from '@reduxjs/toolkit';
import { makeThunk } from './thunkUtils';
import { categoriesApi } from '../api/categoriesApi';

export const fetchCategories = makeThunk('categories/fetchAll', () => categoriesApi.list());
export const createCategory = makeThunk('categories/create', (values) => categoriesApi.create(values));
export const deleteCategory = makeThunk('categories/delete', (id) => categoriesApi.remove(id));

const initialState = { items: [], status: 'idle', error: null };

const slice = createSlice({
  name: 'categories',
  initialState,
  reducers: { resetCategories: () => initialState },
  extraReducers: (b) => {
    b.addCase(fetchCategories.pending, (s) => { s.status = 'loading'; s.error = null; })
      .addCase(fetchCategories.fulfilled, (s, a) => { s.status = 'succeeded'; s.items = a.payload; })
      .addCase(fetchCategories.rejected, (s, a) => { s.status = 'failed'; s.error = a.payload; })
      .addCase(createCategory.fulfilled, (s, a) => { s.items.push(a.payload); })
      .addCase(deleteCategory.fulfilled, (s, a) => { s.items = s.items.filter((c) => c.id !== a.payload.id); });
  },
});

export const { resetCategories } = slice.actions;
export default slice.reducer;
export const selectCategories = (s) => s.categories.items;
