// Name: YOUR NAME | Reg No: YOUR-REG-NO
import { CLOCK_START, DAY } from './clock';
import { FREE_SHIPPING_FROM, SHIPPING_FEE } from './config';

// Seed data: 3 categories + 12 products + 3 orders = 18 records.
const categories = [
  { id: 1, name: 'Electronics' },
  { id: 2, name: 'Clothing' },
  { id: 3, name: 'Home & Kitchen' },
];

const P = (id, name, emoji, price, stock, categoryId, condition, description) => ({
  id, name, emoji, price, stock, categoryId, condition, featured: id <= 3, description, order: id,
});

const products = [
  P(1, 'Wireless Earbuds', '🎧', 4999, 25, 1, 'new', 'Bluetooth 5.3 earbuds with 24 hours of battery life and a charging case.'),
  P(2, 'Smart Watch', '⌚', 8999, 12, 1, 'new', 'Tracks steps, sleep and heart rate. Water resistant with a bright AMOLED screen.'),
  P(3, 'Power Bank 20000mAh', '🔋', 3499, 3, 1, 'new', 'Fast charging power bank with two USB ports. Charges a phone about five times.'),
  P(4, 'Bluetooth Speaker', '🔊', 5499, 18, 1, 'refurbished', 'Portable speaker with deep bass and 12 hours of playtime. Checked and tested.'),
  P(5, 'Cotton Kurta', '👘', 2499, 30, 2, 'new', 'Soft breathable cotton kurta, comfortable for daily wear in every season.'),
  P(6, 'Denim Jacket', '🧥', 4599, 9, 2, 'new', 'Classic blue denim jacket with a warm inner lining for cold evenings.'),
  P(7, 'Running Shoes', '👟', 6999, 14, 2, 'new', 'Lightweight running shoes with a cushioned sole and a breathable mesh top.'),
  P(8, 'Baseball Cap', '🧢', 899, 40, 2, 'new', 'Adjustable cotton cap that blocks the sun. Available in one universal size.'),
  P(9, 'Non-stick Pan', '🍳', 2799, 20, 3, 'new', 'Heavy 28 cm frying pan with a non-stick coating that is easy to clean.'),
  P(10, 'Electric Kettle', '☕', 3299, 0, 3, 'new', 'Stainless steel 1.7 litre kettle with auto shut-off and boil-dry protection.'),
  P(11, 'Cotton Bedsheet Set', '🛏️', 3899, 11, 3, 'new', 'Double bedsheet with two pillow covers in a soft 200 thread count cotton.'),
  P(12, 'Glass Water Bottle', '🍶', 799, 50, 3, 'new', 'One litre borosilicate glass bottle with a silicone sleeve and steel lid.'),
];

// Builds an order and its totals from [productId, qty] lines.
function buildOrder(id, userId, userName, lines, daysAgo, status) {
  const items = lines.map(([productId, qty]) => {
    const p = products.find((x) => x.id === productId);
    return { productId, name: p.name, emoji: p.emoji, price: p.price, qty, categoryId: p.categoryId };
  });
  const subtotal = items.reduce((sum, i) => sum + i.price * i.qty, 0);
  const shipping = subtotal >= FREE_SHIPPING_FROM ? 0 : SHIPPING_FEE;
  return {
    id, userId, userName, items, subtotal, shipping, total: subtotal + shipping,
    address: 'House 12, Street 4, Satellite Town, Rawalpindi', phone: '03001234567',
    payment: 'cod', note: '', status, createdAt: CLOCK_START - daysAgo * DAY,
  };
}

export function seedData() {
  return {
    products: products.map((p) => ({ ...p })),
    categories: categories.map((c) => ({ ...c })),
    orders: [
      buildOrder(1, 'ali@example.com', 'Ali Khan', [[1, 1], [12, 2]], 3, 'delivered'),
      buildOrder(2, 'sara@example.com', 'Sara Ahmed', [[5, 2], [7, 1]], 2, 'shipped'),
      buildOrder(3, 'ali@example.com', 'Ali Khan', [[9, 1]], 2, 'placed'),
    ],
    carts: {},
    nextId: { product: 13, category: 4, order: 4 },
  };
}
