import { formatLocalDate } from '../../src/modules/orders/orders.schema.js';

/**
 * Returns a YYYY-MM-DD string offset from today in local time.
 * Test fixtures use this instead of hardcoded calendar dates so the suite
 * keeps passing as the calendar moves forward.
 */
export const daysFromToday = (offsetDays: number): string => {
  const date = new Date();
  date.setDate(date.getDate() + offsetDays);
  return formatLocalDate(date);
};
