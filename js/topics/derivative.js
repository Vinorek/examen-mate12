/* Тема 15. Предел и производная: пределы, касательная, монотонность, экстремумы, асимптоты, наибольшее и наименьшее значения (задание 10). */
(function () {
  'use strict';
  const isNode = typeof module !== 'undefined' && module.exports;
  const C = isNode ? require('../core.js') : window.Core;
  if (isNode) require('../gen.js');
  const G = C.gen;
  const { Fr, L, iv, R } = C;
  const { K, X, add, sub, mul, div, pow, sqrt, sin, cos, tg, same, join, Ex, polyTex, polyTxt, polyEvalNum, numDeriv, limitAt, buildSet } = G;

  const B8 = [{ pts: 3, t: L('Metoda / transformările', 'Метод / преобразования', 'The method / transformations') }, { pts: 3, t: L('Calcule', 'Вычисления', 'Computations') }, { pts: 2, t: L('Răspunsul', 'Ответ', 'The answer') }];
  const lin = a => (a === 0 ? X : a > 0 ? sub(X, K(a)) : add(X, K(-a)));
  const peX = (c) => Ex(polyTex(c.map(v => new Fr(v)), 'x'), x => polyEvalNum(c.map(v => new Fr(v)), x), 1);
  const limTex = (a, e) => '\\lim_{x\\to ' + a + '}' + e.t;
  const ANSL = L('Răspuns:', 'Ответ:', 'Answer:');
  const numField = ans => [{ label: ANSL, type: 'num', ans }];
  const near = (a, b, t) => Math.abs(a - b) <= (t || 2e-3) * Math.max(1, Math.abs(b));

  /* ---------- 1. пределы типа 0/0 (алгебраические) ---------- */
  function famLimAlg(r) {
    const kind = r.pick(['sq', 'cube', 'root', 'ratio', 'quad']);
    let e, val, x0, sol;
    if (kind === 'sq') { const a = r.nz(-6, 6); x0 = a; e = div(sub(pow(X, 2), K(a * a)), lin(a)); val = new Fr(2 * a); sol = same('$\\dfrac{x^2-' + a * a + '}{x-' + (a < 0 ? '(' + a + ')' : a) + '}=x+' + (a < 0 ? '(' + a + ')' : a) + '\\to' + 2 * a + '$.'); }
    else if (kind === 'cube') { const a = r.nz(-4, 4); x0 = a; e = div(a * a * a > 0 ? sub(pow(X, 3), K(a * a * a)) : add(pow(X, 3), K(-a * a * a)), lin(a)); val = new Fr(3 * a * a); sol = same('$\\dfrac{x^3-a^3}{x-a}=x^2+ax+a^2\\to3a^2=' + 3 * a * a + '$.'); }
    else if (kind === 'root') { const b = r.int(1, 5), a = r.int(-6, 9), c = b * b - a; x0 = c; e = div(sub(sqrt(add(X, K(a))), K(b)), lin(c)); val = new Fr(1, 2 * b); sol = same('$\\dfrac{\\sqrt{x+' + a + '}-' + b + '}{x-' + (c < 0 ? '(' + c + ')' : c) + '}=\\dfrac1{\\sqrt{x+' + a + '}+' + b + '}\\to\\dfrac1{' + 2 * b + '}$.'); }
    else if (kind === 'ratio') {
      const rr = r.int(-4, 4), s = r.int(-4, 4), t = r.int(-4, 4);
      if (s === rr || t === rr || s === t) return famLimAlg(r);
      const pn = [1, -(rr + s), rr * s], pd = [1, -(rr + t), rr * t]; x0 = rr;
      e = div(peX(pn), peX(pd)); val = new Fr(rr - s, rr - t);
      sol = same('$\\dfrac{(x-' + (rr < 0 ? '(' + rr + ')' : rr) + ')(x-' + (s < 0 ? '(' + s + ')' : s) + ')}{(x-' + (rr < 0 ? '(' + rr + ')' : rr) + ')(x-' + (t < 0 ? '(' + t + ')' : t) + ')}\\to\\dfrac{' + (rr - s) + '}{' + (rr - t) + '}$.');
    } else { const rr = r.int(-5, 5), p = r.int(-5, 5); x0 = rr; const q = -rr * rr - p * rr; e = div(peX([1, p, q]), lin(rr)); val = new Fr(2 * rr + p); sol = same('$\\dfrac{x^2' + (p < 0 ? '' : '+') + p + 'x' + (q < 0 ? '' : '+') + q + '}{x-' + (rr < 0 ? '(' + rr + ')' : rr) + '}=x+' + (rr + p) + '\\to' + (2 * rr + p) + '$.'); }
    return limProblem('la:' + e.t + x0, x0, e, val, sol);
  }
  function limProblem(sig, x0, e, val, sol, inf) {
    return {
      sig,
      text: join(C.L('Calculați limita $' + limTex(inf ? '\\infty' : x0, e) + '$.', 'Вычислите предел $' + limTex(inf ? '\\infty' : x0, e) + '$.', 'Compute the limit $' + limTex(inf ? '\\infty' : x0, e) + '$.'), same('')),
      fields: numField(val),
      hint: inf ? L('Împărțiți la cea mai mare putere a lui $x$ sau amplificați cu conjugata.', 'Разделите на старшую степень $x$ или умножьте на сопряжённое.', 'Divide by the highest power of $x$ or multiply by the conjugate.') : L('Forma $\\frac00$: descompuneți în factori și simplificați, sau amplificați cu conjugata.', 'Неопределённость $\\frac00$: разложите на множители и сократите, либо умножьте на сопряжённое.', 'The form $\\frac00$: factor and cancel, or multiply by the conjugate.'),
      sol: [sol, same('$\\lim=' + (val instanceof Fr ? val.tex() : val.tex()) + '$.')],
      barem: B8,
      selfTest() { const L_ = inf ? e.f(1e8) : limitAt(e.f, x0, 1e-4); const exact = val.num(); return Number.isFinite(L_) && near(L_, exact, inf ? 1e-4 : 2e-3) ? true : 'numeric limit ' + L_ + ' vs ' + exact; }
    };
  }

  /* ---------- 2. замечательные пределы: показательные и тригонометрические ---------- */
  function famLimSpecial(r) {
    const kind = r.pick(['exp', 'sin', 'tg', 'cos']);
    const k = r.pick([1, 2, 3, 4, 5, -2, -3]), m = r.pick([1, 2, 3, 4, 6]);
    let e, val, sol;
    const kx = k === 1 ? X : k === -1 ? G.neg(X) : (k > 0 ? mul(K(k), X) : G.neg(mul(K(-k), X)));
    const mx = m === 1 ? X : mul(K(m), X);
    if (kind === 'exp') { e = div(Ex('e^{' + kx.t + '}-1', x => Math.exp(k * x) - 1, 1), mx); val = new Fr(k, m); sol = same('$\\dfrac{e^{' + kx.t + '}-1}{' + mx.t + '}=\\dfrac{' + k + '}{' + m + '}\\cdot\\dfrac{e^{' + kx.t + '}-1}{' + kx.t + '}\\to\\dfrac{' + k + '}{' + m + '}$.'); }
    else if (kind === 'sin') { e = div(sin(kx), mx); val = new Fr(k, m); sol = same('$\\dfrac{\\sin' + kx.t + '}{' + mx.t + '}\\to\\dfrac{' + k + '}{' + m + '}$.'); }
    else if (kind === 'tg') { e = div(tg(kx), mx); val = new Fr(k, m); sol = same('$\\dfrac{\\tan' + kx.t + '}{' + mx.t + '}\\to\\dfrac{' + k + '}{' + m + '}$.'); }
    else { const kk = Math.abs(k); e = div(sub(K(1), cos(kk === 1 ? X : mul(K(kk), X))), pow(X, 2)); val = new Fr(kk * kk, 2); sol = same('$\\dfrac{1-\\cos' + (kk === 1 ? 'x' : kk + 'x') + '}{x^2}=\\dfrac{2\\sin^2\\frac{' + (kk === 1 ? 'x' : kk + 'x') + '}2}{x^2}\\to\\dfrac{' + kk * kk + '}2$.'); }
    return limProblem('ls:' + e.t, 0, e, val, sol);
  }

  /* ---------- 3. пределы на бесконечности ---------- */
  function famLimInf(r) {
    const kind = r.pick(['ratio', 'sqrt']);
    if (kind === 'ratio') {
      const a = r.nz(-5, 6), b = r.int(-4, 4), c = r.int(-4, 4), d = r.nz(1, 5), e1 = r.int(-4, 4), f1 = r.int(-4, 4);
      const e = div(peX([a, b, c]), peX([d, e1, f1]));
      return limProblem('li:' + e.t, 0, e, new Fr(a, d), same('$\\dfrac{' + a + '+\\frac{' + b + '}x+\\ldots}{' + d + '+\\frac{' + e1 + '}x+\\ldots}\\to\\dfrac{' + a + '}{' + d + '}$.'), true);
    }
    const a = r.nz(-8, 8);
    const e = sub(sqrt(add(pow(X, 2), mul(K(Math.abs(a)), X))), X);
    const ee = a > 0 ? sub(sqrt(add(pow(X, 2), mul(K(a), X))), X) : null;
    void e;
    const ex = ee || sub(sqrt(sub(pow(X, 2), mul(K(-a), X))), X);
    return limProblem('li2:' + ex.t, 0, ex, new Fr(a, 2), same('$\\sqrt{x^2' + (a > 0 ? '+' : '') + a + 'x}-x=\\dfrac{' + a + 'x}{\\sqrt{x^2' + (a > 0 ? '+' : '') + a + 'x}+x}\\to\\dfrac{' + a + '}2$.'), true);
  }

  /* ---------- 4. предел (экзамен 2025): (x²−px)² / (x·(x e^x − p x)) ---------- */
  function famLimExam(r) {
    const p = r.pick([2, 3, 4, 5]);
    const f = Ex('x e^{x}-' + p + 'x', x => x * Math.exp(x) - p * x, 1);
    const e = Ex('\\frac{\\left(x^2-' + p + 'x\\right)^2}{x\\cdot\\left(' + f.t + '\\right)}', x => (x * x - p * x) ** 2 / (x * f.f(x)), 3.5);
    const val = new Fr(p * p, 1 - p);
    return limProblem('lx:' + p, 0, e, val, same('$\\dfrac{x^2(x-' + p + ')^2}{x^2(e^x-' + p + ')}=\\dfrac{(x-' + p + ')^2}{e^x-' + p + '}\\to\\dfrac{' + p * p + '}{1-' + p + '}=' + val.tex() + '$.'));
  }

  /* ---------- 5. значение производной ---------- */
  function famDerivVal(r) {
    const kind = r.pick(['poly', 'quot', 'exp']);
    if (kind === 'poly') {
      const c = [r.pick([1, 2, -1]), r.int(-6, 6), r.int(-6, 6), r.int(-5, 5)], x0 = r.int(-3, 3);
      const cc = c.map(v => new Fr(v)), d = G.polyDeriv(cc), val = G.polyEval(d, new Fr(x0));
      const f = peX(c);
      return {
        sig: 'dp:' + f.t + x0,
        text: join(C.L('Fie $f:\\mathbb{R}\\to\\mathbb{R}$, $f(x)=' + f.t + '$. Calculați $f\'(' + x0 + ')$.', 'Дана функция $f:\\mathbb{R}\\to\\mathbb{R}$, $f(x)=' + f.t + '$. Вычислите $f\'(' + x0 + ')$.', 'Given $f:\\mathbb{R}\\to\\mathbb{R}$, $f(x)=' + f.t + '$. Compute $f\'(' + x0 + ')$.'), same('')),
        fields: numField(val), hint: L('$(x^n)\'=nx^{n-1}$.', '$(x^n)\'=nx^{n-1}$.', '$(x^n)\'=nx^{n-1}$.'),
        sol: [same('$f\'(x)=' + polyTex(d, 'x') + '$.'), same('$f\'(' + x0 + ')=' + val.tex() + '$.')], barem: B8,
        selfTest() { return near(numDeriv(f.f, x0), val.num(), 1e-6) ? true : 'deriv'; }
      };
    }
    if (kind === 'quot') {
      const p = r.int(-5, 6), s = r.int(1, 4), x0 = r.int(-2, 3);
      if (x0 + s === 0) return famDerivVal(r);
      const num = peX([1, 0, p]), den = x0 === null ? null : lin(-s), f = div(num, den);
      const val = new Fr(x0 * x0 + 2 * s * x0 - p, (x0 + s) * (x0 + s));
      return {
        sig: 'dq:' + f.t + x0,
        text: join(C.L('Fie $f(x)=' + f.t + '$. Calculați $f\'(' + x0 + ')$.', 'Дана функция $f(x)=' + f.t + '$. Вычислите $f\'(' + x0 + ')$.', 'Given $f(x)=' + f.t + '$. Compute $f\'(' + x0 + ')$.'), same('')),
        fields: numField(val), hint: L('$\\left(\\dfrac uv\\right)\'=\\dfrac{u\'v-uv\'}{v^2}$.', '$\\left(\\dfrac uv\\right)\'=\\dfrac{u\'v-uv\'}{v^2}$.', '$\\left(\\dfrac uv\\right)\'=\\dfrac{u\'v-uv\'}{v^2}$.'),
        sol: [same('$f\'(x)=\\dfrac{2x(x+' + s + ')-(x^2' + (p < 0 ? '' : '+') + p + ')}{(x+' + s + ')^2}=\\dfrac{x^2+' + 2 * s + 'x' + (-p < 0 ? '' : '+') + (-p) + '}{(x+' + s + ')^2}$.'), same('$f\'(' + x0 + ')=' + val.tex() + '$.')], barem: B8,
        selfTest() { return near(numDeriv(f.f, x0), val.num(), 1e-6) ? true : 'deriv'; }
      };
    }
    const a = r.int(1, 5), b = r.int(-4, 4), k = r.pick([1, 2, 3]);
    const f = Ex('\\left(' + (a === 1 ? '' : a) + 'x' + (b < 0 ? '' : '+') + b + '\\right)e^{' + (k === 1 ? '' : k) + 'x}', x => (a * x + b) * Math.exp(k * x), 2);
    const val = new Fr(a + k * b);
    return {
      sig: 'de:' + f.t,
      text: join(C.L('Fie $f:\\mathbb{R}\\to\\mathbb{R}$, $f(x)=' + f.t + '$. Calculați $f\'(0)$.', 'Дана функция $f:\\mathbb{R}\\to\\mathbb{R}$, $f(x)=' + f.t + '$. Вычислите $f\'(0)$.', 'Given $f:\\mathbb{R}\\to\\mathbb{R}$, $f(x)=' + f.t + '$. Compute $f\'(0)$.'), same('')),
      fields: numField(val), hint: L('Derivata produsului: $(uv)\'=u\'v+uv\'$.', 'Производная произведения: $(uv)\'=u\'v+uv\'$.', 'Product rule: $(uv)\'=u\'v+uv\'$.'),
      sol: [same('$f\'(x)=(' + a + ')e^{' + k + 'x}+(' + a + 'x' + (b < 0 ? '' : '+') + b + ')\\cdot' + k + 'e^{' + k + 'x}$.'), same('$f\'(0)=' + a + '+' + k + '\\cdot' + (b < 0 ? '(' + b + ')' : b) + '=' + val.tex() + '$.')], barem: B8,
      selfTest() { return near(numDeriv(f.f, 0), val.num(), 1e-6) ? true : 'deriv'; }
    };
  }

  /* ---------- 6. уравнение касательной ---------- */
  const lineField = (fn, tex, txt) => [{ label: 'y =', type: 'poly', fn, ansTex: tex, ansTxt: txt }];
  function famTangent(r) {
    const kind = r.pick(['rat', 'exp', 'log', 'trig', 'xlnx']);
    const TQ = L('Scrieți ecuația tangentei la graficul funcției $f$ în punctul de abscisă $x_0=', 'Напишите уравнение касательной к графику функции $f$ в точке с абсциссой $x_0=', 'Write the equation of the tangent line to the graph of $f$ at the point with abscissa $x_0=');
    let f, x0txt, x0, m, y0, ansTex, ansTxt, fn, dom = '\\mathbb{R}', sol;
    if (kind === 'rat') {
      const p = r.int(-4, 6), s = r.int(1, 4);
      x0 = r.int(-3, 3); if (x0 + s === 0) return famTangent(r);
      f = div(peX([1, 0, p]), lin(-s)); x0txt = String(x0);
      m = new Fr(x0 * x0 + 2 * s * x0 - p, (x0 + s) * (x0 + s)); y0 = new Fr(x0 * x0 + p, x0 + s);
      dom = '\\mathbb{R}\\setminus\\{' + (-s) + '\\}';
      const c = y0.sub(m.mul(x0)); ansTex = polyTex([m, c], 'x'); ansTxt = polyTxt([m, c], 'x'); fn = x => m.num() * x + c.num();
      sol = [same('$f(' + x0 + ')=' + y0.tex() + '$, $\\ f\'(x)=\\dfrac{x^2+' + 2 * s + 'x' + (-p < 0 ? '' : '+') + (-p) + '}{(x+' + s + ')^2}$, $\\ f\'(' + x0 + ')=' + m.tex() + '$.'), same('$y=f\'(x_0)(x-x_0)+f(x_0)=' + ansTex + '$.')];
    } else if (kind === 'exp') {
      const a = r.int(1, 5), b = r.int(-4, 4);
      f = Ex('\\left(' + (a === 1 ? '' : a) + 'x' + (b < 0 ? '' : '+') + b + '\\right)e^{x}', x => (a * x + b) * Math.exp(x), 2); x0 = 0; x0txt = '0';
      m = new Fr(a + b); y0 = new Fr(b); ansTex = polyTex([m, y0], 'x'); ansTxt = polyTxt([m, y0], 'x'); fn = x => m.num() * x + b;
      sol = [same('$f(0)=' + b + '$, $\\ f\'(x)=(' + a + 'x+' + (a + b) + ')e^x$, $\\ f\'(0)=' + (a + b) + '$.'), same('$y=' + ansTex + '$.')];
    } else if (kind === 'log') {
      const a = r.int(1, 6); f = Ex('\\ln x+\\dfrac{' + a + '}{x}', x => Math.log(x) + a / x, 1); x0 = 1; x0txt = '1'; dom = '(0;+\\infty)';
      m = new Fr(1 - a); y0 = new Fr(a); const c = y0.sub(m); ansTex = polyTex([m, c], 'x'); ansTxt = polyTxt([m, c], 'x'); fn = x => m.num() * x + c.num();
      sol = [same('$f(1)=' + a + '$, $\\ f\'(x)=\\dfrac1x-\\dfrac{' + a + '}{x^2}$, $\\ f\'(1)=' + (1 - a) + '$.'), same('$y=' + ansTex + '$.')];
    } else if (kind === 'trig') {
      const a = r.int(-4, 4); f = Ex('\\cos2x' + (a === 0 ? '' : (a < 0 ? '-' : '+') + (Math.abs(a) === 1 ? '' : Math.abs(a)) + '\\sin2x'), x => Math.cos(2 * x) + a * Math.sin(2 * x), 1);
      x0 = Math.PI / 4; x0txt = '\\frac{\\pi}{4}'; m = new Fr(-2); y0 = new Fr(a);
      ansTex = '-2x+\\frac{\\pi}{2}' + (a === 0 ? '' : (a < 0 ? '' : '+') + a); ansTxt = '-2*x+pi/2' + (a === 0 ? '' : (a < 0 ? '' : '+') + a); fn = x => -2 * x + Math.PI / 2 + a;
      sol = [same('$f\\left(\\frac\\pi4\\right)=' + a + '$, $\\ f\'(x)=-2\\sin2x+' + 2 * a + '\\cos2x$, $\\ f\'\\left(\\frac\\pi4\\right)=-2$.'), same('$y=-2\\left(x-\\frac\\pi4\\right)' + (a < 0 ? '' : '+') + a + '=' + ansTex + '$.')];
    } else {
      f = Ex('x\\ln x', x => x * Math.log(x), 2); x0 = Math.E; x0txt = 'e'; dom = '(0;+\\infty)'; m = new Fr(2); y0 = null;
      ansTex = '2x-e'; ansTxt = '2*x-e'; fn = x => 2 * x - Math.E;
      sol = [same('$f(e)=e$, $\\ f\'(x)=\\ln x+1$, $\\ f\'(e)=2$.'), same('$y=2(x-e)+e=2x-e$.')];
    }
    return {
      sig: 'tg:' + kind + f.t + x0txt,
      text: join(C.L('Fie $f:' + dom + '\\to\\mathbb{R}$, $f(x)=' + f.t + '$. ', 'Дана функция $f:' + dom + '\\to\\mathbb{R}$, $f(x)=' + f.t + '$. ', 'Given $f:' + dom + '\\to\\mathbb{R}$, $f(x)=' + f.t + '$. '), join(TQ, same(x0txt + '$.'))),
      fields: lineField(fn, ansTex, ansTxt),
      hint: L('$y=f(x_0)+f\'(x_0)(x-x_0)$.', '$y=f(x_0)+f\'(x_0)(x-x_0)$.', '$y=f(x_0)+f\'(x_0)(x-x_0)$.'),
      sol, barem: B8,
      selfTest() { const g = numDeriv(f.f, x0); const yy = f.f(x0); const ok1 = near(fn(x0), yy, 1e-7); const slope = (fn(x0 + 1) - fn(x0)); return ok1 && near(slope, g, 1e-5) ? true : 'tangent: f(x0)=' + yy + ' line=' + fn(x0) + ' slope ' + slope + ' vs ' + g; }
    };
  }

  /* ---------- 7. промежутки монотонности ---------- */
  const FUNCS_MONO = [
    { mk(r) { const u = r.int(-4, 1), v = r.int(u + 1, 5), c = [2, -3 * (u + v), 6 * u * v, r.int(-5, 5)]; return { f: peX(c), d: x => 6 * (x - u) * (x - v), crit: [u, v], dom: '\\mathbb{R}', lo: -Infinity }; } },
    { mk(r) { const a = r.int(1, 4), cc = 3 * a; return { f: Ex('x^{4}-' + 4 * a + 'x^{3}', x => x ** 4 - 4 * a * x ** 3, 1), d: x => 4 * x * x * (x - 3 * a), crit: [0, 3 * a], dom: '\\mathbb{R}', lo: -Infinity, cc }; } },
    { mk(r) { const k = r.int(1, 4), b = r.int(-4, 4); return { f: Ex('(' + 'x' + (b < 0 ? '' : '+') + b + ')e^{' + k + 'x}', x => (x + b) * Math.exp(k * x), 2), d: x => Math.exp(k * x) * (k * x + k * b + 1), crit: [new Fr(-(k * b + 1), k)], dom: '\\mathbb{R}', lo: -Infinity }; } },
    { mk(r) { const k = r.int(1, 5); return { f: Ex('\\ln x-' + (k === 1 ? '' : k) + 'x', x => Math.log(x) - k * x, 1), d: x => 1 / x - k, crit: [new Fr(1, k)], dom: '(0;+\\infty)', lo: 0 }; } },
    { mk(r) { const k = r.int(2, 5); return { f: Ex('\\ln(x+1)-\\dfrac{x}{' + k + '}', x => Math.log(x + 1) - x / k, 1), d: x => 1 / (x + 1) - 1 / k, crit: [new Fr(k - 1)], dom: '(-1;+\\infty)', lo: -1 }; } }
  ];
  function famMonotone(r) {
    const T = r.pick(FUNCS_MONO).mk(r), want = r.pick(['inc', 'dec']);
    const pts = T.crit.map(v => (v instanceof Fr ? v : new Fr(v)));
    const lo = T.lo, domPts = lo === -Infinity ? pts : [new Fr(lo), ...pts];
    const sgn = want === 'inc' ? 1 : -1;
    const pred = (x, eps) => { if (lo !== -Infinity && x <= lo) return false; return sgn * T.d(x) >= -eps - 0; };
    const set = buildSet((x, eps) => pred(x, eps), domPts);
    const tex = T.f.t;
    return {
      sig: 'mo:' + tex + want,
      text: join(C.L('Fie $f:' + T.dom + '\\to\\mathbb{R}$, $f(x)=' + tex + '$. Aflați intervalele de monotonie ' + (want === 'inc' ? 'crescătoare' : 'descrescătoare') + ' ale funcției $f$.', 'Дана функция $f:' + T.dom + '\\to\\mathbb{R}$, $f(x)=' + tex + '$. Найдите промежутки ' + (want === 'inc' ? 'возрастания' : 'убывания') + ' функции $f$.', 'Given $f:' + T.dom + '\\to\\mathbb{R}$, $f(x)=' + tex + '$. Find the intervals where $f$ is ' + (want === 'inc' ? 'increasing' : 'decreasing') + '.'), same('')),
      fields: [{ label: 'x \\in', type: 'set', ans: set }],
      hint: L('Studiați semnul derivatei: $f\'\\ge0$ — crescătoare, $f\'\\le0$ — descrescătoare.', 'Исследуйте знак производной: $f\'\\ge0$ — возрастает, $f\'\\le0$ — убывает.', 'Study the sign of the derivative: $f\'\\ge0$ — increasing, $f\'\\le0$ — decreasing.'),
      sol: [same('$f\'(x)=0\\Rightarrow x\\in\\{' + pts.map(p => p.tex()).join(';\\ ') + '\\}$.'), L('Semnul lui $f\'$ pe intervale ⇒ $x\\in' + C.setTex(set) + '$.', 'Знак $f\'$ на промежутках ⇒ $x\\in' + C.setTex(set) + '$.', 'The sign of $f\'$ on the intervals ⇒ $x\\in' + C.setTex(set) + '$.')],
      barem: B8,
      pred,
      selfTest() { for (const x of [0.3, 1.7, 2.9, 4.4, 7.5, -0.9, -2.2]) { if (lo !== -Infinity && x <= lo) continue; if (!near(numDeriv(T.f.f, x, 1e-5), T.d(x), 1e-5)) return 'derivative formula at ' + x; } return true; }
    };
  }

  /* ---------- 8. точки локального экстремума ---------- */
  function famExtrema(r) {
    for (;;) {
      const kind = r.pick(['quot', 'xk', 'x2a']);
      let f, d, roots, dom;
      if (kind === 'quot') { const s = r.int(1, 5), q = r.int(1, 6), p = q * q - s * s; if (p <= -s * s || p === 0) continue; /* s²+p = q² */ f = div(peX([1, 0, p]), lin(-s)); d = x => (x * x + 2 * s * x - p) / ((x + s) ** 2); roots = [new Fr(-s - q), new Fr(-s + q)]; dom = '\\mathbb{R}\\setminus\\{' + (-s) + '\\}'; }
      else if (kind === 'xk') { const k = r.int(1, 6); f = div(X, add(pow(X, 2), K(k * k))); d = x => (k * k - x * x) / ((x * x + k * k) ** 2); roots = [new Fr(-k), new Fr(k)]; dom = '\\mathbb{R}'; }
      else { const a = r.int(1, 5); f = div(pow(X, 2), lin(a)); d = x => x * (x - 2 * a) / ((x - a) ** 2); roots = [new Fr(0), new Fr(2 * a)]; dom = '\\mathbb{R}\\setminus\\{' + a + '\\}'; }
      return {
        sig: 'ex:' + f.t,
        text: join(C.L('Fie $f:' + dom + '\\to\\mathbb{R}$, $f(x)=' + f.t + '$. Aflați punctele de extrem local ale funcției $f$.', 'Дана функция $f:' + dom + '\\to\\mathbb{R}$, $f(x)=' + f.t + '$. Найдите точки локального экстремума функции $f$.', 'Given $f:' + dom + '\\to\\mathbb{R}$, $f(x)=' + f.t + '$. Find the local extremum points of $f$.'), same('')),
        fields: [{ label: 'x \\in', type: 'nums', ans: roots }],
        hint: L('Rezolvați $f\'(x)=0$ și verificați schimbarea semnului derivatei.', 'Решите $f\'(x)=0$ и проверьте смену знака производной.', 'Solve $f\'(x)=0$ and check that the derivative changes sign.'),
        sol: [same('$f\'(x)=0\\Rightarrow x\\in\\{' + roots.map(p => p.tex()).join(';\\ ') + '\\}$.'), L('Derivata își schimbă semnul în ambele puncte ⇒ ambele sunt puncte de extrem.', 'Производная меняет знак в обеих точках ⇒ обе точки — точки экстремума.', 'The derivative changes sign at both points ⇒ both are extremum points.')],
        barem: B8,
        res: x => d(x), scan: [-30, 30], step: 0.003,
        selfTest() { return near(numDeriv(f.f, 7.3, 1e-5), d(7.3), 1e-5) && near(numDeriv(f.f, -4.1, 1e-5), d(-4.1), 1e-5) ? true : 'derivative formula'; }
      };
    }
  }

  /* ---------- 9. асимптоты ---------- */
  function famAsymptote(r) {
    for (;;) {
      const mode = r.pick(['oblique', 'horizontal']);
      if (mode === 'horizontal') {
        const a = r.nz(-5, 6), b = r.int(-5, 5), c = r.nz(1, 4), d = r.int(1, 5);
        if (a * d - b * c === 0) continue;
        const f = div(Ex(polyTex([new Fr(a), new Fr(b)], 'x'), x => a * x + b, 1), Ex(polyTex([new Fr(c), new Fr(d)], 'x'), x => c * x + d, 1));
        const lv = new Fr(a, c);
        return {
          sig: 'ah:' + f.t,
          text: join(C.L('Fie $f:\\mathbb{R}\\setminus\\{-\\frac{' + d + '}{' + c + '}\\}\\to\\mathbb{R}$, $f(x)=' + f.t + '$. Aflați ecuația asimptotei orizontale a graficului.', 'Дана функция $f(x)=' + f.t + '$. Найдите уравнение горизонтальной асимптоты графика функции $f$.', 'Given $f(x)=' + f.t + '$. Find the equation of the horizontal asymptote of the graph.'), same('')),
          fields: lineField(() => lv.num(), lv.tex(), lv.txt()),
          hint: L('Asimptota orizontală: $y=\\lim_{x\\to\\infty}f(x)$.', 'Горизонтальная асимптота: $y=\\lim_{x\\to\\infty}f(x)$.', 'Horizontal asymptote: $y=\\lim_{x\\to\\infty}f(x)$.'),
          sol: [same('$\\lim_{x\\to\\infty}\\dfrac{' + a + 'x' + (b < 0 ? '' : '+') + b + '}{' + c + 'x+' + d + '}=\\dfrac{' + a + '}{' + c + '}$.'), same('$y=' + lv.tex() + '$.')],
          barem: B8,
          selfTest() { return near(f.f(1e8), lv.num(), 1e-6) && near(f.f(-1e8), lv.num(), 1e-6) ? true : 'horizontal'; }
        };
      }
      const a = r.nz(-4, 5), b = r.int(-5, 5), c = r.int(-5, 5), d = r.nz(1, 4), e1 = r.int(-4, 4);
      const k = new Fr(a, d), m = new Fr(b).sub(new Fr(a * e1, d)).div(d);
      if (c * d * d - 0 === 0 && false) continue;
      const rem = new Fr(c).sub(new Fr(e1).mul(m));
      if (rem.n === 0) continue; // иначе функция сократится
      const f = div(Ex(polyTex([new Fr(a), new Fr(b), new Fr(c)], 'x'), x => a * x * x + b * x + c, 1), Ex(polyTex([new Fr(d), new Fr(e1)], 'x'), x => d * x + e1, 1));
      const tex = polyTex([k, m], 'x'), txt = polyTxt([k, m], 'x');
      return {
        sig: 'ao:' + f.t,
        text: join(C.L('Fie $f(x)=' + f.t + '$. Aflați ecuația asimptotei oblice a graficului funcției $f$.', 'Дана функция $f(x)=' + f.t + '$. Найдите уравнение наклонной асимптоты графика функции $f$.', 'Given $f(x)=' + f.t + '$. Find the equation of the oblique asymptote of the graph of $f$.'), same('')),
        fields: lineField(x => k.num() * x + m.num(), tex, txt),
        hint: L('$y=kx+m$, $k=\\lim\\dfrac{f(x)}x$, $m=\\lim(f(x)-kx)$ — sau împărțiți polinoamele.', '$y=kx+m$, $k=\\lim\\dfrac{f(x)}x$, $m=\\lim(f(x)-kx)$ — или разделите многочлены.', '$y=kx+m$, $k=\\lim\\dfrac{f(x)}x$, $m=\\lim(f(x)-kx)$ — or divide the polynomials.'),
        sol: [same('$k=\\lim\\dfrac{f(x)}x=\\dfrac{' + a + '}{' + d + '}=' + k.tex() + '$.'), same('$m=\\lim(f(x)-kx)=' + m.tex() + '$.'), same('$y=' + tex + '$.')],
        barem: B8,
        selfTest() { const g = x => k.num() * x + m.num(); return Math.abs(f.f(1e7) - g(1e7)) < 1e-3 && Math.abs(f.f(-1e7) - g(-1e7)) < 1e-3 ? true : 'asymptote'; }
      };
    }
  }

  /* ---------- 10. наибольшее и наименьшее значения на отрезке ---------- */
  function famGlobal(r) {
    for (;;) {
      const u = r.int(-3, 1), v = r.int(u + 1, 4), lo = u - r.int(1, 2), hi = v + r.int(1, 2), cst = r.int(-5, 5);
      const c = [2, -3 * (u + v), 6 * u * v, cst].map(x => new Fr(x));
      const P = x => G.polyEval(c, new Fr(x)), f = peX(c.map(x => x.n));
      const cand = [lo, u, v, hi].map(x => ({ x, v: P(x) }));
      const mx = cand.reduce((a, b) => (b.v.cmp(a.v) > 0 ? b : a)), mn = cand.reduce((a, b) => (b.v.cmp(a.v) < 0 ? b : a));
      return {
        sig: 'gl:' + f.t + lo + hi,
        text: join(C.L('Fie $f:[' + lo + ';' + hi + ']\\to\\mathbb{R}$, $f(x)=' + f.t + '$. Aflați valoarea maximă și valoarea minimă a funcției $f$.', 'Дана функция $f:[' + lo + ';' + hi + ']\\to\\mathbb{R}$, $f(x)=' + f.t + '$. Найдите наибольшее и наименьшее значения функции $f$.', 'Given $f:[' + lo + ';' + hi + ']\\to\\mathbb{R}$, $f(x)=' + f.t + '$. Find the maximum and the minimum value of $f$.'), same('')),
        fields: [{ label: L('Maxim:', 'Наибольшее:', 'Maximum:'), type: 'num', ans: mx.v }, { label: L('Minim:', 'Наименьшее:', 'Minimum:'), type: 'num', ans: mn.v }],
        hint: L('Comparați valorile funcției în punctele critice din interval și la capetele intervalului.', 'Сравните значения функции в критических точках из промежутка и на концах отрезка.', 'Compare the values of the function at the critical points inside the interval and at the endpoints.'),
        sol: [same('$f\'(x)=6(x-' + (u < 0 ? '(' + u + ')' : u) + ')(x-' + (v < 0 ? '(' + v + ')' : v) + ')$, $\\ x\\in\\{' + u + ';\\ ' + v + '\\}$.'), same('$f(' + lo + ')=' + P(lo).tex() + ',\\ f(' + u + ')=' + P(u).tex() + ',\\ f(' + v + ')=' + P(v).tex() + ',\\ f(' + hi + ')=' + P(hi).tex() + '$.'), same('$\\max=' + mx.v.tex() + ',\\ \\min=' + mn.v.tex() + '$.')],
        barem: B8,
        selfTest() { let a = -Infinity, b = Infinity; for (let i = 0; i <= 20000; i++) { const x = lo + (hi - lo) * i / 20000, y = f.f(x); if (y > a) a = y; if (y < b) b = y; } return near(a, mx.v.num(), 1e-6) && near(b, mn.v.num(), 1e-6) ? true : 'extrema ' + a + ',' + b; }
      };
    }
  }

  const th = (h, p) => ({ h, p });
  C.registerTopic({
    id: 'derivative', n: 15,
    title: L('Limite și derivată', 'Предел и производная', 'Limits and derivative'),
    max: 8,
    families: [
      { id: 'dv-limalg', lvl: 1, exam: false, gen: famLimAlg },
      { id: 'dv-derival', lvl: 1, exam: false, gen: famDerivVal },
      { id: 'dv-limspec', lvl: 2, exam: false, gen: famLimSpecial },
      { id: 'dv-liminf', lvl: 2, exam: false, gen: famLimInf },
      { id: 'dv-tangent', lvl: 2, exam: false, gen: famTangent },
      { id: 'dv-monotone', lvl: 2, exam: false, gen: famMonotone },
      { id: 'dv-limexam', lvl: 3, exam: true, gen: famLimExam },
      { id: 'dv-extrema', lvl: 3, exam: true, gen: famExtrema },
      { id: 'dv-asymptote', lvl: 3, exam: true, gen: famAsymptote },
      { id: 'dv-global', lvl: 3, exam: true, gen: famGlobal }
    ],
    theory: [
      th(L('1. Limite', '1. Пределы', '1. Limits'), L('Forma $\\frac00$: factori comuni sau conjugata. Remarcabile: $\\frac{\\sin x}x\\to1$, $\\ \\frac{\\tan x}x\\to1$, $\\ \\frac{e^x-1}x\\to1$, $\\ \\frac{1-\\cos x}{x^2}\\to\\frac12$ ($x\\to0$). La $\\infty$: împărțiți la cea mai mare putere.', 'Неопределённость $\\frac00$: общие множители или сопряжённое. Замечательные: $\\frac{\\sin x}x\\to1$, $\\ \\frac{\\tan x}x\\to1$, $\\ \\frac{e^x-1}x\\to1$, $\\ \\frac{1-\\cos x}{x^2}\\to\\frac12$ ($x\\to0$). На бесконечности: делите на старшую степень.', 'The form $\\frac00$: common factors or the conjugate. Standard: $\\frac{\\sin x}x\\to1$, $\\ \\frac{\\tan x}x\\to1$, $\\ \\frac{e^x-1}x\\to1$, $\\ \\frac{1-\\cos x}{x^2}\\to\\frac12$ ($x\\to0$). At infinity: divide by the highest power.')),
      th(L('2. Derivate', '2. Производные', '2. Derivatives'), L('$(x^n)\'=nx^{n-1}$, $\\ (e^x)\'=e^x$, $\\ (\\ln x)\'=\\frac1x$, $\\ (uv)\'=u\'v+uv\'$, $\\ \\left(\\frac uv\\right)\'=\\frac{u\'v-uv\'}{v^2}$.', '$(x^n)\'=nx^{n-1}$, $\\ (e^x)\'=e^x$, $\\ (\\ln x)\'=\\frac1x$, $\\ (uv)\'=u\'v+uv\'$, $\\ \\left(\\frac uv\\right)\'=\\frac{u\'v-uv\'}{v^2}$.', '$(x^n)\'=nx^{n-1}$, $\\ (e^x)\'=e^x$, $\\ (\\ln x)\'=\\frac1x$, $\\ (uv)\'=u\'v+uv\'$, $\\ \\left(\\frac uv\\right)\'=\\frac{u\'v-uv\'}{v^2}$.')),
      th(L('3. Tangenta', '3. Касательная', '3. The tangent line'), L('$y=f(x_0)+f\'(x_0)(x-x_0)$. Răspunsul se introduce ca <code>y=-x+2</code> sau <code>2*x-e</code>.', '$y=f(x_0)+f\'(x_0)(x-x_0)$. Ответ вводится как <code>y=-x+2</code> или <code>2*x-e</code>.', '$y=f(x_0)+f\'(x_0)(x-x_0)$. Type the answer as <code>y=-x+2</code> or <code>2*x-e</code>.')),
      th(L('4. Monotonie și extreme', '4. Монотонность и экстремумы', '4. Monotonicity and extrema'), L('$f\'\\ge0$ — crește, $f\'\\le0$ — descrește. Punct de extrem: $f\'=0$ și $f\'$ schimbă semnul. Valorile extreme pe $[a;b]$ — dintre valorile în punctele critice și la capete.', '$f\'\\ge0$ — возрастает, $f\'\\le0$ — убывает. Точка экстремума: $f\'=0$ и $f\'$ меняет знак. Наибольшее и наименьшее на $[a;b]$ — среди значений в критических точках и на концах.', '$f\'\\ge0$ — increasing, $f\'\\le0$ — decreasing. Extremum: $f\'=0$ and $f\'$ changes sign. The max and min on $[a;b]$ are among the values at critical points and endpoints.')),
      th(L('5. Asimptote', '5. Асимптоты', '5. Asymptotes'), L('Orizontală: $y=\\lim_{x\\to\\infty}f(x)$. Oblică: $y=kx+m$, $k=\\lim\\frac{f(x)}x$, $m=\\lim(f(x)-kx)$.', 'Горизонтальная: $y=\\lim_{x\\to\\infty}f(x)$. Наклонная: $y=kx+m$, $k=\\lim\\frac{f(x)}x$, $m=\\lim(f(x)-kx)$.', 'Horizontal: $y=\\lim_{x\\to\\infty}f(x)$. Oblique: $y=kx+m$, $k=\\lim\\frac{f(x)}x$, $m=\\lim(f(x)-kx)$.'))
    ],
    example: {
      src: L('Examen 2025, sesiunea de bază, item 10 a) (8 p.)', 'Экзамен 2025, основная сессия, задание 10 a) (8 б.)', 'Exam 2025, main session, item 10 a) (8 pts)'),
      text: join(C.L('Fie $f:\\mathbb{R}\\to\\mathbb{R}$, $f(x)=xe^x-2x$. Calculați $\\displaystyle\\lim_{x\\to0}\\dfrac{(x^2-2x)^2}{x\\,f(x)}$.', 'Дана функция $f:\\mathbb{R}\\to\\mathbb{R}$, $f(x)=xe^x-2x$. Вычислите $\\displaystyle\\lim_{x\\to0}\\dfrac{(x^2-2x)^2}{x\\,f(x)}$.', 'Given $f(x)=xe^x-2x$. Compute $\\displaystyle\\lim_{x\\to0}\\dfrac{(x^2-2x)^2}{x\\,f(x)}$.'), same('')),
      steps: [
        { pts: 1, t: same('$\\lim\\dfrac{(x^2-2x)^2}{x(xe^x-2x)}$') },
        { pts: 4, t: same('$=\\lim\\dfrac{x^2(x-2)^2}{x^2(e^x-2)}$ (по 2 б. за вынесение $x^2$ в числителе и знаменателе)') },
        { pts: 1, t: same('$=\\lim\\dfrac{(x-2)^2}{e^x-2}$') },
        { pts: 2, t: same('$=\\dfrac{4}{1-2}=-4$') }
      ],
      answer: '$-4$'
    }
  });
})();
