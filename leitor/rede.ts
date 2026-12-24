// a mesma conta do netRun em JS, 4 números por vez (SIMD). Memória: pesos, entrada, borda, saídas
const C1 = 20, C2 = 32, C3 = 40, DN = 56; // canais de cada camada (iguais aos do treino)
const W0: usize = 1024, X0: usize = 163840, PAD: usize = 176128, OUT: usize = 204800, T0: usize = 229376, Z0: usize = 233472;
let wp: usize = 0;
function conv(src: usize, ci: i32, n: i32, co: i32, dst: usize): void {
  const P = (n + 9) & ~3, rows = n + 2, ps = P * rows * 4, ts = ((n + 3) & ~3) * 4;
  memory.fill(PAD, 0, <usize>(ci * ps));
  for (let c = 0; c < ci; c++) for (let y = 0; y < n; y++) memory.copy(PAD + <usize>(c * ps + ((y + 1) * P + 1) * 4), src + <usize>((c * n + y) * n * 4), <usize>(n * 4));
  const h = n >> 1, bp = wp + <usize>(co * ci * 36), z = f32x4.splat(0);
  let w = wp;
  for (let o = 0; o < co; o++) {
    const b = f32x4.splat(load<f32>(bp + <usize>(o * 4)));
    for (let i = 0; i < ts * n; i += 16) v128.store(T0 + <usize>i, b);
    for (let c = 0; c < ci; c++, w += 36) {
      const a0 = v128.load32_splat(w), a1 = v128.load32_splat(w, 4), a2 = v128.load32_splat(w, 8), a3 = v128.load32_splat(w, 12), a4 = v128.load32_splat(w, 16), a5 = v128.load32_splat(w, 20), a6 = v128.load32_splat(w, 24), a7 = v128.load32_splat(w, 28), a8 = v128.load32_splat(w, 32);
      const st = <usize>(P * 4);
      for (let y = 0; y < n; y++) {
        let p = PAD + <usize>(c * ps + y * P * 4), t = T0 + <usize>(y * ts);
        for (let i = 0; i < n; i += 4, p += 16, t += 16) {
          const q = p + st, r = q + st;
          let s = f32x4.add(f32x4.mul(a0, v128.load(p)), f32x4.mul(a1, v128.load(p, 4)));
          s = f32x4.add(s, f32x4.mul(a2, v128.load(p, 8))); s = f32x4.add(s, f32x4.mul(a3, v128.load(q)));
          s = f32x4.add(s, f32x4.mul(a4, v128.load(q, 4))); s = f32x4.add(s, f32x4.mul(a5, v128.load(q, 8)));
          s = f32x4.add(s, f32x4.mul(a6, v128.load(r))); s = f32x4.add(s, f32x4.mul(a7, v128.load(r, 4)));
          s = f32x4.add(s, f32x4.mul(a8, v128.load(r, 8)));
          v128.store(t, f32x4.add(s, v128.load(t)));
        }
      }
    }
    for (let y = 0; y < h; y++) for (let i = 0; i < h; i++) {
      const a = T0 + <usize>(2 * y * ts + 8 * i), b = a + <usize>ts;
      store<f32>(dst + <usize>(((o * h + y) * h + i) * 4), max<f32>(0, max<f32>(max<f32>(load<f32>(a), load<f32>(a, 4)), max<f32>(load<f32>(b), load<f32>(b, 4)))));
    }
  }
  wp = bp + <usize>(co * 4);
}
function dense(src: usize, ni: i32, no: i32, dst: usize, relu: bool): void {
  let w = wp; const bp = wp + <usize>(ni * no * 4);
  for (let j = 0; j < no; j++) {
    let s = f32x4.splat(0);
    for (let i = 0; i < ni; i += 4, w += 16) s = f32x4.add(s, f32x4.mul(v128.load(w), v128.load(src + <usize>(i * 4))));
    let v = load<f32>(bp + <usize>(j * 4)) + f32x4.extract_lane(s, 0) + f32x4.extract_lane(s, 1) + f32x4.extract_lane(s, 2) + f32x4.extract_lane(s, 3);
    if (relu && v < 0) v = 0;
    store<f32>(dst + <usize>(j * 4), v);
  }
  wp = bp + <usize>(no * 4);
}
export function run(): void {
  wp = W0; const B = OUT + C1 * 196 * 4, C = B + C2 * 49 * 4, D = C + C3 * 9 * 4;
  conv(X0, 3, 28, C1, OUT); conv(OUT, C1, 14, C2, B); conv(B, C2, 7, C3, C);
  dense(C, C3 * 9, DN, D, true); dense(D, DN, 15, Z0, false);
}
