/* Тема 8. Матрицы и определители: вычисление, обратимость (det ≠ 0), уравнение det = 0, матрицы с параметром (задания 3, 4, 5). */
(function () {
  'use strict';
  const isNode = typeof module !== 'undefined' && module.exports;
  const C = isNode ? require('../core.js') : window.Core;
  if (isNode) require('../gen.js');
  const G = C.gen;
  const { Fr, L, R, iv } = C;
  const { same, join, polyTex, polyFromRoots, buildSet, sin, X, tg } = G;

  /* ---------- многочлены от x: массивы Fr от младшей степени к старшей ---------- */
  const pc = a => a.map(v => new Fr(v));
  const padd = (a, b) => { const n = Math.max(a.length, b.length), o = []; for (let i = 0; i < n; i++) o.push((a[i] || new Fr(0)).add(b[i] || new Fr(0))); return o; };
  const pmul = (a, b) => { const o = new Array(a.length + b.length - 1).fill(null).map(() => new Fr(0)); a.forEach((x, i) => b.forEach((y, j) => { o[i + j] = o[i + j].add(x.mul(y)); })); return o; };
  const pEval = (p, x) => p.reduce((acc, c, i) => acc + c.num() * Math.pow(x, i), 0);
  const trim = p => { const o = p.slice(); while (o.length > 1 && o[o.length - 1].n === 0) o.pop(); return o; };
  const pTex = p => polyTex(trim(p).slice().reverse(), 'x');
  const mmul = (A, B) => A.map((row, i) => B[0].map((_, j) => row.reduce((acc, _, k) => padd(acc, pmul(A[i][k], B[k][j])), [new Fr(0)])));
  const matTex = (M, kind) => '\\begin{' + (kind || 'pmatrix') + '}' + M.map(row => row.map(pTex).join('&')).join('\\\\') + '\\end{' + (kind || 'pmatrix') + '}';
  const detNum = (M, x) => {
    const E = M.map(r => r.map(p => pEval(p, x)));
    if (E.length === 2) return E[0][0] * E[1][1] - E[0][1] * E[1][0];
    return E[0][0] * (E[1][1] * E[2][2] - E[1][2] * E[2][1]) - E[0][1] * (E[1][0] * E[2][2] - E[1][2] * E[2][0]) + E[0][2] * (E[1][0] * E[2][1] - E[1][1] * E[2][0]);
  };
  const maxCoef = M => Math.max(...M.flat().flatMap(p => p.map(c => Math.abs(c.num()))));

  /* матрица с известным определителем ∏(x−r): M = L·T (·U), T — верхнетреугольная */
  function paramMatrix(r, roots, withU) {
    const n = roots.length;
    for (let guard = 0; guard < 200; guard++) {
      const T = [], Lm = [];
      for (let i = 0; i < n; i++) {
        T.push([]); Lm.push([]);
        for (let j = 0; j < n; j++) {
          T[i].push(i === j ? [new Fr(-roots[i]), new Fr(1)] : (j > i ? [new Fr(r.int(-3, 3))] : [new Fr(0)]));
          Lm[i].push(i === j ? [new Fr(1)] : (j < i ? [new Fr(r.int(-2, 2))] : [new Fr(0)]));
        }
      }
      let M = mmul(Lm, T);
      if (withU && n === 2) M = mmul(M, [[[new Fr(1)], [new Fr(r.int(-2, 2))]], [[new Fr(0)], [new Fr(1)]]]);
      if (maxCoef(M) <= 12) return M;
    }
    return null;
  }
  const distinctRoots = (r, n, lo, hi) => { const o = []; while (o.length < n) { const v = r.int(lo, hi); if (!o.includes(v)) o.push(v); } return o.sort((a, b) => a - b); };
  const BAREM8 = [
    { pts: 2, t: L('Calculul determinantului', 'Вычисление определителя', 'Computing the determinant') },
    { pts: 3, t: L('Condiția $\\det A\\ne0$ / ecuația $\\det A=0$', 'Условие $\\det A\\ne0$ / уравнение $\\det A=0$', 'The condition $\\det A\\ne0$ / the equation $\\det A=0$') },
    { pts: 3, t: L('Rezolvarea și răspunsul', 'Решение и ответ', 'Solving and the answer') }
  ];
  const rootsTex = rs => rs.map(v => v).join(',\\ ');
  const withoutPoints = rs => {
    const segs = [iv(-Infinity, new Fr(rs[0]), false, false)];
    for (let i = 0; i < rs.length - 1; i++) segs.push(iv(new Fr(rs[i]), new Fr(rs[i + 1]), false, false));
    segs.push(iv(new Fr(rs[rs.length - 1]), Infinity, false, false));
    return segs;
  };

  /* ---------- 1. числовой определитель ---------- */
  function famDetNum(r, n) {
    const E = []; for (let i = 0; i < n; i++) { E.push([]); for (let j = 0; j < n; j++) E[i].push(r.int(-4, 5)); }
    const M = E.map(row => row.map(v => [new Fr(v)]));
    const v = detNum(M, 0);
    const steps = n === 2 ? ['$' + E[0][0] + '\\cdot(' + E[1][1] + ')-(' + E[0][1] + ')\\cdot(' + E[1][0] + ')=' + v + '$.']
      : ['$' + E[0][0] + '\\cdot(' + E[1][1] * E[2][2] + '-(' + E[1][2] * E[2][1] + '))-(' + E[0][1] + ')\\cdot(' + E[1][0] * E[2][2] + '-(' + E[1][2] * E[2][0] + '))+(' + E[0][2] + ')\\cdot(' + E[1][0] * E[2][1] + '-(' + E[1][1] * E[2][0] + '))=' + v + '$.'];
    return {
      sig: 'dn:' + n + JSON.stringify(E),
      text: join(C.L('Calculați determinantul matricei $A=' + matTex(M) + '$.', 'Вычислите определитель матрицы $A=' + matTex(M) + '$.', 'Compute the determinant of $A=' + matTex(M) + '$.'), same('')),
      fields: [{ label: '\\det A =', type: 'num', ans: new Fr(v) }],
      hint: n === 2 ? L('$\\det\\begin{pmatrix}a&b\\\\c&d\\end{pmatrix}=ad-bc$.', '$\\det\\begin{pmatrix}a&b\\\\c&d\\end{pmatrix}=ad-bc$.', '$\\det\\begin{pmatrix}a&b\\\\c&d\\end{pmatrix}=ad-bc$.') : L('Dezvoltați după prima linie sau folosiți regula lui Sarrus.', 'Разложите по первой строке или используйте правило Саррюса.', 'Expand along the first row or use Sarrus\' rule.'),
      sol: [L('Calculăm: ' + steps[0], 'Вычисляем: ' + steps[0], 'Compute: ' + steps[0]), same('$\\det A=' + v + '$.')],
      barem: [{ pts: 3, t: L('Formula determinantului', 'Формула определителя', 'The determinant formula') }, { pts: 2, t: L('Calculul', 'Вычисление', 'The computation') }],
      selfTest() { return detNum(M, 0) === v ? true : 'det'; }
    };
  }

  /* ---------- 2. линейный параметр: при каких x матрица обратима ---------- */
  function famInvLin(r) {
    for (;;) {
      const p = r.nz(-3, 4), q = r.nz(-3, 4), rr = r.nz(-3, 3), s = r.int(-4, 5);
      const A = p * rr - q, B = p * s;
      if (A === 0 || B === 0) continue;
      const x0 = new Fr(-B, A);
      const M = [[pc([p]), pc([0, 1])], [pc([q]), pc([s, rr])]];
      const set = buildSet((x, eps) => Math.abs(detNum(M, x)) > eps, [x0]);
      return {
        sig: 'il:' + matTex(M),
        text: join(C.L('Aflați valorile reale ale lui $x$ pentru care matricea $A=' + matTex(M) + '$ este inversabilă.', 'Найдите действительные значения $x$, при которых матрица $A=' + matTex(M) + '$ обратима.', 'Find the real values of $x$ for which $A=' + matTex(M) + '$ is invertible.'), same('')),
        fields: [{ label: 'x \\in', type: 'set', ans: set }],
        hint: L('Matricea este inversabilă $\\iff\\det A\\ne0$.', 'Матрица обратима $\\iff\\det A\\ne0$.', 'A matrix is invertible $\\iff\\det A\\ne0$.'),
        sol: [same('$\\det A=' + pTex(padd(pmul(M[0][0], M[1][1]), pmul(M[0][1], pc([-q])))) + '$.'), same('$\\det A\\ne0\\Rightarrow x\\ne' + x0.tex() + '$.'), same('$x\\in' + C.setTex(set) + '$.')],
        barem: [{ pts: 2, t: L('$\\det A$', '$\\det A$', '$\\det A$') }, { pts: 2, t: L('Condiția $\\det A\\ne0$', 'Условие $\\det A\\ne0$', 'The condition $\\det A\\ne0$') }, { pts: 1, t: L('Răspunsul', 'Ответ', 'The answer') }],
        pred: (x, eps) => Math.abs(detNum(M, x)) > eps
      };
    }
  }

  /* ---------- 3–6. det = 0 и обратимость для матриц 2×2 и 3×3 с параметром ---------- */
  function famParam(r, n, mode) {
    for (;;) {
      const roots = distinctRoots(r, n, -4, 4);
      const M = paramMatrix(r, roots, n === 2 && r.int(0, 1) === 1);
      if (!M) continue;
      const dp = polyFromRoots(roots.map(v => new Fr(v)), 1);
      const dtex = polyTex(dp, 'x');
      const rootsTexStr = roots.join(',\\ ');
      const common = {
        sig: 'pm' + mode + ':' + matTex(M),
        hint: mode === 'eq' ? L('Dezvoltați determinantul și rezolvați ecuația $\\det=0$.', 'Раскройте определитель и решите уравнение $\\det=0$.', 'Expand the determinant and solve $\\det=0$.') : L('Matricea este inversabilă $\\iff\\det A\\ne0$; aflați $x$ pentru care $\\det A=0$ și excludeți-le.', 'Матрица обратима $\\iff\\det A\\ne0$; найдите $x$, при которых $\\det A=0$, и исключите их.', 'A matrix is invertible $\\iff\\det A\\ne0$; find $x$ with $\\det A=0$ and exclude them.'),
        barem: BAREM8
      };
      if (mode === 'eq') {
        return Object.assign(common, {
          text: join(C.L('Rezolvați în $\\mathbb{R}$ ecuația $' + matTex(M, 'vmatrix') + '=0$.', 'Решите на множестве $\\mathbb{R}$ уравнение $' + matTex(M, 'vmatrix') + '=0$.', 'Solve over $\\mathbb{R}$ the equation $' + matTex(M, 'vmatrix') + '=0$.'), same('')),
          fields: [{ label: 'x \\in', type: 'nums', ans: roots.map(v => new Fr(v)) }],
          sol: [same('$\\det=' + dtex + '$.'), same('$' + dtex + '=0\\Rightarrow x\\in\\{' + rootsTexStr + '\\}$.')],
          res: x => detNum(M, x), scan: [-8, 8], step: 0.002
        });
      }
      const set = buildSet((x, eps) => Math.abs(detNum(M, x)) > eps, roots.map(v => new Fr(v)));
      return Object.assign(common, {
        text: join(C.L('Aflați valorile reale ale lui $x$ pentru care matricea $A=' + matTex(M) + '$ este inversabilă.', 'Найдите действительные значения $x$, при которых матрица $A=' + matTex(M) + '$ обратима.', 'Find the real values of $x$ for which $A=' + matTex(M) + '$ is invertible.'), same('')),
        fields: [{ label: 'x \\in', type: 'set', ans: set }],
        sol: [same('$\\det A=' + dtex + '$.'), same('$\\det A=0\\iff x\\in\\{' + rootsTexStr + '\\}$.'), same('$x\\in' + C.setTex(set) + '$.')],
        pred: (x, eps) => Math.abs(detNum(M, x)) > eps
      });
    }
  }

  /* ---------- 7. тригонометрическая матрица [[1, −sin α],[k, tg α]] на интервале (экзамен 2025) ---------- */
  const piRk = k => {
    const f = new Fr(k, 12), n = f.n, d = f.d;
    if (k === 0) return new R(0, '0', '0');
    const tex = d === 1 ? (n === 1 ? '' : n) + '\\pi' : '\\frac{' + (n === 1 ? '' : n) + '\\pi}{' + d + '}';
    const txt = d === 1 ? (n === 1 ? '' : n + '*') + 'π' : (n === 1 ? '' : n + '*') + 'π/' + d;
    return new R(k * Math.PI / 12, tex, txt);
  };
  function famTrig(r) {
    const k = r.pick([2, -2]);
    const cfg = r.pick([{ lo: 12, hi: 21 }, { lo: 6, hi: 18 }, { lo: 0, hi: 12 }, { lo: 12, hi: 24 }, { lo: 3, hi: 15 }]);
    const detf = a => Math.tan(a) + k * Math.sin(a);
    const pred = (u, eps) => {
      const a = u * Math.PI;
      if (!(u > cfg.lo / 12 - 1e-12 && u < cfg.hi / 12 + 1e-12)) return false;
      if (u <= cfg.lo / 12 + 1e-12 || u >= cfg.hi / 12 - 1e-12) return eps > 0 ? false : false; // концы интервала открыты
      if (Math.abs(Math.cos(a)) < 1e-9) return false; // tg не определён
      return Math.abs(detf(a)) > eps;
    };
    const bps = []; for (let q = cfg.lo; q <= cfg.hi; q++) bps.push(new Fr(q, 12));
    const raw = buildSet(pred, bps);
    // переводим концы из долей π в числа вида kπ/12
    const set = raw.map(s => ({ lo: piRk(Math.round(s.lo.num() * 12)), hi: piRk(Math.round(s.hi.num() * 12)), lc: s.lc, hc: s.hc }));
    const excl = [];
    for (let q = cfg.lo + 1; q < cfg.hi; q++) if (!pred(q / 12, 0)) excl.push(piRk(q));
    const kt = k > 0 ? '+' + k : String(k);
    const M = '\\begin{pmatrix}1&-\\sin\\alpha\\\\' + k + '&\\tan\\alpha\\end{pmatrix}';
    const lo = piRk(cfg.lo), hi = piRk(cfg.hi);
    return {
      sig: 'mxt:' + k + cfg.lo + cfg.hi,
      text: join(C.L('Aflați valorile reale $\\alpha\\in(' + lo.tex() + ';' + hi.tex() + ')$ pentru care matricea $A=' + M + '$ este inversabilă.', 'Найдите действительные значения $\\alpha\\in(' + lo.tex() + ';' + hi.tex() + ')$, при которых матрица $A=' + M + '$ обратима.', 'Find the real values $\\alpha\\in(' + lo.tex() + ';' + hi.tex() + ')$ for which $A=' + M + '$ is invertible.'), same('')),
      fields: [{ label: '\\alpha \\in', type: 'set', ans: set }],
      hint: L('$\\det A=\\tan\\alpha' + kt + '\\sin\\alpha=\\sin\\alpha\\left(\\frac1{\\cos\\alpha}' + kt + '\\right)$. Excludeți și punctele unde $\\tan\\alpha$ nu există.', '$\\det A=\\tan\\alpha' + kt + '\\sin\\alpha=\\sin\\alpha\\left(\\frac1{\\cos\\alpha}' + kt + '\\right)$. Исключите и точки, где $\\tan\\alpha$ не существует.', '$\\det A=\\tan\\alpha' + kt + '\\sin\\alpha=\\sin\\alpha\\left(\\frac1{\\cos\\alpha}' + kt + '\\right)$. Also exclude the points where $\\tan\\alpha$ does not exist.'),
      sol: [
        same('$\\det A=\\tan\\alpha' + kt + '\\sin\\alpha=\\sin\\alpha\\left(\\dfrac1{\\cos\\alpha}' + kt + '\\right)$.'),
        L('$\\det A=0$ pentru $\\sin\\alpha=0$ sau $\\cos\\alpha=' + (k > 0 ? '-' : '') + '\\frac12$; $\\tan\\alpha$ nu există pentru $\\cos\\alpha=0$.', '$\\det A=0$ при $\\sin\\alpha=0$ или $\\cos\\alpha=' + (k > 0 ? '-' : '') + '\\frac12$; $\\tan\\alpha$ не существует при $\\cos\\alpha=0$.', '$\\det A=0$ for $\\sin\\alpha=0$ or $\\cos\\alpha=' + (k > 0 ? '-' : '') + '\\frac12$; $\\tan\\alpha$ does not exist for $\\cos\\alpha=0$.'),
        L('Excludem din interval: $' + (excl.length ? excl.map(e => e.tex()).join(',\\ ') : '\\text{—}') + '$.', 'Исключаем из промежутка: $' + (excl.length ? excl.map(e => e.tex()).join(',\\ ') : '\\text{—}') + '$.', 'Exclude from the interval: $' + (excl.length ? excl.map(e => e.tex()).join(',\\ ') : '\\text{—}') + '$.')
      ],
      barem: [{ pts: 1, t: L('Existența lui $\\tan\\alpha$', 'Существование $\\tan\\alpha$', 'Existence of $\\tan\\alpha$') }, { pts: 2, t: L('$\\det A$ și factorizarea', '$\\det A$ и разложение на множители', '$\\det A$ and factoring') }, { pts: 3, t: L('Soluțiile lui $\\det A=0$ în interval', 'Решения $\\det A=0$ в промежутке', 'Solutions of $\\det A=0$ in the interval') }, { pts: 2, t: L('Răspunsul', 'Ответ', 'The answer') }],
      pred: (a, eps) => pred(a / Math.PI, eps)
    };
  }

  const th = (h, p) => ({ h, p });
  C.registerTopic({
    id: 'matrices', n: 8,
    title: L('Matrice și determinanți', 'Матрицы и определители', 'Matrices and determinants'),
    max: 8,
    families: [
      { id: 'mx-det2', lvl: 1, exam: false, gen: r => famDetNum(r, 2) },
      { id: 'mx-invlin', lvl: 1, exam: false, gen: famInvLin },
      { id: 'mx-det3', lvl: 2, exam: false, gen: r => famDetNum(r, 3) },
      { id: 'mx-deq2', lvl: 2, exam: false, gen: r => famParam(r, 2, 'eq') },
      { id: 'mx-inv2', lvl: 2, exam: false, gen: r => famParam(r, 2, 'inv') },
      { id: 'mx-deq3', lvl: 3, exam: true, gen: r => famParam(r, 3, 'eq') },
      { id: 'mx-inv3', lvl: 3, exam: true, gen: r => famParam(r, 3, 'inv') },
      { id: 'mx-trig', lvl: 3, exam: true, gen: famTrig }
    ],
    theory: [
      th(L('1. Determinantul', '1. Определитель', '1. The determinant'), L('$\\det\\begin{pmatrix}a&b\\\\c&d\\end{pmatrix}=ad-bc$. Pentru $3\\times3$: regula lui Sarrus sau dezvoltarea după o linie.', '$\\det\\begin{pmatrix}a&b\\\\c&d\\end{pmatrix}=ad-bc$. Для $3\\times3$: правило Саррюса или разложение по строке.', '$\\det\\begin{pmatrix}a&b\\\\c&d\\end{pmatrix}=ad-bc$. For $3\\times3$: Sarrus\' rule or expansion along a row.')),
      th(L('2. Matrice inversabilă', '2. Обратимая матрица', '2. Invertible matrix'), L('$A$ este inversabilă $\\iff\\det A\\ne0$. Ecuația $\\det A=0$ dă valorile parametrului pentru care $A$ NU este inversabilă.', '$A$ обратима $\\iff\\det A\\ne0$. Уравнение $\\det A=0$ даёт значения параметра, при которых $A$ НЕ обратима.', '$A$ is invertible $\\iff\\det A\\ne0$. The equation $\\det A=0$ gives the parameter values for which $A$ is NOT invertible.')),
      th(L('3. Intrări trigonometrice', '3. Тригонометрические элементы', '3. Trigonometric entries'), L('Dacă apare $\\tan\\alpha$, excludeți $\\cos\\alpha=0$. După factorizare ($\\sin\\alpha(\\ldots)$) verificați și factorii care se anulează în interval.', 'Если есть $\\tan\\alpha$, исключите $\\cos\\alpha=0$. После разложения на множители ($\\sin\\alpha(\\ldots)$) проверьте и множители, обращающиеся в нуль в промежутке.', 'If $\\tan\\alpha$ appears, exclude $\\cos\\alpha=0$. After factoring ($\\sin\\alpha(\\ldots)$) check every factor that vanishes in the interval.')),
      th(L('4. Introducerea răspunsului', '4. Ввод ответа', '4. Typing the answer'), L('Ecuație: <code>{-1; 2}</code>; inversabilă: <code>(-inf;-1)∪(-1;2)∪(2;inf)</code>; unghiuri: <code>(π;4π/3)∪(4π/3;3π/2)</code>.', 'Уравнение: <code>{-1; 2}</code>; обратимость: <code>(-inf;-1)∪(-1;2)∪(2;inf)</code>; углы: <code>(π;4π/3)∪(4π/3;3π/2)</code>.', 'Equation: <code>{-1; 2}</code>; invertible: <code>(-inf;-1)∪(-1;2)∪(2;inf)</code>; angles: <code>(π;4π/3)∪(4π/3;3π/2)</code>.'))
    ],
    example: {
      src: L('Examen 2025, pretestare (tip item 5)', 'Экзамен 2025, претест (тип задания 5)', 'Exam 2025, pre-test (item-5 type)'),
      text: join(C.L('Aflați valorile reale $\\alpha\\in\\left(\\pi;\\frac{7\\pi}{4}\\right)$ pentru care matricea $A=\\begin{pmatrix}1&-\\sin\\alpha\\\\2&\\tan\\alpha\\end{pmatrix}$ este inversabilă.', 'Найдите действительные значения $\\alpha\\in\\left(\\pi;\\frac{7\\pi}{4}\\right)$, при которых матрица $A=\\begin{pmatrix}1&-\\sin\\alpha\\\\2&\\tan\\alpha\\end{pmatrix}$ обратима.', 'Find the real values $\\alpha\\in\\left(\\pi;\\frac{7\\pi}{4}\\right)$ for which $A=\\begin{pmatrix}1&-\\sin\\alpha\\\\2&\\tan\\alpha\\end{pmatrix}$ is invertible.'), same('')),
      steps: [
        { pts: 1, t: same('$\\alpha\\ne\\frac{3\\pi}2$ ($\\tan\\alpha$ не существует)') },
        { pts: 1, t: same('$\\det A=\\tan\\alpha+2\\sin\\alpha$') },
        { pts: 1, t: same('$=\\sin\\alpha\\left(\\frac1{\\cos\\alpha}+2\\right)$') },
        { pts: 2, t: same('$\\sin\\alpha\\ne0$ на $\\left(\\pi;\\frac{7\\pi}4\\right)$') },
        { pts: 2, t: same('$\\frac1{\\cos\\alpha}+2=0\\Rightarrow\\cos\\alpha=-\\frac12\\Rightarrow\\alpha=\\frac{4\\pi}3$') },
        { pts: 1, t: same('Ответ') }
      ],
      answer: '$\\alpha\\in\\left(\\pi;\\frac{7\\pi}4\\right)\\setminus\\left\\{\\frac{4\\pi}3;\\frac{3\\pi}2\\right\\}$'
    }
  });
})();
