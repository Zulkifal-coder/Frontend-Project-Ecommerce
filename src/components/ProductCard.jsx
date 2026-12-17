// Name: YOUR NAME | Reg No: YOUR-REG-NO
import { Link } from 'react-router-dom';
import { formatRs } from '../utils/format';
import { LOW_STOCK_LIMIT } from '../api/config';

// Small label that tells the stock level in words (never colour only, C15).
export function StockBadge({ stock }) {
  if (stock === 0) return <span className="tag tag-out">Out of stock</span>;
  if (stock <= LOW_STOCK_LIMIT) return <span className="tag tag-low">Only {stock} left</span>;
  return <span className="tag tag-ok">In stock</span>;
}

export default function ProductCard({ product, categoryName, isAdmin, onAdd }) {
  return (
    <article className="card product-card">
      <Link to={`/products/${product.id}`} className="product-emoji" aria-label={`View ${product.name}`}>{product.emoji}</Link>
      <h3><Link to={`/products/${product.id}`}>{product.name}</Link></h3>
      <p className="muted small">{categoryName} - {product.condition}</p>
      <p className="price">{formatRs(product.price)}</p>
      <StockBadge stock={product.stock} />
      <div className="row product-actions">
        {isAdmin
          ? <Link to={`/admin/products/${product.id}/edit`} className="btn btn-small">Edit</Link>
          : <button type="button" className="btn btn-primary btn-small" disabled={product.stock === 0} onClick={() => onAdd(product)}>Add to cart</button>}
        <Link to={`/products/${product.id}`} className="btn btn-small">Details</Link>
      </div>
    </article>
  );
}
