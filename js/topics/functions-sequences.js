/* Тема 14. Функции и последовательности: монотонность, чётность, множество значений, прогрессии (задание 9, 5 баллов). */
(function () {
  'use strict';
  const isNode = typeof module !== 'undefined' && module.exports;
  const C = isNode ? require('../core.js') : window.Core;
  if (isNode) require('../gen.js');
  const G = C.gen;
  const { Fr, L, iv } = C;
  const { K, X, add, sub, mul, div, pow, sqrt, abs, neg, same, join, Ex, isSquare } = G;

  const B5 = [{ pts: 2, t: L('Metoda aplicată (diferența, definiția...)', 'Применённый метод (разность, определение...)', 'The method used (difference, definition...)') }, { pts: 2, t: L('Calcule / transformări', 'Вычисления / преобразования', 'Computations / transformations') }, { pts: 1, t: L('Concluzia', 'Вывод', 'The conclusion') }];
  const opt = (v, ro, ru, en) => ({ v, t: L(ro, ru, en) });
  const MONO = [opt('inc', 'strict crescător', 'строго возрастает', 'strictly increasing'), opt('dec', 'strict descrescător', 'строго убывает', 'strictly decreasing')];
  const PARITY = [opt('even', 'pară', 'чётная', 'even'), opt('odd', 'impară', 'нечётная', 'odd'), opt('none', 'nici pară, nici impară', 'ни чётная, ни нечётная', 'neither even nor odd')];
  const CMP = [opt('<', '<', '<', '<'), opt('>', '>', '>', '>')];
  const choiceField = (label, options, ans) => [{ label, type: 'choice', options, ans }];
  const NT = (p, q) => (p === 1 ? '' : p === -1 ? '-' : p) + 'n' + (q === 0 ? '' : (q < 0 ? '' : '+') + q);

  /* ---------- 1. монотонность последовательности a_n = (pn+q)/(rn+s) ---------- */
  function famMonoSeq(r) {
    for (;;) {
      const p = r.int(-4, 5), q = r.int(-5, 5), rr = r.int(1, 4), s = r.int(0, 4);
      const sg = p * s - q * rr;
      if (p === 0 || sg === 0) continue;
      const tex = '\\frac{' + NT(p, q) + '}{' + NT(rr, s) + '}';
      const an = n => (p * n + q) / (rr * n + s);
      const ans = sg > 0 ? 'inc' : 'dec';
      const dtex = '(' + p + '\\cdot' + s + '-' + (q < 0 ? '(' + q + ')' : q) + '\\cdot' + rr + ')';
      return {
        sig: 'ms:' + tex,
        text: join(C.L('Studiați monotonia șirului $(a_n)_{n\\ge1}$, $a_n=' + tex + '$.', 'Исследуйте на монотонность последовательность $(a_n)_{n\\ge1}$, $a_n=' + tex + '$.', 'Determine the monotonicity of the sequence $(a_n)_{n\\ge1}$, $a_n=' + tex + '$.'), same('')),
        fields: choiceField(L('Șirul este:', 'Последовательность:', 'The sequence is:'), MONO, ans),
        hint: L('Studiați semnul diferenței $a_{n+1}-a_n$.', 'Исследуйте знак разности $a_{n+1}-a_n$.', 'Study the sign of the difference $a_{n+1}-a_n$.'),
        sol: [
          same('$a_{n+1}-a_n=\\dfrac{' + NT(p, q).replace('n', '(n+1)') + '}{' + NT(rr, s).replace('n', '(n+1)') + '}-' + tex + '=\\dfrac{' + sg + '}{(' + NT(rr, s) + ')(' + NT(rr, s).replace('n', '(n+1)') + ')}$.'),
          L('Numitorul este pozitiv pentru $n\\ge1$, deci semnul este cel al lui $' + sg + '$ ' + (sg > 0 ? '($>0$)' : '($<0$)') + '.', 'Знаменатель положителен при $n\\ge1$, значит знак совпадает со знаком $' + sg + '$ ' + (sg > 0 ? '($>0$)' : '($<0$)') + '.', 'The denominator is positive for $n\\ge1$, so the sign is that of $' + sg + '$ ' + (sg > 0 ? '($>0$)' : '($<0$)') + '.'),
          L('Concluzie: șirul este ' + (sg > 0 ? 'strict crescător' : 'strict descrescător') + '.', 'Вывод: последовательность ' + (sg > 0 ? 'строго возрастает' : 'строго убывает') + '.', 'Conclusion: the sequence is ' + (sg > 0 ? 'strictly increasing' : 'strictly decreasing') + '.')
        ],
        barem: B5,
        selfTest() { let inc = true, dec = true; for (let n = 1; n < 80; n++) { if (!(an(n + 1) > an(n))) inc = false; if (!(an(n + 1) < an(n))) dec = false; } return (ans === 'inc' ? inc : dec) ? true : 'direction ' + [inc, dec]; }
      };
    }
  }

  /* ---------- 2. наибольший / наименьший член и предел той же последовательности ---------- */
  function famSeqExtreme(r) {
    for (;;) {
      const p = r.int(-4, 5), q = r.int(-5, 5), rr = r.int(1, 4), s = r.int(0, 4);
      const sg = p * s - q * rr;
      if (p === 0 || sg === 0) continue;
      const tex = '\\frac{' + NT(p, q) + '}{' + NT(rr, s) + '}';
      const mode = r.pick(['first', 'limit']);
      const a1 = new Fr(p + q, rr + s), lim = new Fr(p, rr);
      const val = mode === 'first' ? a1 : lim;
      return {
        sig: 'se:' + tex + mode,
        text: join(mode === 'first' ? C.L('Aflați cel ' + (sg > 0 ? 'mai mic' : 'mai mare') + ' termen al șirului $(a_n)_{n\\ge1}$, $a_n=' + tex + '$.', 'Найдите ' + (sg > 0 ? 'наименьший' : 'наибольший') + ' член последовательности $(a_n)_{n\\ge1}$, $a_n=' + tex + '$.', 'Find the ' + (sg > 0 ? 'smallest' : 'largest') + ' term of the sequence $(a_n)_{n\\ge1}$, $a_n=' + tex + '$.')
          : C.L('Aflați limita șirului $(a_n)_{n\\ge1}$, $a_n=' + tex + '$.', 'Найдите предел последовательности $(a_n)_{n\\ge1}$, $a_n=' + tex + '$.', 'Find the limit of the sequence $(a_n)_{n\\ge1}$, $a_n=' + tex + '$.'), same('')),
        fields: [{ label: L('Răspuns:', 'Ответ:', 'Answer:'), type: 'num', ans: val }],
        hint: mode === 'first' ? L('Mai întâi stabiliți monotonia șirului.', 'Сначала определите монотонность.', 'First determine the monotonicity.') : L('Împărțiți numărătorul și numitorul la $n$.', 'Разделите числитель и знаменатель на $n$.', 'Divide the numerator and denominator by $n$.'),
        sol: mode === 'first' ? [same('$a_{n+1}-a_n=\\dfrac{' + sg + '}{(\\ldots)(\\ldots)}' + (sg > 0 ? '>0' : '<0') + '$.'), same('$' + (sg > 0 ? '\\min' : '\\max') + '=a_1=' + a1.tex() + '$.')] : [same('$a_n=\\dfrac{' + p + '+\\frac{' + q + '}n}{' + rr + '+\\frac{' + s + '}n}\\to\\dfrac{' + p + '}{' + rr + '}=' + lim.tex() + '$.')],
        barem: B5,
        selfTest() { const an = n => (p * n + q) / (rr * n + s); return mode === 'first' ? (Math.abs(an(1) - a1.num()) < 1e-12 && Array.from({ length: 200 }, (_, i) => an(i + 1)).every(v => sg > 0 ? v >= an(1) - 1e-12 : v <= an(1) + 1e-12) ? true : 'extreme') : (Math.abs(an(1e9) - lim.num()) < 1e-6 ? true : 'limit'); }
      };
    }
  }

  /* ---------- 3. прогрессии и рекуррентные последовательности ---------- */
  function famProg(r) {
    const kind = r.pick(['ap', 'apmid', 'gp', 'gpmid', 'rec', 'apsum']);
    if (kind === 'ap') {
      const a1 = r.int(-9, 9), d = r.nz(-5, 6), k = r.int(3, 8), m = r.pick([20, 50, 100, 2026]);
      const ak = a1 + (k - 1) * d, am = a1 + (m - 1) * d;
      return {
        sig: 'ap:' + a1 + d + k + m,
        text: join(C.L('Se dă progresia aritmetică $(a_n)_{n\\ge1}$ în care $a_1=' + a1 + '$ și $a_{' + k + '}=' + ak + '$. Aflați $a_{' + m + '}$.', 'Дана арифметическая прогрессия $(a_n)_{n\\ge1}$, в которой $a_1=' + a1 + '$ и $a_{' + k + '}=' + ak + '$. Найдите $a_{' + m + '}$.', 'In the arithmetic progression $(a_n)_{n\\ge1}$: $a_1=' + a1 + '$ and $a_{' + k + '}=' + ak + '$. Find $a_{' + m + '}$.'), same('')),
        fields: [{ label: 'a_{' + m + '} =', type: 'num', ans: new Fr(am) }],
        hint: L('$a_n=a_1+(n-1)d$.', '$a_n=a_1+(n-1)d$.', '$a_n=a_1+(n-1)d$.'),
        sol: [same('$d=\\dfrac{a_{' + k + '}-a_1}{' + (k - 1) + '}=\\dfrac{' + (ak - a1) + '}{' + (k - 1) + '}=' + d + '$.'), same('$a_{' + m + '}=a_1+' + (m - 1) + 'd=' + am + '$.')],
        barem: B5, selfTest() { let a = a1; for (let i = 1; i < m; i++) a += d; return a === am && a1 + (k - 1) * d === ak ? true : 'ap'; }
      };
    }
    if (kind === 'apmid') {
      const x = r.int(-20, 40), y = r.int(-20, 40);
      if ((x + y) % 2 !== 0) return famProg(r);
      const k = (x + y) / 2;
      return {
        sig: 'apm:' + x + y,
        text: join(C.L('Numerele $' + x + ',\\ k,\\ ' + y + '$ sunt termeni consecutivi ai unei progresii aritmetice. Aflați $k$.', 'Числа $' + x + ',\\ k,\\ ' + y + '$ являются последовательными членами арифметической прогрессии. Найдите значение $k$.', 'The numbers $' + x + ',\\ k,\\ ' + y + '$ are consecutive terms of an arithmetic progression. Find $k$.'), same('')),
        fields: [{ label: 'k =', type: 'num', ans: new Fr(k) }],
        hint: L('Mijlocul: $k=\\dfrac{a+b}2$.', 'Средний член: $k=\\dfrac{a+b}2$.', 'The middle term: $k=\\dfrac{a+b}2$.'),
        sol: [same('$k=\\dfrac{' + x + '+' + (y < 0 ? '(' + y + ')' : y) + '}2=' + k + '$.')],
        barem: B5, selfTest() { return y - k === k - x ? true : 'mid'; }
      };
    }
    if (kind === 'gp') {
      const q = r.pick([2, 3, -2, -3, 4, -4]), i = r.int(2, 6), gap = r.pick([3, 3, 4]), b = r.pick([1, 2, 5, -3, 7]);
      const bi = b * Math.pow(q, i - 1), bj = bi * Math.pow(q, gap), j = i + gap;
      return {
        sig: 'gp:' + b + q + i,
        text: join(C.L('În progresia geometrică $(b_n)_{n\\ge1}$: $b_{' + i + '}=' + bi + '$ și $b_{' + j + '}=' + bj + '$. Aflați rația $q$.', 'В геометрической прогрессии $(b_n)_{n\\ge1}$: $b_{' + i + '}=' + bi + '$ и $b_{' + j + '}=' + bj + '$. Найдите знаменатель $q$.', 'In the geometric progression $(b_n)_{n\\ge1}$: $b_{' + i + '}=' + bi + '$ and $b_{' + j + '}=' + bj + '$. Find the common ratio $q$.'), same('')),
        fields: [{ label: 'q =', type: 'num', ans: new Fr(q) }],
        hint: L('$\\dfrac{b_j}{b_i}=q^{j-i}$.', '$\\dfrac{b_j}{b_i}=q^{j-i}$.', '$\\dfrac{b_j}{b_i}=q^{j-i}$.'),
        sol: [same('$q^{' + gap + '}=\\dfrac{' + bj + '}{' + bi + '}=' + Math.pow(q, gap) + '\\Rightarrow q=' + q + '$.')],
        barem: B5, selfTest() { return bi * Math.pow(q, gap) === bj ? true : 'gp'; }
      };
    }
    if (kind === 'gpmid') {
      const m = r.int(1, 4), p = r.int(1, 4), q = r.int(1, 4);
      if (p === q) return famProg(r);
      const x = m * p * p, y = m * q * q, a = m * p * q;
      return {
        sig: 'gpm:' + x + y,
        text: join(C.L('Numerele pozitive $' + x + ',\\ a,\\ ' + y + '$ sunt termeni consecutivi ai unei progresii geometrice. Aflați $a$.', 'Положительные числа $' + x + ',\\ a,\\ ' + y + '$ являются последовательными членами геометрической прогрессии. Найдите действительное значение $a$.', 'The positive numbers $' + x + ',\\ a,\\ ' + y + '$ are consecutive terms of a geometric progression. Find $a$.'), same('')),
        fields: [{ label: 'a =', type: 'num', ans: new Fr(a) }],
        hint: L('$a^2=xy$, $a>0$.', '$a^2=xy$, $a>0$.', '$a^2=xy$, $a>0$.'),
        sol: [same('$a^2=' + x + '\\cdot' + y + '=' + x * y + '\\Rightarrow a=' + a + '$.')],
        barem: B5, selfTest() { return a * a === x * y ? true : 'gpm'; }
      };
    }
    if (kind === 'rec') {
      const c = r.pick([2, 3, -2, 3, 4]), d = r.int(-5, 5), a1 = r.int(-3, 4);
      const a2 = c * a1 + d, a3 = c * a2 + d;
      return {
        sig: 'rec:' + c + d + a1,
        text: join(C.L('Se dă șirul $(a_n)_{n\\ge1}$, $a_{n+1}=' + c + 'a_n' + (d < 0 ? '' : '+') + d + '$, $a_1=' + a1 + '$. Aflați valoarea expresiei $a_2+a_3$.', 'Дана последовательность $(a_n)_{n\\ge1}$, $a_{n+1}=' + c + 'a_n' + (d < 0 ? '' : '+') + d + '$, $a_1=' + a1 + '$. Найдите значение выражения $a_2+a_3$.', 'Given the sequence $(a_n)_{n\\ge1}$, $a_{n+1}=' + c + 'a_n' + (d < 0 ? '' : '+') + d + '$, $a_1=' + a1 + '$. Find $a_2+a_3$.'), same('')),
        fields: [{ label: L('Răspuns:', 'Ответ:', 'Answer:'), type: 'num', ans: new Fr(a2 + a3) }],
        hint: L('Calculați termenii pe rând.', 'Вычисляйте члены по очереди.', 'Compute the terms one by one.'),
        sol: [same('$a_2=' + c + '\\cdot' + (a1 < 0 ? '(' + a1 + ')' : a1) + (d < 0 ? '' : '+') + d + '=' + a2 + '$, $\\ a_3=' + a3 + '$.'), same('$a_2+a_3=' + (a2 + a3) + '$.')],
        barem: B5, selfTest() { let a = a1; const o = [a]; for (let i = 0; i < 3; i++) { a = c * a + d; o.push(a); } return o[1] + o[2] === a2 + a3 ? true : 'rec'; }
      };
    }
    const a1 = r.int(-5, 8), d = r.nz(-4, 5), n = r.int(5, 20), S = n * (2 * a1 + (n - 1) * d) / 2;
    return {
      sig: 'aps:' + a1 + d + n,
      text: join(C.L('Într-o progresie aritmetică $a_1=' + a1 + '$ și rația $d=' + d + '$. Aflați suma primilor ' + n + ' termeni.', 'В арифметической прогрессии $a_1=' + a1 + '$ и разность $d=' + d + '$. Найдите сумму первых ' + n + ' членов.', 'In an arithmetic progression $a_1=' + a1 + '$ and the common difference is $d=' + d + '$. Find the sum of the first ' + n + ' terms.'), same('')),
      fields: [{ label: 'S_{' + n + '} =', type: 'num', ans: new Fr(S) }],
      hint: L('$S_n=\\dfrac{2a_1+(n-1)d}2\\cdot n$.', '$S_n=\\dfrac{2a_1+(n-1)d}2\\cdot n$.', '$S_n=\\dfrac{2a_1+(n-1)d}2\\cdot n$.'),
      sol: [same('$S_{' + n + '}=\\dfrac{2\\cdot' + (a1 < 0 ? '(' + a1 + ')' : a1) + '+' + (n - 1) + '\\cdot' + (d < 0 ? '(' + d + ')' : d) + '}2\\cdot' + n + '=' + S + '$.')],
      barem: B5, selfTest() { let s = 0, a = a1; for (let i = 0; i < n; i++) { s += a; a += d; } return s === S ? true : 'sum'; }
    };
  }

  /* ---------- 4. чётность функции ---------- */
  function famParity(r) {
    const k = r.int(1, 6), a = r.int(2, 5), type = r.pick(['even', 'odd', 'none']);
    let e, dom = '';
    if (type === 'odd') {
      const form = r.int(0, 3);
      if (form === 0) { e = add(pow(X, 3), div(K(k), X)); dom = '*'; }
      else if (form === 1) e = div(pow(X, 3), add(abs(X), K(k)));
      else if (form === 2) e = sub(mul(K(a), pow(X, 5)), mul(K(k), X));
      else e = mul(X, abs(X));
    } else if (type === 'even') {
      const form = r.int(0, 3);
      if (form === 0) e = add(pow(X, 2), mul(K(k), abs(X)));
      else if (form === 1) e = add(pow(X, 4), K(k));
      else if (form === 2) e = div(pow(X, 2), add(pow(X, 2), K(k)));
      else e = sub(K(a), mul(K(k), abs(X)));
    } else {
      const form = r.int(0, 3);
      if (form === 0) e = add(pow(X, 2), mul(K(k), X));
      else if (form === 1) e = add(pow(X, 3), K(k));
      else if (form === 2) e = add(pow(X, 3), pow(X, 2));
      else e = sub(pow(X, 2), pow(X, 3));
    }
    return {
      sig: 'par:' + e.t,
      text: join(C.L('Fie funcția $f:' + (dom ? '\\mathbb{R}^*' : '\\mathbb{R}') + '\\to\\mathbb{R}$, $f(x)=' + e.t + '$. Studiați paritatea funcției $f$.', 'Дана функция $f:' + (dom ? '\\mathbb{R}^*' : '\\mathbb{R}') + '\\to\\mathbb{R}$, $f(x)=' + e.t + '$. Исследуйте на чётность функцию $f$.', 'Given $f:' + (dom ? '\\mathbb{R}^*' : '\\mathbb{R}') + '\\to\\mathbb{R}$, $f(x)=' + e.t + '$. Determine whether $f$ is even, odd or neither.'), same('')),
      fields: choiceField(L('Funcția este:', 'Функция:', 'The function is:'), PARITY, type),
      hint: L('Calculați $f(-x)$ și comparați cu $f(x)$ și $-f(x)$ (domeniul este simetric).', 'Вычислите $f(-x)$ и сравните с $f(x)$ и $-f(x)$ (область определения симметрична).', 'Compute $f(-x)$ and compare with $f(x)$ and $-f(x)$ (the domain is symmetric).'),
      sol: [same('$f(-x)=' + e.t.replace(/x/g, '(-x)') + '$.'), L('Concluzie: funcția este ' + { even: 'pară ($f(-x)=f(x)$)', odd: 'impară ($f(-x)=-f(x)$)', none: 'nici pară, nici impară' }[type] + '.', 'Вывод: функция ' + { even: 'чётная ($f(-x)=f(x)$)', odd: 'нечётная ($f(-x)=-f(x)$)', none: 'ни чётная, ни нечётная' }[type] + '.', 'Conclusion: the function is ' + { even: 'even ($f(-x)=f(x)$)', odd: 'odd ($f(-x)=-f(x)$)', none: 'neither even nor odd' }[type] + '.')],
      barem: B5,
      selfTest() { let ev = true, od = true; [0.7, 1.3, 2.9, 4.1].forEach(x => { const a = e.f(x), b = e.f(-x); if (Math.abs(a - b) > 1e-9 * Math.max(1, Math.abs(a))) ev = false; if (Math.abs(a + b) > 1e-9 * Math.max(1, Math.abs(a))) od = false; }); const real = ev ? 'even' : od ? 'odd' : 'none'; return real === type ? true : real + ' vs ' + type; }
    };
  }

  /* ---------- 5. монотонность показательной функции и сравнение ---------- */
  const BASES = [
    { t: '\\frac{e}{3}', v: Math.E / 3 }, { t: '\\sqrt3-1', v: Math.sqrt(3) - 1 }, { t: '\\frac{1}{\\sqrt2+1}', v: 1 / (Math.SQRT2 + 1) }, { t: '\\sqrt2', v: Math.SQRT2 },
    { t: '\\frac3e', v: 3 / Math.E }, { t: '\\pi-2', v: Math.PI - 2 }, { t: '\\sqrt5-1', v: Math.sqrt(5) - 1 }, { t: '2-\\sqrt2', v: 2 - Math.SQRT2 }, { t: 'e-1', v: Math.E - 1 }, { t: '\\frac{\\pi}{4}', v: Math.PI / 4 }
  ];
  function famExpMono(r) {
    const b = r.pick(BASES), ans = b.v > 1 ? 'inc' : 'dec';
    return {
      sig: 'em:' + b.t,
      text: join(C.L('Fie $f:\\mathbb{R}\\to\\mathbb{R}$, $f(x)=\\left(' + b.t + '\\right)^x$. Studiați monotonia funcției $f$.', 'Дана функция $f:\\mathbb{R}\\to\\mathbb{R}$, $f(x)=\\left(' + b.t + '\\right)^x$. Исследуйте на монотонность функцию $f$.', 'Given $f:\\mathbb{R}\\to\\mathbb{R}$, $f(x)=\\left(' + b.t + '\\right)^x$. Determine the monotonicity of $f$.'), same('')),
      fields: choiceField(L('Funcția este:', 'Функция:', 'The function is:'), MONO, ans),
      hint: L('Comparați baza cu $1$: $a>1$ — crescătoare, $0<a<1$ — descrescătoare.', 'Сравните основание с $1$: $a>1$ — возрастает, $0<a<1$ — убывает.', 'Compare the base with $1$: $a>1$ — increasing, $0<a<1$ — decreasing.'),
      sol: [same('$' + b.t + '\\approx' + b.v.toFixed(3).replace('.', '{,}') + (b.v > 1 ? '>1' : '<1') + '$.'), L('Funcția este ' + (b.v > 1 ? 'strict crescătoare' : 'strict descrescătoare') + '.', 'Функция ' + (b.v > 1 ? 'строго возрастает' : 'строго убывает') + '.', 'The function is ' + (b.v > 1 ? 'strictly increasing' : 'strictly decreasing') + '.')],
      barem: B5,
      selfTest() { return (b.v > 1 ? 'inc' : 'dec') === ans && b.v > 0 && b.v !== 1 ? true : 'base'; }
    };
  }
  function famExpCompare(r) {
    const b = r.pick(BASES), m = r.int(1, 4), n = m + r.int(1, 3);
    const ans = (b.v > 1 ? m < n : m > n) ? '<' : '>';
    return {
      sig: 'ec:' + b.t + m + n,
      text: join(C.L('Folosind monotonia funcției $f(x)=\\left(' + b.t + '\\right)^x$, comparați numerele $\\left(' + b.t + '\\right)^{' + m + '}$ și $\\left(' + b.t + '\\right)^{' + n + '}$.', 'Используя монотонность функции $f(x)=\\left(' + b.t + '\\right)^x$, сравните $\\left(' + b.t + '\\right)^{' + m + '}$ и $\\left(' + b.t + '\\right)^{' + n + '}$.', 'Using the monotonicity of $f(x)=\\left(' + b.t + '\\right)^x$, compare $\\left(' + b.t + '\\right)^{' + m + '}$ and $\\left(' + b.t + '\\right)^{' + n + '}$.'), same('')),
      fields: choiceField(L('Primul număr … al doilea:', 'Первое число … второго:', 'The first number … the second:'), CMP, ans),
      hint: L('Dacă baza $>1$, funcția crește; dacă $<1$, descrește.', 'Если основание $>1$, функция возрастает; если $<1$ — убывает.', 'If the base is $>1$ the function increases; if $<1$ it decreases.'),
      sol: [same('$' + b.t + (b.v > 1 ? '>1' : '<1') + '\\Rightarrow f\\ ' + (b.v > 1 ? '\\nearrow' : '\\searrow') + '$.'), same('$' + m + '<' + n + '\\Rightarrow f(' + m + ')' + (ans === '<' ? '<' : '>') + 'f(' + n + ')$.')],
      barem: B5,
      selfTest() { const a1 = Math.pow(b.v, m), a2 = Math.pow(b.v, n); return (a1 < a2 ? '<' : '>') === ans ? true : 'cmp'; }
    };
  }

  /* ---------- 6. множество значений функции ---------- */
  function famRange(r) {
    const kind = r.pick(['abs', 'sqrtsq', 'quad', 'absshift', 'exp', 'inv']);
    const a = r.int(1, 6), b = r.int(1, 5), c = r.int(-6, 6);
    let e, set, att, tex;
    if (kind === 'abs') { e = sub(K(a), mul(K(b), abs(X))); set = [iv(-Infinity, new Fr(a), false, true)]; att = 0; }
    else if (kind === 'sqrtsq') { const k = r.pick([1, 4, 9, 16, 25]); e = sqrt(add(pow(X, 2), K(k))); set = [iv(new Fr(Math.sqrt(k)), Infinity, true, false)]; att = 0; }
    else if (kind === 'quad') {
      const p = r.pick([1, 2, -1, -2]), q = r.int(-6, 6), cc = r.int(-5, 5), vx = new Fr(-q, 2 * p), vy = vx.mul(vx).mul(p).add(vx.mul(q)).add(cc);
      e = add(add(mul(K(p), pow(X, 2)), q === 0 ? K(0) : mul(K(q), X)), K(cc)); if (q === 0) e = cc === 0 ? mul(K(p), pow(X, 2)) : add(mul(K(p), pow(X, 2)), K(cc));
      set = p > 0 ? [iv(vy, Infinity, true, false)] : [iv(-Infinity, vy, false, true)]; att = vx.num();
    }
    else if (kind === 'absshift') { e = add(abs(sub(X, a)), K(c)); set = [iv(new Fr(c), Infinity, true, false)]; att = a; }
    else if (kind === 'exp') { e = add(pow(K(b + 1), X), K(c)); set = [iv(new Fr(c), Infinity, false, false)]; att = null; }
    else { const k = r.int(1, 5); e = div(K(1), add(pow(X, 2), K(k))); set = [iv(new Fr(0), new Fr(1, k), false, true)]; att = 0; }
    tex = e.t;
    return {
      sig: 'rg:' + tex,
      text: join(C.L('Aflați mulțimea valorilor $E(f)$ a funcției $f:\\mathbb{R}\\to\\mathbb{R}$, $f(x)=' + tex + '$.', 'Найдите множество значений $E(f)$ функции $f:\\mathbb{R}\\to\\mathbb{R}$, $f(x)=' + tex + '$.', 'Find the range $E(f)$ of $f:\\mathbb{R}\\to\\mathbb{R}$, $f(x)=' + tex + '$.'), same('')),
      fields: [{ label: 'E(f) =', type: 'set', ans: set }],
      hint: L('Estimați expresia: $|x|\\ge0$, $x^2\\ge0$, $a^x>0$; verificați dacă marginea se atinge.', 'Оцените выражение: $|x|\\ge0$, $x^2\\ge0$, $a^x>0$; проверьте, достигается ли граница.', 'Bound the expression: $|x|\\ge0$, $x^2\\ge0$, $a^x>0$; check whether the bound is attained.'),
      sol: [L('Din estimări rezultă $E(f)=' + C.setTex(set) + '$' + (att === null ? ' (marginea nu se atinge).' : '.'), 'Из оценок получаем $E(f)=' + C.setTex(set) + '$' + (att === null ? ' (граница не достигается).' : '.'), 'The bounds give $E(f)=' + C.setTex(set) + '$' + (att === null ? ' (the bound is not attained).' : '.'))],
      barem: B5,
      selfTest() {
        const f = e.f; let mn = Infinity, mx = -Infinity;
        for (let x = -60; x <= 60; x += 0.05) { const v = f(x); if (v < mn) mn = v; if (v > mx) mx = v; }
        const s = set[0], lo = typeof s.lo === 'number' ? s.lo : s.lo.num(), hi = typeof s.hi === 'number' ? s.hi : s.hi.num();
        if (lo !== -Infinity && (mn < lo - 1e-9 || mn - lo > 0.2 + (att === null ? 1e-3 : 0))) return 'lower ' + mn + ' vs ' + lo;
        if (hi !== Infinity && (mx > hi + 1e-9 || hi - mx > 0.2)) return 'upper ' + mx + ' vs ' + hi;
        if (lo === -Infinity && mn > -50) return 'unbounded below'; if (hi === Infinity && mx < 50) return 'unbounded above';
        if (att !== null) { const v = f(att); const hit = (s.lc && Math.abs(v - lo) < 1e-9) || (s.hc && Math.abs(v - hi) < 1e-9); if (!hit) return 'closed end not attained: f(att)=' + v + ' in ' + lo + '..' + hi; }
        return true;
      }
    };
  }

  const th = (h, p) => ({ h, p });
  C.registerTopic({
    id: 'functions-sequences', n: 14,
    title: L('Funcții și șiruri', 'Функции и последовательности', 'Functions and sequences'),
    max: 5,
    families: [
      { id: 'fn-parity', lvl: 1, exam: false, gen: famParity },
      { id: 'fn-expmono', lvl: 1, exam: false, gen: famExpMono },
      { id: 'sq-prog', lvl: 1, exam: false, gen: famProg },
      { id: 'sq-mono', lvl: 2, exam: false, gen: famMonoSeq },
      { id: 'fn-expcmp', lvl: 2, exam: false, gen: famExpCompare },
      { id: 'sq-extreme', lvl: 2, exam: false, gen: famSeqExtreme },
      { id: 'fn-range', lvl: 3, exam: true, gen: famRange }
    ],
    theory: [
      th(L('1. Monotonia șirurilor', '1. Монотонность последовательности', '1. Monotonicity of sequences'), L('Se studiază semnul $a_{n+1}-a_n$: $>0$ — strict crescător, $<0$ — strict descrescător. Pentru $a_n=\\frac{pn+q}{rn+s}$ semnul este cel al lui $ps-qr$.', 'Исследуют знак $a_{n+1}-a_n$: $>0$ — строго возрастает, $<0$ — строго убывает. Для $a_n=\\frac{pn+q}{rn+s}$ знак совпадает со знаком $ps-qr$.', 'Study the sign of $a_{n+1}-a_n$: $>0$ — strictly increasing, $<0$ — strictly decreasing. For $a_n=\\frac{pn+q}{rn+s}$ the sign is that of $ps-qr$.')),
      th(L('2. Progresii', '2. Прогрессии', '2. Progressions'), L('Aritmetică: $a_n=a_1+(n-1)d$, $\\ S_n=\\frac{2a_1+(n-1)d}2n$, termenul mijlociu $=\\frac{a+b}2$. Geometrică: $b_n=b_1q^{n-1}$, termenul mijlociu $b^2=ac$.', 'Арифметическая: $a_n=a_1+(n-1)d$, $\\ S_n=\\frac{2a_1+(n-1)d}2n$, средний член $=\\frac{a+b}2$. Геометрическая: $b_n=b_1q^{n-1}$, средний член $b^2=ac$.', 'Arithmetic: $a_n=a_1+(n-1)d$, $\\ S_n=\\frac{2a_1+(n-1)d}2n$, middle term $=\\frac{a+b}2$. Geometric: $b_n=b_1q^{n-1}$, middle term $b^2=ac$.')),
      th(L('3. Paritatea', '3. Чётность', '3. Parity'), L('Domeniu simetric. Pară: $f(-x)=f(x)$; impară: $f(-x)=-f(x)$. Suma/produsul: impară$\\cdot$impară $=$ pară.', 'Область определения симметрична. Чётная: $f(-x)=f(x)$; нечётная: $f(-x)=-f(x)$. Нечётная$\\cdot$нечётная $=$ чётная.', 'The domain is symmetric. Even: $f(-x)=f(x)$; odd: $f(-x)=-f(x)$. Odd$\\cdot$odd $=$ even.')),
      th(L('4. Funcția exponențială', '4. Показательная функция', '4. The exponential function'), L('$f(x)=a^x$: crescătoare pentru $a>1$, descrescătoare pentru $0<a<1$; $a^x>0$.', '$f(x)=a^x$: возрастает при $a>1$, убывает при $0<a<1$; $a^x>0$.', '$f(x)=a^x$: increasing for $a>1$, decreasing for $0<a<1$; $a^x>0$.')),
      th(L('5. Mulțimea valorilor', '5. Множество значений', '5. The range'), L('Estimați: $|x|\\ge0$, $x^2\\ge0$, $a^x>0$; parabola — la vârf. Răspuns ca interval: <code>(-inf;3]</code>, <code>[2;inf)</code>.', 'Оценивайте: $|x|\\ge0$, $x^2\\ge0$, $a^x>0$; парабола — по вершине. Ответ промежутком: <code>(-inf;3]</code>, <code>[2;inf)</code>.', 'Bound: $|x|\\ge0$, $x^2\\ge0$, $a^x>0$; a parabola — by its vertex. Answer as an interval: <code>(-inf;3]</code>, <code>[2;inf)</code>.'))
    ],
    example: {
      src: L('Examen 2025, sesiunea de bază, item 9 (5 p.)', 'Экзамен 2025, основная сессия, задание 9 (5 б.)', 'Exam 2025, main session, item 9 (5 pts)'),
      text: join(C.L('Studiați monotonia șirului $(a_n)_{n\\ge1}$, $a_n=\\dfrac{2n+1}{n+1}$.', 'Исследуйте на монотонность последовательность $(a_n)_{n\\ge1}$, $a_n=\\dfrac{2n+1}{n+1}$.', 'Determine the monotonicity of $(a_n)_{n\\ge1}$, $a_n=\\dfrac{2n+1}{n+1}$.'), same('')),
      steps: [
        { pts: 2, t: same('$a_{n+1}-a_n=\\dfrac{2n+3}{n+2}-\\dfrac{2n+1}{n+1}$') },
        { pts: 2, t: same('$=\\dfrac{1}{(n+2)(n+1)}$') },
        { pts: 1, t: same('$\\dfrac1{(n+2)(n+1)}>0,\\ \\forall n\\in\\mathbb N$ — последовательность возрастает') }
      ],
      answer: 'монотонно возрастает'
    }
  });
})();
