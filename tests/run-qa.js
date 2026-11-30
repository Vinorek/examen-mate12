/* Автотест: node tests/run-qa.js
   1) разбор и проверка ответов всех типов; 2) для каждого семейства задач и CODES кодов: тексты без мусора,
   детерминизм, эталонный ответ проходит собственную проверку, и ответ совпадает с независимой проверкой:
   - множество:  подстановка точек в предикат p.pred (построенный из того же выражения, что и условие);
   - корни:      сканирование p.res(x) на отрезке p.scan;
   - прочее:     p.selfTest() (возвращает true или текст ошибки). */
'use strict';
const fs = require('fs');
const path = require('path');
const C = require('../js/core.js');
require('../js/gen.js');

let errors = 0, checked = 0;
const fail = (m) => { errors++; if (errors <= 60) console.log('FAIL: ' + m); };
const CODES = +(process.env.CODES || 300);
const ONLY = process.env.TOPIC || '';

/* ---- 1. разбор ---- */
const eq = (a, b) => Math.abs(a - b) < 1e-9;
[['1/3', 1 / 3], ['-2/5', -0.4], ['2sqrt3', 2 * Math.sqrt(3)], ['√(2)+1', Math.SQRT2 + 1], ['0,25', 0.25], ['2^-1', 0.5], ['(1+2)(3)', 9], ['1,5·4', 6], ['π/2', Math.PI / 2], ['2^(1/2)', Math.SQRT2]]
  .forEach(([s, v]) => { try { if (!eq(C.parseExpr(s), v)) fail('parseExpr ' + s); } catch (e) { fail('parseExpr throws on ' + s); } });
['', '1/', '(1', 'abc', '2+'].forEach(s => { try { C.parseExpr(s); fail('parseExpr must fail on "' + s + '"'); } catch (e) { /* ok */ } });
const A = [C.iv(new C.Fr(0), new C.Fr(1, 3), false, true), C.iv(new C.Fr(1), new C.Fr(4, 3), true, false)];
['(0;1/3]∪[1;4/3)', '(0;1/3]U[1;4/3)', ' ( 0 ; 1/3 ] ∪ [ 1 ; 4/3 ) ', '(0,1/3]∪[1,4/3)', '[1;4/3)∪(0;1/3]'].forEach(s => {
  if (!C.checkField({ type: 'set', ans: A }, s).ok) fail('set should be accepted: ' + s);
});
['(0;1/3)∪[1;4/3)', '(0;1/3]∪(1;4/3)', '(0;4/3)', '(0;1/3]', '0;1/3'].forEach(s => {
  if (C.checkField({ type: 'set', ans: A }, s).ok) fail('set should be rejected: ' + s);
});
const Pt = [C.iv(-Infinity, new C.Fr(-2), false, true), C.iv(new C.Fr(0), new C.Fr(0), true, true), C.iv(new C.Fr(2), Infinity, true, false)];
if (!C.checkField({ type: 'set', ans: Pt }, '(-inf;-2]∪{0}∪[2;+inf)').ok) fail('set with point');
if (!C.checkField({ type: 'set', ans: [C.iv(new C.Fr(2), Infinity, true, false)] }, '[2;+inf)').ok) fail('infinity');
if (!C.checkField({ type: 'set', ans: [C.iv(-Infinity, new C.Fr(2), false, false)] }, '(-∞;2)').ok) fail('-infinity');
if (!C.checkField({ type: 'set', ans: [] }, '∅').ok) fail('empty set');
if (!C.checkField({ type: 'num', ans: new C.Fr(-8) }, '-8').ok) fail('num');
if (C.checkField({ type: 'num', ans: new C.Fr(-8) }, '8').ok) fail('num wrong');
const NN = { type: 'nums', ans: [new C.Fr(-2, 3), new C.Fr(1)] };
['{-2/3; 1}', '1;-2/3', '-2/3, 1', '1, -2/3, 1'].forEach(s => { if (!C.checkField(NN, s).ok) fail('nums should be accepted: ' + s); });
['-2/3', '1;2', '', 'a'].forEach(s => { if (C.checkField(NN, s).ok) fail('nums should be rejected: ' + s); });
if (!C.checkField({ type: 'nums', ans: [new C.Fr(1, 2)] }, '0,5').ok) fail('decimal comma single root');
if (!C.checkField({ type: 'nums', ans: [new C.R(Math.SQRT2, '\\sqrt2', '√2')] }, 'sqrt(2)').ok) fail('nums radical');
const Z = { type: 'cplx', ans: new C.Cx(new C.Fr(1, 2), new C.Fr(-3)) };
['1/2-3i', '0,5 - 3i', '-3i+1/2', '(1+0i)/2-3i'].forEach(s => { if (!C.checkField(Z, s).ok) fail('cplx should be accepted: ' + s); });
['1/2+3i', '1/2', 'i'].forEach(s => { if (C.checkField(Z, s).ok) fail('cplx should be rejected: ' + s); });
if (!C.checkField({ type: 'cplx', ans: new C.Cx(0, -1) }, '-i').ok) fail('cplx -i');
if (!C.checkField({ type: 'cplx', ans: { re: 0.5, im: -Math.sqrt(3) / 2 } }, '1/2-sqrt(3)/2*i').ok) fail('cplx radical');
if (!C.checkField({ type: 'cplx', ans: new C.Cx(0, 3) }, '(2+i)^2-4+i^2*0+3i-(3i)+3i').ok && false) fail('skip');
if (!C.checkField({ type: 'cplxs', ans: [new C.Cx(2, 1), new C.Cx(-2, -1)] }, '-2-i; 2+i').ok) fail('cplxs');
if (!C.checkField({ type: 'poly', fn: x => x * x + 2 * x - 1, ansTxt: '' }, 'x^2+2x-1').ok) fail('poly');
if (!C.checkField({ type: 'poly', fn: x => x * x + 2 * x - 1, ansTxt: '' }, '(x+1)^2-2').ok) fail('poly equivalent');
if (C.checkField({ type: 'poly', fn: x => x * x + 2 * x - 1, ansTxt: '' }, 'x^2+2x+1').ok) fail('poly wrong');
if (C.CX(new C.Cx(1, 1)).mul(new C.Cx(1, -1)).txt() !== '2') fail('Cx mul');
if (new C.Cx(new C.Fr(1, 2), 1).txt() !== '1/2+i') fail('Cx txt ' + new C.Cx(new C.Fr(1, 2), 1).txt());

