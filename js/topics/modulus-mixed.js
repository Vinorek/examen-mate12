/* Тема 9. Неравенства с модулем и смешанные: метод интервалов, произведение с корнем или логарифмом (задание 5). */
(function () {
  'use strict';
  const isNode = typeof module !== 'undefined' && module.exports;
  const C = isNode ? require('../core.js') : window.Core;
  if (isNode) require('../gen.js');
  const G = C.gen;
  const { Fr, L } = C;
  const { Ex, K, X, add, sub, mul, div, pow, sqrt, abs, log, rel, cmp, buildSet, same, join, SOLVE_I } = G;

  const OPS = ['<', '<=', '>', '>='];
  const fac = a => Ex(a === 0 ? 'x' : (a > 0 ? '(x-' + a + ')' : '(x+' + (-a) + ')'), x => x - a, 4);
  const linAbs = (p, q) => { // |p x + q|
    const inner = p === 1 ? X : p === -1 ? G.neg(X) : p > 0 ? mul(K(p), X) : G.neg(mul(K(-p), X));
    return abs(q === 0 ? inner : add(inner, K(q)));
  };
  const BAREM = [
    { pts: 2, t: L('Domeniul / punctele critice', 'ОДЗ / критические точки', 'Domain / critical points') },
    { pts: 3, t: L('Studiul semnelor / cazurile', 'Исследование знаков / разбор случаев', 'Sign study / cases') },
    { pts: 3, t: L('Răspunsul', 'Ответ', 'The answer') }
  ];
  const result = (set) => same('$S=' + C.setTex(set) + '$.');

  /* ---------- 1. |p x + q| ∘ c ---------- */
  function famAbs1(r) {
    for (;;) {
      const p = r.pick([1, 1, 2, 3, -1, -2]), q = r.int(-5, 5), c = r.int(0, 7), op = r.pick(OPS);
      const e = linAbs(p, q);
      const pred = (x, eps) => cmp(op, e.f(x), c, eps);
      const bps = [new Fr(-q - c, p), new Fr(-q + c, p), new Fr(-q, p)];
      const set = buildSet(pred, bps);
      return {
        sig: 'a1:' + e.t + op + c,
        text: join(SOLVE_I, same('$' + rel(e, op, c) + '$.')),
        fields: [{ label: 'S =', type: 'set', ans: set }],
        hint: L('$|u|<c\\iff-c<u<c$; $\\ |u|>c\\iff u<-c$ sau $u>c$.', '$|u|<c\\iff-c<u<c$; $\\ |u|>c\\iff u<-c$ или $u>c$.', '$|u|<c\\iff-c<u<c$; $\\ |u|>c\\iff u<-c$ or $u>c$.'),
        sol: [same('$u=' + (p === 1 ? '' : p === -1 ? '-' : p) + 'x' + (q === 0 ? '' : (q < 0 ? '' : '+') + q) + '$, ' + '$c=' + c + '$.'), result(set)],
        barem: [{ pts: 2, t: L('Dublă inegalitate / două cazuri', 'Двойное неравенство / два случая', 'Double inequality / two cases') }, { pts: 2, t: L('Rezolvarea inecuațiilor liniare', 'Решение линейных неравенств', 'Solving the linear inequalities') }, { pts: 1, t: L('Răspunsul', 'Ответ', 'The answer') }],
        pred
      };
    }
  }

  /* ---------- 2. рациональное неравенство (x−a)(x−b)/(x−c) ∘ 0 ---------- */
  function famFrac(r) {
    for (;;) {
      const a = r.int(-4, 4), b = r.int(-4, 4), c = r.int(-4, 4), op = r.pick(OPS);
      if (a === b || a === c || b === c) continue;
      const num = Ex(fac(a).t + fac(b).t, x => (x - a) * (x - b), 2);
      const e = div(num, fac(c));
      const pred = (x, eps) => { if (Math.abs(x - c) < 1e-12) return false; return cmp(op, (x - a) * (x - b) / (x - c), 0, eps); };
      const set = buildSet(pred, [new Fr(a), new Fr(b), new Fr(c)]);
      return {
        sig: 'fr:' + e.t + op,
        text: join(SOLVE_I, same('$' + rel(e, op, 0) + '$.')),
        fields: [{ label: 'S =', type: 'set', ans: set }],
        hint: L('Metoda intervalelor: zerourile numărătorului și ale numitorului împart dreapta în intervale; numitorul nu se anulează.', 'Метод интервалов: нули числителя и знаменателя делят прямую на промежутки; знаменатель не равен нулю.', 'Interval method: the zeros of the numerator and denominator split the line into intervals; the denominator is not zero.'),
        sol: [same('$x\\ne' + c + '$; $\\ x=' + a + ',\\ x=' + b + '$.'), L('Studiem semnul pe fiecare interval.', 'Определяем знак на каждом промежутке.', 'Determine the sign on each interval.'), result(set)],
        barem: BAREM,
        pred
      };
    }
  }

  /* ---------- 3. |x−a| + |x−b| ∘ c (c > b−a, чтобы граничные точки существовали) ---------- */
  const absT = a => (a === 0 ? '|x|' : a > 0 ? '|x-' + a + '|' : '|x+' + (-a) + '|');
  function famAbs2(r) {
    for (;;) {
      const a = r.int(-4, 3), b = r.int(a + 1, 6), c = (b - a) + r.int(1, 6), op = r.pick(OPS);
      const e = add(abs(a === 0 ? X : sub(X, a)), abs(sub(X, b)));
      const pred = (x, eps) => cmp(op, e.f(x), c, eps);
      const xl = new Fr(a + b - c, 2), xr = new Fr(a + b + c, 2);
      const set = buildSet(pred, [new Fr(a), new Fr(b), xl, xr]);
      return {
        sig: 'a2:' + e.t + op + c,
        text: join(SOLVE_I, same('$' + rel(e, op, c) + '$.')),
        fields: [{ label: 'S =', type: 'set', ans: set }],
        hint: L('Punctele $' + a + '$ și $' + b + '$ împart dreapta în trei zone; în fiecare scoateți modulurile.', 'Точки $' + a + '$ и $' + b + '$ делят прямую на три области; в каждой раскройте модули.', 'The points $' + a + '$ and $' + b + '$ split the line into three regions; remove the moduli in each.'),
        sol: [
          L('Cazuri: $x<' + a + '$, $' + a + '\\le x<' + b + '$, $x\\ge' + b + '$.', 'Случаи: $x<' + a + '$, $' + a + '\\le x<' + b + '$, $x\\ge' + b + '$.', 'Cases: $x<' + a + '$, $' + a + '\\le x<' + b + '$, $x\\ge' + b + '$.'),
          same('$' + absT(a) + '+' + absT(b) + '=' + c + '\\Rightarrow x=' + xl.tex() + ',\\ x=' + xr.tex() + '$.'),
          result(set)
        ],
        barem: BAREM,
        pred
      };
    }
  }

  /* ---------- 4. x² − m|x| − n ∘ 0 (m ≠ 0) ---------- */
  function famQuadAbs(r) {
    for (;;) {
      const u = r.int(1, 4), v = r.int(1, 6), op = r.pick(OPS);
      if (u === v) continue;
      const m = v - u, n = u * v;
      const mm = Math.abs(m) === 1 ? abs(X) : mul(K(Math.abs(m)), abs(X));
      let e = pow(X, 2);
      e = m > 0 ? sub(e, mm) : add(e, mm);
      e = sub(e, K(n));
      const pred = (x, eps) => cmp(op, e.f(x), 0, eps);
      const set = buildSet(pred, [new Fr(v), new Fr(-v), new Fr(0)]);
      const REL_T = { '<': '<', '<=': '\\le ', '>': '>', '>=': '\\ge ' }[op];
      return {
        sig: 'qa:' + e.t + op,
        text: join(SOLVE_I, same('$' + rel(e, op, 0) + '$.')),
        fields: [{ label: 'S =', type: 'set', ans: set }],
        hint: L('Folosiți $x^2=|x|^2$ și notați $t=|x|\\ge0$.', 'Используйте $x^2=|x|^2$ и обозначьте $t=|x|\\ge0$.', 'Use $x^2=|x|^2$ and let $t=|x|\\ge0$.'),
        sol: [
          same('$t=|x|\\ge0$: $t^2' + (m > 0 ? '-' : '+') + (Math.abs(m) === 1 ? '' : Math.abs(m)) + 't-' + n + REL_T + '0$.'),
          L('Rădăcinile: $t=-' + u + '$ (nu convine), $t=' + v + '$.', 'Корни: $t=-' + u + '$ (не подходит), $t=' + v + '$.', 'Roots: $t=-' + u + '$ (rejected), $t=' + v + '$.'),
          result(set)
        ],
        barem: BAREM,
        pred
      };
    }
  }

  /* ---------- 5. (x² − c²)·√(a − x) ∘ 0 ---------- */
  function famSqrtFactor(r) {
    for (;;) {
      const c = r.int(1, 4), a = r.int(-3, 6), op = r.pick(OPS);
      if (Math.abs(a) === c) continue;
      const e = mul(sub(pow(X, 2), K(c * c)), sqrt(sub(K(a), X)));
      const pred = (x, eps) => { if (a - x < -1e-12) return false; const v = (x * x - c * c) * Math.sqrt(Math.max(0, a - x)); return cmp(op, v, 0, eps); };
      const set = buildSet(pred, [new Fr(c), new Fr(-c), new Fr(a)]);
      return {
        sig: 'sf:' + e.t + op,
        text: join(SOLVE_I, same('$' + rel(e, op, 0) + '$.')),
        fields: [{ label: 'S =', type: 'set', ans: set }],
        hint: L('Domeniul: $' + a + '-x\\ge0$. Radicalul este $\\ge0$ și se anulează în $x=' + a + '$ — acest punct se verifică separat.', 'ОДЗ: $' + a + '-x\\ge0$. Корень $\\ge0$ и обращается в нуль при $x=' + a + '$ — эту точку проверяйте отдельно.', 'Domain: $' + a + '-x\\ge0$. The radical is $\\ge0$ and vanishes at $x=' + a + '$ — check this point separately.'),
        sol: [same('$x\\le' + a + '$; $\\ x^2-' + (c * c) + '=0\\Rightarrow x=\\pm' + c + '$.'), L('Semnul produsului: dacă $x<' + a + '$, radicalul $>0$, deci semnul este cel al lui $x^2-' + (c * c) + '$; separat $x=' + a + '$.', 'Знак произведения: при $x<' + a + '$ корень $>0$, значит знак как у $x^2-' + (c * c) + '$; отдельно $x=' + a + '$.', 'Sign of the product: for $x<' + a + '$ the radical is $>0$, so the sign is that of $x^2-' + (c * c) + '$; separately $x=' + a + '$.'), result(set)],
        barem: BAREM,
        pred
      };
    }
  }

  /* ---------- 6. (x² − c²)·log_b(a − x) ∘ 0 (претест 2025) ---------- */
  function famLogFactor(r) {
    for (;;) {
      const c = r.int(1, 4), a = r.int(-3, 6), b = r.pick([2, 3, 5]), op = r.pick(OPS);
      if (Math.abs(a) === c) continue;
      const e = mul(sub(pow(X, 2), K(c * c)), log(new Fr(b), sub(K(a), X)));
      const pred = (x, eps) => { if (a - x <= 1e-12) return false; return cmp(op, (x * x - c * c) * Math.log(a - x) / Math.log(b), 0, eps); };
      const set = buildSet(pred, [new Fr(c), new Fr(-c), new Fr(a - 1), new Fr(a)]);
      return {
        sig: 'lf:' + e.t + op,
        text: join(SOLVE_I, same('$' + rel(e, op, 0) + '$.')),
        fields: [{ label: 'S =', type: 'set', ans: set }],
        hint: L('Domeniul: $' + a + '-x>0$. Zerourile: $x=\\pm' + c + '$ și $\\log_{' + b + '}(' + a + '-x)=0\\Rightarrow x=' + (a - 1) + '$. Metoda intervalelor.', 'ОДЗ: $' + a + '-x>0$. Нули: $x=\\pm' + c + '$ и $\\log_{' + b + '}(' + a + '-x)=0\\Rightarrow x=' + (a - 1) + '$. Метод интервалов.', 'Domain: $' + a + '-x>0$. Zeros: $x=\\pm' + c + '$ and $\\log_{' + b + '}(' + a + '-x)=0\\Rightarrow x=' + (a - 1) + '$. Interval method.'),
        sol: [same('$x<' + a + '$.'), same('$x^2-' + (c * c) + '=0\\Rightarrow x=\\pm' + c + '$; $\\ \\log_{' + b + '}(' + a + '-x)=0\\Rightarrow x=' + (a - 1) + '$.'), L('Studiem semnul funcției pe intervale și alegem punctele-zerouri din domeniu.', 'Исследуем знак функции на промежутках и добавляем нули из ОДЗ.', 'Study the sign on the intervals and add the zeros inside the domain.'), result(set)],
        barem: [{ pts: 1, t: L('Domeniul', 'ОДЗ', 'Domain') }, { pts: 2, t: L('Zerourile funcției', 'Нули функции', 'Zeros of the function') }, { pts: 2, t: L('Studiul semnelor', 'Исследование знаков', 'Sign study') }, { pts: 3, t: L('Răspunsul (cu punctele izolate)', 'Ответ (с изолированными точками)', 'The answer (with isolated points)') }],
        pred
      };
    }
  }

  const th = (h, p) => ({ h, p });
  C.registerTopic({
    id: 'modulus-mixed', n: 9,
    title: L('Inecuații cu modul și mixte', 'Неравенства с модулем и смешанные', 'Modulus and mixed inequalities'),
    max: 8,
    families: [
      { id: 'md-abs1', lvl: 1, exam: false, gen: famAbs1 },
      { id: 'md-frac', lvl: 2, exam: false, gen: famFrac },
      { id: 'md-abs2', lvl: 2, exam: false, gen: famAbs2 },
      { id: 'md-quadabs', lvl: 3, exam: false, gen: famQuadAbs },
      { id: 'md-sqrtf', lvl: 3, exam: true, gen: famSqrtFactor },
      { id: 'md-logf', lvl: 3, exam: true, gen: famLogFactor }
    ],
    theory: [
      th(L('1. Modulul', '1. Модуль', '1. The modulus'), L('$|u|<c\\iff-c<u<c$, $\\ |u|>c\\iff u<-c$ sau $u>c$ ($c>0$). Pentru mai multe module — metoda zerourilor: intervale pe care semnele sunt constante.', '$|u|<c\\iff-c<u<c$, $\\ |u|>c\\iff u<-c$ или $u>c$ ($c>0$). Для нескольких модулей — метод нулей: промежутки с постоянными знаками.', '$|u|<c\\iff-c<u<c$, $\\ |u|>c\\iff u<-c$ or $u>c$ ($c>0$). For several moduli — the zeros method: intervals with constant signs.')),
      th(L('2. Metoda intervalelor', '2. Метод интервалов', '2. The interval method'), L('Aflați zerourile și punctele de discontinuitate, alegeți semnul pe fiecare interval. Punctele din numitor nu se includ niciodată.', 'Найдите нули и точки разрыва, определите знак на каждом промежутке. Точки из знаменателя никогда не включаются.', 'Find the zeros and discontinuity points, determine the sign on each interval. Points from the denominator are never included.')),
      th(L('3. Produs cu radical sau logaritm', '3. Произведение с корнем или логарифмом', '3. A product with a radical or logarithm'), L('Mai întâi domeniul. Zerourile factorilor din domeniu fac produsul egal cu $0$: la inegalități nestricte ele intră în răspuns, chiar și ca puncte izolate $\\{a\\}$.', 'Сначала ОДЗ. Нули множителей из ОДЗ обращают произведение в $0$: при нестрогом неравенстве они входят в ответ, даже как изолированные точки $\\{a\\}$.', 'Domain first. Zeros of the factors inside the domain make the product $0$: for non-strict inequalities they belong to the answer, even as isolated points $\\{a\\}$.')),
      th(L('4. Introducerea răspunsului', '4. Ввод ответа', '4. Typing the answer'), L('Puncte izolate: <code>(-inf;-2]∪{2}</code>.', 'Изолированные точки: <code>(-inf;-2]∪{2}</code>.', 'Isolated points: <code>(-inf;-2]∪{2}</code>.'))
    ],
    example: {
      src: L('Examen 2025, pretestare, item 5 (8 p.)', 'Экзамен 2025, претест, задание 5 (8 б.)', 'Exam 2025, pre-test, item 5 (8 pts)'),
      text: join(SOLVE_I, same('$\\left(x^2-4\\right)\\log_{3}(3-x)\\ge0$.')),
      steps: [
        { pts: 1, t: same('$x<3$') },
        { pts: 2, t: same('$f(x)=(x^2-4)\\log_3(3-x)$: нули $x=\\pm2$, $x=2$ (из $\\log_3(3-x)=0$)') },
        { pts: 2, t: same('$f(x)\\ge0$: знаки на промежутках') },
        { pts: 3, t: same('$S=(-\\infty;-2]\\cup\\{2\\}$') }
      ],
      answer: '$S=(-\\infty;-2]\\cup\\{2\\}$'
    }
  });
})();
