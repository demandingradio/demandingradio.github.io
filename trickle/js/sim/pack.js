// small arrays as text: values to 0..4095, runs of the same value folded together
const A = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+-';
export function pack(arr, scale) {
  let s = '';
  for (let i = 0; i < arr.length;) {
    const v = Math.min(4095, Math.max(0, Math.round(arr[i] * scale))); let n = 1;
    while (i + n < arr.length && n < 4095 && Math.min(4095, Math.max(0, Math.round(arr[i + n] * scale))) === v) n++;
    s += n > 2 ? '.' + A[n >> 6] + A[n & 63] + A[v >> 6] + A[v & 63] : (A[v >> 6] + A[v & 63]).repeat(n);
    i += n;
  }
  return s;
}
const I = {}; [...A].forEach((c, i) => { I[c] = i; });
export function unpack(s, arr, scale) {
  let i = 0;
  for (let p = 0; p < s.length;) {
    let n = 1; if (s[p] === '.') { n = I[s[p + 1]] * 64 + I[s[p + 2]]; p += 3; }
    const v = (I[s[p]] * 64 + I[s[p + 1]]) / scale; p += 2;
    while (n-- && i < arr.length) arr[i++] = v;
  }
  return arr;
}