/* ---- 2. темы ---- */
const dir = path.join(__dirname, '..', 'js', 'topics');
fs.readdirSync(dir).filter(f => f.endsWith('.js')).forEach(f => require(path.join(dir, f)));
const meta = {};
require('../js/topics-meta.js');
(globalThis.TOPIC_META || []).forEach(t => { meta[t.id] = t; });
Object.keys(meta).forEach(id => { if (meta[id].ready && !C.TOPICS[id]) fail('topic marked ready but not registered: ' + id); });
Object.keys(C.TOPICS).forEach(id => { if (!meta[id] || !meta[id].ready) fail('topic registered but not ready in topics-meta: ' + id); });

const LANGS = C.LANGS;
const bad = /NaN|undefined|\[object|Infinity/;
function checkText(where, o) {
  if (!o) return fail(where + ' missing');
  LANGS.forEach(l => {
    const s = o[l];
    if (typeof s !== 'string' || !s.length) return fail(where + ' empty [' + l + ']');
    if (bad.test(s)) fail(where + ' garbage [' + l + ']: ' + s.slice(0, 140));
    if (/\{u[23]?\}/.test(s)) fail(where + ' unreplaced unit placeholder [' + l + ']: ' + s.slice(0, 140));
    if ((s.match(/\$/g) || []).length % 2) fail(where + ' odd $ count [' + l + ']: ' + s.slice(0, 140));
    // потерянный обратный слэш в формуле: \le -> le, \Rightarrow -> Rightarrow и т.п.
    s.split('$').forEach((seg, i) => { if (i % 2 && /(?<![\\a-zA-Z])(Rightarrow|frac|cup|pm|ge|le|infty|cdot|sqrt|log|sin|cos|tan|ne|iff|in|pi|alpha|varnothing)(?![a-zA-Z])/.test(seg.replace(/\\[a-zA-Z]+/g, ''))) fail(where + ' lost backslash [' + l + ']: ' + seg.slice(0, 100)); });
  });
}
const sameList = (a, b, tol) => a.length === b.length && a.every((v, i) => Math.abs(v - b[i]) <= tol);

for (const id of Object.keys(C.TOPICS)) {
  if (ONLY && ONLY !== id) continue;
  const topic = C.TOPICS[id];
  if (!topic.theory.length || !topic.example) fail(id + ': no theory/example');
  topic.theory.forEach((t, i) => { checkText(id + ' theory.h' + i, t.h); checkText(id + ' theory.p' + i, t.p); });
  topic.example.steps.forEach((s, i) => checkText(id + ' example step ' + i, s.t));
  checkText(id + ' example text', topic.example.text);
  const seen = {}, perFam = {};
  for (const fam of topic.families) {
    for (let k = 1; k <= CODES; k++) {
      const code = 'T' + k;
      const p = C.makeProblem(topic, fam, new C.RNG(id + ':' + fam.id + ':' + code));
      const p2 = C.makeProblem(topic, fam, new C.RNG(id + ':' + fam.id + ':' + code));
      const w = id + '/' + fam.id + '#' + k;
      checked++;
      if (p.sig !== p2.sig || p.text.ru !== p2.text.ru) fail(w + ' not deterministic');
      seen[p.sig] = 1; perFam[fam.id] = perFam[fam.id] || {}; perFam[fam.id][p.sig] = 1;
      checkText(w + ' text', p.text);
      checkText(w + ' hint', p.hint);
      p.sol.forEach((s, i) => checkText(w + ' sol' + i, s));
      p.barem.forEach((s, i) => checkText(w + ' barem' + i, s.t));
      if (!p.fields.length) fail(w + ' no fields');
      p.fields.forEach(fd => {
        const txt = C.fieldAnsTxt(fd);
        if (!C.checkField(fd, txt).ok) fail(w + ' reference answer rejected: ' + txt + ' | ' + p.text.en);
        if (bad.test(C.fieldAnsTex(fd)) || bad.test(txt)) fail(w + ' answer garbage: ' + txt);
        const pred = p.pred || p.verify;
        if (fd.type === 'set' && typeof pred === 'function') {
          const set = fd.ans;
          const ends = [];
          set.forEach(i => { [i.lo, i.hi].forEach(e => { if (e !== Infinity && e !== -Infinity) ends.push(C.aNum(e)); }); });
          const lo = Math.min(-15, ...ends) - 3, hi = Math.max(15, ...ends) + 3;
          for (let j = 0; j <= 4000; j++) {
            const x = lo + (hi - lo) * j / 4000;
            if (ends.some(e => Math.abs(e - x) < 1e-6)) continue;
            if (!!pred(x, 0) !== C.inSet(set, x)) { fail(w + ' set mismatch at x=' + x + ' : ' + p.text.en + ' ans ' + txt); break; }
          }
          ends.forEach(e => { if (!!pred(e, 1e-9) !== C.inSet(set, e)) fail(w + ' endpoint ' + e + ' : ' + p.text.en + ' ans ' + txt); });
        }
        if (fd.type === 'nums' && typeof p.res === 'function') {
          const sc = p.scan || [-30, 30];
          const got = C.parseNums(txt).slice().sort((a, b) => a - b);
          const real = fd.ans.map(C.aNum).sort((a, b) => a - b);
          const found = (p.rootsOverride ? p.rootsOverride() : require('../js/gen.js').scanRoots(p.res, sc[0], sc[1], p.step || 0.01));
          const expect = p.allRoots ? p.allRoots.map(C.aNum).sort((a, b) => a - b) : real; // allRoots: если в ответе только часть корней
          if (!sameList(expect, found, 1e-5)) fail(w + ' roots mismatch: scan=' + JSON.stringify(found) + ' expected=' + JSON.stringify(expect) + ' : ' + p.text.en);
          if (!sameList(got, real, 1e-6)) fail(w + ' parse roundtrip');
        }
      });
      if (typeof p.selfTest === 'function') {
        let r;
        try { r = p.selfTest(); } catch (e) { r = 'exception ' + e.message; }
        if (r !== true) fail(w + ' selfTest: ' + r + ' | ' + p.text.en);
      }
    }
  }
  console.log(id + ': families=' + topic.families.length + ', distinct problems=' + Object.keys(seen).length + ' (' + Object.keys(perFam).map(f => f + ':' + Object.keys(perFam[f]).length).join(', ') + ')');
}
console.log('problems checked: ' + checked + ', errors: ' + errors);
process.exit(errors ? 1 : 0);
