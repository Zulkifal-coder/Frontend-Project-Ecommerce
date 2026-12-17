// Name: YOUR NAME | Reg No: YOUR-REG-NO
import { Link } from 'react-router-dom';
import { formatRs } from '../utils/format';

// One line in the cart. `product` can be undefined when the product was deleted.
export default function CartItemRow({ line, product, onSetQty, onRemove }) {
  if (!product) {
    return (
      <li className="cart-row">
        <span className="muted">This product is no longer available.</span>
        <button type="button" className="btn btn-small" onClick={() => onRemove(line.productId)}>Remove</button>
      </li>
    );
  }
  const tooMany = line.qty > product.stock;
  return (
    <li className="cart-row">
      <span className="cart-emoji" aria-hidden="true">{product.emoji}</span>
      <div className="cart-info">
        <Link to={`/products/${product.id}`}>{product.name}</Link>
        <span className="muted small">{formatRs(product.price)} each</span>
        {tooMany && <span className="field-error">Only {product.stock} in stock now. Lower the quantity.</span>}
      </div>
      <div className="qty">
        <button type="button" className="btn btn-small" aria-label={`Decrease quantity of ${product.name}`} onClick={() => onSetQty(product.id, line.qty - 1)}>-</button>
        <span aria-live="polite" aria-label={`Quantity ${line.qty}`}>{line.qty}</span>
        <button type="button" className="btn btn-small" aria-label={`Increase quantity of ${product.name}`} disabled={line.qty >= product.stock} onClick={() => onSetQty(product.id, line.qty + 1)}>+</button>
      </div>
      <strong className="cart-total">{formatRs(product.price * line.qty)}</strong>
      <button type="button" className="btn btn-small" aria-label={`Remove ${product.name} from cart`} onClick={() => onRemove(product.id)}>Remove</button>
    </li>
  );
}
