/* Помощники для генераторов задач: конструктор выражений (LaTeX + вычисление из одного описания),
   построитель множеств-решений, поиск корней для тестов, работа с многочленами. */
(function (root) {
  'use strict';
  const C = typeof module !== 'undefined' && module.exports ? require('./core.js') : root.Core;
  const { Fr, F, iv } = C;

  /* ---------- Конструктор выражений ----------
     Ex = { t: LaTeX, f: x => число, p: приоритет (1 сумма/знак, 2 произведение, 3 степень, 3.5 дробь, 4 атом) } */
  const Ex = (t, f, p) => ({ t, f, p: p === undefined ? 4 : p });
  const wrap = (e, min) => (e.p < min ? '\\left(' + e.t + '\\right)' : e.t);
  const decTex = v => String(v).replace('.', '{,}');
  function K(v) {
    if (v instanceof Fr) {
      if (v.d === 1) return Ex(v.n < 0 ? '-' + (-v.n) : String(v.n), () => v.num(), v.n < 0 ? 1 : 4);
      return Ex(v.tex(), () => v.num(), v.n < 0 ? 1 : 3.5);
    }
    return Ex(v < 0 ? '-' + decTex(-v) : decTex(v), () => v, v < 0 ? 1 : 4);
  }
  const E = v => (v && v.t !== undefined && v.f ? v : K(v));
  const X = Ex('x', x => x, 4);
  const add = (a, b) => { a = E(a); b = E(b); return Ex(a.t + (b.t[0] === '-' ? b.t : '+' + b.t), x => a.f(x) + b.f(x), 1); };
  const sub = (a, b) => { a = E(a); b = E(b); return Ex(a.t + '-' + wrap(b, 2), x => a.f(x) - b.f(x), 1); };
  const neg = a => { a = E(a); return Ex('-' + wrap(a, 2), x => -a.f(x), 1); };
  const IMPL = /^(x|\\left|\\sqrt|\\log|\\ln|\\sin|\\cos|\\tan|\\cot)/;
  const mul = (a, b) => {
    a = E(a); b = E(b);
    const sep = /^-?[\d{},]+$/.test(a.t) && IMPL.test(b.t) ? '' : '\\cdot ';
    return Ex(wrap(a, 2) + sep + wrap(b, 2), x => a.f(x) * b.f(x), 2);
  };
  const div = (a, b) => { a = E(a); b = E(b); return Ex('\\frac{' + a.t + '}{' + b.t + '}', x => a.f(x) / b.f(x), 3.5); };
  const pow = (a, e) => { a = E(a); e = E(e); return Ex(wrap(a, 4) + '^{' + e.t + '}', x => Math.pow(a.f(x), e.f(x)), 3); };
  const sqrt = (a, n) => {
    a = E(a); n = n || 2;
    const f = x => { const v = a.f(x); if (n % 2 === 1) return v < 0 ? -Math.pow(-v, 1 / n) : Math.pow(v, 1 / n); return v < 0 ? NaN : Math.pow(v, 1 / n); };
    return Ex((n === 2 ? '\\sqrt{' : '\\sqrt[' + n + ']{') + a.t + '}', f, 4);
  };
  const abs = a => { a = E(a); return Ex('\\left|' + a.t + '\\right|', x => Math.abs(a.f(x)), 4); };
  const bnum = b => (b instanceof Fr ? b.num() : typeof b === 'number' ? b : b.f(0));
  const btex = b => (b instanceof Fr ? b.tex() : typeof b === 'number' ? decTex(b) : b.t);
  const fun = (name, g) => a => { a = E(a); const arg = a.p >= 4 && a.t.length <= 3 && a.t[0] !== '-' ? a.t : '\\left(' + a.t + '\\right)'; return Ex('\\' + name + (arg[0] === '\\' ? '' : ' ') + arg, x => g(a.f(x)), 3); };
  const sin = fun('sin', Math.sin), cos = fun('cos', Math.cos), tg = fun('tan', Math.tan), ctg = fun('cot', v => 1 / Math.tan(v));
  const ln = fun('ln', Math.log);
  const log = (b, a) => {
    a = E(a);
    const arg = a.p >= 4 && a.t.length <= 3 && a.t[0] !== '-' ? ' ' + a.t : '\\left(' + a.t + '\\right)';
    const bn = bnum(b);
    return Ex('\\log_{' + btex(b) + '}' + arg, x => Math.log(a.f(x)) / Math.log(bn), 3);
  };
  const REL = { '<': '<', '<=': '\\le ', '>': '>', '>=': '\\ge ', '=': '=' };
  const FLIP = { '<': '>', '<=': '>=', '>': '<', '>=': '<=', '=': '=' };
  const rel = (a, op, b) => E(a).t + REL[op] + E(b).t;
  /* сравнение с допуском: на границе «нестрогое» верно, «строгое» неверно */
  function cmp(op, u, v, eps) {
    if (Number.isNaN(u) || Number.isNaN(v) || !isFinite(u) || !isFinite(v)) return false;
    eps = eps || 0;
    if (op === '<') return u < v - eps;
    if (op === '<=') return u <= v + eps;
    if (op === '>') return u > v + eps;
    if (op === '>=') return u >= v - eps;
    return Math.abs(u - v) <= eps;
  }

  /* ---------- Множество решений по предикату и списку критических точек ---------- */
  function buildSet(pred, breaks) {
    const pts = [];
    breaks.forEach(b => { b = F(b); if (!pts.some(p => p.eq(b))) pts.push(b); });
    pts.sort((a, b) => a.cmp(b));
    const segs = [];
    if (!pts.length) return pred(0, 0) ? [iv(-Infinity, Infinity, false, false)] : [];
    const n = pts.length;
    for (let i = 0; i <= n; i++) {
      const lo = i === 0 ? -Infinity : pts[i - 1], hi = i === n ? Infinity : pts[i];
      const mid = i === 0 ? pts[0].num() - 1.37 : i === n ? pts[n - 1].num() + 1.37 : (pts[i - 1].num() + pts[i].num()) / 2;
      if (pred(mid, 0)) segs.push(iv(lo, hi, false, false));
      if (i < n && pred(pts[i].num(), 1e-9)) segs.push(iv(pts[i], pts[i], true, true));
    }
    return C.normDisplay(segs);
  }

  /* ---------- Поиск корней уравнения res(x)=0 (для тестов) ---------- */
  function scanRoots(res, lo, hi, step) {
    step = step || 0.01;
    const N = Math.max(1, Math.round((hi - lo) / step)), h = (hi - lo) / N, xs = [], ys = [];
    for (let i = 0; i <= N; i++) { const x = i === N ? hi : lo + i * h; xs.push(x); ys.push(res(x)); }
    const roots = [];
    const addRoot = r => { if (!roots.some(q => Math.abs(q - r) < 1e-6)) roots.push(r); };
    for (let i = 0; i <= N; i++) {
      const y = ys[i];
      if (!isFinite(y)) continue;
      if (Math.abs(y) < 1e-12) { addRoot(xs[i]); continue; }
      if (i < N && isFinite(ys[i + 1]) && y * ys[i + 1] < 0) {
        let a = xs[i], b = xs[i + 1], fa = y;
        for (let k = 0; k < 80; k++) { const m = (a + b) / 2, fm = res(m); if (!isFinite(fm)) break; if (fa * fm <= 0) b = m; else { a = m; fa = fm; } }
        const r = (a + b) / 2;
        if (Math.abs(res(r)) < 1e-6) addRoot(r);
      }
      if (i > 0 && i < N && isFinite(ys[i - 1]) && isFinite(ys[i + 1]) && Math.abs(y) < Math.abs(ys[i - 1]) && Math.abs(y) <= Math.abs(ys[i + 1]) && Math.abs(y) < 1e-3) {
        let a = xs[i - 1], b = xs[i + 1];
        for (let k = 0; k < 100; k++) { const m1 = a + (b - a) / 3, m2 = b - (b - a) / 3; if (Math.abs(res(m1)) < Math.abs(res(m2))) b = m2; else a = m1; }
        const r = (a + b) / 2;
        if (Math.abs(res(r)) < 1e-9) addRoot(r);
      }
    }
    return roots.sort((p, q) => p - q);
  }

  /* ---------- Многочлены (коэффициенты от старшего к младшему, Fr) ---------- */
  const P = arr => arr.map(F);
  const polyEval = (c, x) => c.reduce((acc, a) => acc.mul(x).add(a), new Fr(0));
  const polyEvalNum = (c, x) => c.reduce((acc, a) => acc * x + F(a).num(), 0);
  function polyTex(c, v) {
    v = v || 'x';
    const n = c.length - 1;
    let s = '';
    c.forEach((a, i) => {
      a = F(a);
      if (a.n === 0) return;
      const e = n - i;
      const abs = new Fr(Math.abs(a.n), a.d);
      let body;
      const cf = abs.eq(1) && e > 0 ? '' : abs.tex();
      if (e === 0) body = abs.tex();
      else body = cf + v + (e > 1 ? '^{' + e + '}' : '');
      const sign = a.n < 0 ? '-' : '+';
      s += (s === '' ? (a.n < 0 ? '-' : '') : sign) + body;
    });
    return s || '0';
  }
  /* то же для ввода ученика (с ^ и *) */
  function polyTxt(c, v) {
    v = v || 'x';
    const n = c.length - 1;
    let s = '';
    c.forEach((a, i) => {
      a = F(a);
      if (a.n === 0) return;
      const e = n - i, abs = new Fr(Math.abs(a.n), a.d);
      const cf = abs.eq(1) && e > 0 ? '' : (abs.d === 1 ? String(abs.n) : '(' + abs.txt() + ')');
      const body = e === 0 ? (abs.d === 1 ? String(abs.n) : abs.txt()) : cf + (cf ? '*' : '') + v + (e > 1 ? '^' + e : '');
      s += (s === '' ? (a.n < 0 ? '-' : '') : (a.n < 0 ? '-' : '+')) + body;
    });
    return s || '0';
  }
  function synth(c, a) {
    a = F(a);
    const q = [];
    let carry = new Fr(0);
    c.forEach(co => { carry = carry.mul(a).add(co); q.push(carry); });
    const r = q.pop();
    return { q, r };
  }
  function polyFromRoots(roots, lead) {
    let c = [F(lead === undefined ? 1 : lead)];
    roots.forEach(r => {
      const nc = new Array(c.length + 1).fill(null).map(() => new Fr(0));
      c.forEach((co, i) => { nc[i] = nc[i].add(co); nc[i + 1] = nc[i + 1].sub(co.mul(r)); });
      c = nc;
    });
    return c;
  }
  const polyDeriv = c => { const n = c.length - 1; return c.slice(0, n).map((a, i) => F(a).mul(n - i)); };

  /* LaTeX -> запись для парсера ответов (для тестов: проверяем то, что видит ученик).
     Поддерживает \frac, \sqrt, \left/\right, \cdot, степени ^{..}, \bar{z} -> <w>, z -> <z>, a -> <a> */
  function texToTxt(tex, vars) {
    let s = String(tex).replace(/\\left|\\right/g, '').replace(/\\cdot ?/g, '*').replace(/\\dfrac/g, '\\frac');
    const grab = (str, i) => { // str[i] === '{' -> [content, indexAfter]
      let d = 0;
      for (let j = i; j < str.length; j++) { if (str[j] === '{') d++; else if (str[j] === '}') { d--; if (d === 0) return [str.slice(i + 1, j), j + 1]; } }
      throw new Error('unbalanced braces in ' + tex);
    };
    for (let guard = 0; guard < 200; guard++) {
      let i = s.indexOf('\\frac{');
      if (i >= 0) { const [a, j] = grab(s, i + 5), [b, k] = grab(s, j); s = s.slice(0, i) + '((' + a + ')/(' + b + '))' + s.slice(k); continue; }
      i = s.indexOf('\\sqrt{');
      if (i >= 0) { const [a, j] = grab(s, i + 5); s = s.slice(0, i) + 'sqrt(' + a + ')' + s.slice(j); continue; }
      i = s.indexOf('\\bar{z}');
      if (i >= 0) { s = s.slice(0, i) + '<w>' + s.slice(i + 7); continue; }
      i = s.indexOf('^{');
      if (i >= 0) { const [a, j] = grab(s, i + 1); s = s.slice(0, i) + '^(' + a + ')' + s.slice(j); continue; }
      break;
    }
    s = s.replace(/\{,\}/g, ',');
    (vars || []).forEach(v => { s = s.replace(new RegExp('(?<![<\\\\])' + v + '(?![>])', 'g'), '<' + v + '>'); });
    if (/[\\{}]/.test(s)) throw new Error('unconverted TeX: ' + s);
    return s;
  }

  /* тексты на трёх языках */
  const same = s => C.L(s, s, s);
  const join = (...parts) => C.L(parts.map(p => p.ro).join(''), parts.map(p => p.ru).join(''), parts.map(p => p.en).join(''));
  const SOLVE_R = C.L('Rezolvați în $\\mathbb{R}$ ecuația ', 'Решите на множестве $\\mathbb{R}$ уравнение ', 'Solve over $\\mathbb{R}$ the equation ');
  const SOLVE_I = C.L('Rezolvați în $\\mathbb{R}$ inecuația ', 'Решите на множестве $\\mathbb{R}$ неравенство ', 'Solve over $\\mathbb{R}$ the inequality ');
  const COMPUTE = C.L('Calculați valoarea expresiei: ', 'Вычислите значение выражения: ', 'Evaluate the expression: ');
  const pick1 = (r, arr) => arr[r.int(0, arr.length - 1)];
  /* дробь u/v несократимая из малых чисел */
  const smallFr = (r, maxN, maxD) => { for (;;) { const n = r.int(1, maxN), d = r.int(1, maxD); const f = new Fr(n, d); if (f.d === d && f.n === n) return f; } };

  /* ---------- точные ответы вида q·√m·π ---------- */
  function exactVal(q, m, pi) {
    q = F(q); m = m || 1;
    let s = 1, mm = m;
    for (let k = 2; k * k <= mm; k++) while (mm % (k * k) === 0) { mm /= k * k; s *= k; }
    q = q.mul(s);
    if (q.n === 0) return new Fr(0);
    if (mm === 1 && !pi) return q;
    const sign = q.n < 0 ? '-' : '', an = Math.abs(q.n), d = q.d;
    const body = (an === 1 ? '' : String(an)) + (mm > 1 ? '\\sqrt{' + mm + '}' : '') + (pi ? '\\pi' : '') || '1';
    const tex = sign + (d === 1 ? body : '\\frac{' + body + '}{' + d + '}');
    const parts = []; if (an !== 1) parts.push(String(an)); if (mm > 1) parts.push('√' + mm); if (pi) parts.push('π');
    const bt = parts.length ? parts.join('*') : '1';
    const txt = sign + (d === 1 ? bt : bt + '/' + d);
    return new C.R(q.num() * (mm > 1 ? Math.sqrt(mm) : 1) * (pi ? Math.PI : 1), tex, txt);
  }
  /* √(n/d) точно */
  const radical = f => { f = F(f); return exactVal(new Fr(1, f.d), f.n * f.d); };
  const isSquare = n => n >= 0 && Math.round(Math.sqrt(n)) ** 2 === n;
  /* безквадратная часть числа: sqfree(72) = 2 (72 = 36·2) */
  const sqfree = n => { n = Math.abs(Math.round(n)); let m = n; for (let k = 2; k * k <= m; k++) while (m % (k * k) === 0) m /= k * k; return m; };
  /* «красивый» корень из дроби: безквадратная часть n·d небольшая */
  const niceRad = f => { f = F(f); return sqfree(f.n * f.d) <= 70; };
  /* текст с единицами длины: {u} см, {u2} см², {u3} см³ */
  const UL = (ro, ru, en) => C.L(
    ro.replace(/\{u2\}/g, 'cm$^2$').replace(/\{u3\}/g, 'cm$^3$').replace(/\{u\}/g, 'cm'),
    ru.replace(/\{u2\}/g, 'см$^2$').replace(/\{u3\}/g, 'см$^3$').replace(/\{u\}/g, 'см'),
    en.replace(/\{u2\}/g, 'cm$^2$').replace(/\{u3\}/g, 'cm$^3$').replace(/\{u\}/g, 'cm'));

  /* ---------- численный анализ для независимой проверки ---------- */
  const numDeriv = (f, x, h) => { h = h || 1e-5; return (f(x + h) - f(x - h)) / (2 * h); };
  function simpson(f, a, b, n) {
    n = n || 4000; if (n % 2) n++;
    const h = (b - a) / n; let s = f(a) + f(b);
    for (let i = 1; i < n; i++) s += f(a + i * h) * (i % 2 ? 4 : 2);
    return s * h / 3;
  }
  /* двусторонний предел в точке x0 (оба значения должны совпасть) */
  const limitAt = (f, x0, h) => { h = h || 1e-4; const l = f(x0 - h), r = f(x0 + h); return Math.abs(l - r) < 1e-2 * Math.max(1, Math.abs(l)) ? (l + r) / 2 : NaN; };
  const limitInf = (f, sign) => f((sign || 1) * 1e8);

  const Gen = { numDeriv, simpson, limitAt, limitInf, exactVal, radical, isSquare, sqfree, niceRad, UL, texToTxt, same, join, SOLVE_R, SOLVE_I, COMPUTE, pick1, smallFr, Ex, E, K, X, add, sub, neg, mul, div, pow, sqrt, abs, sin, cos, tg, ctg, ln, log, REL, FLIP, rel, cmp, wrap, decTex,
    buildSet, scanRoots, P, polyEval, polyEvalNum, polyTex, polyTxt, synth, polyFromRoots, polyDeriv };
  C.gen = Gen;
  root.Gen = Gen;
  if (typeof module !== 'undefined' && module.exports) module.exports = Gen;
})(typeof window !== 'undefined' ? window : globalThis);
