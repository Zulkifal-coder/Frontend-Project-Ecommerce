// Name: YOUR NAME | Reg No: YOUR-REG-NO
import { createAsyncThunk } from '@reduxjs/toolkit';

// Turns an ApiError into a plain object (Redux must only hold plain data).
export const toRejection = (e) => ({
  status: e?.status || 500,
  message: e?.message || 'Something went wrong. Please try again.',
  fieldErrors: e?.fieldErrors || {},
});

// Small helper so every thunk handles errors the same way.
export function makeThunk(type, fn) {
  return createAsyncThunk(type, async (arg, { rejectWithValue }) => {
    try {
      return await fn(arg);
    } catch (e) {
      return rejectWithValue(toRejection(e));
    }
  });
}
