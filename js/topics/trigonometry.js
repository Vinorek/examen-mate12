/* Тема 7. Тригонометрия: значение выражения по заданному sin/cos/tg и четверти; уравнения на отрезке (задания 4, 5). */
(function () {
  'use strict';
  const isNode = typeof module !== 'undefined' && module.exports;
  const C = isNode ? require('../core.js') : window.Core;
  if (isNode) require('../gen.js');
  const G = C.gen;
  const { Fr, L, R } = C;
  const { K, X, add, sub, mul, div, pow, sin, cos, tg, rel, same, join } = G;

  /* ---------- точные значения тригонометрических функций для углов, кратных 30° и 45° ---------- */
  const SIN_BASE = { 0: ['0', '0', 0], 30: ['\\frac12', '1/2', 0.5], 45: ['\\frac{\\sqrt2}{2}', '√2/2', Math.SQRT2 / 2], 60: ['\\frac{\\sqrt3}{2}', '√3/2', Math.sqrt(3) / 2], 90: ['1', '1', 1] };
  function sinExact(deg) {
    deg = ((deg % 360) + 360) % 360;
    let ref, sign = 1;
    if (deg <= 90) ref = deg; else if (deg <= 180) ref = 180 - deg; else if (deg <= 270) { ref = deg - 180; sign = -1; } else { ref = 360 - deg; sign = -1; }
    const b = SIN_BASE[ref];
    if (!b) return null;
    if (b[2] === 0) return { tex: '0', txt: '0', v: 0 };
    return { tex: (sign < 0 ? '-' : '') + b[0], txt: (sign < 0 ? '-' : '') + b[1], v: sign * b[2] };
  }
  const cosExact = deg => sinExact(90 - deg);
  const TAN_TAB = { 0: ['0', '0', 0], 30: ['\\frac{\\sqrt3}{3}', '√3/3', Math.sqrt(3) / 3], 45: ['1', '1', 1], 60: ['\\sqrt3', '√3', Math.sqrt(3)] };
  function tanExact(deg) {
    deg = ((deg % 180) + 180) % 180;
    if (deg === 90) return null;
    let ref, sign = 1;
    if (deg <= 90) ref = deg; else { ref = 180 - deg; sign = -1; }
    const b = TAN_TAB[ref];
    if (!b) return null;
    if (b[2] === 0) return { tex: '0', txt: '0', v: 0 };
    return { tex: (sign < 0 ? '-' : '') + b[0], txt: (sign < 0 ? '-' : '') + b[1], v: sign * b[2] };
  }
  const FN = {
    sin: { ex: sinExact, f: Math.sin, tex: '\\sin' },
    cos: { ex: cosExact, f: Math.cos, tex: '\\cos' },
    tan: { ex: tanExact, f: Math.tan, tex: '\\tan' }
  };
  /* угол k·15° как R-объект: π-запись */
  function piR(k) { // k в шагах по π/12
    if (k === 0) return new R(0, '0', '0');
    const f = new Fr(k, 12);
    const n = f.n, d = f.d, sg = n < 0 ? '-' : '', an = Math.abs(n);
    const tex = d === 1 ? sg + (an === 1 ? '' : an) + '\\pi' : sg + '\\frac{' + (an === 1 ? '' : an) + '\\pi}{' + d + '}';
    const txt = d === 1 ? sg + (an === 1 ? '' : an + '*') + 'π' : sg + (an === 1 ? '' : an + '*') + 'π/' + d;
    return new R(k * Math.PI / 12, tex, txt);
  }
  const INTERVALS = [
    { lo: 0, hi: 24, tex: '\\left[0;2\\pi\\right]' },
    { lo: -12, hi: 12, tex: '\\left[-\\pi;\\pi\\right]' },
    { lo: 0, hi: 12, tex: '\\left[0;\\pi\\right]' }
  ];
  const exactAngles = (lo, hi) => { const a = []; for (let k = lo; k <= hi; k++) if (k % 2 === 0 || k % 3 === 0) a.push(k); return a; };
  const BAREM_EQ = [
    { pts: 2, t: L('Reducerea la ecuații trigonometrice simple', 'Приведение к простейшим уравнениям', 'Reduction to simple equations') },
    { pts: 3, t: L('Soluțiile generale', 'Общие решения', 'General solutions') },
    { pts: 3, t: L('Selectarea soluțiilor din interval', 'Отбор решений из промежутка', 'Choosing the solutions in the interval') }
  ];

  /* ---------- 1. sin x = c (или cos, tg) на отрезке ---------- */
  function famEqBasic(r) {
    for (;;) {
      const fn = r.pick(['sin', 'cos', 'sin', 'cos', 'tan']);
      const iv = r.pick(INTERVALS);
      const base = r.pick(exactAngles(iv.lo, iv.hi).filter(k => fn !== 'tan' || ((k * 15) % 180 !== 90)));
      const cv = FN[fn].ex(base * 15);
      if (!cv) continue;
      const roots = exactAngles(iv.lo, iv.hi).filter(k => { const e = FN[fn].ex(k * 15); return e && Math.abs(e.v - cv.v) < 1e-9; });
      if (!roots.length) continue;
      const lo = iv.lo * Math.PI / 12, hi = iv.hi * Math.PI / 12;
      const f = FN[fn].f;
      return {
        sig: 'teb:' + fn + cv.txt + iv.lo + iv.hi,
        text: join(C.L('Rezolvați ecuația ', 'Решите уравнение ', 'Solve the equation '), same('$' + FN[fn].tex + ' x=' + cv.tex + '$ '), C.L('pe intervalul ', 'на промежутке ', 'on the interval '), same('$x\\in' + iv.tex + '$.')),
        fields: [{ label: 'x \\in', type: 'nums', ans: roots.map(piR) }],
        hint: L('Folosiți cercul trigonometric sau valorile tabelare; găsiți toate unghiurile din interval.', 'Используйте тригонометрический круг или табличные значения; найдите все углы в промежутке.', 'Use the unit circle or table values; find all angles in the interval.'),
        sol: [
          same('$' + FN[fn].tex + ' x=' + cv.tex + '$.'),
          L('Unghiurile din interval: $x\\in\\{' + roots.map(k => piR(k).tex()).join(';\\ ') + '\\}$.', 'Углы из промежутка: $x\\in\\{' + roots.map(k => piR(k).tex()).join(';\\ ') + '\\}$.', 'Angles in the interval: $x\\in\\{' + roots.map(k => piR(k).tex()).join(';\\ ') + '\\}$.')
        ],
        barem: [{ pts: 1, t: BAREM_EQ[1].t }, { pts: 2, t: BAREM_EQ[2].t }, { pts: 2, t: L('Răspunsul complet', 'Полный ответ', 'The complete answer') }],
        res: x => f(x) - cv.v, scan: [lo, hi], step: 0.005
      };
    }
  }

  /* ---------- 2. квадратное уравнение относительно sin x или cos x ---------- */
  const RAT = [new Fr(-1), new Fr(-1, 2), new Fr(0), new Fr(1, 2), new Fr(1)];
  const lcmI = (a, b) => (a * b) / (function g(x, y) { return y ? g(y, x % y) : x; })(a, b);
  function famEqQuad(r) {
    for (;;) {
      const fn = r.pick(['sin', 'cos']);
      const t1 = r.pick(RAT), t2 = r.pick(RAT);
      if (t1.eq(t2)) continue;
      const A = lcmI(t1.d, t2.d) * (t1.d * t2.d > 1 ? 1 : r.pick([1, 2]));
      const Bc = t1.add(t2).mul(A).neg(), Cc = t1.mul(t2).mul(A);
      if (Bc.d !== 1 || Cc.d !== 1) continue;
      const iv = r.pick(INTERVALS);
      const nm = fn === 'sin' ? '\\sin' : '\\cos';
      const parts = (A === 1 ? '' : A) + nm + '^{2}x' + (Bc.n === 0 ? '' : (Bc.n < 0 ? '-' : '+') + (Math.abs(Bc.n) === 1 ? '' : Math.abs(Bc.n)) + nm + ' x') + (Cc.n === 0 ? '' : (Cc.n < 0 ? '-' : '+') + Math.abs(Cc.n));
      const ks = exactAngles(iv.lo, iv.hi);
      const roots = ks.filter(k => { const v = FN[fn].ex(k * 15).v; return Math.abs(v - t1.num()) < 1e-9 || Math.abs(v - t2.num()) < 1e-9; });
      if (!roots.length) continue;
      const f = FN[fn].f;
      const res = x => A * f(x) * f(x) + Bc.n * f(x) + Cc.n;
      return {
        sig: 'teq:' + parts + iv.lo + iv.hi,
        text: join(C.L('Rezolvați ecuația ', 'Решите уравнение ', 'Solve the equation '), same('$' + parts + '=0$ '), C.L('pe intervalul ', 'на промежутке ', 'on the interval '), same('$x\\in' + iv.tex + '$.')),
        fields: [{ label: 'x \\in', type: 'nums', ans: roots.map(piR) }],
        hint: L('Notați $t=' + nm + ' x$, $t\\in[-1;1]$, rezolvați ecuația pătratică, apoi reveniți la $x$.', 'Обозначьте $t=' + nm + ' x$, $t\\in[-1;1]$, решите квадратное уравнение и вернитесь к $x$.', 'Let $t=' + nm + ' x$, $t\\in[-1;1]$, solve the quadratic and return to $x$.'),
        sol: [
          same('$t=' + nm + ' x,\\ |t|\\le1$.'),
          same('$' + (A === 1 ? '' : A) + 't^2' + (Bc.n === 0 ? '' : (Bc.n < 0 ? '-' : '+') + (Math.abs(Bc.n) === 1 ? '' : Math.abs(Bc.n)) + 't') + (Cc.n === 0 ? '' : (Cc.n < 0 ? '-' : '+') + Math.abs(Cc.n)) + '=0\\Rightarrow t_1=' + t1.tex() + ',\\ t_2=' + t2.tex() + '$.'),
          L('Din $' + nm + ' x=' + t1.tex() + '$ și $' + nm + ' x=' + t2.tex() + '$ în interval: $x\\in\\{' + roots.map(k => piR(k).tex()).join(';\\ ') + '\\}$.', 'Из $' + nm + ' x=' + t1.tex() + '$ и $' + nm + ' x=' + t2.tex() + '$ в промежутке: $x\\in\\{' + roots.map(k => piR(k).tex()).join(';\\ ') + '\\}$.', 'From $' + nm + ' x=' + t1.tex() + '$ and $' + nm + ' x=' + t2.tex() + '$ in the interval: $x\\in\\{' + roots.map(k => piR(k).tex()).join(';\\ ') + '\\}$.')
        ],
        barem: BAREM_EQ,
        res, scan: [iv.lo * Math.PI / 12, iv.hi * Math.PI / 12], step: 0.005
      };
    }
  }

  /* ---------- значения выражений по заданному sin/cos/tg и четверти ---------- */
  const TRIPLES = [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [20, 21, 29], [9, 40, 41]];
  const QUAD = {
    1: { sg: [1, 1], tex: '\\left(0;\\frac{\\pi}{2}\\right)', lo: 0 },
    2: { sg: [1, -1], tex: '\\left(\\frac{\\pi}{2};\\pi\\right)', lo: 1 },
    3: { sg: [-1, -1], tex: '\\left(\\pi;\\frac{3\\pi}{2}\\right)', lo: 2 },
    4: { sg: [-1, 1], tex: '\\left(\\frac{3\\pi}{2};2\\pi\\right)', lo: 3 }
  };
  function setup(r) {
    const [a, b, c] = r.pick(TRIPLES);
    const swap = r.int(0, 1) === 1, q = r.int(1, 4), Q = QUAD[q];
    const sM = swap ? b : a, cM = swap ? a : b;
    const s = new Fr(Q.sg[0] * sM, c), co = new Fr(Q.sg[1] * cM, c);
    const ang = Math.atan2(s.num(), co.num()), angle = ang < 0 ? ang + 2 * Math.PI : ang;
    const given = r.pick(['sin', 'cos', 'tg']);
    const gtex = given === 'sin' ? '\\sin x=' + s.tex() : given === 'cos' ? '\\cos x=' + co.tex() : '\\tan x=' + s.div(co).tex();
    return { s, co, angle, Q, gtex };
  }
  const inQ = (S) => 'x\\in' + S.Q.tex;
  function mkValue(r, kind) {
    const S = setup(r), { s, co } = S;
    let e, v;
    const s2 = s.mul(co).mul(2), c2 = co.mul(co).sub(s.mul(s)), tgv = s.div(co);
    if (kind === 'direct') {
      const w = r.pick(['cos2', 'sin2', 'tg', 'sinOrCos']);
      const t = w === 'cos2' ? ['\\cos 2x', c2, x => Math.cos(2 * x)] : w === 'sin2' ? ['\\sin 2x', s2, x => Math.sin(2 * x)] : w === 'tg' ? ['\\tan x', tgv, x => Math.tan(x)] : (S.gtex.startsWith('\\sin') ? ['\\cos x', co, x => Math.cos(x)] : ['\\sin x', s, x => Math.sin(x)]);
      v = t[1];
      return build(S, 'Aflați valoarea lui $' + t[0] + '$.', 'Найдите значение $' + t[0] + '$.', 'Find the value of $' + t[0] + '$.', t[2], v, 'val:' + t[0],
        [same('$\\sin^2x+\\cos^2x=1$; $\\ \\sin x=' + s.tex() + ',\\ \\cos x=' + co.tex() + '$.'), same('$' + t[0] + '=' + v.tex() + '$.')]);
    }
    if (kind === 'T1') {
      const A = r.int(1, 4) * (s2.d === 1 ? 1 : s2.d), B = r.int(1, 5) * (tgv.d === 1 ? 1 : tgv.d), sgn = r.pick([1, -1]);
      e = sgn > 0 ? add(mul(K(A), sin(mul(K(2), X))), mul(K(B), tg(X))) : sub(mul(K(A), sin(mul(K(2), X))), mul(K(B), tg(X)));
      v = s2.mul(A).add(tgv.mul(B * sgn));
    } else if (kind === 'T2') {
      const A = r.int(1, 6) * c2.d, B = r.int(1, 6) * s.d, sgn = r.pick([1, -1]);
      e = sgn > 0 ? add(mul(K(A), cos(mul(K(2), X))), mul(K(B), sin(X))) : sub(mul(K(A), cos(mul(K(2), X))), mul(K(B), sin(X)));
      v = c2.mul(A).add(s.mul(B * sgn));
    } else if (kind === 'T3') {
      const m = r.pick([2, 3, 4, -2, -3]);
      e = pow(add(sin(X), mul(K(m), cos(X))), 2);
      const w = s.add(co.mul(m)); v = w.mul(w);
    } else if (kind === 'T4') {
      const t1 = div(add(sin(X), cos(X)), sub(sin(X), cos(X))), t2 = div(sub(sin(X), cos(X)), add(sin(X), cos(X)));
      e = add(t1, t2);
      const p = s.add(co), qq = s.sub(co); v = p.div(qq).add(qq.div(p));
    } else { // T5: (sin x/2 + m cos x/2)^2, четверть 1 или 2 — тогда x/2 лежит в 1-й четверти
      const m = r.pick([2, 3, 4]);
      e = pow(add(sin(div(X, 2)), mul(K(m), cos(div(X, 2)))), 2);
      v = new Fr(1 + m * m, 2).add(new Fr(m * m - 1, 2).mul(co)).add(s.mul(m));
    }
    const f = e.f;
    return build(S, 'Aflați valoarea expresiei $E(x)=' + e.t + '$.', 'Найдите значение выражения $E(x)=' + e.t + '$.', 'Find the value of $E(x)=' + e.t + '$.', f, v, kind + e.t,
      kind === 'T5' ? [same('$E(x)=' + (new Fr(1 + (v ? 0 : 0), 1)).tex().replace('1', '') + '$').ru ? L('$E=\\sin^2\\frac x2+m^2\\cos^2\\frac x2+2m\\sin\\frac x2\\cos\\frac x2=\\frac{1+m^2}2+\\frac{m^2-1}2\\cos x+m\\sin x$.', '$E=\\sin^2\\frac x2+m^2\\cos^2\\frac x2+2m\\sin\\frac x2\\cos\\frac x2=\\frac{1+m^2}2+\\frac{m^2-1}2\\cos x+m\\sin x$.', '$E=\\sin^2\\frac x2+m^2\\cos^2\\frac x2+2m\\sin\\frac x2\\cos\\frac x2=\\frac{1+m^2}2+\\frac{m^2-1}2\\cos x+m\\sin x$.') : null, same('$\\sin x=' + s.tex() + ',\\ \\cos x=' + co.tex() + '\\Rightarrow E=' + v.tex() + '$.')]
        : [same('$\\sin x=' + s.tex() + ',\\ \\cos x=' + co.tex() + ',\\ \\tan x=' + tgv.tex() + ',\\ \\sin 2x=' + s2.tex() + ',\\ \\cos 2x=' + c2.tex() + '$.'), same('$E(x)=' + v.tex() + '$.')]);
    function build(S_, ro, ru, en, f, val, sig, sol) {
      const dom = S_.Q;
      return {
        sig: sig + S_.gtex + dom.lo,
        text: join(C.L('Se știe că $' + S_.gtex + '$, $' + inQ(S_) + '$. ', 'Известно, что $' + S_.gtex + '$, $' + inQ(S_) + '$. ', 'Given $' + S_.gtex + '$, $' + inQ(S_) + '$. '), C.L(ro, ru, en)),
        fields: [{ label: L('Răspuns:', 'Ответ:', 'Answer:'), type: 'num', ans: val }],
        hint: L('Aflați $\\sin x$ și $\\cos x$ din identitatea fundamentală, ținând cont de semnele din cadran.', 'Найдите $\\sin x$ и $\\cos x$ из основного тождества с учётом знаков в данной четверти.', 'Find $\\sin x$ and $\\cos x$ from the Pythagorean identity, taking the quadrant signs into account.'),
        sol: [L('Cadranul: $' + inQ(S_) + '$; $\\sin x=' + S_.s.tex() + '$, $\\cos x=' + S_.co.tex() + '$.', 'Четверть: $' + inQ(S_) + '$; $\\sin x=' + S_.s.tex() + '$, $\\cos x=' + S_.co.tex() + '$.', 'Quadrant: $' + inQ(S_) + '$; $\\sin x=' + S_.s.tex() + '$, $\\cos x=' + S_.co.tex() + '$.')].concat(sol.filter(Boolean)),
        barem: [{ pts: 2, t: L('Aflarea $\\sin x$, $\\cos x$ cu semnele corecte', 'Нахождение $\\sin x$, $\\cos x$ с верными знаками', '$\\sin x$, $\\cos x$ with the correct signs') }, { pts: 3, t: L('Transformarea expresiei', 'Преобразование выражения', 'Transforming the expression') }, { pts: 3, t: L('Calculul valorii', 'Вычисление значения', 'Computing the value') }],
        selfTest() { const g = f(S_.angle); return Math.abs(g - val.num()) < 1e-7 * Math.max(1, Math.abs(g)) ? true : 'value ' + g + ' vs ' + val.num(); }
      };
    }
  }

  const th = (h, p) => ({ h, p });
  C.registerTopic({
    id: 'trigonometry', n: 7,
    title: L('Trigonometrie', 'Тригонометрия', 'Trigonometry'),
    max: 8,
    families: [
      { id: 'tr-direct', lvl: 1, exam: false, gen: r => mkValue(r, 'direct') },
      { id: 'tr-eq-basic', lvl: 1, exam: false, gen: famEqBasic },
      { id: 'tr-val1', lvl: 2, exam: false, gen: r => mkValue(r, r.pick(['T1', 'T2', 'T3'])) },
      { id: 'tr-eq-quad', lvl: 2, exam: false, gen: famEqQuad },
      { id: 'tr-val-exam', lvl: 3, exam: true, gen: r => { const k = r.pick(['T4', 'T5']); return mkValue(r, k); } }
    ],
    theory: [
      th(L('1. Identități de bază', '1. Основные тождества', '1. Basic identities'), L('$\\sin^2x+\\cos^2x=1$, $\\ \\tan x=\\frac{\\sin x}{\\cos x}$, $\\ \\sin2x=2\\sin x\\cos x$, $\\ \\cos2x=\\cos^2x-\\sin^2x$.', '$\\sin^2x+\\cos^2x=1$, $\\ \\tan x=\\frac{\\sin x}{\\cos x}$, $\\ \\sin2x=2\\sin x\\cos x$, $\\ \\cos2x=\\cos^2x-\\sin^2x$.', '$\\sin^2x+\\cos^2x=1$, $\\ \\tan x=\\frac{\\sin x}{\\cos x}$, $\\ \\sin2x=2\\sin x\\cos x$, $\\ \\cos2x=\\cos^2x-\\sin^2x$.')),
      th(L('2. Semnele în cadrane', '2. Знаки по четвертям', '2. Signs by quadrant'), L('I: $\\sin,\\cos>0$; II: $\\sin>0,\\ \\cos<0$; III: $\\sin,\\cos<0$; IV: $\\sin<0,\\ \\cos>0$. $\\ \\cos x=\\pm\\sqrt{1-\\sin^2x}$ — semnul din cadran.', 'I: $\\sin,\\cos>0$; II: $\\sin>0,\\ \\cos<0$; III: $\\sin,\\cos<0$; IV: $\\sin<0,\\ \\cos>0$. $\\ \\cos x=\\pm\\sqrt{1-\\sin^2x}$ — знак берётся по четверти.', 'I: $\\sin,\\cos>0$; II: $\\sin>0,\\ \\cos<0$; III: $\\sin,\\cos<0$; IV: $\\sin<0,\\ \\cos>0$. $\\ \\cos x=\\pm\\sqrt{1-\\sin^2x}$ — the sign comes from the quadrant.')),
      th(L('3. Valori tabelare', '3. Табличные значения', '3. Table values'), L('$\\sin\\frac\\pi6=\\frac12,\\ \\sin\\frac\\pi4=\\frac{\\sqrt2}2,\\ \\sin\\frac\\pi3=\\frac{\\sqrt3}2$; $\\ \\cos$ — invers; $\\ \\tan\\frac\\pi6=\\frac{\\sqrt3}3,\\ \\tan\\frac\\pi4=1,\\ \\tan\\frac\\pi3=\\sqrt3$.', '$\\sin\\frac\\pi6=\\frac12,\\ \\sin\\frac\\pi4=\\frac{\\sqrt2}2,\\ \\sin\\frac\\pi3=\\frac{\\sqrt3}2$; $\\ \\cos$ — в обратном порядке; $\\ \\tan\\frac\\pi6=\\frac{\\sqrt3}3,\\ \\tan\\frac\\pi4=1,\\ \\tan\\frac\\pi3=\\sqrt3$.', '$\\sin\\frac\\pi6=\\frac12,\\ \\sin\\frac\\pi4=\\frac{\\sqrt2}2,\\ \\sin\\frac\\pi3=\\frac{\\sqrt3}2$; $\\ \\cos$ in reverse order; $\\ \\tan\\frac\\pi6=\\frac{\\sqrt3}3,\\ \\tan\\frac\\pi4=1,\\ \\tan\\frac\\pi3=\\sqrt3$.')),
      th(L('4. Ecuații', '4. Уравнения', '4. Equations'), L('Reduceți la $\\sin x=a$, $\\cos x=a$, $\\tan x=a$; pentru ecuații pătratice folosiți $t=\\sin x$ ($|t|\\le1$). Soluțiile se aleg din intervalul dat.', 'Сводите к $\\sin x=a$, $\\cos x=a$, $\\tan x=a$; для квадратных уравнений замена $t=\\sin x$ ($|t|\\le1$). Решения отбираются из заданного промежутка.', 'Reduce to $\\sin x=a$, $\\cos x=a$, $\\tan x=a$; for quadratics use $t=\\sin x$ ($|t|\\le1$). Choose the solutions from the given interval.')),
      th(L('5. Introducerea răspunsului', '5. Ввод ответа', '5. Typing the answer'), L('Număr: <code>-12/5</code>. Unghiuri: <code>{π/3; 5π/3}</code> (tasta π sau <code>pi</code>).', 'Число: <code>-12/5</code>. Углы: <code>{π/3; 5π/3}</code> (кнопка π или <code>pi</code>).', 'Number: <code>-12/5</code>. Angles: <code>{π/3; 5π/3}</code> (the π key or <code>pi</code>).'))
    ],
    example: {
      src: L('Examen 2022, tip item 4', 'Экзамен 2022, тип задания 4', 'Exam 2022, item-4 type'),
      text: join(C.L('Se știe că $\\sin x=\\frac{12}{13}$, $x\\in\\left(\\frac{\\pi}{2};\\pi\\right)$. Aflați valoarea expresiei $E(x)=169\\sin2x-50\\tan x$.', 'Известно, что $\\sin x=\\frac{12}{13}$, $x\\in\\left(\\frac{\\pi}{2};\\pi\\right)$. Найдите значение выражения $E(x)=169\\sin 2x-50\\tan x$.', 'Given $\\sin x=\\frac{12}{13}$, $x\\in\\left(\\frac{\\pi}{2};\\pi\\right)$. Find $E(x)=169\\sin2x-50\\tan x$.'), same('')),
      steps: [
        { pts: 2, t: same('$\\cos x=-\\sqrt{1-\\frac{144}{169}}=-\\frac5{13}$') },
        { pts: 2, t: same('$\\sin2x=2\\cdot\\frac{12}{13}\\cdot\\left(-\\frac5{13}\\right)=-\\frac{120}{169}$') },
        { pts: 1, t: same('$\\tan x=-\\frac{12}5$') },
        { pts: 3, t: same('$E=169\\cdot\\left(-\\frac{120}{169}\\right)-50\\cdot\\left(-\\frac{12}5\\right)=-120+120=0$') }
      ],
      answer: '$E=0$'
    }
  });
})();
