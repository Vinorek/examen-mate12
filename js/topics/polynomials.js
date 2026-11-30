/* Тема 3. Многочлены: остаток (Безу), частное (Горнер), корни, параметры, кратный корень. */
(function () {
  'use strict';
  const isNode = typeof module !== 'undefined' && module.exports;
  const C = isNode ? require('../core.js') : window.Core;
  if (isNode) require('../gen.js');
  const G = C.gen;
  const { Fr, L } = C;
  const { same, join, polyTex, polyTxt, polyEval, polyEvalNum, synth, polyFromRoots, polyDeriv, scanRoots } = G;

  const NAME = 'P(X)';
  const divTex = a => (a < 0 ? 'X+' + (-a) : 'X-' + a);
  const lcm = (a, b) => (a * b) / (function g(x, y) { return y ? g(y, x % y) : Math.abs(x); })(a, b);
  const intPoly = (roots, r, lead) => {
    let c = polyFromRoots(roots, lead || 1);
    let m = 1; c.forEach(q => { m = lcm(m, q.d); });
    c = c.map(q => q.mul(m));
    return c;
  };
  const randRoots = (r, n) => {
    const pool = [-3, -2, -1, 1, 2, 3, 4, new Fr(1, 2), new Fr(-1, 2), new Fr(3, 2), new Fr(1, 3)];
    const out = [];
    while (out.length < n) { const v = new Fr(0).add(r.pick(pool)); if (!out.some(q => q.eq(v))) out.push(v); }
    return out;
  };
  const randPoly = (r, deg) => { const c = [new Fr(r.pick([1, 1, 2, -1]))]; for (let i = 0; i < deg; i++) c.push(new Fr(r.int(-6, 6))); return c; };
  /* пошаговая подстановка P(a): c3·a³ + ... */
  const substStr = (c, a) => {
    const n = c.length - 1;
    const parts = [];
    c.forEach((q, i) => {
      if (q.n === 0) return;
      const e = n - i, av = a < 0 ? '(' + a + ')' : String(a);
      parts.push((q.n < 0 ? '-' : '+') + (e === 0 ? Math.abs(q.n) : (Math.abs(q.n) === 1 ? '' : Math.abs(q.n) + '\\cdot ') + av + (e > 1 ? '^{' + e + '}' : '')));
    });
    let s = parts.join('');
    return s[0] === '+' ? s.slice(1) : s;
  };

  /* ---------- 1. остаток по теореме Безу ---------- */
  function famRem(r) {
    const c = randPoly(r, r.pick([3, 3, 4])), a = r.nz(-3, 3);
    const rem = polyEval(c, a);
    return {
      sig: 'rem:' + polyTex(c) + a,
      text: join(C.L('Aflați restul împărțirii polinomului ', 'Найдите остаток от деления многочлена ', 'Find the remainder when the polynomial '), same('$' + NAME + '=' + polyTex(c, 'X') + '$ '), C.L('la binomul ', 'на бином ', 'is divided by the binomial '), same('$' + divTex(a) + '$.')),
      fields: [{ label: L('Rest:', 'Остаток:', 'Remainder:'), type: 'num', ans: rem }],
      hint: L('Teorema lui Bézout: restul împărțirii la $X-a$ este $P(a)$.', 'Теорема Безу: остаток от деления на $X-a$ равен $P(a)$.', 'Bézout\'s theorem: the remainder on division by $X-a$ is $P(a)$.'),
      sol: [same('$' + NAME.replace('X', 'X') + '$, $X-a=' + divTex(a) + '\\Rightarrow a=' + a + '$.'), same('$P(' + a + ')=' + substStr(c, a) + '=' + rem.tex() + '$.')],
      barem: [{ pts: 2, t: L('Aplicarea teoremei lui Bézout', 'Применение теоремы Безу', 'Applying Bézout\'s theorem') }, { pts: 2, t: L('Calculul valorii $P(a)$', 'Вычисление $P(a)$', 'Computing $P(a)$') }, { pts: 1, t: L('Răspunsul', 'Ответ', 'Answer') }],
      selfTest() { return polyEvalNum(c, a) === rem.num() ? true : 'rem'; }
    };
  }

  /* ---------- 2. частное при делении на X−a (остаток 0) ---------- */
  function famQuot(r) {
    const a = r.nz(-3, 3), q = randPoly(r, r.pick([2, 2, 3]));
    const c = polyFromRoots([new Fr(a)], 1).map(x => x); // X − a
    let P = [];
    // P = (X−a)·q
    const n = q.length;
    P = new Array(n + 1).fill(null).map(() => new Fr(0));
    q.forEach((co, i) => { P[i] = P[i].add(co); P[i + 1] = P[i + 1].sub(co.mul(a)); });
    void c;
    const qq = synth(P, a);
    return {
      sig: 'quot:' + polyTex(P) + a,
      text: join(C.L('Arătați că polinomul ', 'Покажите, что многочлен ', 'Show that the polynomial '), same('$' + NAME + '=' + polyTex(P, 'X') + '$ '), C.L('se împarte exact la ', 'делится без остатка на ', 'is divisible by '), same('$' + divTex(a) + '$'), C.L(' și aflați câtul.', ' и найдите частное.', ' and find the quotient.')),
      fields: [{ label: L('Cât:', 'Частное:', 'Quotient:'), type: 'poly', fn: x => polyEvalNum(qq.q, x), ansTex: polyTex(qq.q, 'X'), ansTxt: polyTxt(qq.q, 'x') }],
      hint: L('Calculați $P(a)=0$, apoi folosiți schema lui Horner.', 'Проверьте, что $P(a)=0$, затем примените схему Горнера. Введите частное через $x$.', 'Check that $P(a)=0$, then use Horner\'s scheme. Type the quotient using $x$.'),
      sol: [
        same('$P(' + a + ')=' + substStr(P, a) + '=0$.'),
        L('Schema lui Horner: coeficienții câtului sunt $' + qq.q.map(x => x.tex()).join(',\\ ') + '$.', 'Схема Горнера: коэффициенты частного $' + qq.q.map(x => x.tex()).join(',\\ ') + '$.', 'Horner\'s scheme: the quotient coefficients are $' + qq.q.map(x => x.tex()).join(',\\ ') + '$.'),
        same('$Q(X)=' + polyTex(qq.q, 'X') + '$.')
      ],
      barem: [{ pts: 2, t: L('$P(a)=0$ — divizibilitate', '$P(a)=0$ — делимость', '$P(a)=0$ — divisibility') }, { pts: 2, t: L('Împărțirea (Horner)', 'Деление (Горнер)', 'The division (Horner)') }, { pts: 1, t: L('Câtul', 'Частное', 'The quotient') }],
      selfTest() { return qq.r.n === 0 && polyEvalNum(P, a) === 0 ? true : 'remainder not 0'; }
    };
  }

  /* ---------- 3. параметр: остаток / делимость / корень ---------- */
  function coefStr(al, be) { // α·a + β
    if (al === 0) return String(be);
    const as = (al === 1 ? '' : al === -1 ? '-' : String(al)) + 'a';
    return be === 0 ? as : '(' + as + (be < 0 ? '' : '+') + be + ')';
  }
  function polyTexA(co) { // co[i] = [α, β] для степени n−i
    const n = co.length - 1;
    let s = '';
    co.forEach(([al, be], i) => {
      if (al === 0 && be === 0) return;
      const e = n - i;
      let cs = coefStr(al, be), sign = '+';
      const single = al === 0 || be === 0;
      if (single) { if (cs[0] === '-') { sign = '-'; cs = cs.slice(1); } }
      let body;
      if (e === 0) body = cs;
      else body = (cs === '1' ? '' : cs) + 'X' + (e > 1 ? '^{' + e + '}' : '');
      s += (s === '' ? (sign === '-' ? '-' : '') : sign) + body;
    });
    return s;
  }
  function famParam(r, exam) {
    for (;;) {
      const deg = r.pick([3, 3, 4]);
      const co = [];
      for (let i = 0; i <= deg; i++) co.push([0, 0]);
      co[0] = [0, r.pick([1, 1, -1, 2])];
      // параметр стоит в одном-двух коэффициентах
      const pos = r.pick([1, 2, 3].filter(i => i <= deg));
      co[pos] = [r.pick([1, -1, 2]), r.int(-3, 3)];
      if (exam && deg - 1 !== pos) { const p2 = r.pick([1, 2, 3].filter(i => i <= deg && i !== pos)); co[p2] = [r.pick([1, -1]), r.int(-3, 3)]; }
      for (let i = 1; i <= deg; i++) if (co[i][0] === 0) co[i] = [0, r.int(-5, 5)];
      const rr = r.pick([-2, -1, 1, 2, 3]);
      const kind = r.pick(['rem', 'div', 'root']);
      const Rv = kind === 'rem' ? r.int(-6, 9) : 0;
      // P(rr) = A·a + B
      let A = 0, B = 0;
      co.forEach(([al, be], i) => { const pw = Math.pow(rr, deg - i); A += al * pw; B += be * pw; });
      if (A === 0) continue;
      const a = new Fr(Rv - B, A);
      const ptex = polyTexA(co);
      const askTex = kind === 'rem' ? C.L('restul împărțirii lui $P(X)$ la $' + divTex(rr) + '$ este $' + Rv + '$', 'остаток от деления $P(X)$ на $' + divTex(rr) + '$ равен $' + Rv + '$', 'the remainder of $P(X)$ divided by $' + divTex(rr) + '$ equals $' + Rv + '$')
        : kind === 'div' ? C.L('$P(X)$ se împarte exact la $' + divTex(rr) + '$', '$P(X)$ делится без остатка на $' + divTex(rr) + '$', '$P(X)$ is divisible by $' + divTex(rr) + '$')
          : C.L('$X=' + rr + '$ este rădăcină a polinomului $P(X)$', '$X=' + rr + '$ является корнем многочлена $P(X)$', '$X=' + rr + '$ is a root of $P(X)$');
      const Atex = String(A), Btex = String(B);
      return {
        sig: 'par:' + ptex + rr + kind + Rv,
        text: join(C.L('Fie $P(X)=' + ptex + '$. Aflați valorile reale ale lui $a$ pentru care ', 'Дан многочлен $P(X)=' + ptex + '$. Найдите действительные значения $a$, при которых ', 'Given $P(X)=' + ptex + '$. Find the real values of $a$ for which '), askTex, same('.')),
        fields: [{ label: 'a =', type: 'num', ans: a }],
        hint: L('Folosiți teorema lui Bézout: $P(' + rr + ')=' + Rv + '$ și rezolvați ecuația în $a$.', 'Используйте теорему Безу: $P(' + rr + ')=' + Rv + '$ и решите уравнение относительно $a$.', 'Use Bézout\'s theorem: $P(' + rr + ')=' + Rv + '$ and solve for $a$.'),
        sol: [
          same('$P(' + rr + ')=' + Atex + 'a' + (B < 0 ? '' : '+') + Btex + '$.'),
          same('$' + Atex + 'a' + (B < 0 ? '' : '+') + Btex + '=' + Rv + '\\Rightarrow a=' + a.tex() + '$.')
        ],
        barem: [{ pts: 3, t: L('Teorema lui Bézout / condiția $P(a)$', 'Теорема Безу / условие на $P(a)$', 'Bézout\'s theorem / the condition on $P(a)$') }, { pts: 3, t: L('Ecuația liniară în $a$', 'Линейное уравнение относительно $a$', 'The linear equation in $a$') }, { pts: 2, t: L('Valoarea lui $a$', 'Значение $a$', 'The value of $a$') }],
        selfTest() {
          // подставляем a и считаем P(rr) прямо по коэффициентам
          let v = 0; co.forEach(([al, be], i) => { v += (al * a.num() + be) * Math.pow(rr, deg - i); });
          return Math.abs(v - Rv) < 1e-9 ? true : 'P(r)=' + v;
        }
      };
    }
  }

  /* ---------- 4. известный корень, найти остальные ---------- */
  function famRoots(r, exam) {
    for (;;) {
      const n = exam ? r.pick([3, 4]) : 3;
      const roots = randRoots(r, n);
      const lead = r.pick([1, 1, 2]);
      const P = intPoly(roots, r, lead);
      if (P.some(q => Math.abs(q.n) > 60)) continue;
      const known = roots[r.int(0, n - 1)];
      const rest = roots.filter(q => q !== known);
      const qq = synth(P, known);
      const all = P.map(q => q);
      return {
        sig: 'roots:' + polyTex(P) + known.txt(),
        text: join(C.L('Fie $' + NAME + '=' + polyTex(P, 'X') + '$. Arătați că $X=' + known.tex() + '$ este rădăcină a polinomului și aflați celelalte rădăcini.', 'Дан многочлен $' + NAME + '=' + polyTex(P, 'X') + '$. Покажите, что $X=' + known.tex() + '$ есть корень многочлена, и найдите остальные корни.', 'Given $' + NAME + '=' + polyTex(P, 'X') + '$. Show that $X=' + known.tex() + '$ is a root and find the other roots.'), same('')),
        fields: [{ label: L('Celelalte rădăcini:', 'Остальные корни:', 'Other roots:'), type: 'nums', ans: rest }],
        hint: L('Împărțiți $P(X)$ la $X-' + known.tex() + '$ (Horner) și rezolvați ecuația obținută.', 'Разделите $P(X)$ на $X-' + known.tex() + '$ (Горнер) и решите полученное уравнение.', 'Divide $P(X)$ by $X-' + known.tex() + '$ (Horner) and solve the resulting equation.'),
        sol: [
          same('$P(' + known.tex() + ')=0$.'),
          L('Câtul prin Horner: $Q(X)=' + polyTex(qq.q, 'X') + '$.', 'Частное по схеме Горнера: $Q(X)=' + polyTex(qq.q, 'X') + '$.', 'Quotient by Horner: $Q(X)=' + polyTex(qq.q, 'X') + '$.'),
          L('Rezolvăm $Q(X)=0$: $X\\in\\{' + rest.map(q => q.tex()).join(';\\ ') + '\\}$.', 'Решаем $Q(X)=0$: $X\\in\\{' + rest.map(q => q.tex()).join(';\\ ') + '\\}$.', 'Solve $Q(X)=0$: $X\\in\\{' + rest.map(q => q.tex()).join(';\\ ') + '\\}$.')
        ],
        barem: [{ pts: 2, t: L('$P(a)=0$', '$P(a)=0$', '$P(a)=0$') }, { pts: 4, t: L('Câtul împărțirii', 'Частное деления', 'The quotient') }, { pts: 2, t: L('Rădăcinile câtului și răspunsul', 'Корни частного и ответ', 'The roots of the quotient and the answer') }],
        res: x => polyEvalNum(all, x), scan: [-6, 6], allRoots: roots,
        selfTest() { return polyEvalNum(P, known.num()) === 0 || Math.abs(polyEvalNum(P, known.num())) < 1e-9 ? true : 'not a root'; }
      };
    }
  }

  /* ---------- 5. кратный корень: найти a и b ---------- */
  function famDouble(r) {
    const p = r.int(-3, 3), q = r.int(-3, 3), x0 = r.nz(-3, 3);
    const a = -(4 * Math.pow(x0, 3) + 3 * p * x0 * x0 + 2 * q * x0);
    const b = -(Math.pow(x0, 4) + p * Math.pow(x0, 3) + q * x0 * x0 + a * x0);
    const parts = [new Fr(1), new Fr(p), new Fr(q)];
    const base = polyTex([new Fr(1), new Fr(p), new Fr(q)], 'X');
    const head = base.replace(/^X\^\{2\}/, 'X^{4}');
    // X^4 + pX^3 + qX^2 + aX + b — собираем вручную
    const hp = polyTex([new Fr(1), new Fr(p), new Fr(q), new Fr(0), new Fr(0)], 'X');
    const full = hp + '+aX+b';
    void parts; void head;
    return {
      sig: 'dbl:' + p + ':' + q + ':' + x0,
      text: join(C.L('Aflați valorile reale $a$ și $b$ pentru care $X=' + x0 + '$ este rădăcină dublă a polinomului $P(X)=' + full + '$.', 'Найдите действительные значения $a$ и $b$, при которых $X=' + x0 + '$ является двойным корнем многочлена $P(X)=' + full + '$.', 'Find the real values $a$ and $b$ for which $X=' + x0 + '$ is a double root of $P(X)=' + full + '$.'), same('')),
      fields: [{ label: 'a =', type: 'num', ans: new Fr(a) }, { label: 'b =', type: 'num', ans: new Fr(b) }],
      hint: L('Rădăcină dublă: $P(x_0)=0$ și $P\'(x_0)=0$.', 'Двойной корень: $P(x_0)=0$ и $P\'(x_0)=0$.', 'Double root: $P(x_0)=0$ and $P\'(x_0)=0$.'),
      sol: [
        same('$P\'(X)=4X^3' + (p ? (3 * p < 0 ? '' : '+') + 3 * p + 'X^2' : '') + (q ? (2 * q < 0 ? '' : '+') + 2 * q + 'X' : '') + '+a$.'),
        same('$P\'(' + x0 + ')=0\\Rightarrow a=' + a + '$.'),
        same('$P(' + x0 + ')=0\\Rightarrow b=' + b + '$.')
      ],
      barem: [{ pts: 2, t: L('Condiția de rădăcină dublă', 'Условие двойного корня', 'The double-root condition') }, { pts: 3, t: L('Derivata și valoarea lui $a$', 'Производная и значение $a$', 'The derivative and the value of $a$') }, { pts: 3, t: L('Valoarea lui $b$', 'Значение $b$', 'The value of $b$') }],
      selfTest() {
        const Pn = x => Math.pow(x, 4) + p * Math.pow(x, 3) + q * x * x + a * x + b;
        const dP = x => 4 * Math.pow(x, 3) + 3 * p * x * x + 2 * q * x + a;
        return Pn(x0) === 0 && dP(x0) === 0 ? true : 'P=' + Pn(x0) + ' dP=' + dP(x0);
      }
    };
  }

  const th = (h, p) => ({ h, p });
  C.registerTopic({
    id: 'polynomials', n: 3,
    title: L('Polinoame', 'Многочлены', 'Polynomials'),
    max: 8,
    families: [
      { id: 'pl-rem', lvl: 1, exam: false, gen: famRem },
      { id: 'pl-quot', lvl: 1, exam: false, gen: famQuot },
      { id: 'pl-param', lvl: 2, exam: false, gen: r => famParam(r, false) },
      { id: 'pl-roots', lvl: 3, exam: true, gen: r => famRoots(r, false) },
      { id: 'pl-param2', lvl: 3, exam: true, gen: r => famParam(r, true) },
      { id: 'pl-double', lvl: 3, exam: true, gen: famDouble }
    ],
    theory: [
      th(L('1. Teorema lui Bézout', '1. Теорема Безу', '1. Bézout\'s theorem'), L('Restul împărțirii lui $P(X)$ la $X-a$ este $P(a)$. $P$ se împarte exact la $X-a\\iff P(a)=0$ ($a$ este rădăcină).', 'Остаток от деления $P(X)$ на $X-a$ равен $P(a)$. $P$ делится на $X-a$ без остатка $\\iff P(a)=0$ ($a$ — корень).', 'The remainder of $P(X)$ divided by $X-a$ is $P(a)$. $P$ is divisible by $X-a\\iff P(a)=0$ ($a$ is a root).')),
      th(L('2. Schema lui Horner', '2. Схема Горнера', '2. Horner\'s scheme'), L('Coeficienții câtului: $b_0=a_0$, $b_k=a_k+a\\,b_{k-1}$; ultimul număr este restul.', 'Коэффициенты частного: $b_0=a_0$, $b_k=a_k+a\\,b_{k-1}$; последнее число — остаток.', 'Quotient coefficients: $b_0=a_0$, $b_k=a_k+a\\,b_{k-1}$; the last number is the remainder.')),
      th(L('3. Rădăcini', '3. Корни', '3. Roots'), L('Rădăcinile raționale $\\frac pq$: $p$ divide termenul liber, $q$ divide coeficientul dominant. După găsirea unei rădăcini, împărțiți și rezolvați ecuația de grad mai mic.', 'Рациональные корни $\\frac pq$: $p$ делит свободный член, $q$ — старший коэффициент. Найдя корень, делите и решайте уравнение меньшей степени.', 'Rational roots $\\frac pq$: $p$ divides the constant term, $q$ the leading coefficient. After finding a root, divide and solve the lower-degree equation.')),
      th(L('4. Rădăcină dublă', '4. Кратный корень', '4. Double root'), L('$x_0$ este rădăcină dublă $\\iff P(x_0)=0$ și $P\'(x_0)=0$.', '$x_0$ — двойной корень $\\iff P(x_0)=0$ и $P\'(x_0)=0$.', '$x_0$ is a double root $\\iff P(x_0)=0$ and $P\'(x_0)=0$.')),
      th(L('5. Introducerea răspunsului', '5. Ввод ответа', '5. Typing the answer'), L('Câtul: <code>x^2-2x+3</code>; rădăcini: <code>{1/2; 3/2}</code>.', 'Частное: <code>x^2-2x+3</code>; корни: <code>{1/2; 3/2}</code>.', 'Quotient: <code>x^2-2x+3</code>; roots: <code>{1/2; 3/2}</code>.'))
    ],
    example: {
      src: L('Examen 2025, pretestare, item 3 (8 p.)', 'Экзамен 2025, претест, задание 3 (8 б.)', 'Exam 2025, pre-test, item 3 (8 pts)'),
      text: same('$P(X)=4X^3-16X^2+19X-6$. ' + '').ru ? L('Fie $P(X)=4X^3-16X^2+19X-6$. Arătați că $X=2$ este rădăcină a polinomului și aflați celelalte rădăcini.', 'Дан многочлен $P(X)=4X^3-16X^2+19X-6$. Покажите, что $X=2$ есть корень многочлена, и найдите остальные корни.', 'Given $P(X)=4X^3-16X^2+19X-6$. Show that $X=2$ is a root and find the other roots.') : null,
      steps: [
        { pts: 2, t: same('$P(2)=32-64+38-6=0$') },
        { pts: 4, t: same('$P(X)=(X-2)(4X^2-8X+3)$') },
        { pts: 2, t: same('$4X^2-8X+3=0\\Rightarrow X=\\frac12,\\ X=\\frac32$') }
      ],
      answer: '$X=\\frac12,\\ X=\\frac32$'
    }
  });
})();
