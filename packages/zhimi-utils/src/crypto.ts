/**
 * @module crypto
 * @description Provides cryptographic functions using the Web Crypto API.
 */

/**
 * Computes the SHA-256 hash of a given string.
 * This function is designed for browser environments and uses the Web Crypto API.
 *
 * @param {string} input The string to hash.
 * @returns {Promise<string>} A promise that resolves to the hexadecimal SHA-256 hash.
 *
 * @example
 * ```typescript
 * import { sha256 } from '@zhimi/utils/crypto';
 *
 * async function hashData() {
 *   const data = 'hello world';
 *   const hash = await sha256(data);
 *   console.log(hash); // Outputs the SHA-256 hash
 * }
 * ```
 */
export async function sha256(input: string): Promise<string> {
  if (
    typeof window === 'undefined' ||
    !window.crypto ||
    !window.crypto.subtle
  ) {
    throw new Error('Web Crypto API is not available in this environment.');
  }

  // Encode the input string to a Uint8Array
  const encoder = new TextEncoder();
  const data = encoder.encode(input);

  // Hash the data
  const hashBuffer = await window.crypto.subtle.digest('SHA-256', data);

  // Convert the ArrayBuffer to a hex string
  const hashArray = [...new Uint8Array(hashBuffer)];
  const hashHex = hashArray
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');

  return hashHex;
}
