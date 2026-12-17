// Name: YOUR NAME | Reg No: YOUR-REG-NO
import { request } from './db';
import { ApiError } from './ApiError';
import { validateCategory, hasErrors } from '../validation';

export const categoriesApi = {
  list: () => request((db) => [...db.categories]),

  create: (values) => request((db) => {
    const errors = validateCategory(values);
    if (hasErrors(errors)) throw new ApiError(400, 'Please fix the highlighted fields', errors);
    const name = values.name.trim();
    if (db.categories.some((c) => c.name.toLowerCase() === name.toLowerCase())) {
      throw new ApiError(409, 'This category already exists', { name: 'This name is already used' });
    }
    const category = { id: db.nextId.category++, name };
    db.categories.push(category);
    return category;
  }),

  // Parent-delete rule: a category that still has products is BLOCKED (409).
  remove: (id) => request((db) => {
    const c = db.categories.find((x) => x.id === Number(id));
    if (!c) throw new ApiError(404, `Category ${id} was not found`);
    const count = db.products.filter((p) => p.categoryId === c.id).length;
    if (count > 0) throw new ApiError(409, `"${c.name}" still has ${count} product(s). Move or delete them first.`);
    db.categories = db.categories.filter((x) => x.id !== c.id);
    return { id: c.id };
  }),
};
