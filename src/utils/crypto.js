// generate a random secret code (hex)
export function generateCode(length = 32) {
 // length in bytes
 const arr = crypto.getRandomValues(new Uint8Array(length));
 return Array.from(arr)
  .map((b) => b.toString(16).padStart(2, "0"))
  .join("");
}

// sha256 hex
export async function sha256Hex(str) {
 const enc = new TextEncoder().encode(str);
 const hash = await crypto.subtle.digest("SHA-256", enc);
 return Array.from(new Uint8Array(hash))
  .map((b) => b.toString(16).padStart(2, "0"))
  .join("");
}

// derive a 256-bit key from code (we use SHA-256 of code as raw key material)
async function importKeyFromCode(code) {
 const codeBytes = new TextEncoder().encode(code);
 const hash = await crypto.subtle.digest("SHA-256", codeBytes);
 return crypto.subtle.importKey("raw", hash, "AES-GCM", false, [
  "encrypt",
  "decrypt",
 ]);
}

// encrypt an ArrayBuffer with AES-GCM, returns { ivHex, encryptedArrayBuffer }
export async function encryptBuffer(buffer, code) {
 const iv = crypto.getRandomValues(new Uint8Array(12)); // 96-bit iv recommended for GCM
 const key = await importKeyFromCode(code);
 const encrypted = await crypto.subtle.encrypt(
  { name: "AES-GCM", iv },
  key,
  buffer
 );
 const ivHex = Array.from(iv)
  .map((b) => b.toString(16).padStart(2, "0"))
  .join("");
 return { ivHex, encrypted };
}

// decrypt ArrayBuffer using code and ivHex
export async function decryptBuffer(encryptedBuffer, code, ivHex) {
 const iv = new Uint8Array(ivHex.match(/.{1,2}/g).map((h) => parseInt(h, 16)));
 const key = await importKeyFromCode(code);
 const decrypted = await crypto.subtle.decrypt(
  { name: "AES-GCM", iv },
  key,
  encryptedBuffer
 );
 return decrypted;
}
