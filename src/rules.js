// Name: YOUR NAME | Reg No: YOUR-REG-NO
import { ORDER_COOLDOWN_MINUTES } from './api/config';

// SPECIAL RULE (Cooldown, D = 4):
// After a customer places an order he must wait ORDER_COOLDOWN_MINUTES
// (app-clock time) before he can place the next one.
// Returns how many ms are still left (0 = allowed). Exactly at the end -> allowed.
// Used by the fake API (the real check) and by the cart page (the countdown).
export function cooldownRemainingMs(lastOrderAt, nowMs) {
  if (!lastOrderAt) return 0;
  const end = lastOrderAt + ORDER_COOLDOWN_MINUTES * 60 * 1000;
  return Math.max(0, end - nowMs);
}
