/* Examen Mate 12 — ядро: RNG с seed, точные дроби, разбор и проверка ответов, реестр тем.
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

  /* ---------- Многоязычный текст ---------- */
  const LANGS = ['ro', 'ru', 'en'];
  const L = (ro, ru, en) => ({ ro, ru, en });

  /* ---------- Множества-объединения промежутков ----------
     интервал: { lo, hi, lc, hc }, lo/hi — Fr либо ±Infinity */
  const iv = (lo, hi, lc, hc) => ({ lo, hi, lc: !!lc, hc: !!hc });
  const endNum = v => (v instanceof Fr ? v.num() : v);
  const endTex = v => (v === Infinity ? '+\\infty' : v === -Infinity ? '-\\infty' : v.tex());
  const endTxt = v => (v === Infinity ? '∞' : v === -Infinity ? '-∞' : v.txt());
  const setTex = s => (s.length ? s.map(i => (i.lc ? '[' : '(') + endTex(i.lo) + ';' + endTex(i.hi) + (i.hc ? ']' : ')')).join('\\cup ') : '\\varnothing');
  const setTxt = s => (s.length ? s.map(i => (i.lc ? '[' : '(') + endTxt(i.lo) + ';' + endTxt(i.hi) + (i.hc ? ']' : ')')).join('∪') : '∅');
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
  function sameSet(a, b) {
    a = normSet(a); b = normSet(b);
    if (a.length !== b.length) return false;
    return a.every((x, k) => near(x.lo, b[k].lo) && near(x.hi, b[k].hi) && x.lc === b[k].lc && x.hc === b[k].hc);
  }
  function inSet(s, x) {
    return setNum(s).some(i => (x > i.lo && x < i.hi) || (i.lc && near(x, i.lo)) || (i.hc && near(x, i.hi)));
  }

  /* ---------- Разбор выражений ввода ученика (без eval) ---------- */
  function normExpr(s) {
    return String(s)
      .replace(/[−–—]/g, '-').replace(/[×·∙⋅]/g, '*').replace(/÷/g, '/')
      .replace(/√/g, 'sqrt').replace(/π/g, 'pi').replace(/∞/g, 'inf')
      .replace(/,/g, '.').replace(/\s+/g, '').toLowerCase();
  }
  function parseExpr(raw) {
    const s = normExpr(raw);
    let p = 0;
    const fail = () => { throw new Error('syntax'); };
    const peek = () => s[p];
    function expr() {
      let v = term();
      while (peek() === '+' || peek() === '-') { const o = s[p++]; const t = term(); v = o === '+' ? v + t : v - t; }
      return v;
    }
    function term() {
      let v = unary();
      for (;;) {
        const c = peek();
        if (c === '*') { p++; v *= unary(); }
        else if (c === '/') { p++; v /= unary(); }
        else if (c !== undefined && (c === '(' || /[0-9.]/.test(c) || s.startsWith('sqrt', p) || s.startsWith('pi', p) || s.startsWith('inf', p) || c === 'e')) v *= power();
        else return v;
      }
    }
    function unary() {
      if (peek() === '-') { p++; return -unary(); }
      if (peek() === '+') { p++; return unary(); }
      return power();
    }
    function power() {
      const b = atom();
      if (peek() === '^') { p++; const e = peek() === '-' ? (p++, -atom()) : atom(); return Math.pow(b, e); }
      return b;
    }
    function atom() {
      const c = peek();
      if (c === undefined) fail();
      if (c === '(') { p++; const v = expr(); if (peek() !== ')') fail(); p++; return v; }
      if (s.startsWith('sqrt', p)) {
        p += 4;
        const v = peek() === '(' ? atom() : numberTok();
        if (v < 0) fail();
        return Math.sqrt(v);
      }
      if (s.startsWith('pi', p)) { p += 2; return Math.PI; }
      if (s.startsWith('inf', p)) { p += 3; return Infinity; }
      if (c === 'e') { p++; return Math.E; }
      return numberTok();
    }
    function numberTok() {
      const m = /^\d*\.?\d+(?:e[+-]?\d+)?|^\d+\.?/.exec(s.slice(p));
      if (!m || /^e/.test(m[0])) fail();
      p += m[0].length;
      return parseFloat(m[0]);
    }
    if (!s.length) fail();
    const v = expr();
    if (p !== s.length || Number.isNaN(v)) fail();
    return v;
  }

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
      let inner = part.slice(1, -1), ends;
      if (inner.includes(';')) ends = inner.split(';');
      else { ends = inner.split(','); if (ends.length !== 2) throw new Error('syntax'); }
      if (ends.length !== 2) throw new Error('syntax');
      const lo = parseExpr(ends[0]), hi = parseExpr(ends[1]);
      out.push({ lo, hi, lc: o === '[', hc: c === ']' });
    }
    return out;
  }

  /* проверка одного поля: { type:'num'|'set', ans } */
  function checkField(f, raw) {
    try {
      if (f.type === 'set') {
        return { ok: sameSet(parseSet(raw), setNum(f.ans)) };
      }
      const v = parseExpr(raw);
      const a = f.ans instanceof Fr ? f.ans.num() : f.ans;
      return { ok: Math.abs(v - a) <= 1e-6 * Math.max(1, Math.abs(a)) };
    } catch (e) {
      return { ok: false, err: e.message === 'empty' ? 'empty' : 'syntax' };
    }
  }
  const fieldAnsTxt = f => (f.type === 'set' ? setTxt(f.ans) : f.ans instanceof Fr ? f.ans.txt() : String(f.ans));
  const fieldAnsTex = f => (f.type === 'set' ? setTex(f.ans) : f.ans instanceof Fr ? f.ans.tex() : String(f.ans));

  /* ---------- Реестр тем ---------- */
  const TOPICS = {};
  function registerTopic(t) { TOPICS[t.id] = t; }

  /* сборка задачи: семейство -> задача с id и sig */
  function makeProblem(topic, family, rng) {
    const p = family.gen(rng);
    p.fid = family.id; p.lvl = family.lvl;
    return p;
  }
  /* n-я задача варианта: code + уровень (1..3 или 0 = любой/экзаменационный) */
  function nthProblem(topic, code, n, lvl) {
    const rng = new RNG(topic.id + ':' + code + ':' + n + ':' + lvl);
    let fams = topic.families;
    if (lvl === 'exam') fams = fams.filter(f => f.exam);
    else if (lvl) fams = fams.filter(f => f.lvl === lvl);
    const f = fams[rng.int(0, fams.length - 1)];
    return makeProblem(topic, f, rng);
  }

  const Core = {
    RNG, hashSeed, randomCode, Fr, F, frPow, LANGS, L,
    iv, setTex, setTxt, setNum, normSet, sameSet, inSet,
    parseExpr, parseSet, checkField, fieldAnsTxt, fieldAnsTex,
    TOPICS, registerTopic, makeProblem, nthProblem
  };
  root.Core = Core;
  if (typeof module !== 'undefined' && module.exports) module.exports = Core;
})(typeof window !== 'undefined' ? window : globalThis);
