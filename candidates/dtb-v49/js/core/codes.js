// DTB1 save codes. Pure.
//
//   DTB1:<type>.<payload>.<crc>
//   type    W = workspace transfer (creations, progress, settings) · C = one creation
//   payload base64url (no padding) of UTF-8 JSON { format, schemaVersion, type, data }
//   crc     CRC-32 of the payload's UTF-8 bytes, 8 lowercase hex digits.
//           Detects accidental damage only. It is NOT secrecy or authentication.
import { FORMAT_CODE, SCHEMA_VERSION } from './constants.js';
import { parseStrict, StrictJsonError } from './strict-json.js';
import { validateEnvelope, validateCreation, ValidationError } from './schema.js';
import { LIMITS, MAX_PARSE_DEPTH, MAX_CODE_CHARS, nodeLimitForBytes } from './limits.js';

const CRC_TABLE = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c >>> 0;
  }
  return t;
})();

export function crc32(bytes) {
  let c = 0xffffffff;
  for (let i = 0; i < bytes.length; i++) c = CRC_TABLE[(c ^ bytes[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

const B64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
const B64_INV = (() => {
  const m = new Int16Array(128).fill(-1);
  for (let i = 0; i < 64; i++) m[B64.charCodeAt(i)] = i;
  return m;
})();

export function base64urlEncode(bytes) {
  let out = '';
  let i = 0;
  for (; i + 2 < bytes.length; i += 3) {
    const n = (bytes[i] << 16) | (bytes[i + 1] << 8) | bytes[i + 2];
    out += B64[(n >> 18) & 63] + B64[(n >> 12) & 63] + B64[(n >> 6) & 63] + B64[n & 63];
  }
  const rem = bytes.length - i;
  if (rem === 1) {
    const n = bytes[i] << 16;
    out += B64[(n >> 18) & 63] + B64[(n >> 12) & 63];
  } else if (rem === 2) {
    const n = (bytes[i] << 16) | (bytes[i + 1] << 8);
    out += B64[(n >> 18) & 63] + B64[(n >> 12) & 63] + B64[(n >> 6) & 63];
  }
  return out;
}

export function base64urlDecode(str) {
  if (str.length % 4 === 1) throw new Error('bad length');
  const out = new Uint8Array(Math.floor((str.length * 3) / 4));
  let o = 0;
  let buf = 0;
  let bits = 0;
  for (let i = 0; i < str.length; i++) {
    const code = str.charCodeAt(i);
    const v = code < 128 ? B64_INV[code] : -1;
    if (v < 0) throw new Error('bad character');
    buf = (buf << 6) | v;
    bits += 6;
    if (bits >= 8) {
      bits -= 8;
      out[o++] = (buf >> bits) & 0xff;
    }
  }
  return out.subarray(0, o);
}

const hex8 = (n) => n.toString(16).padStart(8, '0');

export function encodeCode(type, data) {
  if (type !== 'W' && type !== 'C') throw new Error('unknown code type');
  const json = JSON.stringify({ format: FORMAT_CODE, schemaVersion: SCHEMA_VERSION, type, data });
  const bytes = new TextEncoder().encode(json);
  const max = type === 'W' ? LIMITS.maxWorkspaceBytes + 256 : LIMITS.maxCreationBytes + 256;
  if (bytes.length > max) throw new CodeError('too-large', 'This is too large to turn into a code.');
  const payload = base64urlEncode(bytes);
  const crc = crc32(new TextEncoder().encode(payload));
  return `DTB1:${type}.${payload}.${hex8(crc)}`;
}

export class CodeError extends Error {
  constructor(code, message) {
    super(message);
    this.name = 'CodeError';
    this.code = code;
  }
}

const MESSAGES = {
  empty: 'Paste a code first.',
  'legacy-unsupported': 'This looks like a Riff City code. Riff City codes are not supported yet because their format has not been verified. Your code has not been changed — keep a copy somewhere safe.',
  'bad-prefix': 'This is not a Drop the Beat code. Codes start with DTB1:',
  'wrong-type': 'This code is a different kind than expected here.',
  'too-large': 'This code is larger than Drop the Beat can safely open.',
  'bad-format': 'Part of this code is missing or damaged.',
  checksum: 'This code looks damaged (its check digits do not match). Try copying it again.',
  'future-schema': 'This code was made by a newer version of Drop the Beat, so this version cannot open it safely.',
  parse: 'This code could not be read safely.',
  schema: 'This code contains data Drop the Beat does not accept.',
};

// Returns { ok: true, type, data } or { ok: false, code, message, detail }.
export function decodeCode(input, { accept = ['W', 'C'] } = {}) {
  try {
    if (typeof input !== 'string') throw new CodeError('empty');
    const text = input.replace(/\s+/g, '');
    if (!text) throw new CodeError('empty');
    if (/^RIFFCITY1:/i.test(text)) throw new CodeError('legacy-unsupported');
    if (!text.startsWith('DTB1:')) throw new CodeError('bad-prefix');
    const m = /^DTB1:([A-Z])\.([A-Za-z0-9_-]+)\.([0-9a-f]{8})$/.exec(text);
    if (!m) throw new CodeError('bad-format');
    const [, type, payload, crcHex] = m;
    if (type !== 'W' && type !== 'C') throw new CodeError('bad-format');
    if (!accept.includes(type)) throw new CodeError('wrong-type');
    if (text.length > MAX_CODE_CHARS[type]) throw new CodeError('too-large');
    if (hex8(crc32(new TextEncoder().encode(payload))) !== crcHex) throw new CodeError('checksum');
    let bytes;
    try { bytes = base64urlDecode(payload); } catch { throw new CodeError('bad-format'); }
    let json;
    try { json = new TextDecoder('utf-8', { fatal: true }).decode(bytes); } catch { throw new CodeError('parse'); }
    const maxBytes = type === 'W' ? LIMITS.maxWorkspaceBytes + 256 : LIMITS.maxCreationBytes + 256;
    if (bytes.length > maxBytes) throw new CodeError('too-large');
    let obj;
    try {
      obj = parseStrict(json, { maxChars: maxBytes, maxDepth: MAX_PARSE_DEPTH, maxNodes: nodeLimitForBytes(maxBytes), maxStringLength: LIMITS.maxStringLength });
    } catch (e) {
      if (e instanceof StrictJsonError && (e.code === 'too-large' || e.code === 'too-many-nodes')) throw new CodeError('too-large');
      throw Object.assign(new CodeError('parse'), { detail: e.message });
    }
    if (!obj || typeof obj !== 'object' || obj.format !== FORMAT_CODE) throw new CodeError('parse');
    if (!Number.isInteger(obj.schemaVersion)) throw new CodeError('parse');
    if (obj.schemaVersion > SCHEMA_VERSION) throw new CodeError('future-schema');
    if (obj.schemaVersion !== SCHEMA_VERSION || obj.type !== type) throw new CodeError('parse');
    const keys = Object.keys(obj);
    if (keys.length !== 4 || !['format', 'schemaVersion', 'type', 'data'].every((k) => keys.includes(k))) throw new CodeError('parse');
    try {
      if (type === 'W') {
        if (obj.data && obj.data.schemaVersion > SCHEMA_VERSION) throw new CodeError('future-schema');
        validateEnvelope(obj.data);
      } else validateCreation(obj.data);
    } catch (e) {
      if (e instanceof CodeError) throw e;
      if (e instanceof ValidationError) throw Object.assign(new CodeError('schema'), { detail: e.message });
      throw e;
    }
    return { ok: true, type, data: obj.data };
  } catch (e) {
    if (e instanceof CodeError) return { ok: false, code: e.code, message: MESSAGES[e.code] || e.message, detail: e.detail };
    return { ok: false, code: 'parse', message: MESSAGES.parse, detail: String(e && e.message) };
  }
}

export const SHARE_PREFIX = 'share=';

export function shareFragment(creation) {
  return `#${SHARE_PREFIX}${encodeCode('C', creation)}`;
}
