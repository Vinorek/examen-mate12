/* Тема 6. Иррациональные уравнения и неравенства (задания 3 и 5 экзамена). */
(function () {
  'use strict';
  const isNode = typeof module !== 'undefined' && module.exports;
  const C = isNode ? require('../core.js') : window.Core;
  if (isNode) require('../gen.js');
  const G = C.gen;
  const { Fr, L } = C;
  const { K, X, add, sub, mul, pow, neg, sqrt, rel, cmp, FLIP, REL, buildSet, scanRoots, same, join, SOLVE_R, SOLVE_I } = G;

  const OPS = ['<', '<=', '>', '>='];
  const linX = (s, a) => { // s·x + a
    const t = s === 1 ? X : s === -1 ? neg(X) : s > 0 ? mul(K(s), X) : neg(mul(K(-s), X));
    return a === 0 ? t : add(t, K(a));
  };
  const par = v => (v < 0 ? '(' + v + ')' : String(v));
  const answerRoots = roots => [{ label: 'x \\in', type: 'nums', ans: roots }];
  const BAREM_EQ = [
    { pts: 2, t: L('Condițiile de existență', 'ОДЗ (условия существования)', 'Domain conditions') },
    { pts: 3, t: L('Ridicarea la pătrat și ecuația rezultantă', 'Возведение в квадрат и полученное уравнение', 'Squaring and the resulting equation') },
    { pts: 3, t: L('Rădăcinile și verificarea (selectarea)', 'Корни и проверка (отбор)', 'The roots and the check (selection)') }
  ];
  const BAREM_IN = [
    { pts: 2, t: L('Domeniul și semnul părții drepte', 'ОДЗ и знак правой части', 'Domain and the sign of the right-hand side') },
    { pts: 3, t: L('Ridicarea la pătrat pe cazuri', 'Возведение в квадрат по случаям', 'Squaring case by case') },
    { pts: 3, t: L('Rezolvarea inecuației pătratice și răspunsul', 'Решение квадратного неравенства и ответ', 'Solving the quadratic inequality and the answer') }
  ];
  const rationalize = x => { for (let d = 1; d <= 6; d++) { const n = Math.round(x * d); if (Math.abs(x - n / d) < 1e-7) return new Fr(n, d); } return null; };

  /* ---------- 1. √(s·x + a) = x − b ---------- */
  function famEq1(r) {
    for (;;) {
      const s = r.pick([1, -1]);
      const r1 = r.int(-4, 3), r2 = r.int(r1 + 1, 6);
      // x + a·... : s x + a = (x−b)²  →  x² − (2b + s)x + b² − a = 0
      const sum = r1 + r2;
      const twoB = sum - s;
      if (twoB % 2 !== 0) continue;
      const b = twoB / 2, a = b * b - r1 * r2;
      if (Math.abs(a) > 20 || Math.abs(b) > 6) continue;
      const lhs = sqrt(linX(s, a)), rhs = b === 0 ? X : (b > 0 ? sub(X, b) : add(X, -b));
      const valid = [r1, r2].filter(v => v >= b && s * v + a >= 0);
      if (!valid.length) continue;
      const ans = valid.map(v => new Fr(v));
      const dom = s === 1 ? 'x\\ge ' + (-a) : 'x\\le ' + a;
      return {
        sig: 'ir1:' + lhs.t + rhs.t,
        text: join(SOLVE_R, same('$' + rel(lhs, '=', rhs) + '$.')),
        fields: answerRoots(ans),
        hint: L('$\\sqrt{f}=g\\iff g\\ge0$ și $f=g^2$. Rezolvați ecuația pătratică și verificați condiția $g\\ge0$.', '$\\sqrt{f}=g\\iff g\\ge0$ и $f=g^2$. Решите квадратное уравнение и проверьте условие $g\\ge0$.', '$\\sqrt{f}=g\\iff g\\ge0$ and $f=g^2$. Solve the quadratic and check $g\\ge0$.'),
        sol: [
          same('$' + rhs.t + '\\ge0\\Rightarrow x\\ge' + b + '$.'),
          same('$' + linX(s, a).t + '=(' + rhs.t + ')^2$.'),
          same('$x^2' + (-(2 * b + s) === 0 ? '' : (-(2 * b + s) < 0 ? '' : '+') + (-(2 * b + s)) + 'x') + (b * b - a === 0 ? '' : (b * b - a < 0 ? '' : '+') + (b * b - a)) + '=0\\Rightarrow x_1=' + r1 + ',\\ x_2=' + r2 + '$.'),
          L('Cu $x\\ge' + b + '$ convin: $' + valid.join(',\\ ') + '$.', 'Условию $x\\ge' + b + '$ удовлетворяют: $' + valid.join(',\\ ') + '$.', 'With $x\\ge' + b + '$ the valid ones are: $' + valid.join(',\\ ') + '$.')
        ],
        barem: BAREM_EQ,
        res: xx => lhs.f(xx) - rhs.f(xx), scan: [-15, 15], step: 0.002
      };
    }
  }

  /* ---------- 2. √(x+p) + √(x+q) = c (корень единственный) ---------- */
  function famEqSum(r) {
    for (;;) {
      const x0 = r.int(-3, 6), m = r.int(1, 5), n = r.int(1, 5);
      const p = m * m - x0, q = n * n - x0;
      if (p === q || Math.abs(p) > 25 || Math.abs(q) > 25) continue;
      const c = m + n;
      const lhs = add(sqrt(add(X, p)), sqrt(add(X, q)));
      return {
        sig: 'irs:' + lhs.t + c,
        text: join(SOLVE_R, same('$' + rel(lhs, '=', c) + '$.')),
        fields: answerRoots([new Fr(x0)]),
        hint: L('Izolați un radical, ridicați la pătrat, apoi repetați; verificați rădăcina.', 'Уединив один корень, возведите в квадрат; повторите; проверьте корень. Либо заметьте, что левая часть возрастает.', 'Isolate one radical, square, repeat; check the root. Or note that the left side is increasing.'),
        sol: [
          same('$x+' + par(p) + '\\ge0,\\ x+' + par(q) + '\\ge0\\Rightarrow x\\ge' + (-Math.min(p, q)) + '$.'),
          L('Funcția din stânga este strict crescătoare, deci ecuația are cel mult o rădăcină.', 'Левая часть строго возрастает, поэтому корень не более одного.', 'The left side is strictly increasing, so there is at most one root.'),
          same('$x=' + x0 + ':\\ \\sqrt{' + (x0 + p) + '}+\\sqrt{' + (x0 + q) + '}=' + m + '+' + n + '=' + c + '$.')
        ],
        barem: BAREM_EQ,
        res: xx => lhs.f(xx) - c, scan: [-30, 40], step: 0.002
      };
    }
  }

  /* ---------- 3. k·√(c − d·x²) = ±x (экзамен 2025) ---------- */
  const TAB = [];
  for (let k = 1; k <= 4; k++) for (let d = 1; d <= 4; d++) for (let c = 1; c <= 9; c++) {
    const q = new Fr(k * k * c, 1 + k * k * d);
    const n = q.n, dd = q.d;
    if (Math.sqrt(n) % 1 === 0 && Math.sqrt(dd) % 1 === 0) TAB.push([k, d, c, new Fr(Math.sqrt(n), Math.sqrt(dd))]);
  }
  function famEqMinus(r) {
    const [k, d, c, x0] = r.pick(TAB);
    const sg = r.pick([1, -1]); // k√(...) = −x  (sg=1)  или  = x (sg=−1)
    const lhs = mul(K(k), sqrt(sub(K(c), mul(K(d), pow(X, 2)))));
    const rhs = sg === 1 ? neg(X) : X;
    const ans = sg === 1 ? x0.neg() : x0;
    const kk = k === 1 ? '' : k;
    return {
      sig: 'irm:' + lhs.t + rhs.t,
      text: join(SOLVE_R, same('$' + rel(lhs, '=', rhs) + '$.')),
      fields: answerRoots([ans]),
      hint: L('Partea stângă este $\\ge0$, deci și partea dreaptă trebuie să fie $\\ge0$. Ridicați la pătrat.', 'Левая часть $\\ge0$, значит и правая должна быть $\\ge0$. Возведите в квадрат.', 'The left side is $\\ge0$, so the right side must be $\\ge0$. Square.'),
      sol: [
        same('$\\begin{cases}' + (sg === 1 ? '-x\\ge0' : 'x\\ge0') + '\\\\ ' + (k * k === 1 ? '' : k * k) + '(' + c + '-' + (d === 1 ? '' : d) + 'x^2)=x^2\\end{cases}$.'),
        same('$' + (k * k * c) + '=' + (1 + k * k * d) + 'x^2\\Rightarrow x^2=' + new Fr(k * k * c, 1 + k * k * d).tex() + '\\Rightarrow x=\\pm' + x0.tex() + '$.'),
        L('Cu $' + (sg === 1 ? 'x\\le0' : 'x\\ge0') + '$: $x=' + ans.tex() + '$.', 'С условием $' + (sg === 1 ? 'x\\le0' : 'x\\ge0') + '$: $x=' + ans.tex() + '$.', 'With $' + (sg === 1 ? 'x\\le0' : 'x\\ge0') + '$: $x=' + ans.tex() + '$.')
      ],
      barem: [{ pts: 4, t: L('Sistemul de condiții (câte 2 p.)', 'Получение системы (по 2 б. за условие)', 'Setting up the system (2 pts per condition)') }, { pts: 2, t: L('Rezolvarea ecuației', 'Решение уравнения', 'Solving the equation') }, { pts: 2, t: L('Alegerea soluției și răspunsul', 'Выбор решения и запись ответа', 'Choosing the solution and the answer') }],
      res: xx => lhs.f(xx) - rhs.f(xx), scan: [-8, 8], step: 0.0005
    };
  }

  /* ---------- 4. √(a x + b) = √(x + c) + d: корни ищем при генерации ---------- */
  function famEqTwo(r) {
    for (let guard = 0; guard < 400; guard++) {
      const m = r.pick([2, 3, 4, 5]), b = r.int(-3, 3), c = r.int(-4, 4), d = r.pick([1, 2, 3, -1]);
      const lhs = sqrt(add(mul(K(m), X), b)), rhs = add(sqrt(add(X, c)), d);
      const res = xx => lhs.f(xx) - rhs.f(xx);
      const found = scanRoots(res, -12, 40, 0.01).map(rationalize);
      if (!found.length || found.some(v => v === null)) continue;
      if (found.some(v => Math.abs(res(v.num())) > 1e-9)) continue;
      return {
        sig: 'ir2:' + lhs.t + rhs.t,
        text: join(SOLVE_R, same('$' + rel(lhs, '=', rhs) + '$.')),
        fields: answerRoots(found),
        hint: L('Ridicați la pătrat de două ori, izolând radicalul; verificați fiecare rădăcină prin substituție.', 'Возведите в квадрат дважды, уединяя корень; проверьте каждый корень подстановкой.', 'Square twice, isolating the radical; check each root by substitution.'),
        sol: [
          same('$' + m + 'x' + (b === 0 ? '' : (b < 0 ? '' : '+') + b) + '\\ge0,\\ x' + (c < 0 ? '' : '+') + c + '\\ge0$.'),
          L('Ridicăm la pătrat, izolăm radicalul și ridicăm din nou la pătrat; obținem rădăcinile candidate.', 'Возводим в квадрат, уединяем корень и возводим снова; получаем кандидатов в корни.', 'Square, isolate the radical and square again; we get candidate roots.'),
          L('Verificare prin substituție — rădăcini valide: $' + found.map(v => v.tex()).join(';\\ ') + '$.', 'Проверка подстановкой — корни: $' + found.map(v => v.tex()).join(';\\ ') + '$.', 'Check by substitution — valid roots: $' + found.map(v => v.tex()).join(';\\ ') + '$.')
        ],
        barem: BAREM_EQ,
        res, scan: [-12, 40], step: 0.01
      };
    }
    return famEq1(r);
  }

  /* ---------- 5. неравенство √(s x + a) ∘ x − b ---------- */
  function famIneq1(r) {
    for (;;) {
      const s = r.pick([1, -1]);
      const r1 = r.int(-4, 3), r2 = r.int(r1 + 1, 6), op = r.pick(OPS);
      const twoB = r1 + r2 - s;
      if (twoB % 2 !== 0) continue;
      const b = twoB / 2, a = b * b - r1 * r2;
      if (Math.abs(a) > 20 || Math.abs(b) > 6) continue;
      const lhs = sqrt(linX(s, a)), rhs = b === 0 ? X : (b > 0 ? sub(X, b) : add(X, -b));
      const pred = (x, eps) => cmp(op, lhs.f(x), rhs.f(x), eps);
      const set = buildSet(pred, [new Fr(r1), new Fr(r2), new Fr(b), new Fr(s === 1 ? -a : a)]);
      return {
        sig: 'iri:' + lhs.t + op + rhs.t,
        text: join(SOLVE_I, same('$' + rel(lhs, op, rhs) + '$.')),
        fields: [{ label: 'S =', type: 'set', ans: set }],
        hint: (op === '>' || op === '>=')
          ? L('$\\sqrt f\\ge g$: cazul $g<0$ (cu $f\\ge0$) sau $g\\ge0$ (cu $f\\ge g^2$). Reuniți soluțiile.', '$\\sqrt f\\ge g$: случай $g<0$ (при $f\\ge0$) или $g\\ge0$ (при $f\\ge g^2$). Объедините решения.', '$\\sqrt f\\ge g$: the case $g<0$ (with $f\\ge0$) or $g\\ge0$ (with $f\\ge g^2$). Unite the solutions.')
          : L('$\\sqrt f\\le g\\iff f\\ge0,\\ g\\ge0,\\ f\\le g^2$.', '$\\sqrt f\\le g\\iff f\\ge0,\\ g\\ge0,\\ f\\le g^2$.', '$\\sqrt f\\le g\\iff f\\ge0,\\ g\\ge0,\\ f\\le g^2$.'),
        sol: [
          same('$' + linX(s, a).t + '\\ge0$; $g=' + rhs.t + '$.'),
          same('$(' + rhs.t + ')^2=' + linX(s, a).t + '$ при $x=' + r1 + '$ и $x=' + r2 + '$; $g=0$ при $x=' + b + '$.'.replace('при', '\\text{ — }').replace(/\$\.$/, '$.')).ru ? L('Punctele critice: $' + r1 + ',\\ ' + r2 + ',\\ ' + b + ',\\ ' + (s === 1 ? -a : a) + '$.', 'Критические точки: $' + r1 + ',\\ ' + r2 + ',\\ ' + b + ',\\ ' + (s === 1 ? -a : a) + '$.', 'Critical points: $' + r1 + ',\\ ' + r2 + ',\\ ' + b + ',\\ ' + (s === 1 ? -a : a) + '$.') : null,
          L('Analizăm semnele pe intervale. Răspuns: $S=' + C.setTex(set) + '$.', 'Исследуем знаки на промежутках. Ответ: $S=' + C.setTex(set) + '$.', 'Analyse the signs on the intervals. Answer: $S=' + C.setTex(set) + '$.')
        ],
        barem: BAREM_IN, pred
      };
    }
  }

  /* ---------- 6. √(x² − (u+v)x + uv) ∘ x + m ---------- */
  function famIneq2(r) {
    for (;;) {
      const u = r.int(-4, 2), v = r.int(u + 1, 5), m = r.int(-4, 4), op = r.pick(OPS);
      const pC = -(u + v), qC = u * v;
      if (pC - 2 * m === 0) continue;
      const rad = add(add(pow(X, 2), pC === 0 ? K(0) : mul(K(pC), X)), K(qC));
      const rad2 = pC === 0 ? add(pow(X, 2), K(qC)) : add(add(pow(X, 2), mul(K(pC), X)), K(qC));
      void rad;
      const lhs = sqrt(rad2), rhs = m === 0 ? X : (m > 0 ? add(X, m) : sub(X, -m));
      const xs = new Fr(m * m - qC, pC - 2 * m);
      const pred = (x, eps) => cmp(op, lhs.f(x), rhs.f(x), eps);
      const set = buildSet(pred, [new Fr(u), new Fr(v), new Fr(-m), xs]);
      return {
        sig: 'iri2:' + lhs.t + op + rhs.t,
        text: join(SOLVE_I, same('$' + rel(lhs, op, rhs) + '$.')),
        fields: [{ label: 'S =', type: 'set', ans: set }],
        hint: L('Domeniul: $f\\ge0$. Studiați separat cazurile $g<0$ și $g\\ge0$.', 'ОДЗ: $f\\ge0$. Рассмотрите отдельно случаи $g<0$ и $g\\ge0$.', 'Domain: $f\\ge0$. Consider the cases $g<0$ and $g\\ge0$ separately.'),
        sol: [
          same('$x^2' + (pC === 0 ? '' : (pC < 0 ? '' : '+') + pC + 'x') + (qC === 0 ? '' : (qC < 0 ? '' : '+') + qC) + '\\ge0\\Rightarrow x\\le' + u + '\\text{ sau }x\\ge' + v + '$.'.replace('\\text{ sau }', '\\ \\lor\\ ')),
          same('$x=' + (-m) + '$ — $g=0$; $x^2' + (pC === 0 ? '' : (pC < 0 ? '' : '+') + pC + 'x') + (qC === 0 ? '' : (qC < 0 ? '' : '+') + qC) + '=(' + rhs.t + ')^2\\Rightarrow x=' + xs.tex() + '$.'),
          L('Analiză pe cazuri. Răspuns: $S=' + C.setTex(set) + '$.', 'Разбор по случаям. Ответ: $S=' + C.setTex(set) + '$.', 'Case analysis. Answer: $S=' + C.setTex(set) + '$.')
        ],
        barem: BAREM_IN, pred
      };
    }
  }

  const th = (h, p) => ({ h, p });
  C.registerTopic({
    id: 'irrational', n: 6,
    title: L('Ecuații și inecuații iraționale', 'Иррациональные уравнения и неравенства', 'Irrational equations and inequalities'),
    max: 8,
    families: [
      { id: 'ir-eq1', lvl: 1, exam: false, gen: famEq1 },
      { id: 'ir-eq-sum', lvl: 2, exam: false, gen: famEqSum },
      { id: 'ir-ineq1', lvl: 2, exam: false, gen: famIneq1 },
      { id: 'ir-eq-minus', lvl: 3, exam: true, gen: famEqMinus },
      { id: 'ir-eq-two', lvl: 3, exam: true, gen: famEqTwo },
      { id: 'ir-ineq2', lvl: 3, exam: true, gen: famIneq2 }
    ],
    theory: [
      th(L('1. Ecuația $\\sqrt f=g$', '1. Уравнение $\\sqrt f=g$', '1. The equation $\\sqrt f=g$'), L('$\\sqrt f=g\\iff\\begin{cases}g\\ge0\\\\ f=g^2\\end{cases}$. Condiția $f\\ge0$ rezultă din $f=g^2$.', '$\\sqrt f=g\\iff\\begin{cases}g\\ge0\\\\ f=g^2\\end{cases}$. Условие $f\\ge0$ следует из $f=g^2$.', '$\\sqrt f=g\\iff\\begin{cases}g\\ge0\\\\ f=g^2\\end{cases}$. The condition $f\\ge0$ follows from $f=g^2$.')),
      th(L('2. Mai mulți radicali', '2. Несколько корней', '2. Several radicals'), L('Izolați un radical și ridicați la pătrat; repetați. Rădăcinile se verifică prin substituție (ridicarea la pătrat poate adăuga rădăcini străine).', 'Уединяйте корень и возводите в квадрат; повторяйте. Корни проверяйте подстановкой (возведение в квадрат может добавить посторонние корни).', 'Isolate a radical and square; repeat. Check the roots by substitution (squaring can add extraneous roots).')),
      th(L('3. Inecuații', '3. Неравенства', '3. Inequalities'), L('$\\sqrt f\\le g\\iff f\\ge0,\\ g\\ge0,\\ f\\le g^2$. $\\ \\sqrt f\\ge g\\iff\\left[\\begin{array}{l}g<0,\\ f\\ge0\\\\ g\\ge0,\\ f\\ge g^2\\end{array}\\right.$', '$\\sqrt f\\le g\\iff f\\ge0,\\ g\\ge0,\\ f\\le g^2$. $\\ \\sqrt f\\ge g\\iff\\left[\\begin{array}{l}g<0,\\ f\\ge0\\\\ g\\ge0,\\ f\\ge g^2\\end{array}\\right.$', '$\\sqrt f\\le g\\iff f\\ge0,\\ g\\ge0,\\ f\\le g^2$. $\\ \\sqrt f\\ge g\\iff\\left[\\begin{array}{l}g<0,\\ f\\ge0\\\\ g\\ge0,\\ f\\ge g^2\\end{array}\\right.$')),
      th(L('4. Introducerea răspunsului', '4. Ввод ответа', '4. Typing the answer'), L('Ecuație: <code>{-2/3}</code>; inecuație: <code>(-inf;-2]∪{2}</code>.', 'Уравнение: <code>{-2/3}</code>; неравенство: <code>(-inf;-2]∪{2}</code>.', 'Equation: <code>{-2/3}</code>; inequality: <code>(-inf;-2]∪{2}</code>.'))
    ],
    example: {
      src: L('Examen 2025, sesiunea de bază, item 3 (8 p.)', 'Экзамен 2025, основная сессия, задание 3 (8 б.)', 'Exam 2025, main session, item 3 (8 pts)'),
      text: join(SOLVE_R, same('$2\\sqrt{1-2x^2}=-x$.')),
      steps: [
        { pts: 4, t: same('$\\begin{cases}-x\\ge0\\\\ 4(1-2x^2)=x^2\\end{cases}$ (по 2 б. за условие)') },
        { pts: 2, t: same('$4-8x^2=x^2\\Rightarrow x^2=\\frac49\\Rightarrow x=\\pm\\frac23$') },
        { pts: 2, t: same('$x\\le0\\Rightarrow x=-\\frac23$') }
      ],
      answer: '$S=\\left\\{-\\frac23\\right\\}$'
    }
  });
})();
