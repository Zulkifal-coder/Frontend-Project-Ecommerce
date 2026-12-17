// Name: YOUR NAME | Reg No: YOUR-REG-NO
import { Provider } from 'react-redux';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { store } from './store';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { ToastProvider } from './context/ToastContext';
import LoginPage from './pages/LoginPage';
import ForbiddenPage from './pages/ForbiddenPage';
import NotFoundPage from './pages/NotFoundPage';
import Layout from './components/Layout';
import ProtectedRoute from './components/ProtectedRoute';
import RoleGuard from './components/RoleGuard';

// Temporary home page, replaced by the real shop in a later commit.
function Home() {
  const { user, logout } = useAuth();
  return (
    <main className="page">
      <h1>Signed in as {user?.name ?? 'nobody'}</h1>
      {user && <button type="button" className="btn" onClick={logout}>Log out</button>}
    </main>
  );
}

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
                    <Route path="/" element={<Home />} />
                    <Route path="/forbidden" element={<ForbiddenPage />} />
                    {/* Admin-only pages are added here in later commits */}
                    <Route element={<RoleGuard roles={['admin']} />} />
                    {/* Customer-only pages are added here in later commits */}
                    <Route element={<RoleGuard roles={['customer']} />} />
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
