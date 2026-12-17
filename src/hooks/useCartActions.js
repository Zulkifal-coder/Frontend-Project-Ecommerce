// Name: YOUR NAME | Reg No: YOUR-REG-NO
import { useCallback, useMemo } from 'react';
import { useDispatch } from 'react-redux';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { applyCartOp, newOp } from '../store/cartSlice';

// Custom hook for H3 (optimistic update with rollback).
// The cart changes on the screen at once. If the fake API fails, the slice
// rolls the change back and this hook shows a red toast with a Retry button.
export default function useCartActions() {
  const dispatch = useDispatch();
  const { user } = useAuth();
  const toast = useToast();

  const run = useCallback(function runOp(fields, okMessage) {
    dispatch(applyCartOp(newOp({ ...fields, userId: user.id })))
      .unwrap()
      .then(() => { if (okMessage) toast.show({ type: 'success', message: okMessage, duration: 2500 }); })
      .catch((err) => toast.show({
        type: 'error',
        message: `${err.message}. Your change was undone.`,
        actionLabel: 'Retry',
        onAction: () => runOp(fields, okMessage),
      }));
  }, [dispatch, user, toast]);

  return useMemo(() => ({
    add: (product, qty = 1) => run({ type: 'add', productId: product.id, qty }, `${product.name} added to your cart`),
    setQty: (productId, qty) => run({ type: 'setQty', productId, qty }),
    remove: (productId) => run({ type: 'remove', productId }),
  }), [run]);
}
