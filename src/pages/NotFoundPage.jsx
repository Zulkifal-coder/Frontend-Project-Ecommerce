// Name: YOUR NAME | Reg No: YOUR-REG-NO
import { Link } from 'react-router-dom';

// C17: shown for any address that does not exist, e.g. /abc
export default function NotFoundPage() {
  return (
    <main className="page narrow center">
      <h1>404 - Page not found</h1>
      <p className="muted">We could not find the page you asked for. Check the address or go back to the shop.</p>
      <Link to="/" className="btn btn-primary">Go to the shop</Link>
    </main>
  );
}
