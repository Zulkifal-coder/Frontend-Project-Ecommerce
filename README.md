<!-- Name: YOUR NAME | Reg No: YOUR-REG-NO -->
# Souq - online bazaar (CS-301L Final Project)

**Student:** YOUR NAME | **Registration number:** YOUR-REG-NO | **D = 4**
**GitHub repository:** (paste your link here)

Souq is a frontend-only e-commerce application. Customers browse products, fill a cart
and place orders. Admins manage products and categories, follow orders and see statistics.
There is no backend: a fake REST API written in `src/api/` saves everything in `localStorage`.

Entities (3 connected data types): **Category** -> **Product** -> **Order** (an order holds product lines).
Seed data: 3 categories, 12 products, 3 orders (18 records).

## How to run
```bash
npm install
npm run dev      # open the address shown in the terminal
npm run build    # production build (also run by GitHub Actions)
```
Demo logins (any name/email works): sign in as **Customer** to shop, or as **Admin** to manage the store.

## My D = 4
| Item | Value |
|---|---|
| Fixed hard features | **H5** URL-driven state and **H7** drag and drop reorder |
| API failure rate | **11 %** (`FAILURE_RATE` in `src/api/config.js`) |
| Special rule type | **Cooldown** |

### My 4 hard features
1. **H5 URL-driven state** (fixed): search, category, availability, sort and page number are in the URL (`/?category=2&sort=price-asc&page=2`). A copied link shows the same list; Back steps through filters. `src/pages/ShopPage.jsx`
2. **H7 Drag and drop reorder** (fixed): admin reorders products with HTML5 drag and drop or with Up/Down buttons; the order is saved and used by "Featured" sort. `src/pages/ManageProductsPage.jsx`
3. **H3 Optimistic update with rollback** (my choice): cart changes show at once; if the fake API fails, the change is removed and a red toast offers Retry. `src/store/cartSlice.js`, `src/hooks/useCartActions.js`
4. **H8 Statistics dashboard** (my choice): revenue, orders, average, low stock, and two bar charts made of plain divs; bars over an editable limit are highlighted. `src/pages/DashboardPage.jsx`

### My special rule (Cooldown)
> After a customer places an order, he must wait **10 minutes** (app-clock time) before he can place the next one.

The number is `ORDER_COOLDOWN_MINUTES` in `src/api/config.js`. The check is `cooldownRemainingMs` in
`src/rules.js` (marked `SPECIAL RULE`) and it runs in the fake API (`ordersApi.create`) and in the cart page,
which shows a live countdown and disables "Place order". Exactly when the 10 minutes end, ordering is allowed again.
Use the admin buttons "+1 hour" / "+1 day" in the app-clock toolbar to test it.

### App clock
All time rules use `now()` from `src/api/clock.js`, never `new Date()`. It starts at 14 Dec 2026, 09:00.
Admin toolbar: **+1 hour**, **+1 day**, **Reset clock**, and **Reset demo data**.

## Roles
| Page | Customer | Admin |
|---|---|---|
| Shop, product details, categories | yes | yes (with Edit buttons) |
| Cart and checkout | yes | no (Forbidden) |
| Orders | own orders, can cancel a "placed" order | all orders, can change status |
| Manage products, product form, dashboard | no (Forbidden) | yes |

## Routes (13 pages)
`/login`, `/` (list), `/products/:id` (details), `/categories`, `/categories/:id` (related data),
`/cart` (protected, customer), `/orders`, `/orders/:id`, `/admin/products`, `/admin/products/new` and
`/admin/products/:id/edit` (form), `/admin/dashboard`, `/forbidden`, `*` (404).

## Requirements C1 to C18
Status is my own honest check. Update "Partly" items after you test on a real browser and phone.

| ID | Requirement | Status | Where |
|---|---|---|---|
| C1 | Fake login, Context + localStorage, F5 keeps login, logout | Done | `LoginPage`, `AuthContext` |
| C2 | Protected routes, return to first page | Done | `ProtectedRoute`, `LoginPage` |
| C3 | Role guard, Forbidden page, role-based navbar and buttons | Done | `RoleGuard`, `Navbar` |
| C4 | List with debounced search, 2 filters, sort | Done | `ShopPage`, `useDebounce` |
| C5 | Details with useParams, loading, error + Retry, not found | Done | `ProductDetailsPage` |
| C6 | Full CRUD, one reusable form | Done | `ProductForm`, `ProductFormPage` |
| C7 | Client + server validation, server errors in the form | Done | `validation.js`, `productsApi.js` |
| C8 | Delete confirmation in a modal | Done | `ConfirmModal` |
| C9 | Related data and parent-delete handling | Done | `CategoryDetailsPage`, `categoriesApi.remove` |
| C10 | Redux Toolkit slices, local state in useState | Done | `src/store/` |
| C11 | localStorage with version key, Reset demo data | Done | `api/db.js`, `AdminToolbar` |
| C12 | Derived values with useMemo / selectors | Done | `ShopPage`, `CartPage`, `DashboardPage`, `cartSlice` |
| C13 | Loading / error + Retry / success on every call | Done | `Status` component |
| C14 | Responsive 360 to 1200 px, collapsing menu | Partly | CSS written; test at 360 px and add screenshot |
| C15 | Accessibility basics | Partly | labels, buttons, focus outline, Esc modal, aria-labels written; run a keyboard test |
| C16 | Light/dark theme in localStorage, CSS variables | Done | `ThemeContext`, `index.css` |
| C17 | 404, empty states, plain-English errors | Done | `NotFoundPage`, `EmptyState` |
| C18 | Clean code, header comments | Done | run `scripts/set-identity.sh` first |

## Technology
React 19, Vite, react-router-dom, @reduxjs/toolkit, react-redux. Plain CSS, JavaScript. No other libraries.

## Known bugs / limits
- No real payment or login (demo only).
- Product images are emojis, so the app works offline.
- Drag and drop does not work on touch screens; use the Up/Down buttons there.

## Screenshots
See the `screenshots/` folder.
