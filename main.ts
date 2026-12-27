// Last-Line Deduper: keep each distinct line at its last occurrence, in order.
//
// One backward pass over the raw bytes. Walking from the end, the first time a
// line is met is its last occurrence, so a line is kept exactly when its
// identity has not been seen yet, and kept lines are compacted in place into
// the tail of the same buffer (the kept block only ever grows leftwards, so
// bytes already placed never move again and the scan, which is ahead of the
// write pointer, is never overwritten). The answer is then a single subarray
// of the input buffer: no second pass, no output allocation, no decoding, so
// lines compare and are written byte-exactly (BOM, accents, trailing blanks
// and non-LF line separators all pass through untouched; only LF ends a line).
//
// A line's identity is a pair of independent 32-bit polynomial hashes of all
// its bytes, accumulated during the backward scan itself (so the scan finds
// line ends and hashes in the same loop). The multipliers 131 and 137 are
// large enough that short lines cannot collide by digit carry the way small
// multipliers allow, and a pair collision needs both hashes to collide at
// once. Identities live in one interleaved Int32Array open-addressing table
// (quadratic probing, multiply-shift bucket index, grows at 70% load), so a
// probe touches one cache line for both hashes.
import { readdirSync, readFileSync, writeFileSync } from "node:fs";

const name = readdirSync("/input")[0];
const buf = readFileSync("/input/" + name);
const len = buf.length;

let cap = 1024;
let shift = 22;
while (cap < len / 10) {
  cap <<= 1;
  shift--;
}
let tab = new Int32Array(cap * 2);
let growAt = (cap * 0.7) | 0;
let count = 0;

let w = len; // start of the kept block in buf
let e = len; // end (exclusive, past the LF) of the line being examined
let i = len - 2; // scan cursor; buf[len - 1] is the final LF

while (e > 0) {
  let h = 0;
  let g = 5381;
  while (i >= 0) {
    const b = buf[i];
    if (b === 10) break;
    h = (Math.imul(h, 131) + b) | 0;
    g = (Math.imul(g, 137) ^ b) | 0;
    i--;
  }
  const s = i + 1; // start of this line
  i--; // step over the LF before it

  const hh = h | 1; // odd, so 0 stays free as the empty-slot mark
  let idx = (Math.imul(hh, 0x9e3779b1) >>> shift) * 2;
  let probes = 0;
  let dup = false;
  for (;;) {
    if (tab[idx] === 0) {
      tab[idx] = hh;
      tab[idx + 1] = g;
      count++;
      break;
    }
    if (tab[idx] === hh && tab[idx + 1] === g) {
      dup = true;
      break;
    }
    probes++;
    idx += 2 * probes;
    if (idx >= tab.length) idx %= tab.length;
  }

  if (!dup) {
    const n = e - s;
    w -= n;
    if (w !== s) buf.copy(buf, w, s, e);
  }
  e = s;

  if (count > growAt) {
    const old = tab;
    cap <<= 1;
    shift--;
    growAt = (cap * 0.7) | 0;
    tab = new Int32Array(cap * 2);
    for (let k = 0; k < old.length; k += 2) {
      const v = old[k];
      if (v !== 0) {
        let j = (Math.imul(v, 0x9e3779b1) >>> shift) * 2;
        let p = 0;
        while (tab[j] !== 0) {
          p++;
          j += 2 * p;
          if (j >= tab.length) j %= tab.length;
        }
        tab[j] = v;
        tab[j + 1] = old[k + 1];
      }
    }
  }
}

writeFileSync("/output/" + name.slice(0, -3) + ".out", buf.subarray(w));
