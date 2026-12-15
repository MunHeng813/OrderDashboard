const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

export type OrderFieldErrors = Partial<Record<'productName' | 'quantity' | 'dueDate', string>>;

export const formatLocalDate = (date: Date): string => date.toLocaleDateString('en-CA');

export const isCalendarDate = (value: string): boolean => {
  if (!DATE_PATTERN.test(value)) return false;
  const parsed = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
};

export const validateProductName = (value: string): string | undefined => {
  const trimmed = value.trim();
  if (!trimmed) return 'Product name is required.';
  if (trimmed.length > 150) return 'Product name must be 150 characters or fewer.';
  return undefined;
};

export const validateQuantity = (value: number | ''): string | undefined => {
  if (value === '' || !Number.isFinite(value)) return 'Quantity must be a positive number.';
  if (!Number.isInteger(value) || value <= 0) return 'Quantity must be a positive whole number.';
  if (value > 1_000_000) return 'Quantity must be 1,000,000 or fewer.';
  return undefined;
};

export const validateDueDate = (value: string, minDate: string): string | undefined => {
  if (!isCalendarDate(value)) return 'Please select a valid due date.';
  if (value < minDate) return 'Due date cannot be in the past.';
  return undefined;
};