// Name: YOUR NAME | Reg No: YOUR-REG-NO
import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { useDispatch } from 'react-redux';
import { resetCart } from '../store/cartSlice';
import { resetOrders } from '../store/ordersSlice';

const AuthContext = createContext(null);
const USER_KEY = 'souq-user';

// Reads the saved user. Anything that does not look right is ignored (C1: F5 keeps login).
function readUser() {
  try {
    const u = JSON.parse(localStorage.getItem(USER_KEY));
    if (u && typeof u.name === 'string' && typeof u.id === 'string' && ['customer', 'admin'].includes(u.role)) return u;
  } catch { /* broken save */ }
  return null;
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(readUser);
  const dispatch = useDispatch();

  const clearUserData = useCallback(() => {
    dispatch(resetCart());
    dispatch(resetOrders());
  }, [dispatch]);

  const login = useCallback(({ name, email, role }) => {
    const id = email.trim().toLowerCase(); // the email is the user id
    const next = { name: name.trim(), email: id, id, role };
    try { localStorage.setItem(USER_KEY, JSON.stringify(next)); } catch { /* storage blocked */ }
    clearUserData();
    setUser(next);
  }, [clearUserData]);

  const logout = useCallback(() => {
    try { localStorage.removeItem(USER_KEY); } catch { /* storage blocked */ }
    clearUserData();
    setUser(null);
  }, [clearUserData]);

  const value = useMemo(() => ({ user, login, logout, isAdmin: user?.role === 'admin' }), [user, login, logout]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
