// Name: YOUR NAME | Reg No: YOUR-REG-NO
import { Provider } from 'react-redux';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { store } from './store';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { ToastProvider } from './context/ToastContext';
import LoginPage from './pages/LoginPage';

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
                <Route path="*" element={<Home />} />
              </Routes>
            </BrowserRouter>
          </ToastProvider>
        </ThemeProvider>
      </AuthProvider>
    </Provider>
  );
}
