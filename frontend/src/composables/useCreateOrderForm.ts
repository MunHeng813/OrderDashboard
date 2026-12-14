import { computed, reactive } from 'vue';
import { useOrdersStore } from '../stores/orders.store';
import type { CreateOrderPayload } from '../types/order';

const todayIsoDate = (): string => new Date().toLocaleDateString('en-CA');

export const useCreateOrderForm = () => {
  const ordersStore = useOrdersStore();

  const form = reactive<{ productName: string; quantity: number | ''; dueDate: string }>({
    productName: '',
    quantity: '',
    dueDate: '',
  });

  const fieldErrors = reactive({ productName: '', quantity: '', dueDate: '' });

  const validate = (): boolean => {
    const quantity = Number(form.quantity);

    fieldErrors.productName = form.productName.trim() ? '' : 'Product name is required.';
    fieldErrors.quantity =
      form.quantity !== '' && Number.isInteger(quantity) && quantity > 0
        ? ''
        : 'Quantity must be a positive whole number.';

    if (form.dueDate === '') {
      fieldErrors.dueDate = 'Due date is required.';
    } else if (form.dueDate < todayIsoDate()) {
      fieldErrors.dueDate = 'Due date cannot be in the past.';
    } else {
      fieldErrors.dueDate = '';
    }

    return fieldErrors.productName === '' && fieldErrors.quantity === '' && fieldErrors.dueDate === '';
  };

  const resetForm = (): void => {
    form.productName = '';
    form.quantity = '';
    form.dueDate = '';
    fieldErrors.productName = '';
    fieldErrors.quantity = '';
    fieldErrors.dueDate = '';
  };

  const submit = async (): Promise<void> => {
    if (!validate()) {
      return;
    }
    const payload: CreateOrderPayload = {
      productName: form.productName.trim(),
      quantity: Number(form.quantity),
      dueDate: form.dueDate,
    };
    const created = await ordersStore.createOrder(payload);
    if (created) {
      resetForm();
    }
  };

  return {
    form,
    fieldErrors,
    minDueDate: todayIsoDate(),
    isSubmitting: computed(() => ordersStore.isSaving),
    submit,
  };
};