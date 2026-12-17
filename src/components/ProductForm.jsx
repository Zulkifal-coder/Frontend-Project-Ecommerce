// Name: YOUR NAME | Reg No: YOUR-REG-NO
import { useRef, useState } from 'react';
import Field from './Field';
import { validateProduct, hasErrors } from '../validation';

const EMPTY = { name: '', price: '', stock: '', categoryId: '', description: '', condition: 'new', featured: false };

// C6: ONE form used for both Create and Edit.
// C7: client messages under each field, AND errors that the fake API sends back (400/409).
// `onSubmit(values)` must return a promise; if it rejects with { fieldErrors, message } we show them here.
export default function ProductForm({ initialValues, categories, submitLabel, onSubmit, onCancel }) {
  const [values, setValues] = useState({ ...EMPTY, ...initialValues });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);
  const savingRef = useRef(false); // a ref changes at once, state does not: this stops 5 fast clicks

  const change = (e) => {
    const { name, type, value, checked } = e.target;
    setValues((v) => ({ ...v, [name]: type === 'checkbox' ? checked : value }));
  };

  const submit = async (e) => {
    e.preventDefault();
    if (savingRef.current) return;
    const found = validateProduct(values); // client side check
    setErrors(found);
    setFormError('');
    if (hasErrors(found)) return;

    savingRef.current = true;
    setSaving(true);
    try {
      await onSubmit(values);
    } catch (err) { // server side errors (C7)
      setErrors(err.fieldErrors || {});
      setFormError(err.message || 'Could not save. Please try again.');
      savingRef.current = false;
      setSaving(false);
    }
    // On success the page navigates away, so we keep the button locked.
  };

  return (
    <form className="card form-card" onSubmit={submit} noValidate>
      {formError && <p className="form-error" role="alert">{formError}</p>}
      <Field id="name" label="Product name" value={values.name} onChange={change} error={errors.name} maxLength={80} />
      <div className="two-col">
        <Field id="price" label="Price (Rs)" type="number" min="0" step="1" value={values.price} onChange={change} error={errors.price} />
        <Field id="stock" label="Stock (units)" type="number" min="0" step="1" value={values.stock} onChange={change} error={errors.stock} />
      </div>
      <Field id="categoryId" label="Category" as="select" value={values.categoryId} onChange={change} error={errors.categoryId}>
        <option value="">Choose a category</option>
        {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
      </Field>
      <fieldset className="field">
        <legend>Condition</legend>
        <label className="choice"><input type="radio" name="condition" value="new" checked={values.condition === 'new'} onChange={change} /> New</label>
        <label className="choice"><input type="radio" name="condition" value="refurbished" checked={values.condition === 'refurbished'} onChange={change} /> Refurbished</label>
        {errors.condition && <p className="field-error" role="alert">{errors.condition}</p>}
      </fieldset>
      <Field id="description" label="Description" as="textarea" rows="4" value={values.description} onChange={change} error={errors.description} />
      <label className="choice check">
        <input type="checkbox" name="featured" checked={values.featured} onChange={change} /> Show as a featured product
      </label>
      <div className="row end">
        {onCancel && <button type="button" className="btn" onClick={onCancel} disabled={saving}>Cancel</button>}
        <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Saving...' : submitLabel}</button>
      </div>
    </form>
  );
}
