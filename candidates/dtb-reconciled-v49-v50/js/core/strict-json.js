// Strict JSON parser used for every stored or imported document.
// - rejects duplicate keys (JSON.parse silently keeps the last one)
// - rejects __proto__ / constructor / prototype keys anywhere
// - rejects non-finite numbers (e.g. 1e400) and lone surrogates
// - enforces depth / node / length limits while parsing
// - builds null-prototype objects; never uses a reviver or object merging

export const UNSAFE_KEYS = Object.freeze(['__proto__', 'constructor', 'prototype']);

export class StrictJsonError extends Error {
  constructor(code, message, pos) {
    super(message);
    this.name = 'StrictJsonError';
    this.code = code;
    this.pos = pos;
  }
}

const NUMBER_RE = /-?(?:0|[1-9]\d*)(?:\.\d+)?(?:[eE][+-]?\d+)?/y;

export function parseStrict(text, limits) {
  const { maxChars, maxDepth, maxNodes, maxStringLength } = limits;
  if (typeof text !== 'string') throw new StrictJsonError('type', 'Input is not text.', 0);
  if (text.length > maxChars) throw new StrictJsonError('too-large', 'This data is larger than the allowed size.', 0);
  let i = 0;
  let nodes = 0;
  const n = text.length;

  function fail(code, msg) {
    throw new StrictJsonError(code, msg, i);
  }
  function ws() {
    while (i < n) {
      const c = text.charCodeAt(i);
      if (c === 0x20 || c === 0x0a || c === 0x0d || c === 0x09) i++;
      else break;
    }
  }
  function countNode() {
    nodes++;
    if (nodes > maxNodes) fail('too-many-nodes', 'This data has too many parts.');
  }
  function parseString() {
    // assumes text[i] === '"'
    i++;
    let out = '';
    let start = i;
    while (true) {
      if (i >= n) fail('syntax', 'Unterminated text.');
      const c = text.charCodeAt(i);
      if (c === 0x22) {
        out += text.slice(start, i);
        i++;
        break;
      }
      if (c < 0x20) fail('syntax', 'Control character in text.');
      if (c === 0x5c) {
        out += text.slice(start, i);
        i++;
        const e = text[i];
        if (e === '"' || e === '\\' || e === '/') out += e;
        else if (e === 'b') out += '\b';
        else if (e === 'f') out += '\f';
        else if (e === 'n') out += '\n';
        else if (e === 'r') out += '\r';
        else if (e === 't') out += '\t';
        else if (e === 'u') {
          const hex = text.slice(i + 1, i + 5);
          if (!/^[0-9a-fA-F]{4}$/.test(hex)) fail('syntax', 'Bad escape.');
          out += String.fromCharCode(parseInt(hex, 16));
          i += 4;
        } else fail('syntax', 'Bad escape.');
        i++;
        start = i;
        continue;
      }
      i++;
    }
    if (out.length > maxStringLength) fail('string-too-long', 'Some text in this data is too long.');
    if (!out.isWellFormed ? hasLoneSurrogate(out) : !out.isWellFormed()) fail('syntax', 'Malformed text.');
    return out;
  }
  function parseValue(depth) {
    ws();
    if (i >= n) fail('syntax', 'Unexpected end of data.');
    const ch = text[i];
    countNode();
    if (ch === '{') {
      if (depth + 1 > maxDepth) fail('too-deep', 'This data is nested too deeply.');
      i++;
      const obj = Object.create(null);
      ws();
      if (text[i] === '}') { i++; return obj; }
      while (true) {
        ws();
        if (text[i] !== '"') fail('syntax', 'Expected a key.');
        const key = parseString();
        if (UNSAFE_KEYS.includes(key)) fail('unsafe-key', 'This data contains a key that is not allowed.');
        if (Object.prototype.hasOwnProperty.call(obj, key)) fail('duplicate-key', 'This data repeats a key.');
        ws();
        if (text[i] !== ':') fail('syntax', 'Expected ":".');
        i++;
        obj[key] = parseValue(depth + 1);
        ws();
        if (text[i] === ',') { i++; continue; }
        if (text[i] === '}') { i++; return obj; }
        fail('syntax', 'Expected "," or "}".');
      }
    }
    if (ch === '[') {
      if (depth + 1 > maxDepth) fail('too-deep', 'This data is nested too deeply.');
      i++;
      const arr = [];
      ws();
      if (text[i] === ']') { i++; return arr; }
      while (true) {
        arr.push(parseValue(depth + 1));
        ws();
        if (text[i] === ',') { i++; continue; }
        if (text[i] === ']') { i++; return arr; }
        fail('syntax', 'Expected "," or "]".');
      }
    }
    if (ch === '"') return parseString();
    if (ch === 't') { if (text.startsWith('true', i)) { i += 4; return true; } fail('syntax', 'Unexpected word.'); }
    if (ch === 'f') { if (text.startsWith('false', i)) { i += 5; return false; } fail('syntax', 'Unexpected word.'); }
    if (ch === 'n') { if (text.startsWith('null', i)) { i += 4; return null; } fail('syntax', 'Unexpected word.'); }
    NUMBER_RE.lastIndex = i;
    const m = NUMBER_RE.exec(text);
    if (!m || m.index !== i) fail('syntax', 'Unexpected character.');
    i += m[0].length;
    const v = Number(m[0]);
    if (!Number.isFinite(v)) fail('non-finite', 'This data contains a number that is too large.');
    return v;
  }

  const value = parseValue(0);
  ws();
  if (i !== n) fail('syntax', 'Unexpected data after the end.');
  return value;
}

function hasLoneSurrogate(s) {
  for (let k = 0; k < s.length; k++) {
    const c = s.charCodeAt(k);
    if (c >= 0xd800 && c <= 0xdbff) {
      const d = s.charCodeAt(k + 1);
      if (!(d >= 0xdc00 && d <= 0xdfff)) return true;
      k++;
    } else if (c >= 0xdc00 && c <= 0xdfff) return true;
  }
  return false;
}

export function utf8Length(str) {
  return new TextEncoder().encode(str).length;
}
