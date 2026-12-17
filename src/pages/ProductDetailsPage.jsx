// Name: YOUR NAME | Reg No: YOUR-REG-NO
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchProduct, selectProductById } from '../store/productsSlice';
import { fetchCategories } from '../store/categoriesSlice';
import { useAuth } from '../context/AuthContext';
import useCartActions from '../hooks/useCartActions';
import Status from '../components/Status';
import Field from '../components/Field';
import { StockBadge } from '../components/ProductCard';
import { formatRs } from '../utils/format';

// C5: reads :id with useParams. Shows loading, an error with Retry,
// and a clear "not found" message for a wrong id such as /products/999.
export default function ProductDetailsPage() {
  const { id } = useParams();
  const dispatch = useDispatch();
  const { isAdmin } = useAuth();
  const cart = useCartActions();
  const detail = useSelector((s) => s.products.detail);
  const product = useSelector(selectProductById(id));
  const categories = useSelector((s) => s.categories);
  const [qty, setQty] = useState(1);

  useEffect(() => { dispatch(fetchProduct(id)); }, [id, dispatch]);
  useEffect(() => { if (categories.status === 'idle') dispatch(fetchCategories()); }, [categories.status, dispatch]);

  // While the detail state still belongs to another id we are loading this one.
  const status = detail.id === id ? detail.status : 'loading';

  if (status === 'failed' && detail.error?.status === 404) {
    return (
      <main className="page narrow center">
        <h1>Product not found</h1>
        <p className="muted">There is no product with the id "{id}". It may have been deleted.</p>
        <Link to="/" className="btn btn-primary">Back to the shop</Link>
      </main>
    );
  }

  const category = categories.items.find((c) => c.id === product?.categoryId);
  const qtyError = product && (qty < 1 || qty > product.stock || !Number.isInteger(qty))
    ? `Choose a whole number from 1 to ${product.stock}` : undefined;

  return (
    <main className="page">
      <p><Link to="/">&larr; Back to the shop</Link></p>
      <Status status={status} error={detail.error} onRetry={() => dispatch(fetchProduct(id))} loadingText="Loading product...">
        {product && (
          <article className="card details">
            <div className="details-emoji" aria-hidden="true">{product.emoji}</div>
            <div>
              <h1>{product.name}</h1>
              <p className="muted">
                {category ? <>Category: <Link to={`/categories/${category.id}`}>{category.name}</Link> - </> : null}
                {product.condition}
              </p>
              <p className="price big">{formatRs(product.price)}</p>
              <StockBadge stock={product.stock} />
              <p>{product.description}</p>

              {isAdmin ? (
                <div className="row">
                  <Link to={`/admin/products/${product.id}/edit`} className="btn">Edit product</Link>
                </div>
              ) : (
                <div className="row buy-row">
                  <Field id="qty" label="Quantity" type="number" min="1" max={product.stock} value={qty}
                    onChange={(e) => setQty(Number(e.target.value))} error={qtyError} disabled={product.stock === 0} />
                  <button type="button" className="btn btn-primary" disabled={product.stock === 0 || Boolean(qtyError)} onClick={() => cart.add(product, qty)}>
                    Add to cart
                  </button>
                </div>
              )}
            </div>
          </article>
        )}
      </Status>
    </main>
  );
}
