// Name: YOUR NAME | Reg No: YOUR-REG-NO
import { useRef, useState } from 'react';
import Field from './Field';
import { validateCheckout, hasErrors } from '../validation';

// Checkout form: text, select-like radio, textarea and checkbox (C7 validation).
// `blockedReason` is set while the special rule (cooldown) blocks the customer.
export default function CheckoutForm({ blockedReason, onSubmit }) {
  const [values, setValues] = useState({ address: '', phone: '', payment: 'cod', note: '', agree: false });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);
  const savingRef = useRef(false);

  const change = (e) => {
    const { name, type, value, checked } = e.target;
    setValues((v) => ({ ...v, [name]: type === 'checkbox' ? checked : value }));
  };

  const submit = async (e) => {
    e.preventDefault();
    if (savingRef.current) return; // only ONE order even if the button is pressed 5 times
    const found = validateCheckout(values);
    setErrors(found);
    setFormError('');
    if (hasErrors(found)) return;
    savingRef.current = true;
    setSaving(true);
    try {
      await onSubmit(values);
    } catch (err) {
      setErrors(err.fieldErrors || {});
      setFormError(err.message || 'Could not place the order.');
      savingRef.current = false;
      setSaving(false);
    }
  };

  return (
    <form className="card" onSubmit={submit} noValidate>
      <h2>Delivery and payment</h2>
      {formError && <p className="form-error" role="alert">{formError}</p>}
      <Field id="address" label="Delivery address" value={values.address} onChange={change} error={errors.address} autoComplete="street-address" />
      <Field id="phone" label="Phone number" inputMode="numeric" value={values.phone} onChange={change} error={errors.phone} hint="Digits only, for example 03001234567" autoComplete="tel" />
      <fieldset className="field">
        <legend>Payment method</legend>
        <label className="choice"><input type="radio" name="payment" value="cod" checked={values.payment === 'cod'} onChange={change} /> Cash on delivery</label>
        <label className="choice"><input type="radio" name="payment" value="card" checked={values.payment === 'card'} onChange={change} /> Card on delivery</label>
        <label className="choice"><input type="radio" name="payment" value="wallet" checked={values.payment === 'wallet'} onChange={change} /> Mobile wallet</label>
        {errors.payment && <p className="field-error" role="alert">{errors.payment}</p>}
      </fieldset>
      <Field id="note" label="Note for the rider (optional)" as="textarea" rows="2" value={values.note} onChange={change} error={errors.note} />
      <div className="field">
        <label className="choice">
          <input type="checkbox" name="agree" checked={values.agree} onChange={change} aria-invalid={errors.agree ? 'true' : undefined} /> I accept the delivery terms
        </label>
        {errors.agree && <p className="field-error" role="alert">{errors.agree}</p>}
      </div>
      {blockedReason && <p className="form-error" role="status">{blockedReason}</p>}
      <button type="submit" className="btn btn-primary btn-block" disabled={saving || Boolean(blockedReason)}>
        {saving ? 'Placing order...' : 'Place order'}
      </button>
    </form>
  );
}
