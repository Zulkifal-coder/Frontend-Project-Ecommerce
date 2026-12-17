// Name: YOUR NAME | Reg No: YOUR-REG-NO
import { useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { changeOrderStatus, fetchOrders } from '../store/ordersSlice';
import { resetProducts } from '../store/productsSlice';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import Status from '../components/Status';
import OrderStatus from '../components/OrderStatus';
import ConfirmModal from '../components/ConfirmModal';
import Field from '../components/Field';
import { ORDER_STATUSES } from '../api/ordersApi';
import { formatDateTime, formatRs } from '../utils/format';

const PAYMENT = { cod: 'Cash on delivery', card: 'Card on delivery', wallet: 'Mobile wallet' };

export default function OrderDetailsPage() {
  const { id } = useParams();
  const dispatch = useDispatch();
  const toast = useToast();
  const { user, isAdmin } = useAuth();
  const { items, status, error } = useSelector((s) => s.orders);
  const order = items.find((o) => o.id === Number(id));
  const [newStatus, setNewStatus] = useState('');
  const [confirmCancel, setConfirmCancel] = useState(false);
  const [busy, setBusy] = useState(false);
  const busyRef = useRef(false);

  useEffect(() => { if (status === 'idle') dispatch(fetchOrders({ userId: user.id, role: user.role })); }, [status, user, dispatch]);

  if (status === 'succeeded' && !order) {
    return (
      <main className="page narrow center">
        <h1>Order not found</h1>
        <p className="muted">There is no order #{id} on your account.</p>
        <Link to="/orders" className="btn btn-primary">See my orders</Link>
      </main>
    );
  }

  const update = async (target) => {
    if (busyRef.current) return;
    busyRef.current = true;
    setBusy(true);
    try {
      await dispatch(changeOrderStatus({ id: order.id, status: target, actor: { id: user.id, role: user.role } })).unwrap();
      dispatch(resetProducts()); // cancelling puts stock back
      toast.show({ type: 'success', message: `Order #${order.id} is now ${target}.` });
    } catch (err) {
      toast.show({ type: 'error', message: err.message, actionLabel: err.status === 500 ? 'Retry' : undefined, onAction: () => update(target) });
    } finally {
      busyRef.current = false;
      setBusy(false);
      setConfirmCancel(false);
    }
  };

  return (
    <main className="page">
      <p><Link to="/orders">&larr; All orders</Link></p>
      <Status status={status} error={error} onRetry={() => dispatch(fetchOrders({ userId: user.id, role: user.role }))} loadingText="Loading order...">
        {order && (
          <>
            <div className="row between">
              <h1>Order #{order.id}</h1>
              <OrderStatus status={order.status} />
            </div>
            <p className="muted">Placed {formatDateTime(order.createdAt)} by {order.userName}</p>
            <div className="table-wrap card">
              <table>
                <thead><tr><th scope="col">Item</th><th scope="col">Price</th><th scope="col">Qty</th><th scope="col">Line total</th></tr></thead>
                <tbody>
                  {order.items.map((i) => (
                    <tr key={i.productId}><td>{i.emoji} {i.name}</td><td>{formatRs(i.price)}</td><td>{i.qty}</td><td>{formatRs(i.price * i.qty)}</td></tr>
                  ))}
                </tbody>
              </table>
            </div>
            <dl className="card totals">
              <div><dt>Subtotal</dt><dd>{formatRs(order.subtotal)}</dd></div>
              <div><dt>Shipping</dt><dd>{formatRs(order.shipping)}</dd></div>
              <div className="grand"><dt>Total</dt><dd>{formatRs(order.total)}</dd></div>
            </dl>
            <div className="card">
              <h2>Delivery</h2>
              <p>{order.address}<br />Phone: {order.phone}<br />Payment: {PAYMENT[order.payment]}</p>
              {order.note && <p className="muted">Note: {order.note}</p>}
            </div>

            {isAdmin && order.status !== 'cancelled' && (
              <div className="card inline-form">
                <Field id="order-status" label="Change status" as="select" value={newStatus || order.status} onChange={(e) => setNewStatus(e.target.value)}>
                  {ORDER_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                </Field>
                <button type="button" className="btn btn-primary" disabled={busy || (newStatus || order.status) === order.status} onClick={() => update(newStatus)}>Update status</button>
              </div>
            )}
            {!isAdmin && order.status === 'placed' && (
              <button type="button" className="btn btn-danger" onClick={() => setConfirmCancel(true)}>Cancel this order</button>
            )}
          </>
        )}
      </Status>
      {confirmCancel && (
        <ConfirmModal
          title="Cancel this order?" confirmLabel="Cancel order" busy={busy}
          message="The items go back into stock. You can place a new order after the cooldown."
          onConfirm={() => update('cancelled')} onCancel={() => setConfirmCancel(false)}
        />
      )}
    </main>
  );
}
