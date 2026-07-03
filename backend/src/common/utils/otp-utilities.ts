export function generateOtp(length = 6): string {
  const digits = '0123456789';
  let otp = '';

  for (let i = 0; i < length; i++) {
    otp += digits[Math.floor(Math.random() * digits.length)];
  }

  return otp;
}

export function mobileCleanup(phone: string): string {
  if (!phone) return '';

  // Remove spaces, dashes, parentheses, etc.
  let cleaned = phone.replace(/\D/g, '');

  // Case 1: starts with 255 (Tanzania country code)
  if (cleaned.startsWith('255')) {
    // Remove country code
    cleaned = cleaned.slice(3);
    return cleaned;
  }

  // Case 2: starts with 0 (local format with leading zero)
  if (cleaned.startsWith('0')) {
    // Remove the leading zero
    cleaned = cleaned.slice(1);
    return cleaned;
  }

  // Case 3: starts with 7 or 6 (local format without leading zero)
  if (/^[67]\d{8}$/.test(cleaned)) {
    return cleaned;
  }

  // Return as-is if it doesn't match expected formats
  return cleaned;
}
