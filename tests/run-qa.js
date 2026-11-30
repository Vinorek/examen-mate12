/* Автотест: node tests/run-qa.js
   1) разбор ответов; 2) для каждого семейства задач и 300 кодов: тексты без мусора, эталон проходит свою проверку,
   а множество-ответ совпадает с подстановкой точек в ИСХОДНОЕ неравенство (независимая проверка). */
'use strict';
const fs = require('fs');
const path = require('path');
const C = require('../js/core.js');

let errors = 0, checked = 0;
const fail = (m) => { errors++; if (errors <= 40) console.log('FAIL: ' + m); };

/* ---- 1. разбор ---- */
const eq = (a, b) => Math.abs(a - b) < 1e-9;
[['1/3', 1 / 3], ['-2/5', -0.4], ['2sqrt3', 2 * Math.sqrt(3)], ['√(2)+1', Math.SQRT2 + 1], ['0,25', 0.25], ['2^-1', 0.5], ['(1+2)(3)', 9], ['1,5·4', 6], ['π/2', Math.PI / 2]]
  .forEach(([s, v]) => { try { if (!eq(C.parseExpr(s), v)) fail('parseExpr ' + s); } catch (e) { fail('parseExpr throws on ' + s); } });
['', '1/', '(1', 'abc', '2+'].forEach(s => { try { C.parseExpr(s); fail('parseExpr must fail on "' + s + '"'); } catch (e) { /* ok */ } });
const S = (txt) => C.setNum(C.parseSet(txt));
const A = [C.iv(new C.Fr(0), new C.Fr(1, 3), false, true), C.iv(new C.Fr(1), new C.Fr(4, 3), true, false)];
['(0;1/3]∪[1;4/3)', '(0;1/3]U[1;4/3)', ' ( 0 ; 1/3 ] ∪ [ 1 ; 4/3 ) ', '(0,1/3]∪[1,4/3)', '[1;4/3)∪(0;1/3]'].forEach(s => {
  if (!C.checkField({ type: 'set', ans: A }, s).ok) fail('set should be accepted: ' + s);
});
['(0;1/3)∪[1;4/3)', '(0;1/3]∪(1;4/3)', '(0;4/3)', '(0;1/3]', '0;1/3'].forEach(s => {
  if (C.checkField({ type: 'set', ans: A }, s).ok) fail('set should be rejected: ' + s);
});
if (!C.checkField({ type: 'set', ans: [C.iv(new C.Fr(2), Infinity, true, false)] }, '[2;+inf)').ok) fail('infinity');
if (!C.checkField({ type: 'set', ans: [C.iv(-Infinity, new C.Fr(2), false, false)] }, '(-∞;2)').ok) fail('-infinity');
if (!C.checkField({ type: 'set', ans: [] }, '∅').ok) fail('empty set');
if (!C.checkField({ type: 'num', ans: new C.Fr(-8) }, '-8').ok) fail('num');
if (C.checkField({ type: 'num', ans: new C.Fr(-8) }, '8').ok) fail('num wrong');

/* ---- 2. темы ---- */
const dir = path.join(__dirname, '..', 'js', 'topics');
fs.readdirSync(dir).filter(f => f.endsWith('.js')).forEach(f => require(path.join(dir, f)));
const meta = {};
global.window = undefined;
require('../js/topics-meta.js');
(globalThis.TOPIC_META || []).forEach(t => { meta[t.id] = t; });
Object.keys(meta).forEach(id => { if (meta[id].ready && !C.TOPICS[id]) fail('topic marked ready but not registered: ' + id); });
Object.keys(C.TOPICS).forEach(id => { if (!meta[id] || !meta[id].ready) fail('topic registered but not ready in topics-meta: ' + id); });

const LANGS = C.LANGS;
const CODES = 300;
const bad = /NaN|undefined|\[object|Infinity(?!\})/;
function checkText(where, o) {
  LANGS.forEach(l => {
    const s = o[l];
    if (typeof s !== 'string' || !s.length) return fail(where + ' empty [' + l + ']');
    if (bad.test(s.replace(/\\infty/g, ''))) fail(where + ' garbage [' + l + ']: ' + s.slice(0, 120));
    if ((s.match(/\$/g) || []).length % 2) fail(where + ' odd $ count [' + l + ']: ' + s.slice(0, 120));
  });
}

for (const id of Object.keys(C.TOPICS)) {
  const topic = C.TOPICS[id];
  if (!topic.theory.length || !topic.example) fail(id + ': no theory/example');
  topic.theory.forEach((t, i) => { checkText(id + ' theory.h' + i, t.h); checkText(id + ' theory.p' + i, t.p); });
  topic.example.steps.forEach((s, i) => checkText(id + ' example step ' + i, s.t));
  checkText(id + ' example text', topic.example.text);
  const seen = {};
  for (const fam of topic.families) {
    for (let k = 1; k <= CODES; k++) {
      const code = 'T' + k;
      const rng = new C.RNG(id + ':' + fam.id + ':' + code);
      const p = C.makeProblem(topic, fam, rng);
      const rng2 = new C.RNG(id + ':' + fam.id + ':' + code);
      const p2 = C.makeProblem(topic, fam, rng2);
      const w = id + '/' + fam.id + '#' + k;
      checked++;
      if (p.sig !== p2.sig || p.text.ru !== p2.text.ru) fail(w + ' not deterministic');
      seen[p.sig] = 1;
      checkText(w + ' text', p.text);
      checkText(w + ' hint', p.hint);
      p.sol.forEach((s, i) => checkText(w + ' sol' + i, s));
      p.barem.forEach((s, i) => checkText(w + ' barem' + i, s.t));
      const sum = p.barem.reduce((a, b) => a + b.pts, 0);
      if (sum !== (p.max || sum)) fail(w + ' barem sum');
      p.fields.forEach(fd => {
        const txt = C.fieldAnsTxt(fd);
        if (!C.checkField(fd, txt).ok) fail(w + ' reference answer rejected: ' + txt);
        if (/NaN|undefined/.test(C.fieldAnsTex(fd))) fail(w + ' answer tex garbage');
        if (fd.type === 'set' && typeof p.verify === 'function') {
          const set = fd.ans;
          const ends = [];
          set.forEach(i => { [i.lo, i.hi].forEach(e => { if (e !== Infinity && e !== -Infinity) ends.push(e.num()); }); });
          const lo = Math.min(-15, ...ends) - 3, hi = Math.max(15, ...ends) + 3;
          for (let j = 0; j <= 3000; j++) {
            const x = lo + (hi - lo) * j / 3000;
            if (ends.some(e => Math.abs(e - x) < 1e-6)) continue;
            if (p.verify(x, 0) !== C.inSet(set, x)) { fail(w + ' mismatch at x=' + x + ' : ' + p.text.en + ' ans ' + txt); break; }
          }
          ends.forEach(e => { if (p.verify(e, 1e-9) !== C.inSet(set, e)) fail(w + ' endpoint ' + e + ' : ' + p.text.en + ' ans ' + txt); });
        }
      });
    }
  }
  console.log(id + ': families=' + topic.families.length + ', distinct problems=' + Object.keys(seen).length);
}
console.log('problems checked: ' + checked + ', errors: ' + errors);
process.exit(errors ? 1 : 0);
