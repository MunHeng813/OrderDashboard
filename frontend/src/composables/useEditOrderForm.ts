import { reactive } from 'vue';
import type { OrderStatus, ProductionOrder, UpdateOrderPayload } from '../types/order';
import {
  formatLocalDate,
  validateDueDate,
  validateProductName,
  validateQuantity,
  type OrderFieldErrors,
} from '../utils/order-validation';

export const useEditOrderForm = (original: ProductionOrder) => {
  const form = reactive({
    productName: original.productName,
    quantity: original.quantity as number | '',
    dueDate: original.dueDate,
    status: original.status as OrderStatus,
  });
  const errors = reactive<OrderFieldErrors>({});
  const minDueDate = formatLocalDate(new Date());

  const validate = (): boolean => {
    errors.productName = validateProductName(form.productName);
    errors.quantity = validateQuantity(form.quantity);
    // Only validate the date when the user changed it, so older orders stay editable.
    errors.dueDate =
      form.dueDate !== original.dueDate ? validateDueDate(form.dueDate, minDueDate) : undefined;
    return !Object.values(errors).some(Boolean);
  };

  const buildChanges = (): UpdateOrderPayload | null => {
    const changes: UpdateOrderPayload = {};
    const productName = form.productName.trim();

    if (productName !== original.productName) changes.productName = productName;
    if (typeof form.quantity === 'number' && form.quantity !== original.quantity) {
      changes.quantity = form.quantity;
    }
    if (form.dueDate !== original.dueDate) changes.dueDate = form.dueDate;
    if (form.status !== original.status) changes.status = form.status;

    return Object.keys(changes).length > 0 ? changes : null;
  };

  const submit = (): { isValid: boolean; changes: UpdateOrderPayload | null } => {
    const isValid = validate();
    return { isValid, changes: isValid ? buildChanges() : null };
  };

  return { form, errors, minDueDate, submit };
};