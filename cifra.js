// AES-256-GCM con clave derivada de la contraseña (PBKDF2-SHA-256). Vale igual en Node y en el navegador.
export const VUELTAS = 1_000_000
export const limpia = (t) => t.toLowerCase().replace(/[^a-z0-9ñ]/g, '')

async function llave(clave, sal, uso) {
  const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(limpia(clave)), 'PBKDF2', false, ['deriveKey'])
  return crypto.subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt: sal, iterations: VUELTAS }, base, { name: 'AES-GCM', length: 256 }, false, [uso])
}
const pasa = async (datos, flujo) => new Uint8Array(await new Response(new Blob([datos]).stream().pipeThrough(flujo)).arrayBuffer())

// Fichero: 16 bytes de sal, 12 de vector y el contenido comprimido y cifrado
export async function cifrar(objeto, clave) {
  const sal = crypto.getRandomValues(new Uint8Array(16)), iv = crypto.getRandomValues(new Uint8Array(12))
  const claro = await pasa(new TextEncoder().encode(JSON.stringify(objeto)), new CompressionStream('gzip'))
  const cifrado = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await llave(clave, sal, 'encrypt'), claro))
  const todo = new Uint8Array(28 + cifrado.length); todo.set(sal); todo.set(iv, 16); todo.set(cifrado, 28)
  return todo
}
export async function descifrar(bytes, clave) {
  const claro = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: bytes.slice(16, 28) }, await llave(clave, bytes.slice(0, 16), 'decrypt'), bytes.slice(28))
  return JSON.parse(new TextDecoder().decode(await pasa(claro, new DecompressionStream('gzip'))))
}
