import * as bcrypt from 'bcrypt';
import * as crypto from 'crypto';

export class ApiKeyUtil {
  /**
   * Generate API key
   * - Only generate live keys in production
   * @param mode 'live' | 'test'
   * @returns API key string
   */
  static generateApiKey(): string {
    const prefix =
      process.env.NODE_ENV === 'production' ? 'dlv_live_' : 'dlv_test_';

    const randomHex = crypto.randomBytes(32).toString('base64');
    return `${prefix}${randomHex}`;
  }

  /**
   * Create SHA256 fingerprint for API key
   * @param apiKey
   */
  static getFingerprint(apiKey: string): string {
    return crypto.createHash('sha256').update(apiKey).digest('base64');
  }

  /**
   * Hash API key using bcrypt
   * @param apiKey
   */
  static async hashApiKey(apiKey: string): Promise<string> {
    return bcrypt.hash(apiKey, 12);
  }

  /**
   * Verify API key against hashed value
   * @param apiKey
   * @param hash
   */
  static async verify(apiKey: string, hash: string): Promise<boolean> {
    return bcrypt.compare(apiKey, hash);
  }
}
