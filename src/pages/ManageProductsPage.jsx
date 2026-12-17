// Name: YOUR NAME | Reg No: YOUR-REG-NO
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { deleteProduct, fetchProducts, reorderProducts } from '../store/productsSlice';
import { fetchCategories } from '../store/categoriesSlice';
import { useToast } from '../context/ToastContext';
import combineStatus from '../utils/combineStatus';
import Status from '../components/Status';
import EmptyState from '../components/EmptyState';
import ConfirmModal from '../components/ConfirmModal';
import { StockBadge } from '../components/ProductCard';
import { formatRs } from '../utils/format';

// Admin table of all products: edit, delete (confirm modal, C8) and
// H7: reorder by HTML5 drag and drop (no library) OR with the Up/Down buttons.
// The new order is saved through the fake API and the shop uses it for "Featured" sorting.
export default function ManageProductsPage() {
  const dispatch = useDispatch();
  const toast = useToast();
  const { items: products, status: pStatus, error: pError } = useSelector((s) => s.products);
  const { items: categories, status: cStatus, error: cError } = useSelector((s) => s.categories);
  const [toDelete, setToDelete] = useState(null); // small local UI state stays in useState (C10)
  const [deleting, setDeleting] = useState(false);
  const deletingRef = useRef(false);
  const [dragId, setDragId] = useState(null);
  const [overId, setOverId] = useState(null);
  const [savingOrder, setSavingOrder] = useState(false);
  const savingOrderRef = useRef(false);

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

  // H7: sends the full new id list to the fake API. If it fails the table keeps the old order.
  const saveOrder = async (ids) => {
    if (savingOrderRef.current) return;
    savingOrderRef.current = true;
    setSavingOrder(true);
    try {
      await dispatch(reorderProducts(ids)).unwrap();
      toast.show({ type: 'success', message: 'New product order saved.', duration: 2000 });
    } catch (err) {
      toast.show({
        type: 'error', message: `${err.message}. The order was not changed.`,
        actionLabel: 'Retry', onAction: () => { savingOrderRef.current = false; saveOrder(ids); },
      });
    } finally {
      savingOrderRef.current = false;
      setSavingOrder(false);
    }
  };

  const dropOn = (targetId) => {
    if (dragId === null || dragId === targetId) return;
    const ids = products.map((p) => p.id);
    ids.splice(ids.indexOf(dragId), 1);              // take the dragged id out ...
    ids.splice(ids.indexOf(targetId), 0, dragId);    // ... and put it where it was dropped
    saveOrder(ids);
  };

  // Keyboard way: swap a product with its neighbour.
  const step = (id, delta) => {
    const ids = products.map((p) => p.id);
    const i = ids.indexOf(id);
    const j = i + delta;
    if (j < 0 || j >= ids.length) return;
    [ids[i], ids[j]] = [ids[j], ids[i]];
    saveOrder(ids);
  };

  return (
    <main className="page">
      <div className="row between">
        <h1>Manage products</h1>
        <Link to="/admin/products/new" className="btn btn-primary">Add product</Link>
      </div>
      <p className="muted">Drag a row by its handle, or use the arrow buttons, to change the order shown in the shop.{savingOrder && ' Saving order...'}</p>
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
                <tr><th scope="col">Order</th><th scope="col">Product</th><th scope="col">Category</th><th scope="col">Price</th><th scope="col">Stock</th><th scope="col">Actions</th></tr>
              </thead>
              <tbody>
                {products.map((p, index) => (
                  <tr
                    key={p.id}
                    draggable={!savingOrder}
                    className={`${dragId === p.id ? 'is-dragging' : ''} ${overId === p.id && dragId !== p.id ? 'drag-over' : ''}`}
                    onDragStart={(e) => { setDragId(p.id); e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', String(p.id)); }}
                    onDragOver={(e) => { e.preventDefault(); setOverId(p.id); }}
                    onDrop={(e) => { e.preventDefault(); dropOn(p.id); setDragId(null); setOverId(null); }}
                    onDragEnd={() => { setDragId(null); setOverId(null); }}
                  >
                    <td className="row nowrap">
                      <span className="handle" aria-hidden="true" title="Drag to reorder">⠿</span>
                      <button type="button" className="btn btn-small" aria-label={`Move ${p.name} up`} disabled={index === 0 || savingOrder} onClick={() => step(p.id, -1)}>↑</button>
                      <button type="button" className="btn btn-small" aria-label={`Move ${p.name} down`} disabled={index === products.length - 1 || savingOrder} onClick={() => step(p.id, 1)}>↓</button>
                    </td>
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
