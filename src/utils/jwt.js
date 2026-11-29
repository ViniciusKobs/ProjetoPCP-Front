/**
 * Decode a JWT's payload (the middle part) without verifying it. Verification
 * is the backend's job; the frontend only reads the claims for display.
 * @param {string} token
 * @returns {object} the payload claims
 */
export function decodeJwtPayload(token) {
  const payload = token.split('.')[1]
  const base64 = payload.replace(/-/g, '+').replace(/_/g, '/')
  const bytes = Uint8Array.from(atob(base64), (char) => char.charCodeAt(0))
  return JSON.parse(new TextDecoder().decode(bytes))
}
