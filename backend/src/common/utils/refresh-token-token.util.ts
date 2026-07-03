import * as bcrypt from 'bcrypt';
import * as crypto from 'crypto';

export class RefreshTokenUtil {
  /**
   * Generate a new Refresh Token
   * @returns string
   */
  static generateRefreshToken(): string {
    const prefix = 'rt_';
    const randomHex = crypto.randomBytes(32).toString('base64');
    return `${prefix}${randomHex}`;
  }

  /**
   * Create SHA256 fingerprint for a refresh token
   * (Used to store safely instead of storing raw token)
   * @param refreshToken
   */
  static getFingerprint(refreshToken: string): string {
    return crypto.createHash('sha256').update(refreshToken).digest('base64');
  }

  /**
   * Hash refresh token using bcrypt for secure DB storage
   * @param refreshToken
   */
  static async hash(refreshToken: string): Promise<string> {
    return bcrypt.hash(refreshToken, 12);
  }

  /**
   * Verify refresh token against stored bcrypt hash
   * @param refreshToken
   * @param hash
   */
  static async verify(refreshToken: string, hash: string): Promise<boolean> {
    return bcrypt.compare(refreshToken, hash);
  }
}
