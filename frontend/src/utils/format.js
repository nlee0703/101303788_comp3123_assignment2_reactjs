const currency = new Intl.NumberFormat('en-CA', { style: 'currency', currency: 'CAD' });

export function formatSalary(value) {
  return currency.format(value);
}

// Dates are stored as midnight UTC, so they are shown in UTC to avoid showing the day before
export function formatDate(value) {
  return new Date(value).toLocaleDateString('en-CA', {
    year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC'
  });
}

// "2024-03-15T00:00:00.000Z" -> "2024-03-15" for <input type="date">
export function toInputDate(value) {
  return value ? new Date(value).toISOString().slice(0, 10) : '';
}
