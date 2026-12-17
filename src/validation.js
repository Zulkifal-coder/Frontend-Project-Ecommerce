// Name: YOUR NAME | Reg No: YOUR-REG-NO
// Validation functions. Each returns an object { fieldName: 'message' }.
// Empty object = valid. The forms (client) AND the fake API (server) both use them.

export function validateProduct(v) {
  const e = {};
  const name = String(v.name ?? '').trim();
  if (name.length < 3) e.name = 'Name must have at least 3 characters';
  else if (name.length > 60) e.name = 'Name must be 60 characters or fewer';

  const price = Number(v.price);
  if (v.price === '' || v.price == null || Number.isNaN(price) || price <= 0) e.price = 'Price must be a number above 0';
  else if (price > 1000000) e.price = 'Price cannot be above Rs 1,000,000';

  const stock = Number(v.stock);
  if (v.stock === '' || v.stock == null || !Number.isInteger(stock) || stock < 0) e.stock = 'Stock must be a whole number, 0 or more';

  if (!v.categoryId) e.categoryId = 'Choose a category';
  if (String(v.description ?? '').trim().length < 10) e.description = 'Description must have at least 10 characters';
  if (!['new', 'refurbished'].includes(v.condition)) e.condition = 'Choose a condition';
  return e;
}

// Rules that ONLY the server checks (so the form can show server errors).
export function validateProductServerOnly(v) {
  const e = {};
  if (/^[\d\s]+$/.test(String(v.name ?? '').trim())) e.name = 'Name cannot be only numbers';
  return e;
}

export function validateLogin(v) {
  const e = {};
  if (String(v.name ?? '').trim().length < 2) e.name = 'Enter your name (at least 2 characters)';
  if (!/^\S+@\S+\.\S+$/.test(String(v.email ?? '').trim())) e.email = 'Enter a valid email like name@example.com';
  if (!['customer', 'admin'].includes(v.role)) e.role = 'Choose a role';
  return e;
}

export function validateCheckout(v) {
  const e = {};
  if (String(v.address ?? '').trim().length < 8) e.address = 'Address must have at least 8 characters';
  if (!/^\d{10,13}$/.test(String(v.phone ?? '').trim())) e.phone = 'Phone must be 10 to 13 digits, numbers only';
  if (!['cod', 'card', 'wallet'].includes(v.payment)) e.payment = 'Choose a payment method';
  if (String(v.note ?? '').length > 200) e.note = 'Note must be 200 characters or fewer';
  if (!v.agree) e.agree = 'You must accept the delivery terms';
  return e;
}

export function validateCategory(v) {
  const e = {};
  const name = String(v.name ?? '').trim();
  if (name.length < 3) e.name = 'Category name must have at least 3 characters';
  else if (name.length > 30) e.name = 'Category name must be 30 characters or fewer';
  return e;
}

export const hasErrors = (errors) => Object.keys(errors).length > 0;
