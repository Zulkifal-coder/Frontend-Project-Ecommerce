// Name: YOUR NAME | Reg No: YOUR-REG-NO
import { Link } from 'react-router-dom';

export default function ForbiddenPage() {
  return (
    <main className="page narrow center">
      <h1>403 - Not allowed</h1>
      <p className="muted">Your role does not have access to that page.</p>
      <Link to="/" className="btn btn-primary">Back to the shop</Link>
    </main>
  );
}
