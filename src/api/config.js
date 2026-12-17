// Name: YOUR NAME | Reg No: YOUR-REG-NO
// All tunable numbers live here so they are easy to change in the viva.

// D = 4  ->  API failure rate 11 %. Set to 1 to make EVERY call fail (examiner test).
export const FAILURE_RATE = 0.11;

export const MIN_DELAY = 300; // ms, fake network delay
export const MAX_DELAY = 800;

export const DB_KEY = 'souq-db';
export const DB_VERSION = 1; // bump this and old saves are thrown away safely

// SPECIAL RULE (Cooldown): after placing an order a customer must wait this long.
export const ORDER_COOLDOWN_MINUTES = 10;

export const LOW_STOCK_LIMIT = 5; // stock at or below this is "low"
export const FREE_SHIPPING_FROM = 5000; // Rs
export const SHIPPING_FEE = 250; // Rs
