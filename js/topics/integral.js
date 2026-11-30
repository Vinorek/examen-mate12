/* Тема 16. Интеграл: определённый интеграл, первообразная с условием, площадь фигуры, объём тела вращения (задание 10 c)). */
(function () {
  'use strict';
  const isNode = typeof module !== 'undefined' && module.exports;
  const C = isNode ? require('../core.js') : window.Core;
  if (isNode) require('../gen.js');
  const G = C.gen;
  const { Fr, L, R } = C;
  const { K, X, add, sub, mul, div, pow, sqrt, sin, cos, same, join, Ex, polyTex, polyTxt, polyEvalNum, exactVal, simpson, numDeriv } = G;

  const B8 = [{ pts: 3, t: L('Setarea integralei / a primitivei', 'Постановка интеграла / первообразной', 'Setting up the integral / antiderivative') }, { pts: 3, t: L('Calculul primitivei', 'Нахождение первообразной', 'Finding the antiderivative') }, { pts: 2, t: L('Formula Newton–Leibniz, răspunsul', 'Формула Ньютона–Лейбница, ответ', 'Newton–Leibniz formula, the answer') }];
  const ANSL = L('Răspuns:', 'Ответ:', 'Answer:');
  const numField = ans => [{ label: ANSL, type: 'num', ans }];
  const near = (a, b, t) => Math.abs(a - b) <= (t || 1e-6) * Math.max(1, Math.abs(b));
  const intTex = (a, b, e) => '\\int_{' + a + '}^{' + b + '}\\left(' + e + '\\right)dx';
  const peX = c => Ex(polyTex(c.map(v => new Fr(v)), 'x'), x => polyEvalNum(c.map(v => new Fr(v)), x), 1);
  /* число с точной записью: value, TeX, текст для ввода */
  const val = (v, tex, txt) => new R(v, tex, txt);
  const frStr = f => (f.d === 1 ? String(f.n) : f.txt());

  /* ---------- 1. определённый интеграл ---------- */
  function famDefinite(r) {
    const kind = r.pick(['poly', 'poly', 'exp', 'recip', 'trig']);
    let f, a, b, ans, sol, aTex, bTex, lo, hi;
    if (kind === 'poly') {
      const c = [r.int(-3, 4), r.int(-5, 6), r.int(-5, 6)]; if (c[0] === 0) c[0] = 3;
      a = r.int(-2, 1); b = a + r.int(1, 3); lo = a; hi = b; aTex = String(a); bTex = String(b);
      f = peX(c);
      const cc = c.map(v => new Fr(v)), F = [cc[0].div(3), cc[1].div(2), cc[2], new Fr(0)];
      ans = G.polyEval(F, new Fr(b)).sub(G.polyEval(F, new Fr(a)));
      sol = [same('$F(x)=' + polyTex(F, 'x') + '$.'), same('$F(' + b + ')-F(' + a + ')=' + ans.tex() + '$.')];
    } else if (kind === 'exp') {
      const k = r.int(1, 4), c = r.int(-3, 3); lo = 0; hi = 1; aTex = '0'; bTex = '1';
      f = Ex('e^{' + (k === 1 ? '' : k) + 'x}' + (c === 0 ? '' : (c < 0 ? '-' : '+') + Math.abs(c)), x => Math.exp(k * x) + c, 1);
      const num = new Fr(1, k), cst = new Fr(c);
      ans = val((Math.exp(k) - 1) / k + c, (k === 1 ? 'e-1' : '\\frac{e^{' + k + '}-1}{' + k + '}') + (c === 0 ? '' : (c < 0 ? '-' : '+') + Math.abs(c)), (k === 1 ? '(e-1)' : '(e^' + k + '-1)/' + k) + (c === 0 ? '' : (c < 0 ? '-' : '+') + Math.abs(c)));
      void num; void cst;
      sol = [same('$F(x)=\\dfrac{e^{' + (k === 1 ? '' : k) + 'x}}{' + k + '}' + (c === 0 ? '' : (c < 0 ? '' : '+') + c + 'x') + '$.'), same('$F(1)-F(0)=' + ans.tex() + '$.')];
    } else if (kind === 'recip') {
      const n = r.int(1, 4), m = r.int(1, 5); lo = 1; hi = Math.exp(n); aTex = '1'; bTex = 'e^{' + n + '}';
      f = Ex((m === 1 ? '' : m) + '\\dfrac1x', x => m / x, 3.5);
      ans = new Fr(m * n);
      sol = [same('$F(x)=' + (m === 1 ? '' : m) + '\\ln x$.'), same('$F(e^{' + n + '})-F(1)=' + m + '\\cdot' + n + '=' + ans.tex() + '$.')];
    } else {
      const form = r.pick([['sin', 0, Math.PI, '0', '\\pi', 2], ['cos', 0, Math.PI / 2, '0', '\\frac{\\pi}{2}', 1], ['sin2', 0, Math.PI / 2, '0', '\\frac{\\pi}{2}', 1], ['sin', 0, Math.PI / 2, '0', '\\frac{\\pi}{2}', 1]]), m = r.int(1, 5);
      lo = form[1]; hi = form[2]; aTex = form[3]; bTex = form[4];
      const g = form[0] === 'cos' ? Math.cos : Math.sin, inner = form[0] === 'sin2' ? 2 : 1;
      f = Ex((m === 1 ? '' : m) + '\\' + (form[0] === 'cos' ? 'cos' : 'sin') + (inner === 2 ? '2' : '') + 'x', x => m * g(inner * x), 2);
      ans = new Fr(m * (form[0] === 'sin2' ? 1 : form[5]) * (form[0] === 'sin2' ? 1 : 1));
      if (form[0] === 'sin2') ans = new Fr(m);
      sol = [same('$F(x)=' + (form[0] === 'cos' ? '' : '-') + (m === 1 ? '' : m) + '\\' + (form[0] === 'cos' ? 'sin' : 'cos') + (inner === 2 ? '\\frac{2x}{2}' : 'x') + '$.'), same('$F(b)-F(a)=' + ans.tex() + '$.')];
    }
    return {
      sig: 'id:' + kind + f.t + aTex + bTex,
      text: join(C.L('Calculați integrala $\\displaystyle\\int_{' + aTex + '}^{' + bTex + '}\\left(' + f.t + '\\right)dx$.', 'Вычислите интеграл $\\displaystyle\\int_{' + aTex + '}^{' + bTex + '}\\left(' + f.t + '\\right)dx$.', 'Compute the integral $\\displaystyle\\int_{' + aTex + '}^{' + bTex + '}\\left(' + f.t + '\\right)dx$.'), same('')),
      fields: numField(ans),
      hint: L('Formula Newton–Leibniz: $\\int_a^bf=F(b)-F(a)$.', 'Формула Ньютона–Лейбница: $\\int_a^bf=F(b)-F(a)$.', 'Newton–Leibniz formula: $\\int_a^bf=F(b)-F(a)$.'),
      sol, barem: B8,
      selfTest() { const I = simpson(f.f, lo, hi, 4000); return near(I, ans.num(), 1e-7) ? true : 'integral ' + I + ' vs ' + ans.num(); }
    };
  }

  /* ---------- 2. первообразная, удовлетворяющая условию ---------- */
  const fnField = (fn, tex, txt, pts) => [{ label: 'F(x) =', type: 'poly', fn, ansTex: tex, ansTxt: txt, pts }];
  function famAntider(r) {
    const kind = r.pick(['poly', 'expln', 'trig', 'frac']);
    if (kind === 'poly') {
      const c = [r.int(-4, 5), r.int(-5, 6), r.int(-6, 7)], x0 = r.int(-2, 3), y0 = r.int(-5, 6);
      const f = peX(c), cc = c.map(v => new Fr(v));
      const F0 = [cc[0].div(3), cc[1].div(2), cc[2], new Fr(0)];
      const C0 = new Fr(y0).sub(G.polyEval(F0, new Fr(x0))), Fp = [F0[0], F0[1], F0[2], C0];
      return {
        sig: 'ap:' + f.t + x0 + y0,
        text: join(C.L('Fie $f:\\mathbb{R}\\to\\mathbb{R}$, $f(x)=' + f.t + '$. Aflați primitiva $F$ a lui $f$ pentru care $F(' + x0 + ')=' + y0 + '$.', 'Дана функция $f:\\mathbb{R}\\to\\mathbb{R}$, $f(x)=' + f.t + '$. Найдите первообразную $F$ функции $f$, для которой $F(' + x0 + ')=' + y0 + '$.', 'Given $f:\\mathbb{R}\\to\\mathbb{R}$, $f(x)=' + f.t + '$. Find the antiderivative $F$ of $f$ with $F(' + x0 + ')=' + y0 + '$.'), same('')),
        fields: fnField(x => polyEvalNum(Fp, x), polyTex(Fp, 'x'), polyTxt(Fp, 'x')),
        hint: L('$F(x)=\\int f+C$; aflați $C$ din condiție.', '$F(x)=\\int f+C$; найдите $C$ из условия.', '$F(x)=\\int f+C$; find $C$ from the condition.'),
        sol: [same('$F(x)=' + polyTex(F0, 'x') + '+C$.'), same('$F(' + x0 + ')=' + y0 + '\\Rightarrow C=' + C0.tex() + '$.'), same('$F(x)=' + polyTex(Fp, 'x') + '$.')],
        barem: B8,
        selfTest() { const Fn = x => polyEvalNum(Fp, x); for (const x of [-1.3, 0.4, 2.2]) if (!near(numDeriv(Fn, x), f.f(x), 1e-6)) return 'F\' != f'; return near(Fn(x0), y0, 1e-9) ? true : 'condition'; }
      };
    }
    if (kind === 'expln') {
      const a = r.int(1, 4), b = r.int(1, 5), y0 = r.int(-3, 4);
      const f = Ex(a + 'e^{x}+\\dfrac{' + b + '}{x}', x => a * Math.exp(x) + b / x, 1);
      const Cv = y0 - a * Math.E;
      const tex = (a === 1 ? '' : a) + 'e^{x}+' + (b === 1 ? '' : b) + '\\ln x' + (y0 === 0 ? '' : (y0 < 0 ? '-' : '+') + Math.abs(y0)) + '-' + (a === 1 ? '' : a) + 'e', txt = (a === 1 ? '' : a + '*') + 'e^x+' + (b === 1 ? '' : b + '*') + 'ln(x)+(' + y0 + ')-' + (a === 1 ? '' : a + '*') + 'e';
      void Cv;
      return {
        sig: 'ae:' + a + b + y0,
        text: join(C.L('Fie $f:(0;+\\infty)\\to\\mathbb{R}$, $f(x)=' + f.t + '$. Aflați primitiva $F$ a lui $f$ pentru care $F(1)=' + y0 + '$.', 'Дана функция $f:(0;+\\infty)\\to\\mathbb{R}$, $f(x)=' + f.t + '$. Найдите первообразную $F$ функции $f$, для которой $F(1)=' + y0 + '$.', 'Given $f:(0;+\\infty)\\to\\mathbb{R}$, $f(x)=' + f.t + '$. Find the antiderivative $F$ of $f$ with $F(1)=' + y0 + '$.'), same('')),
        fields: fnField(x => a * Math.exp(x) + b * Math.log(x) + y0 - a * Math.E, tex, txt, [0.4, 0.9, 1.6, 2.5, 3.8]),
        hint: L('$\\int e^x=e^x$, $\\ \\int\\frac1x=\\ln x$ pe $(0;+\\infty)$. Introduceți $e$ ca <code>e</code>, $\\ln x$ ca <code>ln(x)</code>.', '$\\int e^x=e^x$, $\\ \\int\\frac1x=\\ln x$ на $(0;+\\infty)$. Вводите $e$ как <code>e</code>, $\\ln x$ как <code>ln(x)</code>.', '$\\int e^x=e^x$, $\\ \\int\\frac1x=\\ln x$ on $(0;+\\infty)$. Type $e$ as <code>e</code>, $\\ln x$ as <code>ln(x)</code>.'),
        sol: [same('$F(x)=' + (a === 1 ? '' : a) + 'e^x+' + (b === 1 ? '' : b) + '\\ln x+C$.'), same('$F(1)=' + a + 'e+C=' + y0 + '\\Rightarrow C=' + y0 + '-' + (a === 1 ? '' : a) + 'e$.')],
        barem: B8,
        selfTest() { const Fn = x => a * Math.exp(x) + b * Math.log(x) + y0 - a * Math.E; for (const x of [0.4, 1.7, 3.1]) if (!near(numDeriv(Fn, x), f.f(x), 1e-6)) return 'F\' != f'; return near(Fn(1), y0, 1e-9) ? true : 'condition'; }
      };
    }
    if (kind === 'trig') {
      const a = r.int(1, 4), b = r.int(-3, 3), y0 = r.int(-3, 4);
      const f = Ex((a === 1 ? '' : a) + '\\cos x' + (b === 0 ? '' : (b < 0 ? '-' : '+') + Math.abs(b)), x => a * Math.cos(x) + b, 1);
      const tex = (a === 1 ? '' : a) + '\\sin x' + (b === 0 ? '' : (b < 0 ? '-' : '+') + (Math.abs(b) === 1 ? '' : Math.abs(b)) + 'x') + (y0 === 0 ? '' : (y0 < 0 ? '-' : '+') + Math.abs(y0)), txt = (a === 1 ? '' : a + '*') + 'sin(x)' + (b === 0 ? '' : '+(' + b + ')*x') + '+(' + y0 + ')';
      return {
        sig: 'at:' + a + b + y0,
        text: join(C.L('Fie $f:\\mathbb{R}\\to\\mathbb{R}$, $f(x)=' + f.t + '$. Aflați primitiva $F$ cu $F(0)=' + y0 + '$.', 'Дана функция $f:\\mathbb{R}\\to\\mathbb{R}$, $f(x)=' + f.t + '$. Найдите первообразную $F$, для которой $F(0)=' + y0 + '$.', 'Given $f:\\mathbb{R}\\to\\mathbb{R}$, $f(x)=' + f.t + '$. Find the antiderivative $F$ with $F(0)=' + y0 + '$.'), same('')),
        fields: fnField(x => a * Math.sin(x) + b * x + y0, tex, txt),
        hint: L('$\\int\\cos x=\\sin x$; $F(0)=C$.', '$\\int\\cos x=\\sin x$; $F(0)=C$.', '$\\int\\cos x=\\sin x$; $F(0)=C$.'),
        sol: [same('$F(x)=' + tex.replace(/[-+]?\d+$/, '') + '+C$.'), same('$F(0)=C=' + y0 + '$.')],
        barem: B8,
        selfTest() { const Fn = x => a * Math.sin(x) + b * x + y0; for (const x of [-1, 0.6, 2.4]) if (!near(numDeriv(Fn, x), f.f(x), 1e-6)) return 'F\' != f'; return near(Fn(0), y0) ? true : 'condition'; }
      };
    }
    // дробно-линейная: (ax+b)/(cx+d), F(x0)=0 при c x0 + d = 1 (экзамен 2025)
    for (;;) {
      const a = r.nz(-3, 4), c = r.pick([1, 2, 3]), d = r.int(-4, 3), x0 = new Fr(1 - d, c);
      const kk = new Fr(a * 1, c); // a/c
      const bb = r.int(-5, 6), num = new Fr(bb).sub(kk.mul(d)); // b - a d/c
      if (num.n === 0) continue;
      const q = num.div(c); // коэффициент при ln
      const pole = new Fr(-d, c);
      const f = div(Ex(polyTex([new Fr(a), new Fr(bb)], 'x'), x => a * x + bb, 1), Ex(polyTex([new Fr(c), new Fr(d)], 'x'), x => c * x + d, 1));
      const C0 = kk.mul(x0).neg();
      const tex = polyTex([kk, new Fr(0)], 'x').replace(/^0$/, '') + (q.n < 0 ? '-' : '+') + (new Fr(Math.abs(q.n), q.d).eq(1) ? '' : new Fr(Math.abs(q.n), q.d).tex()) + '\\ln(' + polyTex([new Fr(c), new Fr(d)], 'x') + ')' + (C0.n === 0 ? '' : (C0.n < 0 ? '' : '+') + C0.tex());
      const txt = polyTxt([kk, new Fr(0)], 'x') + (q.n < 0 ? '-' : '+') + '(' + new Fr(Math.abs(q.n), q.d).txt() + ')*ln(' + polyTxt([new Fr(c), new Fr(d)], 'x') + ')' + (C0.n === 0 ? '' : '+(' + C0.txt() + ')');
      const Fn = x => kk.num() * x + q.num() * Math.log(c * x + d) + C0.num();
      return {
        sig: 'af:' + f.t + x0.txt(),
        text: join(C.L('Fie $f:\\left(' + pole.tex() + ';+\\infty\\right)\\to\\mathbb{R}$, $f(x)=' + f.t + '$. Aflați primitiva $F$ a lui $f$ pentru care $x=' + x0.tex() + '$ este zero.', 'Дана функция $f:\\left(' + pole.tex() + ';+\\infty\\right)\\to\\mathbb{R}$, $f(x)=' + f.t + '$. Найдите первообразную $F$ функции $f$, для которой $x=' + x0.tex() + '$ есть нуль.', 'Given $f:\\left(' + pole.tex() + ';+\\infty\\right)\\to\\mathbb{R}$, $f(x)=' + f.t + '$. Find the antiderivative $F$ of $f$ having $x=' + x0.tex() + '$ as a zero.'), same('')),
        fields: fnField(Fn, tex, txt, [0.4, 1.1, 2.3, 3.7, 5].map(d => pole.num() + d)),
        hint: L('Separați partea întreagă: $\\dfrac{ax+b}{cx+d}=\\dfrac ac+\\dfrac{\\ldots}{cx+d}$, apoi $\\int\\dfrac{dx}{cx+d}=\\dfrac1c\\ln(cx+d)$.', 'Выделите целую часть: $\\dfrac{ax+b}{cx+d}=\\dfrac ac+\\dfrac{\\ldots}{cx+d}$, затем $\\int\\dfrac{dx}{cx+d}=\\dfrac1c\\ln(cx+d)$.', 'Separate the whole part: $\\dfrac{ax+b}{cx+d}=\\dfrac ac+\\dfrac{\\ldots}{cx+d}$, then $\\int\\dfrac{dx}{cx+d}=\\dfrac1c\\ln(cx+d)$.'),
        sol: [same('$f(x)=' + kk.tex() + '+\\dfrac{' + num.tex() + '}{' + polyTex([new Fr(c), new Fr(d)], 'x') + '}$.'), same('$F(x)=' + tex + '$, $\\ F(' + x0.tex() + ')=0$ ($cx_0+d=1\\Rightarrow\\ln1=0$).')],
        barem: B8,
        selfTest() { for (const x of [pole.num() + 0.7, pole.num() + 2.3, pole.num() + 5]) if (!near(numDeriv(Fn, x), f.f(x), 1e-6)) return "F' != f"; return Math.abs(Fn(x0.num())) < 1e-9 ? true : 'zero'; }
      };
    }
  }

  /* ---------- 3. площадь фигуры ---------- */
  function famArea(r) {
    const kind = r.pick(['para', 'between', 'exp']);
    if (kind === 'para') {
      const m = r.int(1, 7), a = r.pick([1, 2, 3, -1]);
      const f = a === 1 ? Ex('x^{2}-' + m * m, x => x * x - m * m, 1) : a === -1 ? Ex('-x^{2}+' + m * m, x => -x * x + m * m, 1) : Ex(a + 'x^{2}-' + a * m * m, x => a * x * x - a * m * m, 1);
      const ans = new Fr(4 * Math.abs(a) * m * m * m, 3);
      return {
        sig: 'ar1:' + f.t,
        text: join(C.L('Aflați valoarea numerică a ariei figurii mărginite de axa absciselor și graficul funcției $f:\\mathbb{R}\\to\\mathbb{R}$, $f(x)=' + f.t + '$.', 'Найдите числовое значение площади фигуры, ограниченной осью абсцисс и графиком функции $f:\\mathbb{R}\\to\\mathbb{R}$, $f(x)=' + f.t + '$.', 'Find the area of the figure bounded by the x-axis and the graph of $f:\\mathbb{R}\\to\\mathbb{R}$, $f(x)=' + f.t + '$.'), same('')),
        fields: numField(ans),
        hint: L('Aflați punctele de intersecție cu $Ox$; aria $=\\int|f|$.', 'Найдите точки пересечения с $Ox$; площадь $=\\int|f|$.', 'Find the intersection points with $Ox$; area $=\\int|f|$.'),
        sol: [same('$f(x)=0\\Rightarrow x=\\pm' + m + '$.'), same('$S=\\left|\\int_{-' + m + '}^{' + m + '}f(x)dx\\right|=' + ans.tex() + '$.')],
        barem: B8,
        selfTest() { return near(simpson(x => Math.abs(f.f(x)), -m, m, 6000), ans.num(), 1e-6) ? true : 'area'; }
      };
    }
    if (kind === 'between') {
      const k = r.int(1, 9);
      const f1 = Ex('x^{2}', x => x * x, 3), f2 = Ex(k === 1 ? 'x' : k + 'x', x => k * x, 2);
      const ans = new Fr(k * k * k, 6);
      return {
        sig: 'ar2:' + k,
        text: join(C.L('Aflați aria figurii mărginite de graficele funcțiilor $f(x)=x^2$ și $g(x)=' + f2.t + '$.', 'Найдите площадь фигуры, ограниченной графиками функций $f(x)=x^2$ и $g(x)=' + f2.t + '$.', 'Find the area of the figure bounded by the graphs of $f(x)=x^2$ and $g(x)=' + f2.t + '$.'), same('')),
        fields: numField(ans),
        hint: L('Punctele de intersecție: $x^2=' + f2.t + '$; aria $=\\int(g-f)dx$.', 'Точки пересечения: $x^2=' + f2.t + '$; площадь $=\\int(g-f)dx$.', 'Intersection points: $x^2=' + f2.t + '$; area $=\\int(g-f)dx$.'),
        sol: [same('$x^2=' + f2.t + '\\Rightarrow x=0,\\ x=' + k + '$.'), same('$S=\\int_0^{' + k + '}(' + f2.t + '-x^2)dx=\\dfrac{' + k + '^3}{6}=' + ans.tex() + '$.')],
        barem: B8,
        selfTest() { return near(simpson(x => Math.abs(k * x - x * x), 0, k, 4000), ans.num(), 1e-6) ? true : 'area'; }
      };
    }
    const k = r.pick([2, 3, 4]);
    const f = Ex('x e^{x}-' + k + 'x', x => x * Math.exp(x) - k * x, 1);
    const lk = Math.log(k), area = k * lk * lk / 2 - k * lk + k - 1;
    const half = new Fr(k, 2);
    const t1 = (half.eq(1) ? '' : half.tex()) + '\\ln^{2}' + k, t2 = (k === 1 ? '' : k) + '\\ln ' + k;
    const tex = t1 + '-' + t2 + '+' + (k - 1), txt = (half.eq(1) ? '' : '(' + half.txt() + ')*') + 'ln(' + k + ')^2-' + k + '*ln(' + k + ')+' + (k - 1);
    return {
      sig: 'ar3:' + k,
      text: join(C.L('Aflați valoarea numerică a ariei figurii mărginite de axa absciselor și graficul funcției $f:\\mathbb{R}\\to\\mathbb{R}$, $f(x)=' + f.t + '$.', 'Найдите числовое значение площади фигуры, ограниченной осью абсцисс и графиком функции $f:\\mathbb{R}\\to\\mathbb{R}$, $f(x)=' + f.t + '$.', 'Find the area of the figure bounded by the x-axis and the graph of $f:\\mathbb{R}\\to\\mathbb{R}$, $f(x)=' + f.t + '$.'), same('')),
      fields: numField(val(area, tex, txt)),
      hint: L('$f(x)=x(e^x-' + k + ')=0\\Rightarrow x=0,\\ x=\\ln' + k + '$; integrați prin părți: $\\int xe^x=(x-1)e^x$.', '$f(x)=x(e^x-' + k + ')=0\\Rightarrow x=0,\\ x=\\ln' + k + '$; интегрируйте по частям: $\\int xe^x=(x-1)e^x$.', '$f(x)=x(e^x-' + k + ')=0\\Rightarrow x=0,\\ x=\\ln' + k + '$; integrate by parts: $\\int xe^x=(x-1)e^x$.'),
      sol: [same('$S=\\int_0^{\\ln' + k + '}(' + k + 'x-xe^x)dx$.'), same('$' + k + 'x\\to\\dfrac{' + k + 'x^2}2,\\ \\ xe^x\\to(x-1)e^x$.'), same('$S=' + tex + '$.')],
      barem: [{ pts: 3, t: L('Limitele de integrare și semnul funcției', 'Пределы интегрирования и знак функции', 'The limits and the sign of the function') }, { pts: 3, t: L('Primitiva', 'Первообразная', 'The antiderivative') }, { pts: 2, t: L('Newton–Leibniz', 'Ньютон–Лейбниц', 'Newton–Leibniz') }],
      selfTest() { return near(simpson(x => Math.abs(f.f(x)), 0, lk, 6000), area, 1e-7) ? true : 'area ' + simpson(x => Math.abs(f.f(x)), 0, lk, 6000) + ' vs ' + area; }
    };
  }

  /* ---------- 4. объём тела вращения ---------- */
  function famVolume(r) {
    const kind = r.pick(['sqrt', 'lin', 'sq', 'exp', 'recip', 'circle']);
    let f, lo, hi, ans, aTex, bTex, sol;
    if (kind === 'sqrt') { const b = r.int(1, 6); f = Ex('\\sqrt{x}', x => Math.sqrt(x), 4); lo = 0; hi = b; aTex = '0'; bTex = String(b); ans = exactVal(new Fr(b * b, 2), 1, true); sol = same('$V=\\pi\\int_0^{' + b + '}x\\,dx=\\pi\\cdot\\dfrac{' + b + '^2}2=' + ans.tex() + '$.'); }
    else if (kind === 'lin') { const m = r.int(1, 4), b = r.int(1, 5); f = Ex(m === 1 ? 'x' : m + 'x', x => m * x, 2); lo = 0; hi = b; aTex = '0'; bTex = String(b); ans = exactVal(new Fr(m * m * b * b * b, 3), 1, true); sol = same('$V=\\pi\\int_0^{' + b + '}' + (m === 1 ? '' : m * m) + 'x^2dx=' + ans.tex() + '$.'); }
    else if (kind === 'sq') { const b = r.int(1, 3); f = Ex('x^{2}', x => x * x, 3); lo = 0; hi = b; aTex = '0'; bTex = String(b); ans = exactVal(new Fr(Math.pow(b, 5), 5), 1, true); sol = same('$V=\\pi\\int_0^{' + b + '}x^4dx=\\pi\\cdot\\dfrac{' + b + '^5}5=' + ans.tex() + '$.'); }
    else if (kind === 'exp') { f = Ex('e^{x}', x => Math.exp(x), 3); lo = 0; hi = 1; aTex = '0'; bTex = '1'; ans = val(Math.PI * (Math.E ** 2 - 1) / 2, '\\frac{\\pi\\left(e^{2}-1\\right)}{2}', 'pi*(e^2-1)/2'); sol = same('$V=\\pi\\int_0^1e^{2x}dx=\\dfrac{\\pi(e^2-1)}2$.'); }
    else if (kind === 'recip') { const b = r.int(2, 6); f = Ex('\\dfrac1x', x => 1 / x, 3.5); lo = 1; hi = b; aTex = '1'; bTex = String(b); ans = exactVal(new Fr(b - 1, b), 1, true); sol = same('$V=\\pi\\int_1^{' + b + '}\\dfrac{dx}{x^2}=\\pi\\left(1-\\dfrac1{' + b + '}\\right)=' + ans.tex() + '$.'); }
    else { const rr = r.int(1, 6); f = Ex('\\sqrt{' + rr * rr + '-x^{2}}', x => Math.sqrt(Math.max(0, rr * rr - x * x)), 4); lo = -rr; hi = rr; aTex = String(-rr); bTex = String(rr); ans = exactVal(new Fr(4 * rr * rr * rr, 3), 1, true); sol = same('$V=\\pi\\int_{-' + rr + '}^{' + rr + '}(' + rr * rr + '-x^2)dx=\\dfrac43\\pi' + rr + '^3=' + ans.tex() + '$.'); }
    return {
      sig: 'vo:' + kind + f.t + bTex,
      text: join(C.L('Aflați valoarea numerică a volumului corpului obținut prin rotația în jurul axei $Ox$ a subgraficului funcției $f:[' + aTex + ';' + bTex + ']\\to\\mathbb{R}$, $f(x)=' + f.t + '$.', 'Найдите числовое значение объёма тела, полученного при вращении вокруг оси $Ox$ подграфика функции $f:[' + aTex + ';' + bTex + ']\\to\\mathbb{R}$, $f(x)=' + f.t + '$.', 'Find the volume of the solid obtained by rotating about the $Ox$-axis the region under the graph of $f:[' + aTex + ';' + bTex + ']\\to\\mathbb{R}$, $f(x)=' + f.t + '$.'), same('')),
      fields: numField(ans),
      hint: L('$V=\\pi\\int_a^bf^2(x)\\,dx$.', '$V=\\pi\\int_a^bf^2(x)\\,dx$.', '$V=\\pi\\int_a^bf^2(x)\\,dx$.'),
      sol: [same('$V=\\pi\\int_{' + aTex + '}^{' + bTex + '}f^2(x)dx$.'), sol],
      barem: B8,
      selfTest() { return near(Math.PI * simpson(x => f.f(x) ** 2, lo, hi, 6000), ans.num(), 1e-6) ? true : 'volume ' + Math.PI * simpson(x => f.f(x) ** 2, lo, hi, 6000) + ' vs ' + ans.num(); }
    };
  }

  const th = (h, p) => ({ h, p });
  C.registerTopic({
    id: 'integral', n: 16,
    title: L('Integrala', 'Интеграл', 'Integral'),
    max: 8,
    families: [
      { id: 'in-def', lvl: 1, exam: false, gen: famDefinite },
      { id: 'in-antider', lvl: 2, exam: false, gen: famAntider },
      { id: 'in-area', lvl: 2, exam: true, gen: famArea },
      { id: 'in-volume', lvl: 3, exam: true, gen: famVolume }
    ],
    theory: [
      th(L('1. Primitive', '1. Первообразные', '1. Antiderivatives'), L('$\\int x^n=\\frac{x^{n+1}}{n+1}$, $\\ \\int e^x=e^x$, $\\ \\int\\frac1x=\\ln x$, $\\ \\int\\sin x=-\\cos x$, $\\ \\int\\cos x=\\sin x$; $\\ \\int f(ax+b)=\\frac1aF(ax+b)$. Constanta $C$ se află din condiție.', '$\\int x^n=\\frac{x^{n+1}}{n+1}$, $\\ \\int e^x=e^x$, $\\ \\int\\frac1x=\\ln x$, $\\ \\int\\sin x=-\\cos x$, $\\ \\int\\cos x=\\sin x$; $\\ \\int f(ax+b)=\\frac1aF(ax+b)$. Константа $C$ находится из условия.', '$\\int x^n=\\frac{x^{n+1}}{n+1}$, $\\ \\int e^x=e^x$, $\\ \\int\\frac1x=\\ln x$, $\\ \\int\\sin x=-\\cos x$, $\\ \\int\\cos x=\\sin x$; $\\ \\int f(ax+b)=\\frac1aF(ax+b)$. The constant $C$ comes from the condition.')),
      th(L('2. Integrala definită', '2. Определённый интеграл', '2. The definite integral'), L('$\\int_a^bf=F(b)-F(a)$. Integrarea prin părți: $\\int uv\'=uv-\\int u\'v$; de exemplu $\\int xe^x\\,dx=(x-1)e^x$.', '$\\int_a^bf=F(b)-F(a)$. Интегрирование по частям: $\\int uv\'=uv-\\int u\'v$; например $\\int xe^x\\,dx=(x-1)e^x$.', '$\\int_a^bf=F(b)-F(a)$. Integration by parts: $\\int uv\'=uv-\\int u\'v$; for example $\\int xe^x\\,dx=(x-1)e^x$.')),
      th(L('3. Aria', '3. Площадь', '3. Area'), L('Aria sub grafic: $S=\\int_a^b|f|$; între două grafice: $S=\\int_a^b|f-g|$. Aflați mai întâi punctele de intersecție și semnul funcției.', 'Площадь под графиком: $S=\\int_a^b|f|$; между двумя графиками: $S=\\int_a^b|f-g|$. Сначала найдите точки пересечения и знак функции.', 'Area under a graph: $S=\\int_a^b|f|$; between two graphs: $S=\\int_a^b|f-g|$. First find the intersection points and the sign of the function.')),
      th(L('4. Volumul de rotație', '4. Объём тела вращения', '4. Volume of revolution'), L('Rotație în jurul lui $Ox$: $V=\\pi\\int_a^bf^2(x)dx$.', 'Вращение вокруг $Ox$: $V=\\pi\\int_a^bf^2(x)dx$.', 'Rotation about $Ox$: $V=\\pi\\int_a^bf^2(x)dx$.')),
      th(L('5. Introducerea răspunsului', '5. Ввод ответа', '5. Typing the answer'), L('Primitivă: <code>x+3/2*ln(2x-2)-3/2</code>; arie: <code>ln(2)^2-2*ln(2)+1</code>; volum: <code>pi*(e^2-1)/2</code>.', 'Первообразная: <code>x+3/2*ln(2x-2)-3/2</code>; площадь: <code>ln(2)^2-2*ln(2)+1</code>; объём: <code>pi*(e^2-1)/2</code>.', 'Antiderivative: <code>x+3/2*ln(2x-2)-3/2</code>; area: <code>ln(2)^2-2*ln(2)+1</code>; volume: <code>pi*(e^2-1)/2</code>.'))
    ],
    example: {
      src: L('Examen 2025, sesiunea de bază, item 10 c) (8 p.)', 'Экзамен 2025, основная сессия, задание 10 c) (8 б.)', 'Exam 2025, main session, item 10 c) (8 pts)'),
      text: join(C.L('Fie $f:\\mathbb{R}\\to\\mathbb{R}$, $f(x)=xe^x-2x$. Aflați valoarea numerică a ariei figurii mărginite de axa absciselor și graficul funcției $f$.', 'Дана функция $f:\\mathbb{R}\\to\\mathbb{R}$, $f(x)=xe^x-2x$. Найдите числовое значение площади фигуры, ограниченной осью абсцисс и графиком функции $f$.', 'Given $f(x)=xe^x-2x$. Find the area bounded by the x-axis and the graph of $f$.'), same('')),
      steps: [
        { pts: 3, t: same('$\\mathcal A=\\int_0^{\\ln2}(2x-xe^x)\\,dx$ (по 1 б.: пределы; знак функции $f$)') },
        { pts: 3, t: same('первообразная: $x^2$ (1 б.) и $(x-1)e^x$ (2 б.)') },
        { pts: 2, t: same('Ньютон–Лейбниц: $\\mathcal A=\\ln^22-2\\ln2+1$') }
      ],
      answer: '$\\ln^22-2\\ln2+1$'
    }
  });
})();
