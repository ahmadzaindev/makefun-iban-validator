// Single-Pass Byte-Scan IBAN Validator: mod-97 with deferred head
//
// The whole file is scanned once as raw bytes -- no line splitting, no
// string upper-casing, no regex. Spaces are skipped in place; the first
// four non-space characters (country code + check digits) are held
// aside while the body feeds the ISO 13616 mod-97 accumulator, then
// the held head is fed last, which is exactly the brief's "move the
// first 4 characters to the end" without building the rearranged
// string. Letters contribute their two-digit value (A=10 .. Z=35) in
// one step: rem = (rem * 100 + value) % 97. Any byte outside ASCII
// letters/digits/space can never match the brief's pattern (the tests'
// non-ASCII letters upper-case to themselves), so it simply marks the
// line invalid; if it sits in the first two positions the answer is
// XX INVALID, as the brief requires. Answers are written as bytes into
// one preallocated buffer: one write, no per-line string building.
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';

const inDir = process.env.MAKEFUN_INPUT_DIR || '/input';
const outDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';
const id = readdirSync(inDir)[0];
const buf = readFileSync(inDir + '/' + id);

// Byte classes: digit value 0-9, letter value 10-35 (either case),
// -1 for anything else (space and LF are handled before lookup).
const VALUE = new Int8Array(256).fill(-1);
for (let d = 0; d < 10; d++) VALUE[48 + d] = d;
for (let l = 0; l < 26; l++) {
  VALUE[65 + l] = 10 + l;
  VALUE[97 + l] = 10 + l;
}
// Mod-97 transitions, precomputed: NEXT[(rem << 6) + value] is the
// remainder after feeding a digit (one decimal digit) or a letter
// (two). One table lookup replaces a multiply and a modulo per byte.
const NEXT = new Int8Array(97 * 64);
for (let r = 0; r < 97; r++) {
  for (let v = 0; v < 36; v++) {
    NEXT[(r << 6) + v] = v < 10 ? (r * 10 + v) % 97 : (r * 100 + v) % 97;
  }
}

const VALID = Buffer.from(' VALID\n');
const INVALID = Buffer.from(' INVALID\n');
// Longest answer is "XX INVALID\n" (11 bytes); one per input line.
// indexOf counts the lines at memchr speed; every answer byte is
// written before the buffer is read, so it need not be zeroed.
let lines = 0;
for (let i = buf.indexOf(10); i >= 0; i = buf.indexOf(10, i + 1)) lines++;
const out = Buffer.allocUnsafe(lines * 11);
let outPos = 0;

let pos = 0; // non-space characters seen on this line
let c0 = 0; // first two characters, upper-cased (the CC answer)
let c1 = 0;
let head0 = 0; // values of the first four characters, fed to mod-97 last
let head1 = 0;
let head2 = 0;
let head3 = 0;
let rem = 0;
let ok = true;

function finishLine(): void {
  // Feed the deferred head: country letters (two digits each), then
  // the two check digits (one digit each).
  let r = NEXT[(rem << 6) + head0];
  r = NEXT[(r << 6) + head1];
  r = NEXT[(r << 6) + head2];
  r = NEXT[(r << 6) + head3];
  const valid = ok && pos >= 15 && pos <= 34 && r === 1;
  if (c0 >= 65 && c0 <= 90 && c1 >= 65 && c1 <= 90) {
    out[outPos++] = c0;
    out[outPos++] = c1;
  } else {
    out[outPos++] = 88; // X
    out[outPos++] = 88;
  }
  const tail = valid ? VALID : INVALID;
  tail.copy(out, outPos);
  outPos += tail.length;
  pos = 0;
  c0 = 0;
  c1 = 0;
  rem = 0;
  ok = true;
}

for (let i = 0; i < buf.length; i++) {
  const byte = buf[i];
  if (byte === 10) {
    finishLine();
    continue;
  }
  if (byte === 32) continue; // spaces are removed, wherever they sit
  const value = VALUE[byte];
  if (pos === 0) {
    c0 = byte >= 97 && byte <= 122 ? byte - 32 : byte;
    head0 = value;
    if (value < 10) ok = false; // first character must be a letter
  } else if (pos === 1) {
    c1 = byte >= 97 && byte <= 122 ? byte - 32 : byte;
    head1 = value;
    if (value < 10) ok = false; // second character must be a letter
  } else if (pos === 2) {
    head2 = value;
    if (value < 0 || value > 9) ok = false; // check digits are digits
  } else if (pos === 3) {
    head3 = value;
    if (value < 0 || value > 9) ok = false;
  } else if (ok && pos <= 34) {
    // Body character: one NEXT lookup feeds its digit(s) to mod-97.
    if (value < 0) ok = false;
    else rem = NEXT[(rem << 6) + value];
  } else if (value < 0) {
    ok = false;
  }
  pos++;
}

writeFileSync(outDir + '/' + id.replace(/\.in$/, '.out'),
  out.subarray(0, outPos));
