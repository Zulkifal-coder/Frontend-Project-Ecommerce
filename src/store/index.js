// Name: YOUR NAME | Reg No: YOUR-REG-NO
import { configureStore } from '@reduxjs/toolkit';
import products from './productsSlice';
import categories from './categoriesSlice';
import orders from './ordersSlice';
import cart from './cartSlice';

export const store = configureStore({ reducer: { products, categories, orders, cart } });
