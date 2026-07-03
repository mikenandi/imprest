interface DateFilters {
  from?: string;
  to?: string;
}

export function dateFiltersUtil(filters: DateFilters) {
  const { from, to } = filters;
  const conditions: any = {};

  if (from) {
    conditions.createdAt = {
      ...(conditions.createdAt || {}),
      gte: new Date(from),
    };
  }

  if (to) {
    conditions.createdAt = {
      ...(conditions.createdAt || {}),
      lte: new Date(from),
    };
  }

  return conditions;
}

/**
 * Converts a slash-separated date string to ISO format
 * @param dateString - The date string in format MM/DD/YYYY or DD/MM/YYYY
 * @param format - 'MDY' for MM/DD/YYYY or 'DMY' for DD/MM/YYYY
 * @returns ISO formatted date string
 */
export function convertSlashDateToIsoUtil(
  dateString: string,
  format: 'MDY' | 'DMY' = 'DMY',
): string {
  const parts = dateString.trim().split('/');

  let month: number, day: number, year: number;

  if (format === 'MDY') {
    // MM/DD/YYYY
    month = parseInt(parts[0], 10);
    day = parseInt(parts[1], 10);
    year = parseInt(parts[2], 10);
  } else {
    // DD/MM/YYYY
    day = parseInt(parts[0], 10);
    month = parseInt(parts[1], 10);
    year = parseInt(parts[2], 10);
  }

  // Create date (month is 0-indexed in JavaScript)
  const date = new Date(year, month - 1, day);

  return date.toISOString();
}
