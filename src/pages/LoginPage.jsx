// Name: YOUR NAME | Reg No: YOUR-REG-NO
import { useRef, useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Field from '../components/Field';
import { validateLogin, hasErrors } from '../validation';

// C1: fake login. C2: after login go back to the page the visitor first asked for.
export default function LoginPage() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [values, setValues] = useState({ name: '', email: '', role: 'customer' });
  const [errors, setErrors] = useState({});
  const from = location.state?.from; // set by ProtectedRoute

  if (user) return <Navigate to={from ? from.pathname + from.search : '/'} replace />;

  const change = (e) => setValues((v) => ({ ...v, [e.target.name]: e.target.value }));

  const submit = (e) => {
    e.preventDefault();
    const found = validateLogin(values);
    setErrors(found);
    if (hasErrors(found)) return;
    login(values);
    navigate(from ? from.pathname + from.search : '/', { replace: true });
  };

  return (
    <main className="login-wrap">
      <form className="card login-card" onSubmit={submit} noValidate>
        <h1>Welcome to Souq</h1>
        <p className="muted">Sign in to shop or to manage the store. This is a demo login, no password needed.</p>
        <Field id="name" label="Your name" value={values.name} onChange={change} error={errors.name} autoComplete="name" />
        <Field id="email" label="Email" type="email" value={values.email} onChange={change} error={errors.email} autoComplete="email" />
        <fieldset className="field">
          <legend>Sign in as</legend>
          <label className="choice"><input type="radio" name="role" value="customer" checked={values.role === 'customer'} onChange={change} /> Customer</label>
          <label className="choice"><input type="radio" name="role" value="admin" checked={values.role === 'admin'} onChange={change} /> Admin</label>
          {errors.role && <p className="field-error" role="alert">{errors.role}</p>}
        </fieldset>
        <button type="submit" className="btn btn-primary btn-block">Sign in</button>
      </form>
    </main>
  );
}
