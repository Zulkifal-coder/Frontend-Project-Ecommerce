// Name: YOUR NAME | Reg No: YOUR-REG-NO
import { useEffect, useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchCategories } from '../store/categoriesSlice';
import { fetchProducts } from '../store/productsSlice';
import { useAuth } from '../context/AuthContext';
import useCartActions from '../hooks/useCartActions';
import combineStatus from '../utils/combineStatus';
import Status from '../components/Status';
import ProductCard from '../components/ProductCard';
import EmptyState from '../components/EmptyState';

// C9: related data. This page JOINS two entities: one category and all its products.
export default function CategoryDetailsPage() {
  const { id } = useParams();
  const dispatch = useDispatch();
  const { isAdmin } = useAuth();
  const cart = useCartActions();
  const { items: categories, status: cStatus, error: cError } = useSelector((s) => s.categories);
  const { items: products, status: pStatus, error: pError } = useSelector((s) => s.products);

  useEffect(() => { if (cStatus === 'idle') dispatch(fetchCategories()); }, [cStatus, dispatch]);
  useEffect(() => { if (pStatus === 'idle') dispatch(fetchProducts()); }, [pStatus, dispatch]);

  const category = categories.find((c) => c.id === Number(id));
  const related = useMemo(() => products.filter((p) => p.categoryId === Number(id)).sort((a, b) => a.order - b.order), [products, id]);
  const status = combineStatus(cStatus, pStatus);

  if (status === 'succeeded' && !category) {
    return (
      <main className="page narrow center">
        <h1>Category not found</h1>
        <p className="muted">There is no category with the id "{id}".</p>
        <Link to="/categories" className="btn btn-primary">See all categories</Link>
      </main>
    );
  }

  return (
    <main className="page">
      <p><Link to="/categories">&larr; All categories</Link></p>
      <Status
        status={status} error={cError || pError}
        onRetry={() => { if (cStatus === 'failed') dispatch(fetchCategories()); if (pStatus === 'failed') dispatch(fetchProducts()); }}
      >
        <h1>{category?.name}</h1>
        <p className="muted">{related.length} product(s) in this category</p>
        {related.length === 0 ? (
          <EmptyState message="No products in this category yet." actionLabel={isAdmin ? 'Add a product' : undefined} to="/admin/products/new" />
        ) : (
          <div className="grid">
            {related.map((p) => <ProductCard key={p.id} product={p} categoryName={category?.name} isAdmin={isAdmin} onAdd={cart.add} />)}
          </div>
        )}
      </Status>
    </main>
  );
}
