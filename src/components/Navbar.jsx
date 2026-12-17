// Name: YOUR NAME | Reg No: YOUR-REG-NO
import { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { selectCartCount } from '../store/cartSlice';

// Each link lists the roles that may see it (C3: the menu shows only what a role may use).
const LINKS = [
  { to: '/', label: 'Shop', roles: ['customer', 'admin'], end: true },
  { to: '/categories', label: 'Categories', roles: ['customer', 'admin'] },
  { to: '/cart', label: 'Cart', roles: ['customer'], cart: true },
  { to: '/orders', label: 'Orders', roles: ['customer', 'admin'] },
  { to: '/admin/products', label: 'Manage products', roles: ['admin'] },
  { to: '/admin/dashboard', label: 'Dashboard', roles: ['admin'] },
];

export default function Navbar() {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const cartCount = useSelector(selectCartCount);
  const [open, setOpen] = useState(false);

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <NavLink to="/" className="brand" onClick={() => setOpen(false)}>Souq</NavLink>
        <button type="button" className="btn btn-small nav-toggle" aria-expanded={open} aria-controls="main-menu" aria-label="Toggle menu" onClick={() => setOpen((o) => !o)}>
          {open ? '✕' : '☰'}
        </button>
        <nav id="main-menu" aria-label="Main" className={`nav-menu ${open ? 'is-open' : ''}`}>
          {LINKS.filter((l) => l.roles.includes(user.role)).map((l) => (
            <NavLink key={l.to} to={l.to} end={l.end} onClick={() => setOpen(false)}>
              {l.label}{l.cart && cartCount > 0 && <span className="badge" aria-label={`${cartCount} items in cart`}>{cartCount}</span>}
            </NavLink>
          ))}
          <span className="nav-user">{user.name} <span className="role-tag">{user.role}</span></span>
          <button type="button" className="btn btn-small" onClick={toggleTheme} aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}>
            {theme === 'dark' ? '☀️' : '🌙'}
          </button>
          <button type="button" className="btn btn-small" onClick={logout}>Log out</button>
        </nav>
      </div>
    </header>
  );
}
