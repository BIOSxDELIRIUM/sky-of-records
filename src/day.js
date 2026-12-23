'use strict';
// One day in 12 seconds: every record our lab took and every record it lost, in the real order, then the middle, which does not go out.
// Two numbers. The first one breathes: how many records are ours at this moment. The second one only grows: how many problems are closed for good.
window.TIMELINE = (() => {
  const A = Date.parse(SKY.from), Z = Date.parse(SKY.asof), D0 = 1.1, D1 = 6.9;
  const at = iso => D0 + (D1 - D0) * (Date.parse(iso) - A) / (Z - A), s = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
  // records of one merge arrive in the same second: spread them over half a second of film, keep the order
  const spread = key => { const G = {}, T = {}; SKY.rec.forEach((r, i) => { if (r[key]) (G[r[key]] = G[r[key]] || []).push(i); }); for (const k in G) G[k].forEach((i, j) => T[i] = at(k) + (G[k].length > 1 ? .55 * j / G[k].length : 0)); return T; };
  const B = spread('b'), X = spread('d'); for (const i in X) X[i] = Math.max(X[i], (B[i] ?? 0) + .35);
  const held = t => SKY.rec.reduce((n, r, i) => n + ((B[i] ?? -9) <= t && (X[i] ?? 1e9) > t), 0);
  const digits = String(Math.max(held(0), held(99), ...[...Object.values(B), ...Object.values(X)].map(held))).length;  // the caption keeps its place when 99 turns into 100
  const SOLVED = window.SOLVED.length;
  return {
    dur: 12, T: {pull: .1, full: 5}, birth: i => B[i] ?? -9, death: i => X[i],
    dist: [[0, 66], [4.6, 97], [7.0, 101], [8.9, 40], [10.4, 28.5], [12, 26]], beta: [[0, 38], [4.6, 12], [7.0, 7], [9.2, 27], [12, 20]], gam: [[0, -108], [7.0, -92], [12, -74]],
    aper: [[0, 24], [4.6, 13], [7.0, 13], [9.2, 62], [12, 70]], shiftK: [[0, .58], [7.0, .56], [9.4, 1.14], [12, 1.14]], expo: [[0, 1.75], [4.6, 1.9], [7.0, 1.9], [9.2, 1.25], [12, 1.2]],
    violet: t => 1 - s(7.6, 9.2, t), ember: t => s(7.9, 9.4, t), allOut: t => 1 - s(11.2, 11.9, t), ring: t => .30 + .75 * s(7.2, 9.4, t), end: t => s(11.35, 11.98, t), sweep: 7.05,
    words(t, EN, put) {
      const M = (EN ? 'January February March April May June July August September October November December' : 'января февраля марта апреля мая июня июля августа сентября октября ноября декабря').split(' ');
      const now = new Date(A + (Z - A) * Math.min(1, Math.max(0, (t - D0) / (D1 - D0)))), day = EN ? `${M[now.getUTCMonth()]} ${now.getUTCDate()}` : `${now.getUTCDate()} ${M[now.getUTCMonth()]}`, n = held(t);
      put([`${day}, ${now.toISOString().slice(11, 16)} UTC`], .1, 7.7, {z: 32, y: 0, soft: 1, top: 1});
      put(EN ? [n === 1 ? 'record' : 'records', 'held right now'] : [window.plural(n), 'у нас сейчас'], .1, 7.7, {z: 66, big: String(n), digits, y: 0});
      put(EN ? ['solved', 'forever'] : ['решено', 'навсегда'], 8.5, 11.6, {z: 66, big: String(SOLVED), y: 46});
      put([EN ? 'Proven optimal. Proofs public, not yet peer-reviewed.' : 'Доказано: лучше не бывает. Рецензии ещё не было.'], 8.9, 11.6, {z: 32, y: 0, soft: 1});
      put(['BIOS × Delirium'], 8.9, 11.6, {z: 32, y: 0, soft: 1, right: 1, sig: 1});
    }
  };
})();
