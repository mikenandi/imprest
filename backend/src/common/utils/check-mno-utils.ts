export const MNO_PROVIDERS = {
  VODACOM: 'vodacom',
  AIRTEL: 'airtel',
  TIGO: 'tigo',
  HALOTEL: 'halotel',
  TTCL: 'ttcl',
  ZANTEL: 'zantel',
  UNKOWN: 'unknown',
};

/**
 * Simple function to detect MNO network from phone number
 * Returns provider name: 'airtel', 'vodacom', 'tigo', 'halotel', 'ttcl', 'zantel', or 'unknown'
 */
export function checkMnoNetworkUtil(phoneNumber: string): string {
  // Clean the number
  let cleaned = phoneNumber.replace(/\D/g, '');

  // Remove country code (255) if present
  if (cleaned.startsWith('255')) {
    cleaned = cleaned.substring(3);
  }

  // Remove leading zero if present
  if (cleaned.startsWith('0')) {
    cleaned = cleaned.substring(1);
  }

  // Get prefix (first 2 digits)
  const prefix = cleaned.substring(0, 2);

  // Check prefix against known networks
  const airtelPrefixes = ['68', '69', '78', '79'];
  const vodacomPrefixes = ['71', '74', '75', '76'];
  const tigoPrefixes = ['65', '67', '61', '62', '63', '64'];
  const halotelPrefixes = ['62', '69'];
  const ttclPrefixes = ['73'];
  const zantelPrefixes = ['77'];

  if (airtelPrefixes.includes(prefix)) return 'airtel';
  if (vodacomPrefixes.includes(prefix)) return 'vodacom';
  if (tigoPrefixes.includes(prefix)) return 'tigo';
  if (halotelPrefixes.includes(prefix)) return 'halotel';
  if (ttclPrefixes.includes(prefix)) return 'ttcl';
  if (zantelPrefixes.includes(prefix)) return 'zantel';

  return 'unknown';
}
