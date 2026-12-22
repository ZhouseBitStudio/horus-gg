/**
 * Minimal RFC 8291 (aes128gcm) + VAPID (RFC 8292) Web Push sender using Web Crypto API.
 * Zero external dependencies — runs natively inside Cloudflare Workers.
 */

export interface StoredPushSub {
  endpoint: string;
  keys: { p256dh: string; auth: string };
  favorites: string[];
  updatedAt: number;
}

type PushBytes = Uint8Array<ArrayBuffer>;

function b64UrlToBytes(str: string): PushBytes {
  const pad = '='.repeat((4 - (str.length % 4)) % 4);
  const b64 = (str + pad).replace(/-/g, '+').replace(/_/g, '/');
  const raw = atob(b64);
  const out = new Uint8Array(raw.length);
  for (let i = 0; i < raw.length; i++) out[i] = raw.charCodeAt(i);
  return out;
}

function bytesToB64Url(bytes: Uint8Array): string {
  let bin = '';
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function concatBytes(...arrays: Uint8Array[]): PushBytes {
  const total = arrays.reduce((acc, a) => acc + a.length, 0);
  const out = new Uint8Array(total);
  let offset = 0;
  for (const a of arrays) {
    out.set(a, offset);
    offset += a.length;
  }
  return out;
}

async function hkdfExtract(salt: PushBytes, ikm: PushBytes): Promise<PushBytes> {
  const key = await crypto.subtle.importKey('raw', salt, { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return new Uint8Array(await crypto.subtle.sign('HMAC', key, ikm));
}

async function hkdfExpand(prk: PushBytes, info: Uint8Array, length: number): Promise<PushBytes> {
  const key = await crypto.subtle.importKey('raw', prk, { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const input = concatBytes(info, new Uint8Array([1]));
  const out = new Uint8Array(await crypto.subtle.sign('HMAC', key, input));
  return out.slice(0, length);
}

async function signVapidJwt(
  audience: string,
  vapidPrivateJwk: JsonWebKey,
  subject = 'mailto:contact@sobekgg.com'
): Promise<string> {
  const enc = new TextEncoder();
  const header = bytesToB64Url(enc.encode(JSON.stringify({ typ: 'JWT', alg: 'ES256' })));
  const exp = Math.floor(Date.now() / 1000) + 12 * 3600;
  const payload = bytesToB64Url(enc.encode(JSON.stringify({ aud: audience, exp, sub: subject })));
  const signingInput = `${header}.${payload}`;
  const key = await crypto.subtle.importKey(
    'jwk',
    vapidPrivateJwk,
    { name: 'ECDSA', namedCurve: 'P-256' },
    false,
    ['sign']
  );
  const sig = new Uint8Array(
    await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, key, enc.encode(signingInput))
  );
  return `${signingInput}.${bytesToB64Url(sig)}`;
}

async function encryptWebPushPayload(
  payloadText: string,
  p256dhB64: string,
  authB64: string
): Promise<PushBytes> {
  const enc = new TextEncoder();
  const uaPublicBytes = b64UrlToBytes(p256dhB64);
  const authSecret = b64UrlToBytes(authB64);

  const uaPublicKey = await crypto.subtle.importKey(
    'raw',
    uaPublicBytes,
    { name: 'ECDH', namedCurve: 'P-256' },
    true,
    []
  );
  const asKeyPair = await crypto.subtle.generateKey(
    { name: 'ECDH', namedCurve: 'P-256' },
    true,
    ['deriveBits']
  );
  const asPublicBytes = new Uint8Array(await crypto.subtle.exportKey('raw', asKeyPair.publicKey));
  const ecdhSecret = new Uint8Array(
    await crypto.subtle.deriveBits({ name: 'ECDH', public: uaPublicKey }, asKeyPair.privateKey, 256)
  );

  const prkKey = await hkdfExtract(authSecret, ecdhSecret);
  const keyInfo = concatBytes(enc.encode('WebPush: info\0'), uaPublicBytes, asPublicBytes);
  const ikm = await hkdfExpand(prkKey, keyInfo, 32);

  const salt = crypto.getRandomValues(new Uint8Array(16));
  const prk = await hkdfExtract(salt, ikm);
  const cek = await hkdfExpand(prk, enc.encode('Content-Encoding: aes128gcm\0'), 16);
  const nonce = await hkdfExpand(prk, enc.encode('Content-Encoding: nonce\0'), 12);

  const aesKey = await crypto.subtle.importKey('raw', cek, { name: 'AES-GCM' }, false, ['encrypt']);
  const paddedPlaintext = concatBytes(enc.encode(payloadText), new Uint8Array([0x02]));
  const ciphertext = new Uint8Array(
    await crypto.subtle.encrypt({ name: 'AES-GCM', iv: nonce }, aesKey, paddedPlaintext)
  );

  const rs = new Uint8Array(4);
  new DataView(rs.buffer).setUint32(0, 4096, false);
  const idlen = new Uint8Array([asPublicBytes.length]);
  return concatBytes(salt, rs, idlen, asPublicBytes, ciphertext);
}

export async function sendWebPushNotification(
  sub: StoredPushSub,
  payload: { title: string; body: string; icon?: string; url?: string; tag?: string },
  vapidPublicKey: string,
  vapidPrivateJwkJson: string
): Promise<'ok' | 'expired' | 'error'> {
  try {
    const endpointUrl = new URL(sub.endpoint);
    const audience = `${endpointUrl.protocol}//${endpointUrl.host}`;
    const privJwk = JSON.parse(vapidPrivateJwkJson) as JsonWebKey;
    const jwt = await signVapidJwt(audience, privJwk);
    const body = await encryptWebPushPayload(JSON.stringify(payload), sub.keys.p256dh, sub.keys.auth);

    const res = await fetch(sub.endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/octet-stream',
        'Content-Encoding': 'aes128gcm',
        TTL: '86400',
        Urgency: 'high',
        Authorization: `vapid t=${jwt}, k=${vapidPublicKey}`,
      },
      body,
    });
    if (res.status === 404 || res.status === 410) return 'expired';
    if (!res.ok) {
      console.warn('webPush rejected', res.status, audience);
      return 'error';
    }
    return 'ok';
  } catch {
    return 'error';
  }
}
