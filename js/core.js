/* Examen Mate 12 — ядро: RNG с seed, точные дроби, комплексные числа, разбор и проверка ответов, реестр тем.
   Не зависит от DOM, поэтому работает и в браузере, и в Node (tests/run-qa.js). */
(function (root) {
  'use strict';

  /* ---------- RNG с seed (один код варианта -> одни и те же задания) ---------- */
  function hashSeed(str) {
    let h = 1779033703 ^ str.length;
    for (let i = 0; i < str.length; i++) {
      h = Math.imul(h ^ str.charCodeAt(i), 3432918353);
      h = (h << 13) | (h >>> 19);
    }
    h = Math.imul(h ^ (h >>> 16), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    return (h ^= h >>> 16) >>> 0;
  }
  class RNG {
    constructor(seed) { this.s = hashSeed(String(seed)) || 1; }
    next() {
      let t = (this.s = (this.s + 0x6D2B79F5) | 0);
      t = Math.imul(t ^ (t >>> 15), 1 | t);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    }
    int(a, b) { return a + Math.floor(this.next() * (b - a + 1)); }
    pick(arr) { return arr[this.int(0, arr.length - 1)]; }
    nz(a, b) { let v = 0; while (v === 0) v = this.int(a, b); return v; }
  }
  const CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  function randomCode(len) {
    let s = '';
    for (let i = 0; i < (len || 6); i++) s += CODE_ALPHABET[Math.floor(Math.random() * CODE_ALPHABET.length)];
    return s;
  }

  /* ---------- Точные дроби ---------- */
  const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) { const t = a % b; a = b; b = t; } return a; };
  class Fr {
    constructor(n, d) {
      d = d === undefined ? 1 : d;
      if (d < 0) { n = -n; d = -d; }
      const g = gcd(n, d) || 1;
      this.n = n / g; this.d = d / g;
    }
    add(o) { o = F(o); return new Fr(this.n * o.d + o.n * this.d, this.d * o.d); }
    sub(o) { o = F(o); return new Fr(this.n * o.d - o.n * this.d, this.d * o.d); }
    mul(o) { o = F(o); return new Fr(this.n * o.n, this.d * o.d); }
    div(o) { o = F(o); return new Fr(this.n * o.d, this.d * o.n); }
    neg() { return new Fr(-this.n, this.d); }
    num() { return this.n / this.d; }
    cmp(o) { o = F(o); return Math.sign(this.n * o.d - o.n * this.d); }
    eq(o) { return this.cmp(o) === 0; }
    isInt() { return this.d === 1; }
    tex() { return this.d === 1 ? String(this.n) : (this.n < 0 ? '-' : '') + '\\frac{' + Math.abs(this.n) + '}{' + this.d + '}'; }
    txt() { return this.d === 1 ? String(this.n) : this.n + '/' + this.d; }
  }
  const F = x => (x instanceof Fr ? x : new Fr(x, 1));
  function frPow(b, e) {
    b = F(b);
    let r = new Fr(1, 1);
    for (let i = 0; i < Math.abs(e); i++) r = r.mul(b);
    return e < 0 ? new Fr(1, 1).div(r) : r;
  }

  /* ---------- Иррациональные и «произвольные» числовые ответы ---------- */
  class R { constructor(v, tex, txt) { this.v = v; this.tex_ = tex; this.txt_ = txt; } num() { return this.v; } tex() { return this.tex_; } txt() { return this.txt_; } }
  const aNum = a => (typeof a === 'number' ? a : a.num());
  const aTex = a => (typeof a === 'number' ? String(a) : a.tex());
  const aTxt = a => (typeof a === 'number' ? String(a) : a.txt());

  /* ---------- Комплексные числа с точными дробями ---------- */
  class Cx {
    constructor(re, im) { this.re = F(re === undefined ? 0 : re); this.im = F(im === undefined ? 0 : im); }
    add(o) { o = CX(o); return new Cx(this.re.add(o.re), this.im.add(o.im)); }
    sub(o) { o = CX(o); return new Cx(this.re.sub(o.re), this.im.sub(o.im)); }
    mul(o) { o = CX(o); return new Cx(this.re.mul(o.re).sub(this.im.mul(o.im)), this.re.mul(o.im).add(this.im.mul(o.re))); }
    conj() { return new Cx(this.re, this.im.neg()); }
    neg() { return new Cx(this.re.neg(), this.im.neg()); }
    abs2() { return this.re.mul(this.re).add(this.im.mul(this.im)); }
    div(o) { o = CX(o); const d = o.abs2(); const n = this.mul(o.conj()); return new Cx(n.re.div(d), n.im.div(d)); }
    pow(k) { let r = new Cx(1, 0); for (let i = 0; i < k; i++) r = r.mul(this); return r; }
    eq(o) { o = CX(o); return this.re.eq(o.re) && this.im.eq(o.im); }
    nums() { return [this.re.num(), this.im.num()]; }
    num() { return this.nums(); }
    tex() { return cxFmt(this, true); }
    txt() { return cxFmt(this, false); }
  }
  const CX = x => (x instanceof Cx ? x : new Cx(x, 0));
  function cxFmt(z, tex) {
    const f = q => (tex ? q.tex() : q.txt());
    const im = z.im, re = z.re;
    const imAbs = new Fr(Math.abs(im.n), im.d);
    let imS = imAbs.eq(1) ? 'i' : (imAbs.d === 1 ? imAbs.n + 'i' : (tex ? imAbs.tex() + 'i' : '(' + imAbs.txt() + ')i'));
    if (im.n === 0) return f(re);
    if (re.n === 0) return (im.n < 0 ? '-' : '') + imS;
    return f(re) + (im.n < 0 ? '-' : '+') + imS;
  }
  const cOf = a => (a instanceof Cx ? a.nums() : [a.re, a.im]);

  /* ---------- Многоязычный текст ---------- */
  const LANGS = ['ro', 'ru', 'en'];
  const L = (ro, ru, en) => ({ ro, ru, en });

  /* ---------- Множества-объединения промежутков ----------
     интервал: { lo, hi, lc, hc }, lo/hi — Fr либо ±Infinity (или числа) */
  const iv = (lo, hi, lc, hc) => ({ lo, hi, lc: !!lc, hc: !!hc });
  const endNum = v => (typeof v === 'number' ? v : v.num());
  const endTex = v => (v === Infinity ? '+\\infty' : v === -Infinity ? '-\\infty' : aTex(v));
  const endTxt = v => (v === Infinity ? '∞' : v === -Infinity ? '-∞' : aTxt(v));
  const setNum = s => s.map(i => ({ lo: endNum(i.lo), hi: endNum(i.hi), lc: i.lc, hc: i.hc }));
  const EPS = 1e-9;
  const near = (a, b) => a === b || Math.abs(a - b) <= EPS * Math.max(1, Math.abs(a), Math.abs(b));

  /* нормализация: убрать пустые, отсортировать, склеить касающиеся промежутки */
  function normSet(s) {
    const a = s.map(i => ({ lo: i.lo, hi: i.hi, lc: i.lc && isFinite(i.lo), hc: i.hc && isFinite(i.hi) }))
      .filter(i => i.lo < i.hi || (near(i.lo, i.hi) && i.lc && i.hc))
      .sort((x, y) => x.lo - y.lo || (y.lc ? 1 : 0) - (x.lc ? 1 : 0));
    const out = [];
    for (const i of a) {
      const p = out[out.length - 1];
      if (p && (i.lo < p.hi || (near(i.lo, p.hi) && (p.hc || i.lc)))) {
        if (i.hi > p.hi || (near(i.hi, p.hi) && i.hc)) { p.hi = i.hi; p.hc = i.hc; }
      } else out.push({ lo: i.lo, hi: i.hi, lc: i.lc, hc: i.hc });
    }
    return out;
  }
  /* для отображения: числовое объединение с красивыми концами (концы остаются Fr/R) */
  function normDisplay(s) {
    const a = s.filter(i => endNum(i.lo) < endNum(i.hi) || (near(endNum(i.lo), endNum(i.hi)) && i.lc && i.hc))
      .sort((x, y) => endNum(x.lo) - endNum(y.lo) || (y.lc ? 1 : 0) - (x.lc ? 1 : 0));
    const out = [];
    for (const i of a) {
      const p = out[out.length - 1];
      if (p && (endNum(i.lo) < endNum(p.hi) || (near(endNum(i.lo), endNum(p.hi)) && (p.hc || i.lc)))) {
        if (endNum(i.hi) > endNum(p.hi) || (near(endNum(i.hi), endNum(p.hi)) && i.hc)) { p.hi = i.hi; p.hc = i.hc; }
      } else out.push({ lo: i.lo, hi: i.hi, lc: i.lc, hc: i.hc });
    }
    return out;
  }
  const isPoint = i => near(endNum(i.lo), endNum(i.hi)) && i.lc && i.hc;
  const setTex = s => {
    s = normDisplay(s);
    if (!s.length) return '\\varnothing';
    return s.map(i => (isPoint(i) ? '\\{' + endTex(i.lo) + '\\}' : (i.lc ? '[' : '(') + endTex(i.lo) + ';' + endTex(i.hi) + (i.hc ? ']' : ')'))).join('\\cup ');
  };
  const setTxt = s => {
    s = normDisplay(s);
    if (!s.length) return '∅';
    return s.map(i => (isPoint(i) ? '{' + endTxt(i.lo) + '}' : (i.lc ? '[' : '(') + endTxt(i.lo) + ';' + endTxt(i.hi) + (i.hc ? ']' : ')'))).join('∪');
  };
  function sameSet(a, b) {
    a = normSet(a); b = normSet(b);
    if (a.length !== b.length) return false;
    return a.every((x, k) => near(x.lo, b[k].lo) && near(x.hi, b[k].hi) && x.lc === b[k].lc && x.hc === b[k].hc);
  }
  function inSet(s, x) {
    return setNum(s).some(i => (x > i.lo && x < i.hi) || (i.lc && near(x, i.lo)) || (i.hc && near(x, i.hi)));
  }

  /* ---------- Универсальный разбор выражений ввода ученика (без eval) ----------
     A — арифметика (вещественная или комплексная), consts — доступные имена (i, x). */
  function normExpr(s) {
    return String(s)
      .replace(/[−–—]/g, '-').replace(/[×·∙⋅]/g, '*').replace(/÷/g, '/')
      .replace(/√/g, 'sqrt').replace(/π/g, 'pi').replace(/∞/g, 'inf')
      .replace(/,/g, '.').replace(/\s+/g, '').toLowerCase();
  }
  const REAL = {
    from: v => v, add: (a, b) => a + b, sub: (a, b) => a - b, mul: (a, b) => a * b, div: (a, b) => a / b,
    neg: a => -a, pow: (a, k) => Math.pow(a, k), sqrt: a => { if (a < 0) throw new Error('syntax'); return Math.sqrt(a); },
    ok: a => !Number.isNaN(a), toReal: a => a,
    fn: (nm, a) => ({ sin: Math.sin, cos: Math.cos, tan: Math.tan, tg: Math.tan, ctg: x => 1 / Math.tan(x), cot: x => 1 / Math.tan(x), ln: x => (x > 0 ? Math.log(x) : NaN), exp: Math.exp, abs: Math.abs })[nm](a)
  };
  const CPLX = {
    from: v => [v, 0], add: (a, b) => [a[0] + b[0], a[1] + b[1]], sub: (a, b) => [a[0] - b[0], a[1] - b[1]],
    mul: (a, b) => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]],
    div: (a, b) => { const d = b[0] * b[0] + b[1] * b[1]; if (!d) throw new Error('syntax'); return [(a[0] * b[0] + a[1] * b[1]) / d, (a[1] * b[0] - a[0] * b[1]) / d]; },
    neg: a => [-a[0], -a[1]],
    pow: (a, k) => { if (!Number.isInteger(k) || k < 0 || k > 4000) throw new Error('syntax'); let r = [1, 0], b = a; let e = k; while (e > 0) { if (e & 1) r = CPLX.mul(r, b); b = CPLX.mul(b, b); e >>= 1; } return r; },
    sqrt: a => { if (a[1] !== 0 || a[0] < 0) throw new Error('syntax'); return [Math.sqrt(a[0]), 0]; },
    ok: a => !Number.isNaN(a[0]) && !Number.isNaN(a[1]), toReal: a => a[0]
  };
  function parseGeneric(raw, A, consts) {
    const s = normExpr(raw);
    let p = 0;
    const fail = () => { throw new Error('syntax'); };
    const peek = () => s[p];
    const startsAtom = () => {
      const c = peek();
      if (c === undefined) return false;
      if (A.fn && /^(sin|cos|tan|tg|ctg|cot|ln|exp|abs)\(/.test(s.slice(p))) return true;
      return c === '(' || /[0-9.]/.test(c) || s.startsWith('sqrt', p) || s.startsWith('pi', p) || s.startsWith('inf', p) || c === 'e' ||
        (consts.i && c === 'i' && !s.startsWith('inf', p)) || (consts.x !== undefined && c === 'x');
    };
    function expr() {
      let v = term();
      while (peek() === '+' || peek() === '-') { const o = s[p++]; const t = term(); v = o === '+' ? A.add(v, t) : A.sub(v, t); }
      return v;
    }
    function term() {
      let v = unary();
      for (;;) {
        const c = peek();
        if (c === '*') { p++; v = A.mul(v, unary()); }
        else if (c === '/') { p++; v = A.div(v, unary()); }
        else if (startsAtom()) v = A.mul(v, power());
        else return v;
      }
    }
    function unary() {
      if (peek() === '-') { p++; return A.neg(unary()); }
      if (peek() === '+') { p++; return unary(); }
      return power();
    }
    function power() {
      const b = atom();
      if (peek() === '^') {
        p++;
        let neg = false;
        if (peek() === '-') { p++; neg = true; } else if (peek() === '+') p++;
        const e = A.toReal(atom());
        return A.pow(b, neg ? -e : e);
      }
      return b;
    }
    function atom() {
      const c = peek();
      if (c === undefined) fail();
      if (c === '(') { p++; const v = expr(); if (peek() !== ')') fail(); p++; return v; }
      if (s.startsWith('sqrt', p)) { p += 4; return A.sqrt(peek() === '(' ? atom() : A.from(numberTok())); }
      if (A.fn) { const m = /^(sin|cos|tan|tg|ctg|cot|ln|exp|abs)\(/.exec(s.slice(p)); if (m) { p += m[1].length; return A.fn(m[1], atom()); } }
      if (s.startsWith('pi', p)) { p += 2; return A.from(Math.PI); }
      if (s.startsWith('inf', p)) { p += 3; return A.from(Infinity); }
      if (consts.i && c === 'i') { p++; return [0, 1]; }
      if (consts.x !== undefined && c === 'x') { p++; return A.from(consts.x); }
      if (c === 'e') { p++; return A.from(Math.E); }
      return A.from(numberTok());
    }
    function numberTok() {
      const m = /^\d*\.?\d+(?:e[+-]?\d+)?|^\d+\.?/.exec(s.slice(p));
      if (!m) fail();
      p += m[0].length;
      return parseFloat(m[0]);
    }
    if (!s.length) fail();
    const v = expr();
    if (p !== s.length || !A.ok(v)) fail();
    return v;
  }
  const parseExpr = raw => parseGeneric(raw, REAL, {});
  const parseCplx = raw => parseGeneric(raw, CPLX, { i: true });
  const parsePolyAt = (raw, x) => parseGeneric(raw, REAL, { x });

  /* список чисел: {a; b}, a; b  или a, b */
  function splitList(raw) {
    let s = String(raw).replace(/\s+/g, '').replace(/^x=|^x∈/i, '');
    const m = /^\{(.*)\}$/.exec(s);
    if (m) s = m[1];
    if (!s.length) throw new Error('empty');
    if (/^(∅|\\varnothing|empty|нет|fara)$/i.test(s)) return { empty: true };
    return { semi: s.includes(';') ? s.split(';').filter(t => t.length) : null, whole: s };
  }
  /* список вариантов трактовки: «;» — разделитель; иначе запятая бывает и десятичной, и разделителем */
  function parseListCandidates(raw, parseOne) {
    const l = splitList(raw);
    if (l.empty) return [[]];
    if (l.semi) return [l.semi.map(parseOne)];
    const out = [];
    try { out.push([parseOne(l.whole)]); } catch (e) { /* не одно число */ }
    if (/,/.test(l.whole)) { try { out.push(l.whole.split(',').map(parseOne)); } catch (e) { /* нет */ } }
    if (!out.length) throw new Error('syntax');
    return out;
  }
  const parseNumsAll = raw => parseListCandidates(raw, parseExpr);
  const parseCplxAll = raw => parseListCandidates(raw, parseCplx);
  const parseNums = raw => parseNumsAll(raw)[0];
  const uniqSorted = arr => {
    const a = arr.slice().sort((x, y) => x - y), o = [];
    a.forEach(v => { if (!o.length || !near(o[o.length - 1], v)) o.push(v); });
    return o;
  };
  const uniqC = arr => {
    const a = arr.slice().sort((x, y) => x[0] - y[0] || x[1] - y[1]), o = [];
    a.forEach(v => { const l = o[o.length - 1]; if (!l || !(near(l[0], v[0]) && near(l[1], v[1]))) o.push(v); });
    return o;
  };

  /* объединение промежутков: (0;1/3]∪[1;4/3), (-inf;2), {3}, ∅ */
  function parseSet(raw) {
    const s0 = String(raw).replace(/\s+/g, '');
    if (!s0.length) throw new Error('empty');
    if (/^(∅|\\varnothing|empty|нет|fara|нет решений)$/i.test(s0)) return [];
    const parts = s0.replace(/sqrt/gi, '√').replace(/inf/gi, '∞').replace(/pi/gi, 'π').split(/[∪Uu]|\\cup/).filter(x => x.length);
    const out = [];
    for (const part of parts) {
      const o = part[0], c = part[part.length - 1];
      if (o === '{' && c === '}') {
        part.slice(1, -1).split(/[;]/).forEach(t => { const v = parseExpr(t); out.push({ lo: v, hi: v, lc: true, hc: true }); });
        continue;
      }
      if (!'(['.includes(o) || !')]'.includes(c)) throw new Error('syntax');
      const inner = part.slice(1, -1);
      let ends;
      if (inner.includes(';')) ends = inner.split(';');
      else ends = inner.split(',');
      if (ends.length !== 2) throw new Error('syntax');
      out.push({ lo: parseExpr(ends[0]), hi: parseExpr(ends[1]), lc: o === '[', hc: c === ']' });
    }
    return out;
  }

  const POLY_PTS = [-3.3, -1.7, -0.6, 0.4, 1.3, 2.2, 3.9];
  /* проверка одного поля: type: num | nums | cplx | cplxs | set | poly | choice */
  function checkField(f, raw) {
    try {
      if (f.type === 'set') return { ok: sameSet(parseSet(raw), setNum(f.ans)) };
      if (f.type === 'nums') {
        const exp = uniqSorted(f.ans.map(aNum));
        return { ok: parseNumsAll(raw).some(c => { const got = uniqSorted(c); return got.length === exp.length && got.every((v, k) => Math.abs(v - exp[k]) <= 1e-6 * Math.max(1, Math.abs(exp[k]))); }) };
      }
      if (f.type === 'cplx') {
        const g = parseCplx(raw), e = cOf(f.ans);
        return { ok: Math.abs(g[0] - e[0]) <= 1e-6 * Math.max(1, Math.abs(e[0])) && Math.abs(g[1] - e[1]) <= 1e-6 * Math.max(1, Math.abs(e[1])) };
      }
      if (f.type === 'cplxs') {
        const exp = uniqC(f.ans.map(cOf));
        return { ok: parseCplxAll(raw).some(c => { const got = uniqC(c); return got.length === exp.length && got.every((v, k) => Math.abs(v[0] - exp[k][0]) < 1e-6 && Math.abs(v[1] - exp[k][1]) < 1e-6); }) };
      }
      if (f.type === 'poly') {
        const rawP = String(raw).replace(/^\s*(y|f\s*\(\s*x\s*\)|F\s*\(\s*x\s*\))\s*=/i, '');
        const ok = (f.pts || POLY_PTS).every(x => { const g = parsePolyAt(rawP, x), e = f.fn(x); return Math.abs(g - e) <= 1e-6 * Math.max(1, Math.abs(e)); });
        return { ok };
      }
      if (f.type === 'choice') return String(raw) === '' ? { ok: false, err: 'empty' } : { ok: String(raw) === String(f.ans) };
      const v = parseExpr(raw);
      const a = aNum(f.ans);
      return { ok: Math.abs(v - a) <= 1e-6 * Math.max(1, Math.abs(a)) };
    } catch (e) {
      return { ok: false, err: e.message === 'empty' ? 'empty' : 'syntax' };
    }
  }
  function fieldAnsTxt(f) {
    if (f.txt) return f.txt;
    if (f.type === 'set') return setTxt(f.ans);
    if (f.type === 'nums') return f.ans.length ? f.ans.map(aTxt).join('; ') : '∅';
    if (f.type === 'cplx') return f.ans.txt();
    if (f.type === 'cplxs') return f.ans.map(z => z.txt()).join('; ');
    if (f.type === 'poly') return f.ansTxt;
    if (f.type === 'choice') return String(f.ans);
    return aTxt(f.ans);
  }
  function fieldAnsTex(f) {
    if (f.tex) return f.tex;
    if (f.type === 'set') return setTex(f.ans);
    if (f.type === 'nums') return f.ans.length ? '\\{' + f.ans.map(aTex).join(';\\ ') + '\\}' : '\\varnothing';
    if (f.type === 'cplx') return f.ans.tex();
    if (f.type === 'cplxs') return f.ans.map(z => z.tex()).join(';\\ ');
    if (f.type === 'poly') return f.ansTex;
    if (f.type === 'choice') return String(f.ans);
    return aTex(f.ans);
  }

  /* ---------- Реестр тем ---------- */
  const TOPICS = {};
  function registerTopic(t) { TOPICS[t.id] = t; }

  function makeProblem(topic, family, rng) {
    const p = family.gen(rng);
    p.fid = family.id; p.lvl = family.lvl;
    return p;
  }
  /* n-я задача варианта: code + уровень (1..3 или 'exam') */
  function nthProblem(topic, code, n, lvl) {
    const rng = new RNG(topic.id + ':' + code + ':' + n + ':' + lvl);
    let fams = topic.families;
    if (lvl === 'exam') fams = fams.filter(f => f.exam);
    else if (lvl) fams = fams.filter(f => f.lvl === lvl);
    const f = fams[rng.int(0, fams.length - 1)];
    return makeProblem(topic, f, rng);
  }

  const Core = {
    RNG, hashSeed, randomCode, Fr, F, frPow, R, Cx, CX, aNum, aTex, aTxt, cOf, LANGS, L,
    iv, setTex, setTxt, setNum, normSet, normDisplay, sameSet, inSet, near,
    parseExpr, parseCplx, parsePolyAt, parseNums, parseSet, checkField, fieldAnsTxt, fieldAnsTex,
    TOPICS, registerTopic, makeProblem, nthProblem
  };
  root.Core = Core;
  if (typeof module !== 'undefined' && module.exports) module.exports = Core;
})(typeof window !== 'undefined' ? window : globalThis);
