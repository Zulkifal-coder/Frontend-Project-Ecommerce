// Name: YOUR NAME | Reg No: YOUR-REG-NO
import { useEffect } from 'react';
import { Outlet } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { useAuth } from '../context/AuthContext';
import { fetchCart } from '../store/cartSlice';
import Navbar from './Navbar';
import AdminToolbar from './AdminToolbar';

// Wraps every page. The navbar only shows when somebody is logged in.
export default function Layout() {
  const { user } = useAuth();
  const dispatch = useDispatch();
  const cartStatus = useSelector((s) => s.cart.status);

  // Customers need their cart loaded everywhere (the navbar shows the item count).
  useEffect(() => {
    if (user?.role === 'customer' && cartStatus === 'idle') dispatch(fetchCart(user.id));
  }, [user, cartStatus, dispatch]);

  return (
    <>
      {user && <Navbar />}
      {user?.role === 'admin' && <AdminToolbar />}
      <Outlet />
    </>
  );
}
