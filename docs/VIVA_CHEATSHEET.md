<!-- Name: YOUR NAME | Reg No: YOUR-REG-NO -->
# Viva cheat sheet: where is everything?

You must be able to explain every file. Read the code once from top to bottom before the viva.

## Live changes (about 5 minutes each)
| Change | File | What to edit |
|---|---|---|
| Failure rate to 100 % | `src/api/config.js` | `FAILURE_RATE = 1` |
| Cooldown from 10 to 2 minutes | `src/api/config.js` | `ORDER_COOLDOWN_MINUTES = 2` |
| Low stock limit | `src/api/config.js` | `LOW_STOCK_LIMIT` |
| Free shipping limit / fee | `src/api/config.js` | `FREE_SHIPPING_FROM`, `SHIPPING_FEE` |
| Cooldown logic itself | `src/rules.js` | `cooldownRemainingMs` (search "SPECIAL RULE") |
| Page size of the shop | `src/pages/ShopPage.jsx` | `PAGE_SIZE` |
| Validation rules | `src/validation.js` | any validate function |

## Which file shows which requirement
- C1 login: `LoginPage.jsx`, `context/AuthContext.jsx`
- C2 / C3 guards: `components/ProtectedRoute.jsx`, `components/RoleGuard.jsx`, `Navbar.jsx`, `App.jsx`
- C4 list: `pages/ShopPage.jsx`, `hooks/useDebounce.js`
- C5 details: `pages/ProductDetailsPage.jsx`
- C6 / C7 / C8: `components/ProductForm.jsx`, `pages/ProductFormPage.jsx`, `api/productsApi.js`, `ConfirmModal.jsx`
- C9 related data: `pages/CategoryDetailsPage.jsx`, `api/categoriesApi.js` (delete blocked), `api/productsApi.js` (delete blocked)
- C10 Redux: `src/store/*`; C11 version key: `api/db.js`; C12: `useMemo` in `ShopPage`, `CartPage`, `DashboardPage`
- H5: `ShopPage.jsx` (`useSearchParams`). H7: `ManageProductsPage.jsx`. H3: `store/cartSlice.js` + `hooks/useCartActions.js`. H8: `DashboardPage.jsx`, `BarChart.jsx`

## Traps to practise
1. `FAILURE_RATE = 1`: add to cart (rolls back, red toast, Retry), save a product, place an order.
2. F5 on every page, also while logged in as admin.
3. `/products/999`, `/admin/dashboard` as a customer, `/abc`.
4. Press "Place order" or "Create product" five times fast: only one record.
5. Delete a product that is in an order (409 message). Delete a category with products (409 message).
6. In DevTools set `localStorage['souq-db']` to `{broken`: the app recovers with seed data.
7. Cooldown edge: place an order, press "+1 hour" is too much, so test with `ORDER_COOLDOWN_MINUTES = 2`; the button unlocks exactly when the countdown reaches 00:00.
