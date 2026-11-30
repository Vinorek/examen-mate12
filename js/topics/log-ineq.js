/* Тема 4. Логарифмические неравенства (экзамен 2025, задание 4: log5(4−3x) ≤ log0,2 x). */
(function () {
  'use strict';
  const C = typeof module !== 'undefined' && module.exports ? require('../core.js') : window.Core;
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

  const th = (h, p) => ({ h, p });
  C.registerTopic({
    id: 'log-ineq',
    n: 5,
    title: L('Inecuații logaritmice', 'Логарифмические неравенства', 'Logarithmic inequalities'),
    max: 8,
    families: [fam1, fam2, fam3],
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
      th(L('4. Răspunsul', '4. Ответ', '4. The answer'),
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
