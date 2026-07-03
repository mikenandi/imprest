import { init } from '@paralleldrive/cuid2';

export function generateReference(
  type:
    | 'order'
    | 'payment'
    | 'refund'
    | 'retry'
    | 'transaction'
    | 'reconciliation'
    | 'loan',
): string {
  let prefix: string;

  switch (type) {
    case 'order':
      prefix = 'ORD_';
      break;
    case 'payment':
      prefix = 'PAY_';
      break;
    case 'refund':
      prefix = 'RFD_';
      break;
    case 'retry':
      prefix = 'PRT_';
      break;
    case 'transaction':
      prefix = 'TXN_';
      break;
    case 'transaction':
      prefix = 'LN_';
      break;
    case 'reconciliation':
      prefix = 'REC_';
      break;
    default:
      prefix = 'REF_';
  }

  // The init function returns a custom createId function with the specified
  // configuration. All configuration properties are optional.
  const createId = init({
    // A custom random function with the same API as Math.random.
    // You can use this to pass a cryptographically secure random function.
    random: Math.random,
    // the length of the id
    length: 12,
    // A custom fingerprint for the host environment. This is used to help
    // prevent collisions when generating ids in a distributed system.
    // fingerprint: 'a-custom-host-fingerprint',
  });

  return `${prefix.toLowerCase()}${createId()}`;
}
