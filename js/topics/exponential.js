/* Тема 4. Показательные уравнения и неравенства (задания 2, 3, 5 экзамена). */
(function () {
  'use strict';
  const isNode = typeof module !== 'undefined' && module.exports;
  const C = isNode ? require('../core.js') : window.Core;
  if (isNode) require('../gen.js');
  const G = C.gen;
  const { Fr, L, iv } = C;
  const { K, X, add, sub, mul, pow, neg, abs, rel, cmp, FLIP, buildSet, same, join, SOLVE_R, SOLVE_I } = G;

  const linEx = (a, c) => {
    const t = a === 1 ? X : a === -1 ? neg(X) : a > 0 ? mul(K(a), X) : neg(mul(K(-a), X));
    return c === 0 ? t : add(t, K(c));
  };
  const linTxt = (a, c) => (a === 1 ? 'x' : a === -1 ? '-x' : a + 'x') + (c === 0 ? '' : (c < 0 ? '' : '+') + c);
  const OPS = ['<', '<=', '>', '>='];
  const bTex = b => (b instanceof Fr ? b.tex() : String(b));
  const bTexP = b => (b instanceof Fr && b.d !== 1 ? '\\left(' + b.tex() + '\\right)' : bTex(b)); // для основания степени
  const BASES = [new Fr(2), new Fr(3), new Fr(5), new Fr(1, 2), new Fr(1, 3), new Fr(2, 3)];
  const lcmI = (a, b) => (a * b) / (function g(x, y) { return y ? g(y, x % y) : x; })(a, b);

  /* ---------- 1. b^(ax+c) = b^k ---------- */
  function famEqSame(r) {
    const b = r.pick(BASES.slice(0, 5)), a = r.nz(-3, 3), c = r.int(-4, 4), k = r.int(-3, 4);
    const rhs = C.frPow(b, k);
    const L_ = pow(K(b), linEx(a, c)), R_ = K(rhs);
    const x = new Fr(k - c, a);
    return {
      sig: 'es:' + L_.t + rhs.txt(),
      text: join(SOLVE_R, same('$' + rel(L_, '=', R_) + '$.')),
      fields: [{ label: 'x =', type: 'num', ans: x }],
      hint: L('Scrieți membrul drept ca putere a lui $' + bTex(b) + '$ și egalați exponenții.', 'Представьте правую часть как степень числа $' + bTex(b) + '$ и приравняйте показатели.', 'Write the right-hand side as a power of $' + bTex(b) + '$ and equate the exponents.'),
      sol: [
        same('$' + rhs.tex() + '=' + bTexP(b) + '^{' + k + '}$.'),
        same('$' + linEx(a, c).t + '=' + k + '\\Rightarrow x=' + x.tex() + '$.')
      ],
      barem: [{ pts: 2, t: L('Reducerea la aceeași bază', 'Приведение к одному основанию', 'Reducing to the same base') }, { pts: 2, t: L('Egalarea exponenților', 'Равенство показателей', 'Equating the exponents') }, { pts: 1, t: L('Soluția', 'Решение', 'The solution') }],
      res: xx => L_.f(xx) - R_.f(xx), scan: [-12, 12], step: 0.005
    };
  }

  /* ---------- 2. (p/q)^(ax+c) = (q/p)^(dx+e) ---------- */
  function famEqTwo(r) {
    for (;;) {
      const [b1, b2] = r.pick([[new Fr(5, 2), new Fr(2, 5)], [new Fr(2, 3), new Fr(3, 2)], [new Fr(4), new Fr(1, 4)], [new Fr(1, 2), new Fr(2)], [new Fr(3), new Fr(1, 3)]]);
      const a = r.nz(-4, 4), c = r.int(-4, 4), d = r.nz(-4, 4), e = r.int(-4, 4);
      if (a + d === 0) continue;
      const x = new Fr(-(c + e), a + d);
      const dec = f => (f.d === 2 || f.d === 5 ? K(f.num()) : K(f));
      const L_ = pow(dec(b1), linEx(a, c)), R_ = pow(dec(b2), linEx(d, e));
      return {
        sig: 'e2:' + L_.t + R_.t,
        text: join(SOLVE_R, same('$' + rel(L_, '=', R_) + '$.')),
        fields: [{ label: 'x =', type: 'num', ans: x }],
        hint: L('Bazele sunt inverse una alteia: $\\left(\\frac pq\\right)^{-1}=\\frac qp$.', 'Основания взаимно обратны: $\\left(\\frac pq\\right)^{-1}=\\frac qp$.', 'The bases are reciprocals: $\\left(\\frac pq\\right)^{-1}=\\frac qp$.'),
        sol: [
          same('$' + R_.t + '=' + pow(dec(b1), neg(linEx(d, e))).t + '$.'),
          same('$' + linEx(a, c).t + '=-(' + linEx(d, e).t + ')$.'),
          same('$' + (a + d) + 'x=' + (-(c + e)) + '\\Rightarrow x=' + x.tex() + '$.')
        ],
        barem: [{ pts: 2, t: L('Aceeași bază', 'Одно основание', 'Same base') }, { pts: 2, t: L('Ecuația liniară', 'Линейное уравнение', 'The linear equation') }, { pts: 1, t: L('Soluția', 'Решение', 'The solution') }],
        res: xx => Math.log(L_.f(xx)) - Math.log(R_.f(xx)), scan: [-15, 15], step: 0.01
      };
    }
  }

  /* ---------- 3. A·B^(ax) = C ---------- */
  function famEqMixed(r) {
    const b = r.pick([2, 3, 5]), al = r.int(0, 2), be = r.int(1, 2), ga = r.int(-3, 3), a = r.nz(-3, 3);
    if (al === 0) return famEqMixed(r);
    const A = Math.pow(b, al), B = Math.pow(b, be), Cv = C.frPow(new Fr(b), ga);
    const x = new Fr(ga - al, be * a);
    const L_ = mul(K(A), pow(K(B), a === 1 ? X : mul(K(a), X))), R_ = K(Cv);
    return {
      sig: 'em:' + L_.t + Cv.txt(),
      text: join(SOLVE_R, same('$' + rel(L_, '=', R_) + '$.')),
      fields: [{ label: 'x =', type: 'num', ans: x }],
      hint: L('Reduceți toți termenii la baza $' + b + '$: $' + A + '=' + b + '^{' + al + '}$, $' + B + '=' + b + '^{' + be + '}$.', 'Приведите всё к основанию $' + b + '$: $' + A + '=' + b + '^{' + al + '}$, $' + B + '=' + b + '^{' + be + '}$.', 'Reduce everything to base $' + b + '$: $' + A + '=' + b + '^{' + al + '}$, $' + B + '=' + b + '^{' + be + '}$.'),
      sol: [
        same('$' + b + '^{' + al + '}\\cdot' + b + '^{' + be * a + 'x}=' + b + '^{' + ga + '}$.'),
        same('$' + al + '+' + (be * a) + 'x=' + ga + '\\Rightarrow x=' + x.tex() + '$.')
      ],
      barem: [{ pts: 2, t: L('Reducerea la baza $' + b + '$', 'Приведение к основанию $' + b + '$', 'Reducing to base $' + b + '$') }, { pts: 2, t: L('Proprietatea produsului puterilor', 'Свойство произведения степеней', 'Product of powers') }, { pts: 1, t: L('Soluția', 'Решение', 'The solution') }],
      res: xx => L_.f(xx) - R_.f(xx), scan: [-12, 12], step: 0.005
    };
  }

  /* ---------- 4. подстановка t = b^x в уравнении ---------- */
  function famEqSub(r) {
    for (;;) {
      const b = r.pick([2, 3, 5]);
      const k1 = r.int(0, 3), second = r.pick(['pos', 'pos', 'neg']);
      const t1 = Math.pow(b, k1);
      let t2, k2 = null;
      if (second === 'pos') { k2 = r.int(0, 3); t2 = Math.pow(b, k2); if (k2 === k1) continue; } else t2 = -r.int(1, 4);
      const S = t1 + t2, Pr = t1 * t2;
      if (Math.abs(S) > 40) continue;
      const bb = b * b;
      const first = pow(K(bb), X);
      const mid = S === 0 ? null : mul(K(Math.abs(S)), pow(K(b), X));
      let e = first;
      if (mid) e = S > 0 ? sub(e, mid) : add(e, mid);
      if (Pr !== 0) e = Pr > 0 ? add(e, K(Pr)) : sub(e, K(-Pr));
      const roots = [new Fr(k1)]; if (k2 !== null) roots.push(new Fr(k2));
      const L_ = e;
      return {
        sig: 'sub:' + e.t,
        text: join(SOLVE_R, same('$' + rel(L_, '=', 0) + '$.')),
        fields: [{ label: 'x \\in', type: 'nums', ans: roots }],
        hint: L('Notați $t=' + b + '^x$, $t>0$; atunci $' + bb + '^x=t^2$.', 'Обозначьте $t=' + b + '^x$, $t>0$; тогда $' + bb + '^x=t^2$.', 'Let $t=' + b + '^x$, $t>0$; then $' + bb + '^x=t^2$.'),
        sol: [
          same('$t=' + b + '^x>0,\\ ' + bb + '^x=t^2$.'),
          same('$t^2' + (S === 0 ? '' : (S > 0 ? '-' : '+') + (Math.abs(S) === 1 ? '' : Math.abs(S)) + 't') + (Pr === 0 ? '' : (Pr > 0 ? '+' : '-') + Math.abs(Pr)) + '=0\\Rightarrow t_1=' + t1 + ',\\ t_2=' + t2 + '$.'),
          k2 === null ? L('$t_2=' + t2 + '<0$ nu convine; $' + b + '^x=' + t1 + '\\Rightarrow x=' + k1 + '$.', '$t_2=' + t2 + '<0$ не подходит; $' + b + '^x=' + t1 + '\\Rightarrow x=' + k1 + '$.', '$t_2=' + t2 + '<0$ is rejected; $' + b + '^x=' + t1 + '\\Rightarrow x=' + k1 + '$.')
            : same('$' + b + '^x=' + t1 + '\\Rightarrow x=' + k1 + '$; $' + b + '^x=' + t2 + '\\Rightarrow x=' + k2 + '$.')
        ],
        barem: [{ pts: 2, t: L('Substituția $t=a^x$, $t>0$', 'Замена $t=a^x$, $t>0$', 'Substitution $t=a^x$, $t>0$') }, { pts: 3, t: L('Ecuația pătratică în $t$', 'Квадратное уравнение относительно $t$', 'The quadratic in $t$') }, { pts: 3, t: L('Revenirea la $x$ și selectarea rădăcinilor', 'Возврат к $x$ и отбор корней', 'Back to $x$ and choosing roots') }],
        res: xx => L_.f(xx), scan: [-6, 8], step: 0.004
      };
    }
  }

  /* ---------- 5. неравенство b^(ax+c) ∘ b^k (или с константой) ---------- */
  function famIneqLin(r) {
    const b = r.pick(BASES), a = r.nz(-3, 3), c = r.int(-4, 4), k = r.int(-3, 4), op = r.pick(OPS);
    const rhs = C.frPow(b, k);
    const L_ = pow(K(b), linEx(a, c)), R_ = K(rhs);
    const bp = new Fr(k - c, a);
    const pred = (x, eps) => cmp(op, L_.f(x), R_.f(x), eps);
    const set = buildSet(pred, [bp]);
    const eff = b.num() > 1 ? op : FLIP[op];
    return {
      sig: 'il:' + L_.t + op + rhs.txt(),
      text: join(SOLVE_I, same('$' + rel(L_, op, R_) + '$.')),
      fields: [{ label: 'S =', type: 'set', ans: set }],
      hint: L('Reduceți la aceeași bază; dacă baza este între 0 și 1, semnul se schimbă.', 'Приведите к одному основанию; если основание между 0 и 1, знак неравенства меняется.', 'Reduce to the same base; if the base is between 0 and 1, the sign is reversed.'),
      sol: [
        same('$' + rhs.tex() + '=' + bTexP(b) + '^{' + k + '}$.'),
        join(b.num() > 1 ? L('Baza $>1$ — semnul se păstrează: ', 'Основание $>1$ — знак сохраняется: ', 'Base $>1$ — the sign is kept: ') : L('Baza între $0$ și $1$ — semnul se schimbă: ', 'Основание между $0$ и $1$ — знак меняется: ', 'Base between $0$ and $1$ — the sign is reversed: '), same('$' + linEx(a, c).t + G.REL[eff] + k + '$.')),
        same('$S=' + C.setTex(set) + '$.')
      ],
      barem: [{ pts: 2, t: L('Aceeași bază', 'Одно основание', 'Same base') }, { pts: 2, t: L('Monotonia funcției exponențiale', 'Монотонность показательной функции', 'Monotonicity of the exponential') }, { pts: 1, t: L('Soluția', 'Решение', 'The solution') }],
      pred
    };
  }

  /* ---------- 6. b^(x²+px) ∘ b^q ---------- */
  function famIneqQuad(r) {
    for (;;) {
      const b = r.pick(BASES), r1 = r.int(-4, 3), r2 = r.int(r1 + 1, 5), op = r.pick(OPS);
      const p = -(r1 + r2), q = -r1 * r2;
      const px = Math.abs(p) === 1 ? X : mul(K(Math.abs(p)), X);
      const expo = p === 0 ? pow(X, 2) : p > 0 ? add(pow(X, 2), px) : sub(pow(X, 2), px);
      const L_ = pow(K(b), expo), R_ = K(C.frPow(b, q));
      if (Math.abs(q) > 6) continue;
      const pred = (x, eps) => cmp(op, L_.f(x), R_.f(x), eps);
      const set = buildSet(pred, [new Fr(r1), new Fr(r2)]);
      return {
        sig: 'iq:' + L_.t + op + q,
        text: join(SOLVE_I, same('$' + rel(L_, op, R_) + '$.')),
        fields: [{ label: 'S =', type: 'set', ans: set }],
        hint: L('Egalați exponenții (atenție la baza $<1$) și rezolvați inecuația pătratică.', 'Сравните показатели (учтите основание $<1$) и решите квадратное неравенство.', 'Compare the exponents (mind a base $<1$) and solve the quadratic inequality.'),
        sol: [
          same('$' + R_.t + '=' + bTexP(b) + '^{' + q + '}$.'),
          same('$x^2' + (p === 0 ? '' : (p < 0 ? '' : '+') + p + 'x') + (q === 0 ? '' : (-q < 0 ? '' : '+') + (-q)) + (b.num() > 1 ? G.REL[op] : G.REL[FLIP[op]]) + '0$; $x_1=' + r1 + ',\\ x_2=' + r2 + '$.'),
          same('$S=' + C.setTex(set) + '$.')
        ],
        barem: [{ pts: 2, t: L('Aceeași bază și monotonie', 'Одно основание и монотонность', 'Same base and monotonicity') }, { pts: 3, t: L('Inecuația pătratică', 'Квадратное неравенство', 'The quadratic inequality') }, { pts: 3, t: L('Soluția', 'Решение', 'The solution') }],
        pred
      };
    }
  }

  /* ---------- 7. подстановка в неравенстве: A·t² − B·t + C ∘ 0, t = b^x или b^|x| ---------- */
  function famIneqSub(r, withAbs) {
    for (;;) {
      const b = r.pick([2, 3, 5]);
      const k1 = r.int(withAbs ? 0 : -2, 2), k2 = r.int(k1 + 1, 3);
      const t1 = C.frPow(new Fr(b), k1), t2 = C.frPow(new Fr(b), k2);
      let A = 1; [t1, t2].forEach(t => { A = lcmI(A, t.d); });
      const Bc = t1.add(t2).mul(A), Cc = t1.mul(t2).mul(A);
      if (Bc.d !== 1 || Cc.d !== 1 || Bc.n > 40 || Cc.n > 60) continue;
      const op = r.pick(OPS);
      const u = withAbs ? abs(X) : X;
      const bb = b * b;
      let e = A === 1 ? pow(K(bb), u) : mul(K(A), pow(K(bb), u));
      e = sub(e, Bc.n === 1 ? pow(K(b), u) : mul(K(Bc.n), pow(K(b), u)));
      e = add(e, K(Cc.n));
      const pred = (x, eps) => cmp(op, e.f(x), 0, eps);
      const br = [new Fr(k1), new Fr(k2)];
      const bps = withAbs ? [...br, ...br.map(q => q.neg()), new Fr(0)] : br;
      const set = buildSet(pred, bps);
      return {
        sig: 'is:' + e.t + op + (withAbs ? 'abs' : ''),
        text: join(SOLVE_I, same('$' + rel(e, op, 0) + '$.')),
        fields: [{ label: 'S =', type: 'set', ans: set }],
        hint: L('Notați $t=' + b + (withAbs ? '^{|x|}' : '^x') + '$, $t>0$, rezolvați inecuația în $t$, apoi reveniți la $x$.', 'Обозначьте $t=' + b + (withAbs ? '^{|x|}' : '^x') + '$, $t>0$, решите неравенство относительно $t$ и вернитесь к $x$.', 'Let $t=' + b + (withAbs ? '^{|x|}' : '^x') + '$, $t>0$, solve for $t$, then return to $x$.'),
        sol: [
          same('$t=' + b + (withAbs ? '^{|x|}' : '^x') + '>0$: $' + (A === 1 ? '' : A) + 't^2-' + (Bc.n === 1 ? '' : Bc.n) + 't+' + Cc.n + G.REL[op] + '0$.'),
          same('$t_1=' + t1.tex() + ',\\ t_2=' + t2.tex() + '$; $t\\in' + C.setTex(buildSet((t, eps) => t >= (withAbs ? 1 : 0) - (withAbs ? 1e-12 : 0) && (withAbs || t > 0) && cmp(op, A * t * t - Bc.n * t + Cc.n, 0, eps), withAbs ? [new Fr(0), new Fr(1), t1, t2] : [new Fr(0), t1, t2])) + '$.'),
          same('$S=' + C.setTex(set) + '$.')
        ],
        barem: [{ pts: 2, t: L('Substituția și condiția $t>0$', 'Замена и условие $t>0$', 'Substitution and $t>0$') }, { pts: 3, t: L('Inecuația pătratică în $t$', 'Квадратное неравенство относительно $t$', 'The quadratic inequality in $t$') }, { pts: 3, t: L('Revenirea la $x$ și răspunsul', 'Возврат к $x$ и ответ', 'Back to $x$ and the answer') }],
        pred
      };
    }
  }

  const th = (h, p) => ({ h, p });
  C.registerTopic({
    id: 'exponential', n: 4,
    title: L('Ecuații și inecuații exponențiale', 'Показательные уравнения и неравенства', 'Exponential equations and inequalities'),
    max: 8,
    families: [
      { id: 'ex-eq-same', lvl: 1, exam: false, gen: famEqSame },
      { id: 'ex-ineq-lin', lvl: 1, exam: false, gen: famIneqLin },
      { id: 'ex-eq-two', lvl: 2, exam: false, gen: famEqTwo },
      { id: 'ex-eq-mixed', lvl: 2, exam: false, gen: famEqMixed },
      { id: 'ex-ineq-quad', lvl: 2, exam: false, gen: famIneqQuad },
      { id: 'ex-eq-sub', lvl: 3, exam: true, gen: famEqSub },
      { id: 'ex-ineq-sub', lvl: 3, exam: true, gen: r => famIneqSub(r, false) },
      { id: 'ex-ineq-abs', lvl: 3, exam: true, gen: r => famIneqSub(r, true) }
    ],
    theory: [
      th(L('1. Ecuații', '1. Уравнения', '1. Equations'), L('$a^{f(x)}=a^{g(x)}\\iff f(x)=g(x)$ ($a>0$, $a\\ne1$). Aduceți ambii membri la aceeași bază.', '$a^{f(x)}=a^{g(x)}\\iff f(x)=g(x)$ ($a>0$, $a\\ne1$). Приведите обе части к одному основанию.', '$a^{f(x)}=a^{g(x)}\\iff f(x)=g(x)$ ($a>0$, $a\\ne1$). Bring both sides to the same base.')),
      th(L('2. Inecuații', '2. Неравенства', '2. Inequalities'), L('Dacă $a>1$: $a^u<a^v\\iff u<v$. Dacă $0<a<1$: $a^u<a^v\\iff u>v$ (semnul se schimbă).', 'Если $a>1$: $a^u<a^v\\iff u<v$. Если $0<a<1$: $a^u<a^v\\iff u>v$ (знак меняется).', 'If $a>1$: $a^u<a^v\\iff u<v$. If $0<a<1$: $a^u<a^v\\iff u>v$ (the sign is reversed).')),
      th(L('3. Substituția', '3. Замена переменной', '3. Substitution'), L('$t=a^x>0$: $a^{2x}=t^2$. După rezolvare în $t$ eliminați valorile $t\\le0$. Pentru $a^{|x|}$ rezultă $t\\ge1$.', '$t=a^x>0$: $a^{2x}=t^2$. После решения относительно $t$ отбросьте значения $t\\le0$. Для $a^{|x|}$ получаем $t\\ge1$.', '$t=a^x>0$: $a^{2x}=t^2$. After solving for $t$ discard $t\\le0$. For $a^{|x|}$ we get $t\\ge1$.')),
      th(L('4. Introducerea răspunsului', '4. Ввод ответа', '4. Typing the answer'), L('Ecuație: <code>{-3/4}</code> sau <code>-3/4</code>; inecuație: <code>(-inf;-2]∪{0}∪[2;inf)</code>.', 'Уравнение: <code>{-3/4}</code> или <code>-3/4</code>; неравенство: <code>(-inf;-2]∪{0}∪[2;inf)</code>.', 'Equation: <code>{-3/4}</code> or <code>-3/4</code>; inequality: <code>(-inf;-2]∪{0}∪[2;inf)</code>.'))
    ],
    example: {
      src: L('Examen 2026, sesiunea de bază (tip item 5)', 'Экзамен 2026, образец типа задания 5', 'Exam 2026, item-5 type'),
      text: join(SOLVE_I, same('$5^{2-|x|}+5^{|x|}-26\\ge0$.')),
      steps: [
        { pts: 2, t: same('$t=5^{|x|}\\ge1$: $\\ \\dfrac{25}{t}+t-26\\ge0$') },
        { pts: 3, t: same('$t^2-26t+25\\ge0\\Rightarrow t\\le1$ или $t\\ge25$') },
        { pts: 3, t: same('$5^{|x|}=1\\Rightarrow x=0;\\ 5^{|x|}\\ge25\\Rightarrow |x|\\ge2$') }
      ],
      answer: '$S=(-\\infty;-2]\\cup\\{0\\}\\cup[2;+\\infty)$'
    }
  });
})();
