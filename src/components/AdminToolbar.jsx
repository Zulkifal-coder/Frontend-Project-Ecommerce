// Name: YOUR NAME | Reg No: YOUR-REG-NO
import { useRef, useState } from 'react';
import { useDispatch } from 'react-redux';
import useNow from '../hooks/useNow';
import { advanceClock, resetClock, HOUR, DAY } from '../api/clock';
import { productsApi } from '../api/productsApi';
import { resetProducts } from '../store/productsSlice';
import { resetCategories } from '../store/categoriesSlice';
import { resetOrders } from '../store/ordersSlice';
import { resetCart } from '../store/cartSlice';
import { useToast } from '../context/ToastContext';
import { formatDateTime } from '../utils/format';

// Admin only: shows the APP CLOCK with +1 hour, +1 day, Reset (section 6),
// and the "Reset demo data" button (C11).
export default function AdminToolbar() {
  const time = useNow();
  const dispatch = useDispatch();
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  const busyRef = useRef(false); // blocks fast double clicks

  const resetData = async () => {
    if (busyRef.current) return;
    busyRef.current = true;
    setBusy(true);
    try {
      await productsApi.resetDemo();
      dispatch(resetProducts()); dispatch(resetCategories()); dispatch(resetOrders()); dispatch(resetCart());
      toast.show({ type: 'success', message: 'Demo data was reset.' });
    } catch (err) {
      toast.show({ type: 'error', message: `${err.message}. Demo data was not reset.`, actionLabel: 'Retry', onAction: resetData });
    } finally {
      busyRef.current = false;
      setBusy(false);
    }
  };

  return (
    <div className="admin-toolbar" role="region" aria-label="Admin tools">
      <span><strong>App time:</strong> {formatDateTime(time)}</span>
      <button type="button" className="btn btn-small" onClick={() => advanceClock(HOUR)}>+1 hour</button>
      <button type="button" className="btn btn-small" onClick={() => advanceClock(DAY)}>+1 day</button>
      <button type="button" className="btn btn-small" onClick={resetClock}>Reset clock</button>
      <button type="button" className="btn btn-small btn-danger" onClick={resetData} disabled={busy}>Reset demo data</button>
    </div>
  );
}
