// Name: YOUR NAME | Reg No: YOUR-REG-NO
// Error thrown by the fake API. status is 400, 403, 404, 409 or 500.
// fieldErrors is an object like { price: 'Price must be above 0' } (used for status 400).
export class ApiError extends Error {
  constructor(status, message, fieldErrors = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.fieldErrors = fieldErrors;
  }
}
