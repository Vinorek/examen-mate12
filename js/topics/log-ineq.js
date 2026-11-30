/* Тема 4. Логарифмические неравенства (экзамен 2025, задание 4: log5(4−3x) ≤ log0,2 x). */
(function () {
  'use strict';
  const C = typeof module !== 'undefined' && module.exports ? require('../core.js') : window.Core;
  if (typeof module !== 'undefined' && module.exports) require('../gen.js');
  const { Fr, L, iv, frPow } = C;

  const opTex = { '<': '<', '<=': '\\le ', '>': '>', '>=': '\\ge ' };
  const flipOp = { '<': '>', '<=': '>=', '>': '<', '>=': '<=' };
  const baseTex = b => (b.d === 1 ? String(b.n) : b.tex());
  const logB = (b, arg) => '\\log_{' + baseTex(b) + '}\\left(' + arg + '\\right)';
  const lin = a => (a > 0 ? 'x+' + a : a < 0 ? 'x-' + (-a) : 'x');
  const cMinusX = c => (c > 0 ? c + '-x' : c < 0 ? '-x-' + (-c) : '-x');
  const coef = (k, v) => (k === 1 ? v : k + v);

  /* сравнение с допуском: на границе значений неравенство «нестрогое» считается верным, «строгое» — нет */
  const lgn = (b, u) => Math.log(u) / Math.log(b.num());
  const cmp = (op, v, c, eps) => (op === '<' ? v < c - eps : op === '<=' ? v <= c + eps : op === '>' ? v > c + eps : v >= c - eps);

  const baseWord = b => (b.num() > 1
    ? L('baza $b>1$, deci semnul inegalității se păstrează', 'основание больше 1, поэтому знак неравенства сохраняется', 'the base is greater than 1, so the inequality sign is kept')
    : L('baza este între 0 și 1, deci semnul inegalității se schimbă', 'основание между 0 и 1, поэтому знак неравенства меняется', 'the base is between 0 and 1, so the inequality sign is reversed'));
  const join = (...parts) => L(parts.map(p => p.ro).join(''), parts.map(p => p.ru).join(''), parts.map(p => p.en).join(''));
  const same = s => L(s, s, s);

  const SOLVE = L('Rezolvați în $\\mathbb{R}$ inecuația ', 'Решите на множестве $\\mathbb{R}$ неравенство ', 'Solve over $\\mathbb{R}$ the inequality ');

  /* ---------- Семейство 1: log_b(x − a) ∘ c ---------- */
  const fam1 = {
    id: 'log-const', lvl: 1, exam: false,
    gen(r) {
      const b = r.pick([new Fr(2), new Fr(3), new Fr(5), new Fr(1, 2), new Fr(1, 3)]);
      const c = r.int(-2, 2);
      let a = r.int(-5, 5); if (a === 0) a = 2;
      const op = r.pick(['<', '<=', '>', '>=']);
      const t = frPow(b, c);
      const eff = b.num() > 1 ? op : flipOp[op];
      const A = new Fr(a);
      let set;
      if (eff === '<') set = [iv(A, A.add(t), false, false)];
      else if (eff === '<=') set = [iv(A, A.add(t), false, true)];
      else if (eff === '>') set = [iv(A.add(t), Infinity, false, false)];
      else set = [iv(A.add(t), Infinity, true, false)];
      const ineq = logB(b, lin(-a)) + opTex[op] + c;
      return {
        sig: 'f1:' + b.txt() + ':' + c + ':' + a + ':' + op,
        text: join(SOLVE, same('$' + ineq + '$.')),
        fields: [{ label: 'S =', type: 'set', ans: set }],
        hint: L('Mai întâi scrieți condiția $' + lin(-a) + '>0$, apoi reprezentați $' + c + '=' + logB(b, t.tex()) + '$.',
          'Сначала запишите ОДЗ: $' + lin(-a) + '>0$, затем представьте $' + c + '=' + logB(b, t.tex()) + '$.',
          'First write the domain $' + lin(-a) + '>0$, then write $' + c + '=' + logB(b, t.tex()) + '$.'),
        sol: [
          L('Condiția de existență: $' + lin(-a) + '>0$.', 'ОДЗ: $' + lin(-a) + '>0$.', 'Domain: $' + lin(-a) + '>0$.'),
          L('Scriem $' + c + '=' + logB(b, t.tex()) + '$, deci inecuația devine $' + logB(b, lin(-a)) + opTex[op] + logB(b, t.tex()) + '$.',
            'Запишем $' + c + '=' + logB(b, t.tex()) + '$, неравенство принимает вид $' + logB(b, lin(-a)) + opTex[op] + logB(b, t.tex()) + '$.',
            'Write $' + c + '=' + logB(b, t.tex()) + '$, so the inequality becomes $' + logB(b, lin(-a)) + opTex[op] + logB(b, t.tex()) + '$.'),
          join(L('Fiindcă ', 'Так как ', 'Since '), baseWord(b), L(': $' + lin(-a) + opTex[eff] + t.tex() + '$.', ': $' + lin(-a) + opTex[eff] + t.tex() + '$.', ': $' + lin(-a) + opTex[eff] + t.tex() + '$.')),
          L('Intersectăm cu domeniul. Răspuns: $S=' + C.setTex(set) + '$.', 'Пересекаем с ОДЗ. Ответ: $S=' + C.setTex(set) + '$.', 'Intersect with the domain. Answer: $S=' + C.setTex(set) + '$.')
        ],
        barem: [
          { pts: 1, t: L('Condiția de existență', 'ОДЗ', 'Domain') },
          { pts: 2, t: L('Reducerea la aceeași bază și folosirea monotoniei', 'Приведение к одному основанию и использование монотонности', 'Same base and use of monotonicity') },
          { pts: 1, t: L('Rezolvarea inecuației liniare', 'Решение линейного неравенства', 'Solving the linear inequality') },
          { pts: 1, t: L('Intersecția cu domeniul și răspunsul', 'Пересечение с ОДЗ и ответ', 'Intersection with the domain and answer') }
        ],
        verify(x, eps) { const u = x - a; return u > 0 && cmp(op, lgn(b, u), c, eps); }
      };
    }
  };

  /* ---------- Семейство 2: log_b(x + a) ∘ log_b(c − x) ---------- */
  const fam2 = {
    id: 'log-two', lvl: 2, exam: false,
    gen(r) {
      const b = r.pick([new Fr(2), new Fr(3), new Fr(10), new Fr(1, 2), new Fr(1, 3)]);
      const a = r.int(-4, 4);
      const c = -a + r.int(2, 8);
      const op = r.pick(['<', '<=', '>', '>=']);
      const eff = b.num() > 1 ? op : flipOp[op];
      const mid = new Fr(c - a, 2);
      const lo = new Fr(-a), hi = new Fr(c);
      let set;
      if (eff === '<') set = [iv(lo, mid, false, false)];
      else if (eff === '<=') set = [iv(lo, mid, false, true)];
      else if (eff === '>') set = [iv(mid, hi, false, false)];
      else set = [iv(mid, hi, true, false)];
      const left = lin(a), right = cMinusX(c);
      const ineq = logB(b, left) + opTex[op] + logB(b, right);
      return {
        sig: 'f2:' + b.txt() + ':' + a + ':' + c + ':' + op,
        text: join(SOLVE, same('$' + ineq + '$.')),
        fields: [{ label: 'S =', type: 'set', ans: set }],
        hint: L('Domeniul: ambele argumente sunt pozitive. Apoi comparați argumentele (atenție la baza logaritmului).',
          'ОДЗ: оба аргумента положительны. Затем сравните аргументы (учтите, какое у логарифма основание).',
          'Domain: both arguments are positive. Then compare the arguments (mind the base of the logarithm).'),
        sol: [
          L('Domeniul: $' + left + '>0$ și $' + right + '>0$, adică $' + C.setTex([iv(lo, hi, false, false)]) + '$.',
            'ОДЗ: $' + left + '>0$ и $' + right + '>0$, то есть $x\\in' + C.setTex([iv(lo, hi, false, false)]) + '$.',
            'Domain: $' + left + '>0$ and $' + right + '>0$, i.e. $x\\in' + C.setTex([iv(lo, hi, false, false)]) + '$.'),
          join(L('Fiindcă ', 'Так как ', 'Since '), baseWord(b), L(': $' + left + opTex[eff] + right + '$.', ': $' + left + opTex[eff] + right + '$.', ': $' + left + opTex[eff] + right + '$.')),
          L('Rezolvăm: $x' + opTex[eff] + mid.tex() + '$.', 'Решаем: $x' + opTex[eff] + mid.tex() + '$.', 'Solve: $x' + opTex[eff] + mid.tex() + '$.'),
          L('Intersectăm cu domeniul. Răspuns: $S=' + C.setTex(set) + '$.', 'Пересекаем с ОДЗ. Ответ: $S=' + C.setTex(set) + '$.', 'Intersect with the domain. Answer: $S=' + C.setTex(set) + '$.')
        ],
        barem: [
          { pts: 2, t: L('Condițiile de existență (câte 1 p.)', 'ОДЗ (по 1 б. за условие)', 'Domain conditions (1 pt each)') },
          { pts: 2, t: L('Compararea argumentelor, ținând cont de bază', 'Сравнение аргументов с учётом основания', 'Comparing the arguments, taking the base into account') },
          { pts: 1, t: L('Rezolvarea inecuației liniare', 'Решение линейного неравенства', 'Solving the linear inequality') },
          { pts: 1, t: L('Intersecția cu domeniul și răspunsul', 'Пересечение с ОДЗ и ответ', 'Intersection with the domain and answer') }
        ],
        verify(x, eps) { const u = x + a, v = c - x; return u > 0 && v > 0 && cmp(op, lgn(b, u), lgn(b, v), eps); }
      };
    }
  };

  /* ---------- Семейство 3 (как на экзамене): log_b(p − qx) ∘ log_{1/b} x ---------- */
  const PQ = [];
  for (let p = 3; p <= 13; p++) for (let q = 1; q <= 6; q++) {
    const D = p * p - 4 * q;
    if (D > 0 && Math.sqrt(D) === Math.floor(Math.sqrt(D)) && (p * p - D) % 1 === 0) PQ.push([p, q, D]);
  }
  const fam3 = {
    id: 'log-exam', lvl: 3, exam: true,
    gen(r) {
      const b = r.pick([new Fr(2), new Fr(3), new Fr(5)]);
      const [p, q, D] = r.pick(PQ);
      const op = r.pick(['<=', '>=', '<', '>']);
      const s = Math.round(Math.sqrt(D));
      const r1 = new Fr(p - s, 2 * q), r2 = new Fr(p + s, 2 * q), top = new Fr(p, q);
      const zero = new Fr(0);
      let set;
      if (op === '<=') set = [iv(zero, r1, false, true), iv(r2, top, true, false)];
      else if (op === '<') set = [iv(zero, r1, false, false), iv(r2, top, false, false)];
      else if (op === '>=') set = [iv(r1, r2, true, true)];
      else set = [iv(r1, r2, false, false)];
      const inv = new Fr(1).div(b);
      const arg = p + '-' + coef(q, 'x');
      const ineq = logB(b, arg) + opTex[op] + logB(inv, 'x');
      const quad = coef(q, 'x^2') + '-' + coef(p, 'x') + '+1';
      const dom = C.setTex([iv(zero, top, false, false)]);
      return {
        sig: 'f3:' + b.txt() + ':' + p + ':' + q + ':' + op,
        text: join(SOLVE, same('$' + ineq + '$.')),
        fields: [{ label: 'S =', type: 'set', ans: set }],
        hint: L('Folosiți $\\log_{1/b}x=-\\log_b x$ și aduceți ambii logaritmi la baza $b$.',
          'Используйте $\\log_{1/b}x=-\\log_b x$ и приведите оба логарифма к основанию $b$.',
          'Use $\\log_{1/b}x=-\\log_b x$ and bring both logarithms to base $b$.'),
        sol: [
          L('Domeniul: $' + arg + '>0$ și $x>0$, adică $x\\in' + dom + '$.', 'ОДЗ: $' + arg + '>0$ и $x>0$, то есть $x\\in' + dom + '$.', 'Domain: $' + arg + '>0$ and $x>0$, i.e. $x\\in' + dom + '$.'),
          L('$\\log_{' + baseTex(inv) + '}x=-\\log_{' + baseTex(b) + '}x=\\log_{' + baseTex(b) + '}\\frac1x$.', '$\\log_{' + baseTex(inv) + '}x=-\\log_{' + baseTex(b) + '}x=\\log_{' + baseTex(b) + '}\\frac1x$.', '$\\log_{' + baseTex(inv) + '}x=-\\log_{' + baseTex(b) + '}x=\\log_{' + baseTex(b) + '}\\frac1x$.'),
          join(L('Fiindcă baza $' + baseTex(b) + '>1$, semnul se păstrează: ', 'Так как основание $' + baseTex(b) + '>1$, знак сохраняется: ', 'The base $' + baseTex(b) + '>1$, so the sign is kept: '), same('$' + arg + opTex[op] + '\\frac1x$.')),
          L('Înmulțim cu $x>0$: $x(' + arg + ')' + opTex[op] + '1$, adică $' + quad + opTex[flipOp[op]] + '0$.',
            'Умножим на $x>0$: $x(' + arg + ')' + opTex[op] + '1$, то есть $' + quad + opTex[flipOp[op]] + '0$.',
            'Multiply by $x>0$: $x(' + arg + ')' + opTex[op] + '1$, i.e. $' + quad + opTex[flipOp[op]] + '0$.'),
          same('$D=' + p + '^2-4\\cdot' + q + '=' + D + '$, $x_1=' + r1.tex() + '$, $x_2=' + r2.tex() + '$.'),
          L('Rezolvăm inecuația pătratică și intersectăm cu domeniul. Răspuns: $S=' + C.setTex(set) + '$.', 'Решаем квадратное неравенство и пересекаем с ОДЗ. Ответ: $S=' + C.setTex(set) + '$.', 'Solve the quadratic inequality and intersect with the domain. Answer: $S=' + C.setTex(set) + '$.')
        ],
        barem: [
          { pts: 2, t: L('Reducerea logaritmilor la aceeași bază', 'Приведение логарифмов к одному основанию', 'Bringing the logarithms to the same base') },
          { pts: 2, t: L('Sistemul de condiții (câte 1 p.)', 'Получение системы (по 1 б. за условие)', 'Setting up the system (1 pt per condition)') },
          { pts: 4, t: L('Rezolvarea sistemului: câte 1 p. pentru fiecare etapă', 'Решение системы: по 1 б. за этап', 'Solving the system: 1 pt per stage') }
        ],
        verify(x, eps) { const u = p - q * x; return u > 0 && x > 0 && cmp(op, lgn(b, u), -lgn(b, x), eps); }
      };
    }
  };

  /* ================= ЛОГАРИФМИЧЕСКИЕ УРАВНЕНИЯ ================= */
  const G = C.gen;
  const { K, X, add, sub, mul, pow, log, rel, same: same2, join: join2, SOLVE_R } = G;
  const SOLVE_EQ = SOLVE_R;
  const linX = (a, c) => { const t = a === 1 ? X : a === -1 ? G.neg(X) : a > 0 ? mul(K(a), X) : G.neg(mul(K(-a), X)); return c === 0 ? t : add(t, K(c)); };
  const isSq = n => n >= 0 && Math.sqrt(n) === Math.floor(Math.sqrt(n));
  const logBases = [new Fr(2), new Fr(3), new Fr(5), new Fr(10), new Fr(1, 2), new Fr(1, 3)];
  const answerRoots = roots => [{ label: 'x \\in', type: 'nums', ans: roots }];
  const BAREM_EQ = [
    { pts: 2, t: L('Condițiile de existență', 'ОДЗ', 'Domain') },
    { pts: 3, t: L('Reducerea la o ecuație algebrică', 'Приведение к алгебраическому уравнению', 'Reduction to an algebraic equation') },
    { pts: 3, t: L('Rezolvarea și selectarea rădăcinilor', 'Решение и отбор корней', 'Solving and choosing the roots') }
  ];
  const par = v => (v < 0 ? '(' + v + ')' : String(v));

  /* log_b(ax+c) = k */
  const famEqLin = {
    id: 'logeq-lin', lvl: 1, exam: false,
    gen(r) {
      const b = r.pick(logBases), a = r.nz(-3, 3), c = r.int(-4, 4), k = r.int(-2, 3);
      const t = frPow(b, k);
      const x = t.sub(c).div(a);
      const e = log(b, linX(a, c));
      return {
        sig: 'leq:' + e.t + k,
        text: join2(SOLVE_EQ, same2('$' + rel(e, '=', k) + '$.')),
        fields: answerRoots([x]),
        hint: L('Condiție: argumentul este pozitiv. Apoi $\\log_a u=k\\iff u=a^k$.', 'Условие: аргумент положителен. Затем $\\log_a u=k\\iff u=a^k$.', 'Condition: the argument is positive. Then $\\log_a u=k\\iff u=a^k$.'),
        sol: [
          same2('$' + linX(a, c).t + '>0$.'),
          same2('$' + linX(a, c).t + '=' + baseTex(b) + '^{' + k + '}=' + t.tex() + '$.'),
          same2('$x=' + x.tex() + '$.')
        ],
        barem: [{ pts: 1, t: BAREM_EQ[0].t }, { pts: 2, t: L('Trecerea la argument $=a^k$', 'Переход к аргументу $=a^k$', 'Passing to argument $=a^k$') }, { pts: 2, t: L('Soluția și verificarea', 'Решение и проверка', 'Solution and check') }],
        res: xx => e.f(xx) - k, scan: [x.num() - 15, x.num() + 15], step: 0.005
      };
    }
  };

  /* log_b(x−p) + log_b(x−q) = k: один из двух корней — посторонний */
  const famEqSum = {
    id: 'logeq-sum', lvl: 2, exam: false,
    gen(r) {
      for (;;) {
        const b = r.pick([new Fr(2), new Fr(3), new Fr(5)]), p = r.int(-3, 3), q = r.int(-3, 3), k = r.int(1, 3);
        if (p === q) continue;
        const bk = frPow(b, k).num();
        const D = (p - q) * (p - q) + 4 * bk;
        if (!isSq(D)) continue;
        const s = Math.sqrt(D);
        const rp = new Fr(p + q + s, 2), rm = new Fr(p + q - s, 2);
        const e = add(log(b, sub(X, p)), log(b, sub(X, q)));
        const m = Math.max(p, q);
        const sm = -(p + q), pr = p * q - bk;
        const quad = 'x^2' + (sm === 0 ? '' : (sm < 0 ? '' : '+') + sm + 'x') + (pr === 0 ? '' : (pr < 0 ? '' : '+') + pr);
        return {
          sig: 'lsum:' + e.t + k,
          text: join2(SOLVE_EQ, same2('$' + rel(e, '=', k) + '$.')),
          fields: answerRoots([rp]),
          hint: L('Domeniul: $x>' + m + '$. Folosiți $\\log_a u+\\log_a v=\\log_a(uv)$ și eliminați rădăcina străină.', 'ОДЗ: $x>' + m + '$. Используйте $\\log_a u+\\log_a v=\\log_a(uv)$ и отбросьте посторонний корень.', 'Domain: $x>' + m + '$. Use $\\log_a u+\\log_a v=\\log_a(uv)$ and discard the extraneous root.'),
          sol: [
            same2('$x-' + par(p) + '>0,\\ x-' + par(q) + '>0\\Rightarrow x>' + m + '$.'),
            same2('$\\log_{' + baseTex(b) + '}\\big((x-' + par(p) + ')(x-' + par(q) + ')\\big)=' + k + '\\Rightarrow ' + quad + '=0$.'),
            same2('$x_1=' + rp.tex() + ',\\ x_2=' + rm.tex() + '$.'),
            L('Doar $x_1>' + m + '$ convine.', 'Условию $x>' + m + '$ удовлетворяет только $x_1$.', 'Only $x_1>' + m + '$ is valid.')
          ],
          barem: BAREM_EQ,
          res: xx => e.f(xx) - k, scan: [-10, 30], step: 0.002
        };
      }
    }
  };

  /* log_b(x²−c) = log_b(mx) */
  const famEqSame = {
    id: 'logeq-same', lvl: 2, exam: false,
    gen(r) {
      const b = r.pick([new Fr(2), new Fr(3), new Fr(5), new Fr(1, 2)]);
      const r1 = r.int(2, 6), r2 = -r.int(1, r1 - 1);
      const m = r1 + r2, c = -r1 * r2;
      const lhs = log(b, sub(pow(X, 2), c)), rhs = log(b, m === 1 ? X : mul(K(m), X));
      const mx = (m === 1 ? '' : m) + 'x';
      return {
        sig: 'lsame:' + lhs.t + rhs.t,
        text: join2(SOLVE_EQ, same2('$' + rel(lhs, '=', rhs) + '$.')),
        fields: answerRoots([new Fr(r1)]),
        hint: L('Egalați argumentele, dar verificați domeniul: ambele argumente trebuie să fie pozitive.', 'Приравняйте аргументы, но проверьте ОДЗ: оба аргумента должны быть положительны.', 'Equate the arguments, but check the domain: both arguments must be positive.'),
        sol: [
          same2('$x^2-' + c + '=' + mx + '\\Rightarrow x^2-' + mx + '-' + c + '=0$.'),
          same2('$x_1=' + r1 + ',\\ x_2=' + r2 + '$.'),
          L('Verificare: pentru $x_2=' + r2 + '$ argumentul $' + mx + '<0$ — rădăcină străină.', 'Проверка: при $x_2=' + r2 + '$ аргумент $' + mx + '<0$ — посторонний корень.', 'Check: for $x_2=' + r2 + '$ the argument $' + mx + '<0$ — an extraneous root.')
        ],
        barem: BAREM_EQ,
        res: xx => lhs.f(xx) - rhs.f(xx), scan: [-12, 12], step: 0.002
      };
    }
  };

  /* log_b(x+a) = 2·log_b x  (экзамен 2026) */
  const famEqSq = {
    id: 'logeq-sq', lvl: 3, exam: true,
    gen(r) {
      const b = r.pick([new Fr(2), new Fr(3), new Fr(5)]), r1 = r.int(2, 6), a = r1 * (r1 - 1);
      const lhs = log(b, add(X, a)), rhs = mul(K(2), log(b, X));
      return {
        sig: 'lsq:' + b.txt() + ':' + a,
        text: join2(SOLVE_EQ, same2('$' + rel(lhs, '=', rhs) + '$.')),
        fields: answerRoots([new Fr(r1)]),
        hint: L('Folosiți $2\\log_a x=\\log_a x^2$ (pentru $x>0$) și egalați argumentele.', 'Используйте $2\\log_a x=\\log_a x^2$ (при $x>0$) и приравняйте аргументы.', 'Use $2\\log_a x=\\log_a x^2$ (for $x>0$) and equate the arguments.'),
        sol: [
          same2('$x+' + a + '>0,\\ x>0\\Rightarrow x>0$.'),
          same2('$x+' + a + '=x^2\\Rightarrow x^2-x-' + a + '=0$.'),
          same2('$x_1=' + r1 + ',\\ x_2=' + (1 - r1) + '$.'),
          L('$x_2<0$ nu convine, deci $x=' + r1 + '$.', '$x_2<0$ не удовлетворяет ОДЗ, значит $x=' + r1 + '$.', '$x_2<0$ is outside the domain, so $x=' + r1 + '$.')
        ],
        barem: BAREM_EQ,
        res: xx => lhs.f(xx) - rhs.f(xx), scan: [-12, 12], step: 0.002
      };
    }
  };

  /* (log_b x)² − S·log_b x + P = 0 */
  const famEqSub = {
    id: 'logeq-sub', lvl: 3, exam: true,
    gen(r) {
      const b = r.pick([new Fr(2), new Fr(3), new Fr(5), new Fr(10)]);
      const t1 = r.int(-2, 3), t2 = r.int(t1 + 1, 4);
      const S = t1 + t2, Pc = t1 * t2;
      const lg = log(b, X);
      let e = pow(lg, 2);
      e = S === 0 ? e : (S > 0 ? sub(e, mul(K(Math.abs(S)), lg)) : add(e, mul(K(Math.abs(S)), lg)));
      e = Pc === 0 ? e : (Pc > 0 ? add(e, K(Pc)) : sub(e, K(-Pc)));
      const roots = [frPow(b, t1), frPow(b, t2)];
      return {
        sig: 'lsub:' + e.t,
        text: join2(SOLVE_EQ, same2('$' + rel(e, '=', 0) + '$.')),
        fields: answerRoots(roots),
        hint: L('Notați $t=\\log_{' + baseTex(b) + '}x$ și rezolvați ecuația pătratică în $t$.', 'Обозначьте $t=\\log_{' + baseTex(b) + '}x$ и решите квадратное уравнение относительно $t$.', 'Let $t=\\log_{' + baseTex(b) + '}x$ and solve the quadratic in $t$.'),
        sol: [
          same2('$x>0$; $t=\\log_{' + baseTex(b) + '}x$.'),
          same2('$t^2' + (S === 0 ? '' : (S > 0 ? '-' : '+') + (Math.abs(S) === 1 ? '' : Math.abs(S)) + 't') + (Pc === 0 ? '' : (Pc > 0 ? '+' : '-') + Math.abs(Pc)) + '=0\\Rightarrow t_1=' + t1 + ',\\ t_2=' + t2 + '$.'),
          same2('$x_1=' + baseTex(b) + '^{' + t1 + '}=' + roots[0].tex() + ',\\ x_2=' + baseTex(b) + '^{' + t2 + '}=' + roots[1].tex() + '$.')
        ],
        barem: BAREM_EQ,
        res: xx => e.f(xx),
        // корни могут быть большими (10^4): ищем в шкале u = log_b x и возвращаем x
        rootsOverride: () => G.scanRoots(u => e.f(Math.pow(b.num(), u)), -6, 6, 0.002).map(u => Math.pow(b.num(), u))
      };
    }
  };

  const th = (h, p) => ({ h, p });
  C.registerTopic({
    id: 'log-ineq',
    n: 5,
    title: L('Ecuații și inecuații logaritmice', 'Логарифмические уравнения и неравенства', 'Logarithmic equations and inequalities'),
    max: 8,
    families: [fam1, famEqLin, fam2, famEqSum, famEqSame, fam3, famEqSq, famEqSub],
    theory: [
      th(L('1. Domeniul', '1. ОДЗ', '1. Domain'),
        L('Argumentul logaritmului este strict pozitiv: $\\log_a f(x)$ există dacă $f(x)>0$, iar baza $a>0$, $a\\ne1$.',
          'Аргумент логарифма строго положителен: $\\log_a f(x)$ существует при $f(x)>0$, основание $a>0$, $a\\ne1$.',
          'The argument of a logarithm is strictly positive: $\\log_a f(x)$ exists when $f(x)>0$, and the base satisfies $a>0$, $a\\ne1$.')),
      th(L('2. Monotonia', '2. Монотонность', '2. Monotonicity'),
        L('Dacă $a>1$: $\\log_a u\\le\\log_a v\\iff 0<u\\le v$. Dacă $0<a<1$: $\\log_a u\\le\\log_a v\\iff u\\ge v>0$ (semnul se schimbă).',
          'Если $a>1$: $\\log_a u\\le\\log_a v\\iff 0<u\\le v$. Если $0<a<1$: $\\log_a u\\le\\log_a v\\iff u\\ge v>0$ (знак меняется).',
          'If $a>1$: $\\log_a u\\le\\log_a v\\iff 0<u\\le v$. If $0<a<1$: $\\log_a u\\le\\log_a v\\iff u\\ge v>0$ (the sign is reversed).')),
      th(L('3. Formule utile', '3. Полезные формулы', '3. Useful formulas'),
        L('$\\log_{1/a}x=-\\log_a x$, $\\ c=\\log_a a^c$, $\\ \\log_a b^c=c\\log_a b$.',
          '$\\log_{1/a}x=-\\log_a x$, $\\ c=\\log_a a^c$, $\\ \\log_a b^c=c\\log_a b$.',
          '$\\log_{1/a}x=-\\log_a x$, $\\ c=\\log_a a^c$, $\\ \\log_a b^c=c\\log_a b$.')),
      th(L('4. Ecuații logaritmice', '4. Логарифмические уравнения', '4. Logarithmic equations'),
        L('Mai întâi domeniul. $\\log_a u=\\log_a v\\iff u=v$ (cu $u>0,\\ v>0$), $\\ \\log_a u=k\\iff u=a^k$. După rezolvare verificați rădăcinile: cele din afara domeniului sunt străine. Pentru $\\log_a^2x$ folosiți substituția $t=\\log_a x$.',
          'Сначала ОДЗ. $\\log_a u=\\log_a v\\iff u=v$ (при $u>0,\\ v>0$), $\\ \\log_a u=k\\iff u=a^k$. После решения проверьте корни: не входящие в ОДЗ — посторонние. Для $\\log_a^2x$ используйте замену $t=\\log_a x$.',
          'Domain first. $\\log_a u=\\log_a v\\iff u=v$ (with $u>0,\\ v>0$), $\\ \\log_a u=k\\iff u=a^k$. After solving check the roots: those outside the domain are extraneous. For $\\log_a^2x$ use $t=\\log_a x$.')),
      th(L('5. Răspunsul', '5. Ответ', '5. The answer'),
        L('Răspunsul se scrie ca reuniune de intervale: $(0;\\tfrac13]\\cup[1;\\tfrac43)$. Introduceți-l ca <code>(0;1/3]∪[1;4/3)</code> (tasta ∪ sau litera U).',
          'Ответ записывается объединением промежутков: $(0;\\tfrac13]\\cup[1;\\tfrac43)$. Вводите его как <code>(0;1/3]∪[1;4/3)</code> (кнопка ∪ или буква U).',
          'The answer is a union of intervals: $(0;\\tfrac13]\\cup[1;\\tfrac43)$. Type it as <code>(0;1/3]∪[1;4/3)</code> (the ∪ key or the letter U).'))
    ],
    example: {
      src: L('Examen 2025, sesiunea de bază, item 4 (8 p.)', 'Экзамен 2025, основная сессия, задание 4 (8 б.)', 'Exam 2025, main session, item 4 (8 pts)'),
      text: join(SOLVE, same('$\\log_5(4-3x)\\le\\log_{0{,}2}x$.')),
      steps: [
        { pts: 2, t: L('$\\log_{0,2}x=-\\log_5x=\\log_5\\frac1x$', '$\\log_{0,2}x=-\\log_5x=\\log_5\\frac1x$', '$\\log_{0.2}x=-\\log_5x=\\log_5\\frac1x$') },
        { pts: 2, t: same('$\\begin{cases}4-3x>0\\\\4-3x\\le\\frac1x\\end{cases}$') },
        { pts: 4, t: L('$4-3x>0\\Rightarrow x<\\frac43$; $\\ \\frac{-3x^2+4x-1}{x}\\le0$; zerourile $\\frac13,\\,1$; semne.', '$4-3x>0\\Rightarrow x<\\frac43$; $\\ \\frac{-3x^2+4x-1}{x}\\le0$; нули $\\frac13,\\,1$; знаки.', '$4-3x>0\\Rightarrow x<\\frac43$; $\\ \\frac{-3x^2+4x-1}{x}\\le0$; zeros $\\frac13,\\,1$; signs.') }
      ],
      answer: '$S=\\left(0;\\frac13\\right]\\cup\\left[1;\\frac43\\right)$'
    }
  });
})();
