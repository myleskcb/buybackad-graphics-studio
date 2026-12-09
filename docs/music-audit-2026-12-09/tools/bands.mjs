// Band levels (dBFS RMS) of a WAV over a window: sub <60, bass 60-150, low-mid 150-500, mid 500-2k, presence 2-6k, air >6k
import { readFileSync } from 'node:fs';
const [file, t0, t1] = [process.argv[2], +process.argv[3], +process.argv[4]];
const b = readFileSync(file), ch = b.readUInt16LE(22), sr = b.readUInt32LE(24), data = 44, n = (b.length - data) / 2 / ch;
const x = new Float64Array(n); for (let i = 0; i < n; i++) { let s = 0; for (let c = 0; c < ch; c++) s += b.readInt16LE(data + 2 * (i * ch + c)) / 32768; x[i] = s / ch; }
const N = 8192, bands = [[20, 60], [60, 150], [150, 500], [500, 2000], [2000, 6000], [6000, 16000]], acc = bands.map(() => 0); let frames = 0;
const win = Float64Array.from({ length: N }, (_, i) => .5 - .5 * Math.cos(2 * Math.PI * i / (N - 1)));
function fft(re, im) { const n = re.length; for (let i = 1, j = 0; i < n; i++) { let bit = n >> 1; for (; j & bit; bit >>= 1) j ^= bit; j ^= bit; if (i < j) { [re[i], re[j]] = [re[j], re[i]]; [im[i], im[j]] = [im[j], im[i]]; } }
  for (let len = 2; len <= n; len <<= 1) { const a = -2 * Math.PI / len; for (let i = 0; i < n; i += len) for (let k = 0; k < len / 2; k++) { const wr = Math.cos(a * k), wi = Math.sin(a * k), ur = re[i + k], ui = im[i + k], vr = re[i + k + len / 2] * wr - im[i + k + len / 2] * wi, vi = re[i + k + len / 2] * wi + im[i + k + len / 2] * wr; re[i + k] = ur + vr; im[i + k] = ui + vi; re[i + k + len / 2] = ur - vr; im[i + k + len / 2] = ui - vi; } } }
for (let s = Math.round(t0 * sr); s + N <= Math.round(t1 * sr); s += N / 2) {
  const re = new Float64Array(N), im = new Float64Array(N); for (let i = 0; i < N; i++) re[i] = x[s + i] * win[i]; fft(re, im); frames++;
  for (let k = 1; k < N / 2; k++) { const f = k * sr / N, p = (re[k] ** 2 + im[k] ** 2); bands.forEach(([lo, hi], j) => { if (f >= lo && f < hi) acc[j] += p; }); }
}
const tot = acc.reduce((a, v) => a + v, 0);
console.log(file.split('/').pop().padEnd(40), bands.map(([lo, hi], j) => `${lo}-${hi}: ${(10 * Math.log10(acc[j] / tot + 1e-12)).toFixed(1).padStart(5)}`).join('  '));
