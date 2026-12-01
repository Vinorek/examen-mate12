/* Тема 1. Степени, корни, логарифмы: вычисление значения выражения (задание 1, 5 баллов). */
(function () {
  'use strict';
  const isNode = typeof module !== 'undefined' && module.exports;
  const C = isNode ? require('../core.js') : window.Core;
  if (isNode) require('../gen.js');
  const G = C.gen;
  const { Fr, L } = C;
  const { K, pow, sqrt, log, add, sub, mul, div, same, join, COMPUTE } = G;

  /* число-показатель: десятичная запись для знаменателей 2, 4, 5, иначе дробь */
  const expEx = f => (f.d === 2 || f.d === 4 || f.d === 5 ? K(f.num()) : K(f));
  const fracBase = (u, v, n) => K(new Fr(Math.pow(u, n), Math.pow(v, n)));

  /* ---------- слагаемые: { e: выражение, v: точное значение, why: пояснение } ---------- */
  const TERMS = {
    powFrac(r) {
      const n = r.pick([2, 3, 4]), m = r.pick([1, 2, 3]), s = r.pick([1, -1]);
      if (m % n === 0) return TERMS.powFrac(r);
      let u, v; do { u = r.int(1, 5); v = r.int(1, 5); } while (new Fr(u, v).d !== v || new Fr(u, v).eq(1));
      const b = new Fr(u, v), ex = new Fr(s * m, n);
      return {
        e: pow(fracBase(u, v, n), expEx(ex)), v: s > 0 ? C.frPow(b, m) : C.frPow(b, -m),
        why: L('Baza este puterea a ' + n + '-a a lui $' + b.tex() + '$, deci $\\left(' + b.tex() + '^{' + n + '}\\right)^{' + ex.tex() + '}=' + b.tex() + '^{' + (s * m) + '}$',
          'Основание — ' + n + '-я степень числа $' + b.tex() + '$, значит $\\left(' + b.tex() + '^{' + n + '}\\right)^{' + ex.tex() + '}=' + b.tex() + '^{' + (s * m) + '}$',
          'The base is the ' + n + 'th power of $' + b.tex() + '$, so $\\left(' + b.tex() + '^{' + n + '}\\right)^{' + ex.tex() + '}=' + b.tex() + '^{' + (s * m) + '}$')
      };
    },
    intPow(r) {
      const base = r.pick([-5, -4, -3, -2, 2, 3, 4, 5, 6, 10]);
      const k = r.pick([-3, -2, -1, 2, 3, 4]);
      const bb = r.pick([new Fr(base), new Fr(base), new Fr(2, 3), new Fr(-3, 2), new Fr(1, 2), new Fr(3, 5)]);
      return { e: pow(K(bb), K(k)), v: C.frPow(bb, k), why: same('$a^{-k}=\\frac1{a^k}$') };
    },
    root(r) {
      const n = r.pick([2, 3, 3, 4]);
      let c = r.pick([new Fr(2), new Fr(3), new Fr(5), new Fr(2, 3), new Fr(3, 2), new Fr(1, 2), new Fr(4), new Fr(6)]);
      if (n === 3 && r.int(0, 1)) c = c.neg();
      const rad = C.frPow(c, n);
      return {
        e: sqrt(K(rad), n), v: c,
        why: L('$' + (n === 2 ? '\\sqrt{' : '\\sqrt[' + n + ']{') + rad.tex() + '}=\\sqrt[' + n + ']{(' + c.tex() + ')^{' + n + '}}=' + c.tex() + '$', '$' + (n === 2 ? '\\sqrt{' : '\\sqrt[' + n + ']{') + rad.tex() + '}=\\sqrt[' + n + ']{(' + c.tex() + ')^{' + n + '}}=' + c.tex() + '$', '$' + (n === 2 ? '\\sqrt{' : '\\sqrt[' + n + ']{') + rad.tex() + '}=\\sqrt[' + n + ']{(' + c.tex() + ')^{' + n + '}}=' + c.tex() + '$')
      };
    },
    logPow(r) {
      const b = r.pick([new Fr(2), new Fr(3), new Fr(5), new Fr(7), new Fr(10), new Fr(1, 2), new Fr(1, 3), new Fr(1, 5)]);
      const k = r.pick([-3, -2, -1, 2, 3, 4]);
      const arg = C.frPow(b, k);
      return { e: log(b, K(arg)), v: new Fr(k), why: same('$\\log_a a^k=k$') };
    },
    logRoot(r) {
      const b = r.pick([new Fr(2), new Fr(3), new Fr(5)]);
      const m = r.pick([2, 3]), k = r.pick([1, 2, 3, 5]);
      return { e: log(b, sqrt(K(C.frPow(b, k)), m)), v: new Fr(k, m), why: same('$\\log_a\\sqrt[m]{a^k}=\\frac km$') };
    },
    logSumSimple(r) {
      const b = r.pick([new Fr(2), new Fr(3), new Fr(5)]);
      const k = r.int(1, 3);
      const p = r.pick([2, 3, 5]);
      const q = C.frPow(b, k).div(p);
      if (q.d !== 1 || q.n < 1) return TERMS.logPow(r);
      const sgn = r.int(0, 1);
      return sgn ? { e: sub(log(b, K(C.frPow(b, k + 1).mul(p).div(b).mul(1))), log(b, K(p))), v: new Fr(k), why: same('$\\log_a x-\\log_a y=\\log_a\\frac xy$') }
        : { e: add(log(b, K(p)), log(b, K(q.n))), v: new Fr(k), why: same('$\\log_a x+\\log_a y=\\log_a(xy)$') };
    },
    logInvSimple(r) {
      const b = r.pick([2, 3, 5, 7]), k = r.pick([-2, -1, 1, 2]), t = r.pick([2, 3, 5]);
      const p = k > 0 ? t * Math.pow(b, k) : t, q = k > 0 ? t : t * Math.pow(b, -k);
      return { e: add(log(new Fr(b), K(p)), log(new Fr(1, b), K(q))), v: new Fr(k), why: same('$\\log_{1/a}y=-\\log_a y$') };
    },
    expLog(r) {
      // основание степени — степень основания логарифма: (b^m)^{log_b c} = c^m, напр. 4^{log_2 7} = 49
      const b = r.pick([2, 3, 5]), m = r.pick([1, 2, 2, 3]);
      const c = r.pick(m === 3 ? [3, 5, 7] : m === 2 ? [3, 5, 7, 9, 11] : [4, 7, 9, 11, 13]);
      const base = Math.pow(b, m), val = Math.pow(c, m);
      if (m === 1) return { e: pow(K(b), log(new Fr(b), K(c))), v: new Fr(c), why: same('$a^{\\log_a c}=c$') };
      return { e: pow(K(base), log(new Fr(b), K(c))), v: new Fr(val),
        why: same('$' + base + '^{\\log_{' + b + '}' + c + '}=(' + b + '^{' + m + '})^{\\log_{' + b + '}' + c + '}=(' + b + '^{\\log_{' + b + '}' + c + '})^{' + m + '}=' + c + '^{' + m + '}=' + val + '$') };
    }
  };

  /* ---------- слагаемые уровня реального экзамена ---------- */
  const Ex = G.Ex, neg = G.neg;
  const mixedEx = f => { const w = Math.floor(f.n / f.d), rn = f.n - w * f.d; return rn === 0 ? K(f) : Ex(w + '\\frac{' + rn + '}{' + f.d + '}', () => f.num(), 2); };
  const LL = (s) => L(s, s, s);

  /* (189/4)^{1/4} · (7/12)^{-0,25} = 3: два основания, одинаковый показатель с противоположными знаками */
  TERMS.fracProd = r => {
    const t = r.pick([2, 3, 5]), n = r.pick([2, 3, 4]);
    const y = r.pick([new Fr(7, 12), new Fr(5, 6), new Fr(2, 9), new Fr(3, 8), new Fr(4, 7), new Fr(5, 8), new Fr(3, 10), new Fr(7, 4), new Fr(9, 14)]);
    if (Math.pow(t, n) > 100) return TERMS.fracProd(r);
    const x = y.mul(new Fr(Math.pow(t, n)));
    const ex = new Fr(1, n), swap = r.int(0, 1);
    const A = pow(K(x), expEx(ex)), B = pow(K(y), expEx(ex.neg()));
    return {
      e: swap ? mul(B, A) : mul(A, B), v: new Fr(t),
      why: LL('$a^{p}\\cdot b^{-p}=\\left(\\frac ab\\right)^{p}$: $\\frac{' + x.tex() + '}{' + y.tex() + '}=' + Math.pow(t, n) + '=' + t + '^{' + n + '}$, ' + '$(' + t + '^{' + n + '})^{' + ex.tex() + '}=' + t + '$')
    };
  };

  /* корень из корня и степень той же базы: \sqrt[3]{\sqrt{81}}·9^{1/6} = 3 */
  TERMS.rootProd = r => {
    const c = r.pick([2, 3, 5]), q = r.pick([3, 4, 6]), s = r.pick([2, 3]);
    const u = r.int(1, q - 1), w = r.pick([q - u, 2 * q - u]);
    const inner = r.int(0, 1);
    const A = inner && q >= 4 && q % 2 === 0 ? sqrt(sqrt(K(Math.pow(c, u)), q / 2), 2) : sqrt(K(Math.pow(c, u)), q);
    const B = pow(K(Math.pow(c, s)), expEx(new Fr(w, q * s)));
    const val = (u + w) / q;
    return {
      e: mul(A, B), v: new Fr(Math.pow(c, val)),
      why: LL('Приводим к одному основанию $' + c + '$: $' + c + '^{' + new Fr(u, q).tex() + '}\\cdot ' + c + '^{' + new Fr(w, q).tex() + '}=' + c + '^{' + val + '}$')
    };
  };

  /* (0,0081)^{1/4}, 0,125^{-1/3}: десятичные основания */
  TERMS.decPow = (r, minN, maxC) => {
    const c = r.pick([2, 3, 4, 5, 6, 7, 8, 9].filter(x => x <= (maxC || 9))), n = r.pick([2, 3, 4].filter(x => x >= (minN || 2))), m = n === 2 ? 1 : r.pick([1, 1, 2]), s = r.pick([1, -1]);
    const b = c / 10, base = Math.pow(c, n) / Math.pow(10, n);
    const ex = new Fr(s * m, n), val = C.frPow(new Fr(c, 10), s * m);
    return {
      e: pow(K(+base.toFixed(n)), expEx(ex)), v: val,
      why: LL('$' + String(+base.toFixed(n)).replace('.', '{,}') + '=(' + String(b).replace('.', '{,}') + ')^{' + n + '}$, поэтому $\\left((' + String(b).replace('.', '{,}') + ')^{' + n + '}\\right)^{' + ex.tex() + '}=' + val.tex() + '$')
    };
  };

  /* смешанное число в дробной степени: (3 3/8)^{-1/3}, (1 3/7)^{-1} */
  TERMS.mixPow = (r, lim) => {
    const r0 = r.pick([new Fr(3, 2), new Fr(4, 3), new Fr(5, 3), new Fr(5, 4), new Fr(7, 4), new Fr(7, 5), new Fr(8, 5), new Fr(10, 7), new Fr(7, 3), new Fr(9, 5)]);
    let n = r.pick([1, 2, 2, 3, 4]);
    while (Math.pow(r0.n, n) > (lim || 400)) n--;
    const m = r.pick([1, 1, 2]), s = r.pick([1, -1]);
    const base = C.frPow(r0, n), ex = new Fr(s * m, n);
    const val = C.frPow(r0, s * m);
    if (n === 1 && ex.n > 0) return TERMS.mixPow(r, lim);
    if (ex.d === 1 && n > 1) return TERMS.mixPow(r, lim);
    return {
      e: pow(mixedEx(base), n === 1 ? K(s * m) : expEx(ex)), v: val,
      why: LL('$' + base.tex() + '=\\left(' + r0.tex() + '\\right)^{' + n + '}$, значит $\\left(\\left(' + r0.tex() + '\\right)^{' + n + '}\\right)^{' + ex.tex() + '}=\\left(' + r0.tex() + '\\right)^{' + (s * m) + '}=' + val.tex() + '$')
    };
  };

  /* log_{√2} 4, log_{25} √5·…: основание или аргумент — рациональные степени одного числа */
  TERMS.logRad = r => {
    const b = r.pick([2, 3, 5, 7]);
    const al = r.pick([new Fr(1, 2), new Fr(1, 3), new Fr(2), new Fr(3)]);
    const be = r.pick([new Fr(1), new Fr(2), new Fr(3), new Fr(-1), new Fr(-2), new Fr(1, 2), new Fr(2, 3), new Fr(3, 2), new Fr(1, 3)]);
    const baseE = al.d === 1 ? K(Math.pow(b, al.n)) : sqrt(K(b), al.d);
    let argE;
    if (be.d === 1) argE = K(C.frPow(new Fr(b), be.n));
    else argE = sqrt(K(Math.pow(b, be.n)), be.d);
    if (be.d !== 1 && be.n > 3) return TERMS.logRad(r);
    const v = be.div(al);
    if (Math.abs(v.num()) > 12 || v.eq(1) || v.eq(-1)) return TERMS.logRad(r);
    return {
      e: log(al.d === 1 ? new Fr(Math.pow(b, al.n)) : baseE, argE), v,
      why: LL('$\\log_{a^{\\alpha}}a^{\\beta}=\\frac{\\beta}{\\alpha}$: основание $' + b + '^{' + al.tex() + '}$, аргумент $' + b + '^{' + be.tex() + '}$, ответ $\\frac{' + be.tex() + '}{' + al.tex() + '}=' + v.tex() + '$')
    };
  };

  /* 2^{-log_4 9} = 1/3, 5^{2 log_{25} 7}... */
  TERMS.expLogMix = r => {
    const b = r.pick([2, 3, 5]), k = r.pick([2, 3]), c = r.pick([2, 3, 5, 7]), s = r.pick([-2, -1, 1, 2]);
    const d = Math.pow(c, k);
    if (Math.pow(b, k) > 130 || c === b) return TERMS.expLogMix(r);
    const lg = log(new Fr(Math.pow(b, k)), K(d));
    const ex = s === 1 ? lg : s === -1 ? neg(lg) : mul(K(s), lg);
    return {
      e: pow(K(b), ex), v: C.frPow(new Fr(c), s),
      why: LL('$\\log_{' + Math.pow(b, k) + '}' + d + '=\\frac1{' + k + '}\\log_{' + b + '}' + d + '$, поэтому $' + b + '^{' + (s === 1 ? '' : s + '\\cdot ') + '\\log_{' + Math.pow(b, k) + '}' + d + '}=' + d + '^{' + new Fr(s, k).tex() + '}=' + C.frPow(new Fr(c), s).tex() + '$')
    };
  };

  /* ---------- сложные корни и степени (уровень «Экзамен») ---------- */
  const isNth = (x, n) => { const t = Math.round(Math.pow(x, 1 / n)); return Math.pow(t, n) === x; };

  /* ∛12·∛18 = 6;  ∛54 : ∛2 = 3;  √8·√18 = 12 */
  TERMS.radMul = r => {
    for (let tries = 0; tries < 60; tries++) {
      const n = r.pick([2, 2, 3]), t = n === 2 ? r.int(3, 12) : r.int(2, 6), N = Math.pow(t, n);
      if (r.int(0, 1)) {
        const ds = []; for (let d = 2; d < N; d++) if (N % d === 0 && !isNth(d, n) && !isNth(N / d, n)) ds.push(d);
        if (!ds.length) continue;
        const x = r.pick(ds), y = N / x;
        return { e: mul(sqrt(K(x), n), sqrt(K(y), n)), v: new Fr(t),
          why: LL('$\\sqrt[' + n + ']{a}\\cdot\\sqrt[' + n + ']{b}=\\sqrt[' + n + ']{ab}$: $\\sqrt[' + n + ']{' + x + '\\cdot ' + y + '}=\\sqrt[' + n + ']{' + N + '}=' + t + '$') };
      }
      const y = r.pick([2, 3, 5, 6, 7, 10]), x = y * N;
      if (x > 3000 || isNth(y, n)) continue;
      return { e: div(sqrt(K(x), n), sqrt(K(y), n)), v: new Fr(t),
        why: LL('$\\dfrac{\\sqrt[' + n + ']{a}}{\\sqrt[' + n + ']{b}}=\\sqrt[' + n + ']{\\frac ab}$: $\\sqrt[' + n + ']{\\frac{' + x + '}{' + y + '}}=\\sqrt[' + n + ']{' + N + '}=' + t + '$') };
    }
    return TERMS.rootProd(r);
  };

  /* √(7+4√3)+√(7−4√3) = 4 : выделение полного квадрата под корнем */
  TERMS.denest = r => {
    for (let tries = 0; tries < 60; tries++) {
      const s = r.pick([2, 3, 4]), n = r.pick([2, 3, 5, 6, 7]);
      if (n >= s * s) continue;
      const m = s * s, p = m + n, co = 2 * s;
      const A = sqrt(add(K(p), mul(K(co), sqrt(K(n)))), 2), B = sqrt(sub(K(p), mul(K(co), sqrt(K(n)))), 2);
      const sq = '$' + p + '+' + co + '\\sqrt{' + n + '}=(' + s + '+\\sqrt{' + n + '})^2$, $' + p + '-' + co + '\\sqrt{' + n + '}=(' + s + '-\\sqrt{' + n + '})^2$';
      if (r.int(0, 1)) return { e: add(A, B), v: new Fr(2 * s), why: LL(sq + '; сумма $(' + s + '+\\sqrt{' + n + '})+(' + s + '-\\sqrt{' + n + '})=' + (2 * s) + '$') };
      return { e: mul(A, B), v: new Fr(m - n), why: LL(sq + '; произведение $(' + s + '^2-' + n + ')=' + (m - n) + '$') };
    }
    return TERMS.radMul(r);
  };

  /* 8^{5/3}·4^{-3/2}·…: степени двойки/тройки/пятёрки с разными основаниями и дробными показателями */
  TERMS.primePows = r => {
    for (let tries = 0; tries < 100; tries++) {
      const c = r.pick([2, 2, 3, 5]);
      const ss = [2, 3, 4, 5, 6].filter(s => Math.pow(c, s) <= 130);
      const s1 = r.pick(ss), s2 = r.pick(ss), E = r.pick([-3, -2, -1, 1, 2, 3, 4]);
      const e1 = r.pick([new Fr(1, 2), new Fr(1, 3), new Fr(2, 3), new Fr(3, 2), new Fr(1, 4), new Fr(3, 4), new Fr(5, 6), new Fr(-1, 2), new Fr(-1, 3), new Fr(-2, 3), new Fr(-3, 2), new Fr(-3, 4), new Fr(-5, 6)]);
      const x1 = e1.mul(new Fr(s1)), e2 = new Fr(E).sub(x1).div(new Fr(s2));
      if (s1 === s2 || e1.d === 1 || e2.d === 1 || e2.d > 6 || Math.abs(e2.n) > 7 || x1.d === 1) continue;
      const A = pow(K(Math.pow(c, s1)), expEx(e1)), B = pow(K(Math.pow(c, s2)), expEx(e2));
      return { e: mul(A, B), v: C.frPow(new Fr(c), E),
        why: LL('Приводим к основанию $' + c + '$: $(' + c + '^{' + s1 + '})^{' + e1.tex() + '}=' + c + '^{' + x1.tex() + '}$, $(' + c + '^{' + s2 + '})^{' + e2.tex() + '}=' + c + '^{' + new Fr(E).sub(x1).tex() + '}$; сумма показателей $' + E + '$, ответ $' + C.frPow(new Fr(c), E).tex() + '$') };
    }
    return TERMS.rootProd(r);
  };

  /* ---------- логарифмы, которые считаются только после объединения: log_6 12 + log_6 3 = 2 ---------- */
  const isPowOf = (n, b) => { let v = n; if (v < 1) return false; while (v > 1 && v % b === 0) v /= b; return v === 1; };
  const goodArg = (f, b) => (f.d === 1 ? f.n > 1 && !isPowOf(f.n, b) : f.n > 0 && f.n <= 60 && f.d <= 60 && !(f.n === 1 && isPowOf(f.d, b)) && !(f.d === 1));
  const divisors = n => { const a = []; for (let d = 2; d < n; d++) if (n % d === 0) a.push(d); return a; };
  const lg = (b, f) => log(new Fr(b), K(f));
  const logNote = (b, parts, k) => LL('Объединяем по свойствам логарифмов: ' + parts + ' $=\\log_{' + b + '}' + Math.pow(b, k) + '=\\log_{' + b + '}' + b + '^{' + k + '}=' + k + '$');

  TERMS.logSum = r => {
    for (let tries = 0; tries < 60; tries++) {
      const b = r.pick([2, 3, 5, 6, 6, 7, 10]), k = r.pick([2, 2, 3]), T = Math.pow(b, k);
      const form = r.pick(['sum', 'sum', 'diff', 'three']);
      if (form === 'sum') {
        const ds = divisors(T).filter(d => goodArg(new Fr(d), b) && goodArg(new Fr(T / d), b));
        let x, y;
        if (ds.length) { x = r.pick(ds); y = new Fr(T / x); }
        else { x = r.int(2, 40); y = new Fr(T, x); if (!goodArg(new Fr(x), b) || !goodArg(y, b)) continue; }
        const xf = new Fr(x);
        return { e: add(lg(b, xf), lg(b, y)), v: new Fr(k), why: logNote(b, '$\\log_{' + b + '}' + x + '+\\log_{' + b + '}' + y.tex() + '=\\log_{' + b + '}(' + x + '\\cdot' + y.tex() + ')$', k) };
      }
      if (form === 'diff') {
        const y = r.int(2, 12), x = T * y;
        if (x > 2500 || !goodArg(new Fr(y), b)) continue;
        return { e: sub(lg(b, new Fr(x)), lg(b, new Fr(y))), v: new Fr(k), why: logNote(b, '$\\log_{' + b + '}' + x + '-\\log_{' + b + '}' + y + '=\\log_{' + b + '}\\frac{' + x + '}{' + y + '}$', k) };
      }
      const z = r.int(2, 9); if (!goodArg(new Fr(z), b)) continue;
      const tt = z * T, ds = divisors(tt).filter(d => goodArg(new Fr(d), b) && goodArg(new Fr(tt / d), b));
      if (tt > 3000 || !ds.length) continue;
      const x = r.pick(ds), y = tt / x;
      return { e: sub(add(lg(b, new Fr(x)), lg(b, new Fr(y))), lg(b, new Fr(z))), v: new Fr(k), why: logNote(b, '$\\log_{' + b + '}' + x + '+\\log_{' + b + '}' + y + '-\\log_{' + b + '}' + z + '=\\log_{' + b + '}\\frac{' + x + '\\cdot' + y + '}{' + z + '}$', k) };
    }
    return TERMS.logDec(r);
  };

  /* смешанные основания: log_{36} 16 + log_6 9, log_6 12 + log_{1/6} 4 ... */
  TERMS.logInv = r => {
    for (let tries = 0; tries < 60; tries++) {
      const b = r.pick([2, 3, 5, 6, 6, 7, 10]), k = r.pick([2, 2, 3]), T = Math.pow(b, k);
      const form = r.pick(['sq', 'inv1', 'inv2']);
      if (form === 'sq') {
        if (b !== 6) continue; // основание b² = 36, не больше
        const ds = divisors(T).filter(d => goodArg(new Fr(d), b) && goodArg(new Fr(T / d), b) && d <= 12);
        if (!ds.length) continue;
        const m = r.pick(ds), y = T / m;
        return { e: add(log(new Fr(b * b), K(m * m)), lg(b, new Fr(y))), v: new Fr(k),
          why: LL('$\\log_{' + (b * b) + '}' + (m * m) + '=\\log_{' + b + '^2}' + m + '^2=\\log_{' + b + '}' + m + '$, затем $\\log_{' + b + '}' + m + '+\\log_{' + b + '}' + y + '=\\log_{' + b + '}' + T + '=' + k + '$') };
      }
      if (form === 'inv1') { // log_b x + log_{1/b} y = log_b (x/y)
        const y = r.int(2, 12); if (!goodArg(new Fr(y), b)) continue;
        const x = y * T; if (x > 2500) continue;
        return { e: add(lg(b, new Fr(x)), log(new Fr(1, b), K(y))), v: new Fr(k),
          why: LL('$\\log_{1/' + b + '}' + y + '=-\\log_{' + b + '}' + y + '$, поэтому $\\log_{' + b + '}' + x + '-\\log_{' + b + '}' + y + '=\\log_{' + b + '}\\frac{' + x + '}{' + y + '}=\\log_{' + b + '}' + T + '=' + k + '$') };
      }
      const ds = divisors(T).filter(d => goodArg(new Fr(d), b) && goodArg(new Fr(T / d), b));
      if (!ds.length) continue;
      const x = r.pick(ds), y = T / x; // log_b x − log_{1/b} y = log_b (xy)
      return { e: sub(lg(b, new Fr(x)), log(new Fr(1, b), K(y))), v: new Fr(k),
        why: LL('$-\\log_{1/' + b + '}' + y + '=\\log_{' + b + '}' + y + '$, поэтому $\\log_{' + b + '}' + x + '+\\log_{' + b + '}' + y + '=\\log_{' + b + '}' + T + '=' + k + '$') };
    }
    return TERMS.logDec(r);
  };

  /* log_3 54 − log_{1/3} 0,5 = 3;  log_7 2 + log_{1/7} 98 = −2 */
  TERMS.logDec = r => {
    const b = r.pick([2, 3, 5, 6, 7]);
    const k = r.pick([-3, -2, 2, 3]);
    const minus = r.int(0, 1);
    let p, q, e;
    if (minus) { // log_b p − log_{1/b} q = log_b (p q), p q = b^k, k>0
      const kk = Math.abs(k); const qd = r.pick([0.5, 0.25, 0.2, 0.1]); p = Math.round(Math.pow(b, kk) / qd);
      if (isPowOf(p, b)) return TERMS.logDec(r);
      e = sub(log(new Fr(b), K(p)), log(new Fr(1, b), K(qd)));
      return { e, v: new Fr(kk), why: LL('$\\log_{1/' + b + '}x=-\\log_{' + b + '}x$, поэтому выражение равно $\\log_{' + b + '}(' + p + '\\cdot ' + String(qd).replace('.', '{,}') + ')=\\log_{' + b + '}' + Math.pow(b, kk) + '=' + kk + '$') };
    }
    const kk = -Math.abs(k); p = r.pick([2, 3, 5, 6].filter(x => x !== b)); q = p * Math.pow(b, -kk);
    e = add(log(new Fr(b), K(p)), log(new Fr(1, b), K(q)));
    return { e, v: new Fr(kk), why: LL('$\\log_{' + b + '}' + p + '+\\log_{1/' + b + '}' + q + '=\\log_{' + b + '}\\frac{' + p + '}{' + q + '}=\\log_{' + b + '}' + b + '^{' + kk + '}=' + kk + '$') };
  };

  const reasons = (list) => list.map(t => t.why);
  function build(r, kinds, combo, pre) {
    const parts = pre || kinds.map(k => TERMS[k](r));
    let e, v;
    if (parts.length === 1) { e = parts[0].e; v = parts[0].v; }
    else if (combo === '*') { e = mul(parts[0].e, parts[1].e); v = parts[0].v.mul(parts[1].v); }
    else if (combo === '-') { e = sub(parts[0].e, parts[1].e); v = parts[0].v.sub(parts[1].v); }
    else { e = add(parts[0].e, parts[1].e); v = parts[0].v.add(parts[1].v); }
    const sol = parts.map((t, i) => L(
      'Termenul ' + (i + 1) + ': ' + t.why.ro + ' $=' + t.v.tex() + '$.',
      'Слагаемое ' + (i + 1) + ': ' + t.why.ru + ' $=' + t.v.tex() + '$.',
      'Term ' + (i + 1) + ': ' + t.why.en + ' $=' + t.v.tex() + '$.'));
    const combos = parts.length === 1 ? '' : (combo === '*' ? '\\cdot ' : combo === '-' ? '-' : '+');
    sol.push(parts.length === 1 ? L('Răspuns: $' + v.tex() + '$.', 'Ответ: $' + v.tex() + '$.', 'Answer: $' + v.tex() + '$.')
      : L('Calculăm: $' + parts[0].v.tex() + combos + (parts[1].v.n < 0 ? '(' + parts[1].v.tex() + ')' : parts[1].v.tex()) + '=' + v.tex() + '$.',
        'Вычисляем: $' + parts[0].v.tex() + combos + (parts[1].v.n < 0 ? '(' + parts[1].v.tex() + ')' : parts[1].v.tex()) + '=' + v.tex() + '$.',
        'Compute: $' + parts[0].v.tex() + combos + (parts[1].v.n < 0 ? '(' + parts[1].v.tex() + ')' : parts[1].v.tex()) + '=' + v.tex() + '$.'));
    return {
      sig: kinds.join('+') + combo + e.t,
      text: join(COMPUTE, same('$' + e.t + '$.')),
      fields: [{ label: L('Răspuns:', 'Ответ:', 'Answer:'), type: 'num', ans: v }],
      hint: L('Scrieți fiecare termen ca o putere sau logaritm simplu și folosiți proprietățile.',
        'Представьте каждое слагаемое в виде простой степени или логарифма и примените свойства.',
        'Write each term as a simple power or logarithm and use the properties.'),
      sol,
      barem: [
        { pts: 3, t: L('Aplicarea proprietăților puterilor, radicalilor, logaritmilor', 'Применение свойств степеней, корней, логарифмов', 'Applying the properties of powers, roots, logarithms') },
        { pts: 1, t: L('Calcule intermediare', 'Промежуточные вычисления', 'Intermediate calculations') },
        { pts: 1, t: L('Valoarea finală', 'Итоговое значение', 'Final value') }
      ],
      selfTest() { return Math.abs(e.f(0) - v.num()) < 1e-9 ? true : 'value ' + e.f(0) + ' vs ' + v.num(); }
    };
  }

  /* логарифм, где основание и аргумент записаны по-разному и их нужно привести к одному числу:
     log_{1/3} ∜81 = −1, log_{√2} ∛(1/16) ..., log_{1/9} ∛3. Хотя бы одно из двух — корень, другое — 1/a, a² или 1/a². */
  TERMS.logMix = r => {
    const a = r.pick([2, 3, 5, 7]);
    const bases = [[new Fr(-1), new Fr(1, a)], [new Fr(-2), new Fr(1, a * a)], [new Fr(2), new Fr(a * a)], [new Fr(1, 2), null], [new Fr(1, 3), null]];
    const opts = [];
    bases.forEach(([al, bf]) => {
      const baseRoot = bf === null;
      // аргумент-корень: ⁿ√(a^p)
      [2, 3, 4].forEach(n => [1, 2, 3, 4, 5, 6].forEach(pp => { if (!baseRoot && Math.pow(a, pp) <= 150 && pp >= n) opts.push({ al, bf, form: 'root', n, pp, be: new Fr(pp, n) }); }));
      // аргумент-степень: a^m или 1/a^m — только если основание — корень
      if (baseRoot) [-3, -2, -1, 2, 3, 4].forEach(m => { if (Math.pow(a, Math.abs(m)) <= 150) opts.push({ al, bf, form: 'pow', m, be: new Fr(m) }); });
    });
    const good = opts.filter(o => { const v = o.be.div(o.al); return v.d === 1 && Math.abs(v.n) >= 1 && Math.abs(v.n) <= 8; });
    const o = r.pick(good);
    const baseArg = o.bf ? o.bf : sqrt(K(a), o.al.d);
    const argE = o.form === 'root' ? sqrt(K(Math.pow(a, o.pp)), o.n) : K(C.frPow(new Fr(a), o.m));
    const v = o.be.div(o.al);
    return { e: log(baseArg, argE), v,
      why: LL('Приводим основание и аргумент к степеням числа $' + a + '$: основание $' + a + '^{' + o.al.tex() + '}$, аргумент $' + a + '^{' + o.be.tex() + '}$, поэтому $\\log_{a^{\\alpha}}a^{\\beta}=\\frac{\\beta}{\\alpha}=' + v.tex() + '$') };
  };

  /* ---------- «Экзамен»: подгонка под банк 22–26 ----------
     Что реально встречается в задании 1 (20 вариантов): 1–2 слагаемых, числа маленькие (основания логарифмов ≤ 10,
     аргументы ≤ ~150), ответ почти всегда целый. По слагаемым: степень целого числа с дробным показателем (27^{-2/3}, 32^{3/5},
     16^{0,75}, 9^{-0,5}) и степень дроби ((27/125)^{-1/3}, (4/25)^{1,5}) — большинство; корень из разности (∛(34/125 − 2));
     логарифмы с объединением и сменой основания (log_3 54 − log_{1/3} 0,5, log_{∛5} 25, 2^{-log_4 9}); десятичное
     основание (0,0081; 0,125) и смешанное число (1 3/7; −2 10/27) — всего по 2 из 20, поэтому их не пихаем в каждое задание.
     Типы: (а) степень/корень/логарифм + число-дробь, подобранное под целый ответ (27^{-2/3} − 10/9, 0,2 + ∛(34/125 − 2));
     (б) степень + логарифм (16^{0,75} + log_2 (1/32)); (в) редко пара «десятичное + смешанное»; (г) одно составное выражение. */

  /* целое основание с дробным показателем: 27^{-2/3} = 1/9, 32^{3/5} = 8, 16^{0,75} = 8, 9^{-0,5} = 1/3 */
  TERMS.baseFrac = r => {
    const opts = [];
    [[2, [2, 3, 4, 5, 6, 7]], [3, [2, 3, 4]], [5, [2, 3]], [7, [2]]].forEach(([a, ks]) => ks.forEach(k => {
      [new Fr(1, 2), new Fr(-1, 2), new Fr(3, 2), new Fr(-3, 2), new Fr(1, 3), new Fr(-1, 3), new Fr(2, 3), new Fr(-2, 3), new Fr(4, 3), new Fr(1, 4), new Fr(-1, 4),
        new Fr(3, 4), new Fr(-3, 4), new Fr(2, 5), new Fr(-2, 5), new Fr(3, 5), new Fr(-3, 5), new Fr(1, 5), new Fr(-1, 5)].forEach(e => {
        const x = e.mul(new Fr(k));
        if (x.d !== 1 || Math.abs(x.n) > 4 || x.n === 0) return;
        if (e.n === 1 && e.d !== 1 && e.n > 0 && Math.abs(x.n) === 1) return; // 9^{1/2}, 27^{1/3}: слишком просто
        const val = C.frPow(new Fr(a), x.n);
        if (val.d > 100 || val.n > 100) return;
        opts.push({ a, k, e, x: x.n, val });
      });
    }));
    const o = r.pick(opts);
    return { e: pow(K(Math.pow(o.a, o.k)), expEx(o.e)), v: o.val,
      why: LL('$' + Math.pow(o.a, o.k) + '=' + o.a + '^{' + o.k + '}$, поэтому $(' + o.a + '^{' + o.k + '})^{' + o.e.tex() + '}=' + o.a + '^{' + o.x + '}=' + o.val.tex() + '$') };
  };

  /* корень из разности: ∛(34/125 − 2) = ∛(−216/125) = −6/5 */
  TERMS.rootSub = r => {
    const n = r.pick([2, 3, 3]);
    const cs = [new Fr(2, 3), new Fr(3, 2), new Fr(4, 5), new Fr(5, 4), new Fr(6, 5), new Fr(3, 4), new Fr(1, 2), new Fr(5, 3), new Fr(4, 3), new Fr(2, 5), new Fr(3, 5), new Fr(5, 2)];
    const c0 = r.pick(cs), neg = n === 3 && r.int(0, 1) === 1, c = neg ? c0.neg() : c0, R = C.frPow(c, n), m = r.int(1, 3), X = R.add(new Fr(m));
    if (X.n <= 0 || X.d > 125 || X.n > 150) return TERMS.rootSub(r);
    const rt = '\\sqrt' + (n === 2 ? '{' : '[' + n + ']{');
    return { e: sqrt(sub(K(X), K(m)), n), v: c,
      why: LL('Сначала вычитаем под корнем: $' + X.tex() + '-' + m + '=' + R.tex() + '$, затем $' + rt + R.tex() + '}=' + c.tex() + '$') };
  };

  /* десятичное основание и смешанное число бывают, но редко и поменьше */
  TERMS.decPow3 = r => TERMS.decPow(r, 3, 6);
  TERMS.mixPowE = r => TERMS.mixPow(r, 130);
  const SINGLE = ['fracProd', 'rootProd', 'logDec', 'logSum', 'logSum', 'logInv', 'logInv', 'primePows', 'expLogMix', 'logMix'];
  const CONST_KINDS = ['baseFrac', 'baseFrac', 'baseFrac', 'powFrac', 'powFrac', 'rootSub', 'rootSub', 'logRoot', 'decPow3', 'mixPowE'];
  const bigNum = s => (s.replace(/\d+\{,\}\d+/g, '').replace(/\\sqrt\[\d+\]/g, '').match(/\d+/g) || []).some(x => +x > 150);
  /* положительный «единичный» показатель у дроби — это просто корень, (1/64)^{1/3}: слишком просто рядом с числом */
  const TRIVIAL = /\\left\(\\frac\{\d+\}\{\d+\}\\right\)\^\{(\\frac\{1\}\{\d\}|0\{,\}(5|25))\}/;
  const cEx = f => ([2, 4, 5, 10].includes(f.d) ? K(f.num()) : K(f));

  /* слагаемое + обычное число (дробь или десятичная), подобранное под целый ответ */
  function withConst(r, k, needFrac) {
    const A = TERMS[k](r), T = r.int(-3, 4), form = r.int(0, 1);
    const c = form === 1 ? A.v.add(new Fr(T)) : new Fr(T).sub(A.v);
    if (c.n === 0 || c.d > 10 || Math.abs(c.n) > 30 || (needFrac && c.d === 1)) return null;
    const num = { e: cEx(c.n < 0 ? c.neg() : c), v: c.n < 0 ? c.neg() : c, why: LL('Это число уже вычислено') };
    if (form === 0) return c.n > 0 ? build(r, [k, 'num'], '+', [A, num]) : build(r, [k, 'num'], '-', [A, num]);
    return c.n > 0 ? build(r, ['num', k], '-', [num, A]) : null;
  }
  /* два слагаемых; типы выбираем один раз до отбора, иначе отбор по целой сумме сдвигает доли */
  function twoKinds(r, A, B) {
    const k1 = r.pick(A), k2 = r.pick(B);
    return k1 === k2 ? twoKinds(r, A, B) : (r.int(0, 1) ? [k1, k2] : [k2, k1]);
  }
  function examProblem(r) {
    const frac = r.int(0, 14) === 0; // дробный ответ — редко (в банке 1 из 20)
    const t = r.int(0, 19);
    const ck = r.pick(CONST_KINDS), needFrac = r.int(0, 9) < 8;
    const pl = twoKinds(r, ['baseFrac', 'baseFrac', 'powFrac', 'rootSub'], ['logRoot', 'logMix', 'logRoot']);
    const md = twoKinds(r, ['decPow3', 'mixPowE'], ['decPow3', 'mixPowE', 'expLogMix']);
    const sk = r.pick(SINGLE);
    for (let i = 0; i < 3000; i++) {
      const p = t < 5 ? withConst(r, ck, needFrac) : t < 10 ? build(r, pl, r.pick(['+', '-'])) : t < 12 ? build(r, md, r.pick(['+', '-'])) : build(r, [sk], '+');
      if (!p || bigNum(p.sig) || (t < 10 && TRIVIAL.test(p.sig))) continue;
      const a = p.fields[0].ans;
      if (!(a.d === 1 && Math.abs(a.n) <= 10) && !(frac && a.d <= 3 && Math.abs(a.n) <= 10)) continue;
      return p;
    }
    return build(r, ['logSum'], '+');
  }

  const th = (h, p) => ({ h, p });
  C.registerTopic({
    id: 'powers-roots-logs', n: 1,
    title: L('Puteri, radicali, logaritmi', 'Степени, корни, логарифмы', 'Powers, roots, logarithms'),
    max: 5,
    families: [
      { id: 'pr-single', lvl: 1, exam: false, gen: r => build(r, [r.pick(['powFrac', 'intPow', 'root', 'logPow', 'logRoot'])], '+') },
      { id: 'pr-two', lvl: 2, exam: false, gen: r => { const a = r.pick(['powFrac', 'intPow', 'root']), b = r.pick(['intPow', 'root', 'logPow', 'logRoot']); return build(r, [a, b], r.pick(['+', '-', '*'])); } },
      { id: 'pr-mid', lvl: 2, exam: false, gen: r => build(r, [r.pick(['fracProd', 'rootProd', 'decPow', 'mixPow', 'logRad', 'logDec', 'expLogMix', 'logSum', 'logSum', 'logInv', 'expLog'])], '+') },
      { id: 'pr-exam', lvl: 3, exam: true, gen: examProblem }
    ],
    theory: [
      th(L('1. Puteri', '1. Степени', '1. Powers'), L('$a^{-n}=\\frac1{a^n}$, $\\ a^{m/n}=\\sqrt[n]{a^m}$, $\\ (a^m)^n=a^{mn}$, $\\ a^m a^n=a^{m+n}$.', '$a^{-n}=\\frac1{a^n}$, $\\ a^{m/n}=\\sqrt[n]{a^m}$, $\\ (a^m)^n=a^{mn}$, $\\ a^m a^n=a^{m+n}$.', '$a^{-n}=\\frac1{a^n}$, $\\ a^{m/n}=\\sqrt[n]{a^m}$, $\\ (a^m)^n=a^{mn}$, $\\ a^m a^n=a^{m+n}$.')),
      th(L('2. Radicali', '2. Корни', '2. Roots'), L('$\\sqrt[3]{-8}=-2$ (rădăcină de ordin impar există pentru orice număr). $\\sqrt{a^2}=|a|$. $\\sqrt[n]{a}\\cdot\\sqrt[n]{b}=\\sqrt[n]{ab}$.', '$\\sqrt[3]{-8}=-2$ (корень нечётной степени существует для любого числа). $\\sqrt{a^2}=|a|$. $\\sqrt[n]{a}\\cdot\\sqrt[n]{b}=\\sqrt[n]{ab}$.', '$\\sqrt[3]{-8}=-2$ (an odd root exists for every number). $\\sqrt{a^2}=|a|$. $\\sqrt[n]{a}\\cdot\\sqrt[n]{b}=\\sqrt[n]{ab}$.')),
      th(L('3. Logaritmi', '3. Логарифмы', '3. Logarithms'), L('$\\log_a a^k=k$, $\\ a^{\\log_a c}=c$, $\\ \\log_a x+\\log_a y=\\log_a(xy)$, $\\ \\log_{1/a}x=-\\log_a x$, $\\ \\log_{a^k}x=\\frac1k\\log_a x$.', '$\\log_a a^k=k$, $\\ a^{\\log_a c}=c$, $\\ \\log_a x+\\log_a y=\\log_a(xy)$, $\\ \\log_{1/a}x=-\\log_a x$, $\\ \\log_{a^k}x=\\frac1k\\log_a x$.', '$\\log_a a^k=k$, $\\ a^{\\log_a c}=c$, $\\ \\log_a x+\\log_a y=\\log_a(xy)$, $\\ \\log_{1/a}x=-\\log_a x$, $\\ \\log_{a^k}x=\\frac1k\\log_a x$.'))
    ],
    example: {
      src: L('Examen 2025, sesiunea de bază, item 1 (5 p.)', 'Экзамен 2025, основная сессия, задание 1 (5 б.)', 'Exam 2025, main session, item 1 (5 pts)'),
      text: join(COMPUTE, same('$\\left(\\frac{4}{25}\\right)^{1{,}5}\\cdot(-5)^3$.')),
      steps: [
        { pts: 1, t: same('$\\frac4{25}=\\left(\\frac25\\right)^2$') },
        { pts: 2, t: same('$\\left(\\left(\\frac25\\right)^2\\right)^{1{,}5}=\\left(\\frac25\\right)^3=\\frac{8}{125}$') },
        { pts: 1, t: same('$(-5)^3=-125$') },
        { pts: 1, t: same('$\\frac{8}{125}\\cdot(-125)=-8$') }
      ],
      answer: '$-8$'
    }
  });
})();
