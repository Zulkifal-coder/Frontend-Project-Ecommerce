// Name: YOUR NAME | Reg No: YOUR-REG-NO
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { deleteProduct, fetchProducts } from '../store/productsSlice';
import { fetchCategories } from '../store/categoriesSlice';
import { useToast } from '../context/ToastContext';
import combineStatus from '../utils/combineStatus';
import Status from '../components/Status';
import EmptyState from '../components/EmptyState';
import ConfirmModal from '../components/ConfirmModal';
import { StockBadge } from '../components/ProductCard';
import { formatRs } from '../utils/format';

// Admin table of all products: edit, delete (with a confirm modal, C8).
export default function ManageProductsPage() {
  const dispatch = useDispatch();
  const toast = useToast();
  const { items: products, status: pStatus, error: pError } = useSelector((s) => s.products);
  const { items: categories, status: cStatus, error: cError } = useSelector((s) => s.categories);
  const [toDelete, setToDelete] = useState(null); // small local UI state stays in useState (C10)
  const [deleting, setDeleting] = useState(false);
  const deletingRef = useRef(false);

  useEffect(() => { if (pStatus === 'idle') dispatch(fetchProducts()); }, [pStatus, dispatch]);
  useEffect(() => { if (cStatus === 'idle') dispatch(fetchCategories()); }, [cStatus, dispatch]);

  const categoryName = (id) => categories.find((c) => c.id === id)?.name ?? '-';

  const confirmDelete = async () => {
    if (deletingRef.current) return;
    deletingRef.current = true;
    setDeleting(true);
    try {
      await dispatch(deleteProduct(toDelete.id)).unwrap();
      toast.show({ type: 'success', message: `"${toDelete.name}" was deleted.` });
    } catch (err) { // e.g. 409: the product is part of an order
      toast.show({ type: 'error', message: err.message, duration: 9000 });
    } finally {
      deletingRef.current = false;
      setDeleting(false);
      setToDelete(null);
    }
  };

  return (
    <main className="page">
      <div className="row between">
        <h1>Manage products</h1>
        <Link to="/admin/products/new" className="btn btn-primary">Add product</Link>
      </div>
      <Status
        status={combineStatus(pStatus, cStatus)} error={pError || cError} loadingText="Loading products..."
        onRetry={() => { if (pStatus === 'failed') dispatch(fetchProducts()); if (cStatus === 'failed') dispatch(fetchCategories()); }}
      >
        {products.length === 0 ? (
          <EmptyState message="Add your first product to start selling." actionLabel="Add a product" to="/admin/products/new" />
        ) : (
          <div className="table-wrap card">
            <table>
              <thead>
                <tr><th scope="col">Product</th><th scope="col">Category</th><th scope="col">Price</th><th scope="col">Stock</th><th scope="col">Actions</th></tr>
              </thead>
              <tbody>
                {products.map((p) => (
                  <tr key={p.id}>
                    <td><Link to={`/products/${p.id}`}>{p.emoji} {p.name}</Link></td>
                    <td>{categoryName(p.categoryId)}</td>
                    <td>{formatRs(p.price)}</td>
                    <td>{p.stock} <StockBadge stock={p.stock} /></td>
                    <td className="row">
                      <Link to={`/admin/products/${p.id}/edit`} className="btn btn-small">Edit</Link>
                      <button type="button" className="btn btn-small btn-danger" onClick={() => setToDelete(p)}>Delete</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Status>
      {toDelete && (
        <ConfirmModal
          title="Delete this product?" confirmLabel="Delete product" busy={deleting}
          message={`"${toDelete.name}" will be removed from the shop. This cannot be undone.`}
          onConfirm={confirmDelete} onCancel={() => setToDelete(null)}
        />
      )}
    </main>
  );
}
