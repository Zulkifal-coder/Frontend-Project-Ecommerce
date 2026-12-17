// Name: YOUR NAME | Reg No: YOUR-REG-NO
import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchOrders } from '../store/ordersSlice';
import { useAuth } from '../context/AuthContext';
import Status from '../components/Status';
import EmptyState from '../components/EmptyState';
import OrderStatus from '../components/OrderStatus';
import Field from '../components/Field';
import { ORDER_STATUSES } from '../api/ordersApi';
import { formatDateTime, formatRs } from '../utils/format';

// Customer: own orders. Admin: all orders (the fake API decides, based on the role).
export default function OrdersPage() {
  const dispatch = useDispatch();
  const { user, isAdmin } = useAuth();
  const { items, status, error } = useSelector((s) => s.orders);
  const [filter, setFilter] = useState('all'); // small local UI state

  useEffect(() => { if (status === 'idle') dispatch(fetchOrders({ userId: user.id, role: user.role })); }, [status, user, dispatch]);

  const shown = useMemo(() => (filter === 'all' ? items : items.filter((o) => o.status === filter)), [items, filter]);

  return (
    <main className="page">
      <h1>{isAdmin ? 'All orders' : 'My orders'}</h1>
      <Status status={status} error={error} onRetry={() => dispatch(fetchOrders({ userId: user.id, role: user.role }))} loadingText="Loading orders...">
        {items.length === 0 ? (
          <EmptyState message={isAdmin ? 'No customer has placed an order yet.' : 'You have not placed an order yet.'} actionLabel={isAdmin ? undefined : 'Start shopping'} to="/" />
        ) : (
          <>
            <div className="card filter-one">
              <Field id="status-filter" label="Show orders" as="select" value={filter} onChange={(e) => setFilter(e.target.value)}>
                <option value="all">All statuses</option>
                {ORDER_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
              </Field>
            </div>
            {shown.length === 0 ? (
              <EmptyState title="No orders with this status" actionLabel="Show all orders" onAction={() => setFilter('all')} />
            ) : (
              <ul className="order-list">
                {shown.map((o) => (
                  <li key={o.id} className="card order-row">
                    <div>
                      <Link to={`/orders/${o.id}`}><strong>Order #{o.id}</strong></Link>
                      <p className="muted small">{formatDateTime(o.createdAt)}{isAdmin && ` - ${o.userName}`}</p>
                    </div>
                    <OrderStatus status={o.status} />
                    <strong>{formatRs(o.total)}</strong>
                  </li>
                ))}
              </ul>
            )}
          </>
        )}
      </Status>
    </main>
  );
}
