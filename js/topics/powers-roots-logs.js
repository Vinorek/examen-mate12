/* Тема 1. Степени, корни, логарифмы: вычисление значения выражения (задание 1, 5 баллов). */
(function () {
  'use strict';
  const isNode = typeof module !== 'undefined' && module.exports;
  const C = isNode ? require('../core.js') : window.Core;
  if (isNode) require('../gen.js');
  const G = C.gen;
  const { Fr, L } = C;
  const { K, pow, sqrt, log, add, sub, mul, same, join, COMPUTE } = G;

  /* число-показатель: десятичная запись для знаменателей 2, 4, 5, иначе дробь */
  const expEx = f => (f.d === 2 || f.d === 4 || f.d === 5 ? K(f.num()) : K(f));
  const fracBase = (u, v, n) => K(new Fr(Math.pow(u, n), Math.pow(v, n)));

  /* ---------- слагаемые: { e: выражение, v: точное значение, why: пояснение } ---------- */
  const TERMS = {
    powFrac(r) {
      const n = r.pick([2, 3, 4]), m = r.pick([1, 2, 3]), s = r.pick([1, -1]);
      let u, v; do { u = r.int(1, 5); v = r.int(1, 5); } while (new Fr(u, v).d !== v || new Fr(u, v).eq(1));
      const b = new Fr(u, v), ex = new Fr(s * m, n);
      return {
        e: pow(fracBase(u, v, n), expEx(ex)), v: s > 0 ? C.frPow(b, m) : C.frPow(b, -m),
        why: L('Baza este puterea a ' + n + '-a a lui $' + b.tex() + '$, deci $\\left(' + b.tex() + '^{' + n + '}\\right)^{' + ex.tex() + '}=' + b.tex() + '^{' + (s * m) + '}$',
          'Основание — ' + n + '-я степень числа $' + b.tex() + '$, значит $\\left(' + b.tex() + '^{' + n + '}\\right)^{' + ex.tex() + '}=' + b.tex() + '^{' + (s * m) + '}$',
          'The base is the ' + n + 'th power of $' + b.tex() + '$, so $\\left(' + b.tex() + '^{' + n + '}\\right)^{' + ex.tex() + '}=' + b.tex() + '^{' + (s * m) + '}$')
      };
    },
    intPow(r) {
      const base = r.pick([-5, -4, -3, -2, 2, 3, 4, 5, 6, 10]);
      const k = r.pick([-3, -2, -1, 2, 3, 4]);
      const bb = r.pick([new Fr(base), new Fr(base), new Fr(2, 3), new Fr(-3, 2), new Fr(1, 2), new Fr(3, 5)]);
      return { e: pow(K(bb), K(k)), v: C.frPow(bb, k), why: same('$a^{-k}=\\frac1{a^k}$') };
    },
    root(r) {
      const n = r.pick([2, 3, 3, 4]);
      let c = r.pick([new Fr(2), new Fr(3), new Fr(5), new Fr(2, 3), new Fr(3, 2), new Fr(1, 2), new Fr(4), new Fr(6)]);
      if (n === 3 && r.int(0, 1)) c = c.neg();
      const rad = C.frPow(c, n);
      return {
        e: sqrt(K(rad), n), v: c,
        why: L('$' + (n === 2 ? '\\sqrt{' : '\\sqrt[' + n + ']{') + rad.tex() + '}=\\sqrt[' + n + ']{(' + c.tex() + ')^{' + n + '}}=' + c.tex() + '$', '$' + (n === 2 ? '\\sqrt{' : '\\sqrt[' + n + ']{') + rad.tex() + '}=\\sqrt[' + n + ']{(' + c.tex() + ')^{' + n + '}}=' + c.tex() + '$', '$' + (n === 2 ? '\\sqrt{' : '\\sqrt[' + n + ']{') + rad.tex() + '}=\\sqrt[' + n + ']{(' + c.tex() + ')^{' + n + '}}=' + c.tex() + '$')
      };
    },
    logPow(r) {
      const b = r.pick([new Fr(2), new Fr(3), new Fr(5), new Fr(7), new Fr(10), new Fr(1, 2), new Fr(1, 3), new Fr(1, 5)]);
      const k = r.pick([-3, -2, -1, 1, 2, 3, 4]);
      const arg = C.frPow(b, k);
      return { e: log(b, K(arg)), v: new Fr(k), why: same('$\\log_a a^k=k$') };
    },
    logRoot(r) {
      const b = r.pick([new Fr(2), new Fr(3), new Fr(5)]);
      const m = r.pick([2, 3]), k = r.pick([1, 2, 3, 5]);
      return { e: log(b, sqrt(K(C.frPow(b, k)), m)), v: new Fr(k, m), why: same('$\\log_a\\sqrt[m]{a^k}=\\frac km$') };
    },
    logSum(r) {
      const b = r.pick([new Fr(2), new Fr(3), new Fr(5)]);
      const k = r.int(1, 3);
      const p = r.pick([2, 3, 5]);
      const q = C.frPow(b, k).div(p);
      if (q.d !== 1 || q.n < 1) return TERMS.logPow(r);
      const sgn = r.int(0, 1);
      return sgn ? { e: sub(log(b, K(C.frPow(b, k + 1).mul(p).div(b).mul(1))), log(b, K(p))), v: new Fr(k), why: same('$\\log_a x-\\log_a y=\\log_a\\frac xy$') }
        : { e: add(log(b, K(p)), log(b, K(q.n))), v: new Fr(k), why: same('$\\log_a x+\\log_a y=\\log_a(xy)$') };
    },
    logInv(r) {
      const b = r.pick([2, 3, 5, 7]), k = r.pick([-2, -1, 1, 2]), t = r.pick([2, 3, 5]);
      const p = k > 0 ? t * Math.pow(b, k) : t, q = k > 0 ? t : t * Math.pow(b, -k);
      return { e: add(log(new Fr(b), K(p)), log(new Fr(1, b), K(q))), v: new Fr(k), why: same('$\\log_{1/a}y=-\\log_a y$') };
    },
    expLog(r) {
      const b = r.pick([2, 3, 5]), c = r.pick([4, 7, 9, 11, 13]);
      return { e: pow(K(b), log(new Fr(b), K(c))), v: new Fr(c), why: same('$a^{\\log_a c}=c$') };
    }
  };

  const reasons = (list) => list.map(t => t.why);
  function build(r, kinds, combo) {
    const parts = kinds.map(k => TERMS[k](r));
    let e, v;
    if (parts.length === 1) { e = parts[0].e; v = parts[0].v; }
    else if (combo === '*') { e = mul(parts[0].e, parts[1].e); v = parts[0].v.mul(parts[1].v); }
    else if (combo === '-') { e = sub(parts[0].e, parts[1].e); v = parts[0].v.sub(parts[1].v); }
    else { e = add(parts[0].e, parts[1].e); v = parts[0].v.add(parts[1].v); }
    const sol = parts.map((t, i) => L(
      'Termenul ' + (i + 1) + ': ' + t.why.ro + ' $=' + t.v.tex() + '$.',
      'Слагаемое ' + (i + 1) + ': ' + t.why.ru + ' $=' + t.v.tex() + '$.',
      'Term ' + (i + 1) + ': ' + t.why.en + ' $=' + t.v.tex() + '$.'));
    const combos = parts.length === 1 ? '' : (combo === '*' ? '\\cdot ' : combo === '-' ? '-' : '+');
    sol.push(parts.length === 1 ? L('Răspuns: $' + v.tex() + '$.', 'Ответ: $' + v.tex() + '$.', 'Answer: $' + v.tex() + '$.')
      : L('Calculăm: $' + parts[0].v.tex() + combos + (parts[1].v.n < 0 ? '(' + parts[1].v.tex() + ')' : parts[1].v.tex()) + '=' + v.tex() + '$.',
        'Вычисляем: $' + parts[0].v.tex() + combos + (parts[1].v.n < 0 ? '(' + parts[1].v.tex() + ')' : parts[1].v.tex()) + '=' + v.tex() + '$.',
        'Compute: $' + parts[0].v.tex() + combos + (parts[1].v.n < 0 ? '(' + parts[1].v.tex() + ')' : parts[1].v.tex()) + '=' + v.tex() + '$.'));
    return {
      sig: kinds.join('+') + combo + e.t,
      text: join(COMPUTE, same('$' + e.t + '$.')),
      fields: [{ label: L('Răspuns:', 'Ответ:', 'Answer:'), type: 'num', ans: v }],
      hint: L('Scrieți fiecare termen ca o putere sau logaritm simplu și folosiți proprietățile.',
        'Представьте каждое слагаемое в виде простой степени или логарифма и примените свойства.',
        'Write each term as a simple power or logarithm and use the properties.'),
      sol,
      barem: [
        { pts: 3, t: L('Aplicarea proprietăților puterilor, radicalilor, logaritmilor', 'Применение свойств степеней, корней, логарифмов', 'Applying the properties of powers, roots, logarithms') },
        { pts: 1, t: L('Calcule intermediare', 'Промежуточные вычисления', 'Intermediate calculations') },
        { pts: 1, t: L('Valoarea finală', 'Итоговое значение', 'Final value') }
      ],
      selfTest() { return Math.abs(e.f(0) - v.num()) < 1e-9 ? true : 'value ' + e.f(0) + ' vs ' + v.num(); }
    };
  }

  const th = (h, p) => ({ h, p });
  C.registerTopic({
    id: 'powers-roots-logs', n: 1,
    title: L('Puteri, radicali, logaritmi', 'Степени, корни, логарифмы', 'Powers, roots, logarithms'),
    max: 5,
    families: [
      { id: 'pr-single', lvl: 1, exam: false, gen: r => build(r, [r.pick(['powFrac', 'intPow', 'root', 'logPow', 'logRoot'])], '+') },
      { id: 'pr-two', lvl: 2, exam: false, gen: r => { const a = r.pick(['powFrac', 'intPow', 'root']), b = r.pick(['intPow', 'root', 'logPow', 'logRoot']); return build(r, [a, b], r.pick(['+', '-', '*'])); } },
      { id: 'pr-exam', lvl: 3, exam: true, gen: r => {
        const k = r.pick([['logInv'], ['logSum'], ['expLog', 'intPow'], ['powFrac', 'root'], ['powFrac', 'logPow'], ['root', 'expLog']]);
        return build(r, k, k.length === 1 ? '+' : r.pick(['+', '-'])); } }
    ],
    theory: [
      th(L('1. Puteri', '1. Степени', '1. Powers'), L('$a^{-n}=\\frac1{a^n}$, $\\ a^{m/n}=\\sqrt[n]{a^m}$, $\\ (a^m)^n=a^{mn}$, $\\ a^m a^n=a^{m+n}$.', '$a^{-n}=\\frac1{a^n}$, $\\ a^{m/n}=\\sqrt[n]{a^m}$, $\\ (a^m)^n=a^{mn}$, $\\ a^m a^n=a^{m+n}$.', '$a^{-n}=\\frac1{a^n}$, $\\ a^{m/n}=\\sqrt[n]{a^m}$, $\\ (a^m)^n=a^{mn}$, $\\ a^m a^n=a^{m+n}$.')),
      th(L('2. Radicali', '2. Корни', '2. Roots'), L('$\\sqrt[3]{-8}=-2$ (rădăcină de ordin impar există pentru orice număr). $\\sqrt{a^2}=|a|$. $\\sqrt[n]{a}\\cdot\\sqrt[n]{b}=\\sqrt[n]{ab}$.', '$\\sqrt[3]{-8}=-2$ (корень нечётной степени существует для любого числа). $\\sqrt{a^2}=|a|$. $\\sqrt[n]{a}\\cdot\\sqrt[n]{b}=\\sqrt[n]{ab}$.', '$\\sqrt[3]{-8}=-2$ (an odd root exists for every number). $\\sqrt{a^2}=|a|$. $\\sqrt[n]{a}\\cdot\\sqrt[n]{b}=\\sqrt[n]{ab}$.')),
      th(L('3. Logaritmi', '3. Логарифмы', '3. Logarithms'), L('$\\log_a a^k=k$, $\\ a^{\\log_a c}=c$, $\\ \\log_a x+\\log_a y=\\log_a(xy)$, $\\ \\log_{1/a}x=-\\log_a x$, $\\ \\log_{a^k}x=\\frac1k\\log_a x$.', '$\\log_a a^k=k$, $\\ a^{\\log_a c}=c$, $\\ \\log_a x+\\log_a y=\\log_a(xy)$, $\\ \\log_{1/a}x=-\\log_a x$, $\\ \\log_{a^k}x=\\frac1k\\log_a x$.', '$\\log_a a^k=k$, $\\ a^{\\log_a c}=c$, $\\ \\log_a x+\\log_a y=\\log_a(xy)$, $\\ \\log_{1/a}x=-\\log_a x$, $\\ \\log_{a^k}x=\\frac1k\\log_a x$.'))
    ],
    example: {
      src: L('Examen 2025, sesiunea de bază, item 1 (5 p.)', 'Экзамен 2025, основная сессия, задание 1 (5 б.)', 'Exam 2025, main session, item 1 (5 pts)'),
      text: join(COMPUTE, same('$\\left(\\frac{4}{25}\\right)^{1{,}5}\\cdot(-5)^3$.')),
      steps: [
        { pts: 1, t: same('$\\frac4{25}=\\left(\\frac25\\right)^2$') },
        { pts: 2, t: same('$\\left(\\left(\\frac25\\right)^2\\right)^{1{,}5}=\\left(\\frac25\\right)^3=\\frac{8}{125}$') },
        { pts: 1, t: same('$(-5)^3=-125$') },
        { pts: 1, t: same('$\\frac{8}{125}\\cdot(-125)=-8$') }
      ],
      answer: '$-8$'
    }
  });
})();
