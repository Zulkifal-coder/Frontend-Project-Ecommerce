// Name: YOUR NAME | Reg No: YOUR-REG-NO
import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { createCategory, deleteCategory, fetchCategories } from '../store/categoriesSlice';
import { fetchProducts } from '../store/productsSlice';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import combineStatus from '../utils/combineStatus';
import { validateCategory, hasErrors } from '../validation';
import Status from '../components/Status';
import Field from '../components/Field';
import EmptyState from '../components/EmptyState';
import ConfirmModal from '../components/ConfirmModal';

// Categories with their product counts. Admin can add and delete categories.
// C9 (parent delete): a category that still has products is BLOCKED by the fake API (409).
export default function CategoriesPage() {
  const dispatch = useDispatch();
  const toast = useToast();
  const { isAdmin } = useAuth();
  const { items: categories, status: cStatus, error: cError } = useSelector((s) => s.categories);
  const { items: products, status: pStatus, error: pError } = useSelector((s) => s.products);

  const [name, setName] = useState('');
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const savingRef = useRef(false);
  const [toDelete, setToDelete] = useState(null);

  useEffect(() => { if (cStatus === 'idle') dispatch(fetchCategories()); }, [cStatus, dispatch]);
  useEffect(() => { if (pStatus === 'idle') dispatch(fetchProducts()); }, [pStatus, dispatch]);

  // C12: counts are derived from the product list, never stored.
  const counts = useMemo(() => {
    const result = {};
    products.forEach((p) => { result[p.categoryId] = (result[p.categoryId] || 0) + 1; });
    return result;
  }, [products]);

  const add = async (e) => {
    e.preventDefault();
    if (savingRef.current) return;
    const found = validateCategory({ name });
    setErrors(found);
    if (hasErrors(found)) return;
    savingRef.current = true;
    setSaving(true);
    try {
      const created = await dispatch(createCategory({ name })).unwrap();
      toast.show({ type: 'success', message: `Category "${created.name}" was added.` });
      setName('');
    } catch (err) {
      setErrors(Object.keys(err.fieldErrors || {}).length ? err.fieldErrors : { name: err.message });
    } finally {
      savingRef.current = false;
      setSaving(false);
    }
  };

  const confirmDelete = async () => {
    try {
      await dispatch(deleteCategory(toDelete.id)).unwrap();
      toast.show({ type: 'success', message: `Category "${toDelete.name}" was deleted.` });
    } catch (err) {
      toast.show({ type: 'error', message: err.message, duration: 9000 });
    } finally {
      setToDelete(null);
    }
  };

  return (
    <main className="page">
      <h1>Categories</h1>
      <Status
        status={combineStatus(cStatus, pStatus)} error={cError || pError} loadingText="Loading categories..."
        onRetry={() => { if (cStatus === 'failed') dispatch(fetchCategories()); if (pStatus === 'failed') dispatch(fetchProducts()); }}
      >
        {categories.length === 0 ? (
          <EmptyState message={isAdmin ? 'Add a category with the form below.' : 'There are no categories yet.'} />
        ) : (
          <div className="grid">
            {categories.map((c) => (
              <article key={c.id} className="card">
                <h2><Link to={`/categories/${c.id}`}>{c.name}</Link></h2>
                <p className="muted">{counts[c.id] || 0} product(s)</p>
                <div className="row">
                  <Link to={`/categories/${c.id}`} className="btn btn-small">View products</Link>
                  {isAdmin && <button type="button" className="btn btn-small btn-danger" onClick={() => setToDelete(c)}>Delete</button>}
                </div>
              </article>
            ))}
          </div>
        )}
        {isAdmin && (
          <form className="card inline-form" onSubmit={add} noValidate>
            <Field id="category-name" label="New category name" value={name} onChange={(e) => setName(e.target.value)} error={errors.name} />
            <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Adding...' : 'Add category'}</button>
          </form>
        )}
      </Status>
      {toDelete && (
        <ConfirmModal
          title="Delete this category?" confirmLabel="Delete category"
          message={`"${toDelete.name}" will be removed. A category that still has products cannot be deleted.`}
          onConfirm={confirmDelete} onCancel={() => setToDelete(null)}
        />
      )}
    </main>
  );
}
