const vietnamDateTimeFormatter = new Intl.DateTimeFormat('en-GB', {
  dateStyle: 'medium',
  timeStyle: 'short',
  timeZone: 'Asia/Ho_Chi_Minh',
});

const vietnamDateFormatter = new Intl.DateTimeFormat('en-GB', {
  dateStyle: 'medium',
  timeZone: 'Asia/Ho_Chi_Minh',
});

const shortDateFormatter = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: 'numeric',
  year: 'numeric',
});

const monthYearFormatter = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  year: 'numeric',
});

export function formatVietnamDateTime(
  value: string | null | undefined,
  options?: { fallback?: string; suffix?: string },
): string {
  const fallback = options?.fallback ?? '—';
  if (!value) return fallback;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  const formatted = vietnamDateTimeFormatter.format(date);
  return options?.suffix ? `${formatted} ${options.suffix}` : formatted;
}

export function formatVietnamDate(
  value: string | null | undefined,
  fallback = '—',
): string {
  if (!value) return fallback;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return vietnamDateFormatter.format(date);
}

export function formatShortDate(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return shortDateFormatter.format(date);
}

export function formatMonthYear(value: string, fallback = ''): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return fallback;
  return monthYearFormatter.format(date);
}
