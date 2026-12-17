// Name: YOUR NAME | Reg No: YOUR-REG-NO
import { Provider } from 'react-redux';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { store } from './store';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { ToastProvider } from './context/ToastContext';
import LoginPage from './pages/LoginPage';
import ShopPage from './pages/ShopPage';
import ProductDetailsPage from './pages/ProductDetailsPage';
import ProductFormPage from './pages/ProductFormPage';
import ManageProductsPage from './pages/ManageProductsPage';
import CategoriesPage from './pages/CategoriesPage';
import CategoryDetailsPage from './pages/CategoryDetailsPage';
import CartPage from './pages/CartPage';
import OrdersPage from './pages/OrdersPage';
import OrderDetailsPage from './pages/OrderDetailsPage';
import DashboardPage from './pages/DashboardPage';
import ForbiddenPage from './pages/ForbiddenPage';
import NotFoundPage from './pages/NotFoundPage';
import Layout from './components/Layout';
import ProtectedRoute from './components/ProtectedRoute';
import RoleGuard from './components/RoleGuard';

export default function App() {
  return (
    <Provider store={store}>
      <AuthProvider>
        <ThemeProvider>
          <ToastProvider>
            <BrowserRouter>
              <Routes>
                <Route path="/login" element={<LoginPage />} />
                <Route element={<Layout />}>
                  <Route element={<ProtectedRoute />}>
                    <Route path="/" element={<ShopPage />} />
                    <Route path="/products/:id" element={<ProductDetailsPage />} />
                    <Route path="/categories" element={<CategoriesPage />} />
                    <Route path="/categories/:id" element={<CategoryDetailsPage />} />
                    <Route path="/orders" element={<OrdersPage />} />
                    <Route path="/orders/:id" element={<OrderDetailsPage />} />
                    <Route path="/forbidden" element={<ForbiddenPage />} />
                    {/* Admin-only pages are added here in later commits */}
                    <Route element={<RoleGuard roles={['admin']} />}>
                      <Route path="/admin/products" element={<ManageProductsPage />} />
                      <Route path="/admin/dashboard" element={<DashboardPage />} />
                      <Route path="/admin/products/new" element={<ProductFormPage />} />
                      <Route path="/admin/products/:id/edit" element={<ProductFormPage />} />
                    </Route>
                    {/* Customer-only pages are added here in later commits */}
                    <Route element={<RoleGuard roles={['customer']} />}>
                      <Route path="/cart" element={<CartPage />} />
                    </Route>
                  </Route>
                  <Route path="*" element={<NotFoundPage />} />
                </Route>
              </Routes>
            </BrowserRouter>
          </ToastProvider>
        </ThemeProvider>
      </AuthProvider>
    </Provider>
  );
}
