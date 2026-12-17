// Name: YOUR NAME | Reg No: YOUR-REG-NO
import { useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchOrders } from '../store/ordersSlice';
import { fetchProducts } from '../store/productsSlice';
import { fetchCategories } from '../store/categoriesSlice';
import { useAuth } from '../context/AuthContext';
import { LOW_STOCK_LIMIT } from '../api/config';
import combineStatus from '../utils/combineStatus';
import Status from '../components/Status';
import StatCard from '../components/StatCard';
import BarChart from '../components/BarChart';
import Field from '../components/Field';
import { formatRs } from '../utils/format';

// H8: statistics dashboard. Every number is derived with useMemo from the Redux
// data (C12), the charts are plain divs, and values over the chosen limit are highlighted.
export default function DashboardPage() {
  const dispatch = useDispatch();
  const { user } = useAuth();
  const orders = useSelector((s) => s.orders);
  const products = useSelector((s) => s.products);
  const categories = useSelector((s) => s.categories);
  const [revenueLimit, setRevenueLimit] = useState(10000);
  const [unitsLimit, setUnitsLimit] = useState(2);

  useEffect(() => { if (orders.status === 'idle') dispatch(fetchOrders({ userId: user.id, role: user.role })); }, [orders.status, user, dispatch]);
  useEffect(() => { if (products.status === 'idle') dispatch(fetchProducts()); }, [products.status, dispatch]);
  useEffect(() => { if (categories.status === 'idle') dispatch(fetchCategories()); }, [categories.status, dispatch]);

  const status = combineStatus(orders.status, products.status, categories.status);

  const stats = useMemo(() => {
    const active = orders.items.filter((o) => o.status !== 'cancelled'); // cancelled orders earn nothing
    const revenue = active.reduce((sum, o) => sum + o.total, 0);
    const byCategory = {};
    const byProduct = {};
    active.forEach((o) => o.items.forEach((i) => {
      byCategory[i.categoryId] = (byCategory[i.categoryId] || 0) + i.price * i.qty;
      byProduct[i.name] = (byProduct[i.name] || 0) + i.qty;
    }));
    return {
      revenue,
      orderCount: active.length,
      average: active.length ? Math.round(revenue / active.length) : 0,
      pending: orders.items.filter((o) => o.status === 'placed').length,
      lowStock: products.items.filter((p) => p.stock <= LOW_STOCK_LIMIT),
      revenueData: categories.items.map((c) => ({ label: c.name, value: byCategory[c.id] || 0 })),
      unitsData: Object.entries(byProduct).map(([label, value]) => ({ label, value })).sort((a, b) => b.value - a.value).slice(0, 8),
    };
  }, [orders.items, products.items, categories.items]);

  const retry = () => {
    if (orders.status === 'failed') dispatch(fetchOrders({ userId: user.id, role: user.role }));
    if (products.status === 'failed') dispatch(fetchProducts());
    if (categories.status === 'failed') dispatch(fetchCategories());
  };

  return (
    <main className="page">
      <h1>Dashboard</h1>
      <Status status={status} error={orders.error || products.error || categories.error} onRetry={retry} loadingText="Calculating statistics...">
        <div className="stats">
          <StatCard label="Revenue" value={formatRs(stats.revenue)} note="Cancelled orders excluded" />
          <StatCard label="Orders" value={stats.orderCount} note={`${stats.pending} waiting to ship`} />
          <StatCard label="Average order" value={formatRs(stats.average)} />
          <StatCard label="Low stock products" value={stats.lowStock.length} note={`Stock of ${LOW_STOCK_LIMIT} or less`} />
        </div>

        <div className="limit-row card">
          <Field id="revenue-limit" label="Revenue limit per category (Rs)" type="number" min="0" value={revenueLimit} onChange={(e) => setRevenueLimit(Number(e.target.value) || 0)} />
          <Field id="units-limit" label="Units sold limit per product" type="number" min="0" value={unitsLimit} onChange={(e) => setUnitsLimit(Number(e.target.value) || 0)} />
        </div>

        <div className="charts">
          <BarChart title="Revenue by category" data={stats.revenueData} limit={revenueLimit} formatValue={formatRs} />
          <BarChart title="Units sold by product (top 8)" data={stats.unitsData} limit={unitsLimit} />
        </div>

        <section className="card">
          <h2>Products that need restocking</h2>
          {stats.lowStock.length === 0 ? <p className="muted">All products have enough stock.</p> : (
            <ul>{stats.lowStock.map((p) => <li key={p.id}>{p.emoji} {p.name}: <strong>{p.stock}</strong> left</li>)}</ul>
          )}
        </section>
      </Status>
    </main>
  );
}
