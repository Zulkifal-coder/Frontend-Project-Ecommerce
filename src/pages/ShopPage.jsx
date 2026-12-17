// Name: YOUR NAME | Reg No: YOUR-REG-NO
import { useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchProducts } from '../store/productsSlice';
import { fetchCategories } from '../store/categoriesSlice';
import { LOW_STOCK_LIMIT } from '../api/config';
import { useAuth } from '../context/AuthContext';
import useDebounce from '../hooks/useDebounce';
import useCartActions from '../hooks/useCartActions';
import combineStatus from '../utils/combineStatus';
import Status from '../components/Status';
import ProductCard from '../components/ProductCard';
import EmptyState from '../components/EmptyState';
import Pagination from '../components/Pagination';
import Field from '../components/Field';

const PAGE_SIZE = 6;
const DEFAULTS = { q: '', category: 'all', stock: 'all', sort: 'featured', page: 1 };

const SORTERS = {
  featured: (a, b) => a.order - b.order,
  'price-asc': (a, b) => a.price - b.price,
  'price-desc': (a, b) => b.price - a.price,
  name: (a, b) => a.name.localeCompare(b.name),
  newest: (a, b) => b.id - a.id,
};

// C4: list page with debounced search, 2 filters (category, stock) and a sort.
// H5 (URL-driven state): search, filters, sort and page number live in the URL,
// so a copied link shows the same list and the Back button steps through filters.
export default function ShopPage() {
  const dispatch = useDispatch();
  const { isAdmin } = useAuth();
  const cart = useCartActions();
  const [params, setParams] = useSearchParams();

  const { items: products, status: pStatus, error: pError } = useSelector((s) => s.products);
  const { items: categories, status: cStatus, error: cError } = useSelector((s) => s.categories);

  useEffect(() => { if (pStatus === 'idle') dispatch(fetchProducts()); }, [pStatus, dispatch]);
  useEffect(() => { if (cStatus === 'idle') dispatch(fetchCategories()); }, [cStatus, dispatch]);

  // Read the state from the URL.
  const q = params.get('q') ?? DEFAULTS.q;
  const category = params.get('category') ?? DEFAULTS.category;
  const stock = params.get('stock') ?? DEFAULTS.stock;
  const sort = SORTERS[params.get('sort')] ? params.get('sort') : DEFAULTS.sort;
  const page = Math.max(1, Number(params.get('page')) || 1);

  // Writes changes to the URL. Default values are left out to keep the URL short.
  const update = (changes) => {
    const next = new URLSearchParams(params);
    Object.entries(changes).forEach(([key, value]) => {
      if (value === DEFAULTS[key] || value === '') next.delete(key); else next.set(key, value);
    });
    setParams(next);
  };

  // Search box: the text is local (typing must be instant), the URL gets the debounced value.
  const [text, setText] = useState(q);
  const debounced = useDebounce(text, 300);
  const lastPushed = useRef(q);
  useEffect(() => {
    if (debounced !== q) { lastPushed.current = debounced; update({ q: debounced, page: 1 }); }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debounced]);
  useEffect(() => { // Back/Forward changed q: show it in the box (but never overwrite fast typing)
    if (q !== lastPushed.current) { lastPushed.current = q; setText(q); }
  }, [q]);

  const categoryName = useMemo(() => Object.fromEntries(categories.map((c) => [c.id, c.name])), [categories]);

  // C12: the visible list is computed, not stored.
  const filtered = useMemo(() => {
    const term = q.trim().toLowerCase();
    return products
      .filter((p) => !term || p.name.toLowerCase().includes(term) || p.description.toLowerCase().includes(term))
      .filter((p) => category === 'all' || p.categoryId === Number(category))
      .filter((p) => stock === 'all' || (stock === 'in' ? p.stock > 0 : p.stock > 0 && p.stock <= LOW_STOCK_LIMIT))
      .sort(SORTERS[sort]);
  }, [products, q, category, stock, sort]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const visible = useMemo(() => filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE), [filtered, safePage]);

  const status = combineStatus(pStatus, cStatus);
  const retry = () => {
    if (pStatus === 'failed') dispatch(fetchProducts());
    if (cStatus === 'failed') dispatch(fetchCategories());
  };
  const filtersUsed = q || category !== 'all' || stock !== 'all';

  return (
    <main className="page">
      <h1>Shop</h1>
      <div className="filters card">
        <Field id="q" label="Search" type="search" value={text} onChange={(e) => setText(e.target.value)} placeholder="Search products" />
        <Field id="category" label="Category" as="select" value={category} onChange={(e) => update({ category: e.target.value, page: 1 })}>
          <option value="all">All categories</option>
          {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </Field>
        <Field id="stock" label="Availability" as="select" value={stock} onChange={(e) => update({ stock: e.target.value, page: 1 })}>
          <option value="all">Everything</option>
          <option value="in">In stock</option>
          <option value="low">Low stock</option>
        </Field>
        <Field id="sort" label="Sort by" as="select" value={sort} onChange={(e) => update({ sort: e.target.value, page: 1 })}>
          <option value="featured">Featured</option>
          <option value="price-asc">Price: low to high</option>
          <option value="price-desc">Price: high to low</option>
          <option value="name">Name A to Z</option>
          <option value="newest">Newest</option>
        </Field>
      </div>

      <Status status={status} error={pError || cError} onRetry={retry} loadingText="Loading products...">
        <p className="muted" aria-live="polite">{filtered.length} product(s) found</p>
        {visible.length === 0 ? (
          filtersUsed
            ? <EmptyState title="No products match" message="Try a different search or remove a filter." actionLabel="Clear filters" onAction={() => { setText(''); setParams({}); }} />
            : <EmptyState message={isAdmin ? 'Add the first product to start selling.' : 'The shop has no products yet.'} actionLabel={isAdmin ? 'Add a product' : undefined} to="/admin/products/new" />
        ) : (
          <div className="grid">
            {visible.map((p) => (
              <ProductCard key={p.id} product={p} categoryName={categoryName[p.categoryId]} isAdmin={isAdmin} onAdd={cart.add} />
            ))}
          </div>
        )}
        <Pagination page={safePage} totalPages={totalPages} onChange={(n) => update({ page: n })} />
      </Status>
    </main>
  );
}
