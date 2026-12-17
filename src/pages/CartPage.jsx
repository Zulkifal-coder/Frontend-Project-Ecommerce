// Name: YOUR NAME | Reg No: YOUR-REG-NO
import { useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchCart, selectCartLines } from '../store/cartSlice';
import { fetchProducts, resetProducts } from '../store/productsSlice';
import { fetchOrders, placeOrder } from '../store/ordersSlice';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import useCartActions from '../hooks/useCartActions';
import useNow from '../hooks/useNow';
import combineStatus from '../utils/combineStatus';
import { cooldownRemainingMs } from '../rules';
import { FREE_SHIPPING_FROM, SHIPPING_FEE } from '../api/config';
import { formatCountdown, formatRs } from '../utils/format';
import Status from '../components/Status';
import EmptyState from '../components/EmptyState';
import CartItemRow from '../components/CartItemRow';
import CheckoutForm from '../components/CheckoutForm';

// Customer cart + checkout. Cart changes are optimistic (H3); the Place order
// button is blocked by the SPECIAL RULE (cooldown) with a live countdown.
export default function CartPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const toast = useToast();
  const { user } = useAuth();
  const cart = useCartActions();
  const now = useNow();

  const lines = useSelector(selectCartLines);
  const cartState = useSelector((s) => s.cart);
  const products = useSelector((s) => s.products);
  const orders = useSelector((s) => s.orders);

  useEffect(() => { if (cartState.status === 'idle') dispatch(fetchCart(user.id)); }, [cartState.status, user.id, dispatch]);
  useEffect(() => { if (products.status === 'idle') dispatch(fetchProducts()); }, [products.status, dispatch]);
  useEffect(() => { if (orders.status === 'idle') dispatch(fetchOrders({ userId: user.id, role: user.role })); }, [orders.status, user, dispatch]);

  const status = combineStatus(cartState.status, products.status, orders.status);

  // C12: totals are derived with useMemo, not stored.
  const { subtotal, shipping, total } = useMemo(() => {
    const sub = lines.reduce((sum, l) => {
      const p = products.items.find((x) => x.id === l.productId);
      return sum + (p ? p.price * l.qty : 0);
    }, 0);
    const ship = sub === 0 || sub >= FREE_SHIPPING_FROM ? 0 : SHIPPING_FEE;
    return { subtotal: sub, shipping: ship, total: sub + ship };
  }, [lines, products.items]);

  // SPECIAL RULE (Cooldown): the same function the fake API uses, driven by the app clock.
  const lastOrderAt = useMemo(() => Math.max(0, ...orders.items.filter((o) => o.userId === user.id).map((o) => o.createdAt)), [orders.items, user.id]);
  const waitMs = cooldownRemainingMs(lastOrderAt, now);
  const blockedReason = waitMs > 0 ? `Cooldown active: you can place your next order in ${formatCountdown(waitMs)}.` : '';

  const hasOverstock = lines.some((l) => {
    const p = products.items.find((x) => x.id === l.productId);
    return !p || l.qty > p.stock;
  });

  const retry = () => {
    if (cartState.status === 'failed') dispatch(fetchCart(user.id));
    if (products.status === 'failed') dispatch(fetchProducts());
    if (orders.status === 'failed') dispatch(fetchOrders({ userId: user.id, role: user.role }));
  };

  const submit = async (form) => {
    if (hasOverstock) throw { message: 'Fix the quantities marked above before ordering.', fieldErrors: {} }; // eslint-disable-line no-throw-literal
    const order = await dispatch(placeOrder({ ...form, userId: user.id, userName: user.name })).unwrap();
    dispatch(resetProducts()); // stock changed
    toast.show({ type: 'success', message: `Order #${order.id} was placed. Thank you!` });
    navigate(`/orders/${order.id}`);
  };

  return (
    <main className="page">
      <h1>Your cart</h1>
      <Status status={status} error={cartState.error || products.error || orders.error} onRetry={retry} loadingText="Loading your cart...">
        {lines.length === 0 ? (
          <EmptyState message="Your cart is empty. Find something you like in the shop." actionLabel="Browse the shop" to="/" />
        ) : (
          <div className="cart-layout">
            <section>
              <ul className="card cart-list">
                {lines.map((l) => (
                  <CartItemRow key={l.productId} line={l} product={products.items.find((p) => p.id === l.productId)} onSetQty={cart.setQty} onRemove={cart.remove} />
                ))}
              </ul>
              <dl className="card totals">
                <div><dt>Subtotal</dt><dd>{formatRs(subtotal)}</dd></div>
                <div><dt>Shipping {shipping === 0 && '(free)'}</dt><dd>{formatRs(shipping)}</dd></div>
                <div className="grand"><dt>Total</dt><dd>{formatRs(total)}</dd></div>
                <p className="muted small">Shipping is {formatRs(SHIPPING_FEE)}, free from {formatRs(FREE_SHIPPING_FROM)}.</p>
              </dl>
            </section>
            <CheckoutForm blockedReason={blockedReason} onSubmit={submit} />
          </div>
        )}
      </Status>
    </main>
  );
}
