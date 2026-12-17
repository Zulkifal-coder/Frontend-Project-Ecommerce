// Name: YOUR NAME | Reg No: YOUR-REG-NO
import { useEffect } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { createProduct, fetchProduct, selectProductById, updateProduct } from '../store/productsSlice';
import { fetchCategories } from '../store/categoriesSlice';
import { useToast } from '../context/ToastContext';
import Status from '../components/Status';
import ProductForm from '../components/ProductForm';
import combineStatus from '../utils/combineStatus';

// Admin page for BOTH /admin/products/new and /admin/products/:id/edit (C6).
export default function ProductFormPage() {
  const { id } = useParams(); // undefined on the "new" route
  const isEdit = id !== undefined;
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const toast = useToast();
  const detail = useSelector((s) => s.products.detail);
  const product = useSelector(selectProductById(id));
  const categories = useSelector((s) => s.categories);

  useEffect(() => { if (isEdit) dispatch(fetchProduct(id)); }, [isEdit, id, dispatch]);
  useEffect(() => { if (categories.status === 'idle') dispatch(fetchCategories()); }, [categories.status, dispatch]);

  const detailStatus = isEdit ? (detail.id === id ? detail.status : 'loading') : 'succeeded';
  const status = combineStatus(detailStatus, categories.status);

  const retry = () => {
    if (detailStatus === 'failed') dispatch(fetchProduct(id));
    if (categories.status === 'failed') dispatch(fetchCategories());
  };

  if (isEdit && detailStatus === 'failed' && detail.error?.status === 404) {
    return (
      <main className="page narrow center">
        <h1>Product not found</h1>
        <p className="muted">There is no product with the id "{id}".</p>
        <Link to="/admin/products" className="btn btn-primary">Back to manage products</Link>
      </main>
    );
  }

  // Returns the promise so the form can show server errors if it rejects.
  const save = async (values) => {
    try {
      const action = isEdit ? updateProduct({ id, values }) : createProduct(values);
      const saved = await dispatch(action).unwrap();
      toast.show({ type: 'success', message: `"${saved.name}" was ${isEdit ? 'updated' : 'created'}.` });
      navigate('/admin/products');
    } catch (rejection) {
      throw rejection; // { status, message, fieldErrors } goes back to the form
    }
  };

  return (
    <main className="page narrow-page">
      <p><Link to="/admin/products">&larr; Manage products</Link></p>
      <h1>{isEdit ? 'Edit product' : 'New product'}</h1>
      <Status status={status} error={detail.error || categories.error} onRetry={retry}>
        <ProductForm
          initialValues={isEdit && product ? { ...product, price: String(product.price), stock: String(product.stock) } : undefined}
          categories={categories.items}
          submitLabel={isEdit ? 'Save changes' : 'Create product'}
          onSubmit={save}
          onCancel={() => navigate('/admin/products')}
        />
      </Status>
    </main>
  );
}
