/* Тема 18. Бином Ньютона: коэффициент при x^k, свободный и средний члены, сумма коэффициентов, число рациональных членов (задание 12, 8 баллов).
   Ответ каждой задачи проверяется честным раскрытием скобок (перемножением), а не по формуле общего члена. */
(function () {
  'use strict';
  const isNode = typeof module !== 'undefined' && module.exports;
  const C = isNode ? require('../core.js') : window.Core;
  if (isNode) require('../gen.js');
  const G = C.gen;
  const { Fr, L } = C;
  const { same, join } = G;

  const ANS = L('Răspuns:', 'Ответ:', 'Answer:');
  const FIELD = ans => [{ label: ANS, type: 'num', ans }];
  const BAREM = [{ pts: 2, t: L('Termenul general $T_{k+1}=C_n^ka^{n-k}b^k$', 'Общий член $T_{k+1}=C_n^ka^{n-k}b^k$', 'The general term $T_{k+1}=C_n^ka^{n-k}b^k$') }, { pts: 3, t: L('Aflarea lui $n$ / $k$ din condiție', 'Нахождение $n$ / $k$ из условия', 'Finding $n$ / $k$ from the condition') }, { pts: 3, t: L('Calculul răspunsului', 'Вычисление ответа', 'Computing the answer') }];
  const comb = (n, k) => { if (k < 0 || k > n) return 0; let r = 1; for (let i = 1; i <= k; i++) r = r * (n - k + i) / i; return Math.round(r); };

  /* x^e в LaTeX */
  function xp(e) {
    const t = e.txt();
    const map = { '1': 'x', '-1': '\\frac{1}{x}', '2': 'x^{2}', '-2': '\\frac{1}{x^{2}}', '1/2': '\\sqrt{x}', '-1/2': '\\frac{1}{\\sqrt{x}}', '1/3': '\\sqrt[3]{x}', '-1/3': '\\frac{1}{\\sqrt[3]{x}}', '2/3': '\\sqrt[3]{x^{2}}', '-2/3': '\\frac{1}{\\sqrt[3]{x^{2}}}', '3/2': 'x\\sqrt{x}', '3': 'x^{3}', '-3': '\\frac{1}{x^{3}}' };
    return map[t] || 'x^{' + e.tex() + '}';
  }
  const termTex = (c, e) => { const sg = c < 0 ? '-' : ''; const ac = Math.abs(c); const body = e.n === 0 ? String(ac) : (ac === 1 ? '' : String(ac)) + xp(e); return sg + body; };
  const termTxt = (c, e) => (e.n === 0 ? String(c) : c + '*x^(' + e.txt() + ')');
  const PTS = [0.6, 1.3, 2.1, 3.2, 4.4];
  const expField = (c, e) => [{ label: L('Termen:', 'Член:', 'Term:'), type: 'poly', fn: x => c * Math.pow(x, e.num()), ansTex: termTex(c, e), ansTxt: termTxt(c, e), pts: PTS }];

  /* честное раскрытие (a x^α + b x^β)^n -> { 'exponent': coefficient } */
  function expand(n, al, be, a, b) {
    let cur = new Map([[new Fr(0).txt(), { e: new Fr(0), c: 1 }]]);
    for (let i = 0; i < n; i++) {
      const nx = new Map();
      const put = (e, c) => { const k = e.txt(); const o = nx.get(k); if (o) o.c += c; else nx.set(k, { e, c }); };
      cur.forEach(({ e, c }) => { put(e.add(al), c * a); put(e.add(be), c * b); });
      cur = nx;
    }
    return cur;
  }
  const coefAt = (map, e) => { const o = map.get(e.txt()); return o ? o.c : 0; };

  const PAIRS = [[new Fr(1, 2), new Fr(-1, 3)], [new Fr(1, 3), new Fr(-1, 2)], [new Fr(3, 2), new Fr(-1)], [new Fr(2), new Fr(-1)], [new Fr(1, 2), new Fr(-1)], [new Fr(2, 3), new Fr(-1, 2)], [new Fr(1), new Fr(-1, 2)], [new Fr(3), new Fr(-1)], [new Fr(1, 3), new Fr(1, 2)], [new Fr(1, 2), new Fr(1, 3)]];
  const baseTex = (al, be, a, b) => '\\left(' + (a === 1 ? '' : a) + xp(al) + (b < 0 ? '-' : '+') + (Math.abs(b) === 1 ? '' : Math.abs(b)) + xp(be) + '\\right)';
  const termExp = (n, al, be, r) => al.mul(n - r).add(be.mul(r));

  /* ---------- 1. коэффициент при x^k / свободный член ---------- */
  function famCoeff(r) {
    for (;;) {
      const [al, be] = r.pick(PAIRS), n = r.int(6, 14), rr = r.int(1, n - 1), a = 1, b = r.pick([1, 1, 1, -1, 2]);
      const e = termExp(n, al, be, rr), free = r.int(0, 3) === 0;
      let target = e, rUse = rr;
      if (free) { // найдём r, при котором показатель 0
        rUse = -1; for (let q = 0; q <= n; q++) if (termExp(n, al, be, q).n === 0) rUse = q;
        if (rUse < 0) continue; target = new Fr(0);
      }
      const c = comb(n, rUse) * Math.pow(a, n - rUse) * Math.pow(b, rUse);
      if (Math.abs(c) > 2e8) continue;
      const base = baseTex(al, be, a, b);
      return {
        sig: 'bc:' + base + n + target.txt(),
        text: join(L('În dezvoltarea binomului $' + base + '^{' + n + '}$ aflați ' + (free ? 'termenul care nu conține $x$.' : 'coeficientul lui $' + xp(target) + '$.'), 'В разложении степени бинома $' + base + '^{' + n + '}$ найдите ' + (free ? 'член, не содержащий $x$ (свободный член).' : 'коэффициент при $' + xp(target) + '$.'), 'In the expansion of $' + base + '^{' + n + '}$ find ' + (free ? 'the term not containing $x$.' : 'the coefficient of $' + xp(target) + '$.')), same('')),
        fields: FIELD(new Fr(c)),
        hint: L('$T_{k+1}=C_n^k\\,a^{n-k}b^k$; scrieți exponentul lui $x$ ca funcție de $k$ și egalați-l cu cel cerut.', '$T_{k+1}=C_n^k\\,a^{n-k}b^k$; запишите показатель $x$ как функцию $k$ и приравняйте требуемому.', '$T_{k+1}=C_n^k\\,a^{n-k}b^k$; write the exponent of $x$ as a function of $k$ and set it equal to the required one.'),
        sol: [same('$T_{k+1}=C_{' + n + '}^{k}' + (b === 1 ? '' : '(' + b + ')^k') + 'x^{' + al.tex() + '\\cdot(' + n + '-k)+(' + be.tex() + ')k}$.'), same('$' + al.tex() + '(' + n + '-k)+(' + be.tex() + ')k=' + target.tex() + '\\Rightarrow k=' + rUse + '$.'), same('$T_{' + (rUse + 1) + '}=C_{' + n + '}^{' + rUse + '}' + (b === 1 ? '' : '\\cdot(' + b + ')^{' + rUse + '}') + '=' + c + '$.')],
        barem: BAREM,
        selfTest() { const m = expand(n, al, be, a, b); return coefAt(m, target) === c ? true : 'coefficient ' + coefAt(m, target) + ' vs ' + c; }
      };
    }
  }

  /* ---------- 2. средний член ---------- */
  function famMiddle(r) {
    for (;;) {
      const [al, be] = r.pick(PAIRS), cnt = r.pick([5, 7, 9, 11, 13]), n = cnt - 1, a = 1, b = r.pick([1, 1, -1]);
      const rr = n / 2, e = termExp(n, al, be, rr), c = comb(n, rr) * Math.pow(b, rr);
      const base = baseTex(al, be, a, b);
      return {
        sig: 'bm:' + base + n,
        text: join(L('Dezvoltarea puterii binomului $' + base + '^{n}$ conține ' + cnt + ' termeni. Aflați termenul din mijloc al dezvoltării.', 'Разложение степени бинома $' + base + '^{n}$ содержит ' + cnt + ' членов. Найдите средний член разложения.', 'The expansion of $' + base + '^{n}$ has ' + cnt + ' terms. Find the middle term.'), same('')),
        fields: expField(c, e),
        hint: L('Dezvoltarea are $n+1$ termeni; la $n$ par termenul din mijloc este $T_{n/2+1}$. Introduceți ca <code>70*x^(-2)</code>.', 'Разложение содержит $n+1$ членов; при чётном $n$ средний член — $T_{n/2+1}$. Вводите в виде <code>70*x^(-2)</code>.', 'The expansion has $n+1$ terms; for even $n$ the middle one is $T_{n/2+1}$. Type it as <code>70*x^(-2)</code>.'),
        sol: [L('$n+1=' + cnt + '\\Rightarrow n=' + n + '$; termenul din mijloc este $T_{' + (rr + 1) + '}$.', '$n+1=' + cnt + '\\Rightarrow n=' + n + '$; средний член — $T_{' + (rr + 1) + '}$.', '$n+1=' + cnt + '\\Rightarrow n=' + n + '$; the middle term is $T_{' + (rr + 1) + '}$.'), same('$T_{' + (rr + 1) + '}=C_{' + n + '}^{' + rr + '}\\cdot' + (b === 1 ? '' : '(' + b + ')^{' + rr + '}\\cdot ') + 'x^{' + e.tex() + '}=' + termTex(c, e) + '$.')],
        barem: BAREM,
        selfTest() { const m = expand(n, al, be, a, b); return coefAt(m, e) === c ? true : 'middle'; }
      };
    }
  }

  /* ---------- 3. сумма биномиальных коэффициентов → n ---------- */
  function famSumCoef(r) {
    for (;;) {
      const [al, be] = r.pick(PAIRS), n = r.int(6, 13), mode = r.pick(['middle', 'free', 'coef']);
      const a = 1, b = 1, S = Math.pow(2, n), base = baseTex(al, be, a, b);
      if (mode === 'middle') {
        if (n % 2) continue;
        const rr = n / 2, e = termExp(n, al, be, rr), c = comb(n, rr);
        return mk('sc:' + base + n + 'm', L('Suma coeficienților binomiali ai dezvoltării $' + base + '^{n}$ este egală cu ' + S + '. Aflați termenul din mijloc.', 'Сумма биномиальных коэффициентов разложения степени бинома $' + base + '^{n}$ равна ' + S + '. Найдите средний член разложения.', 'The sum of the binomial coefficients of $' + base + '^{n}$ is ' + S + '. Find the middle term.'), expField(c, e), n, () => coefAt(expand(n, al, be, a, b), e) === c, '$2^n=' + S + '\\Rightarrow n=' + n + '$.', '$T_{' + (n / 2 + 1) + '}=C_{' + n + '}^{' + (n / 2) + '}\\cdot x^{' + e.tex() + '}=' + termTex(c, e) + '$.');
      }
      const rr = r.int(1, n - 1), e = termExp(n, al, be, rr), c = comb(n, rr);
      return mk('sc:' + base + n + mode, L('Suma coeficienților binomiali ai dezvoltării $' + base + '^{n}$ este egală cu ' + S + '. Aflați coeficientul lui $' + xp(e) + '$.', 'Сумма биномиальных коэффициентов разложения степени бинома $' + base + '^{n}$ равна ' + S + '. Найдите коэффициент при $' + xp(e) + '$.', 'The sum of the binomial coefficients of $' + base + '^{n}$ is ' + S + '. Find the coefficient of $' + xp(e) + '$.'), FIELD(new Fr(c)), n, () => coefAt(expand(n, al, be, a, b), e) === c, '$2^n=' + S + '\\Rightarrow n=' + n + '$.', '$' + al.tex() + '(' + n + '-k)+(' + be.tex() + ')k=' + e.tex() + '\\Rightarrow k=' + rr + '$,\\ $C_{' + n + '}^{' + rr + '}=' + c + '$.');
    }
    function mk(sig, text, fields, n, test, step1, step2) {
      return { sig, text: join(text, same('')), fields, hint: L('Suma coeficienților binomiali este $2^n$.', 'Сумма биномиальных коэффициентов равна $2^n$.', 'The sum of the binomial coefficients is $2^n$.'), sol: [same(step1), same(step2)], barem: BAREM, selfTest() { return test() ? true : 'expansion'; } };
    }
  }

  /* ---------- 4. биномиальный коэффициент i-го члена → n ---------- */
  function famBinomCoef(r) {
    for (;;) {
      const n = r.int(8, 22), i = r.pick([2, 3, 4]), V = comb(n, i - 1), j = r.int(2, 6);
      if (j === i || j > n + 1) continue;
      // n должно находиться однозначно
      const cands = []; for (let q = 1; q <= 60; q++) if (comb(q, i - 1) === V) cands.push(q);
      if (cands.length !== 1) continue;
      const ans = comb(n, j - 1);
      return {
        sig: 'bk:' + n + i + j,
        text: join(L('În dezvoltarea puterii binomului coeficientul binomial al termenului al ' + i + '-lea este egal cu ' + V + '. Aflați coeficientul binomial al termenului al ' + j + '-lea.', 'В разложении степени бинома биномиальный коэффициент ' + i + '-го члена равен ' + V + '. Найдите биномиальный коэффициент ' + j + '-го члена.', 'In the expansion of a binomial power the binomial coefficient of the ' + i + 'th term equals ' + V + '. Find the binomial coefficient of the ' + j + 'th term.'), same('')),
        fields: FIELD(new Fr(ans)),
        hint: L('Coeficientul binomial al termenului $k+1$ este $C_n^k$.', 'Биномиальный коэффициент $(k+1)$-го члена равен $C_n^k$.', 'The binomial coefficient of the $(k+1)$-th term is $C_n^k$.'),
        sol: [same('$C_n^{' + (i - 1) + '}=' + V + '\\Rightarrow n=' + n + '$.'), same('$C_{' + n + '}^{' + (j - 1) + '}=' + ans + '$.')],
        barem: BAREM,
        selfTest() { let nn = -1; for (let q = 1; q <= 60; q++) if (comb(q, i - 1) === V) nn = q; return nn === n && comb(nn, j - 1) === ans ? true : 'n'; }
      };
    }
  }

  /* ---------- 5. сумма биномиальных коэффициентов на чётных местах ---------- */
  function famEvenPlaces(r) {
    for (;;) {
      const [al, be] = r.pick(PAIRS), n = r.int(6, 14), rr = r.int(1, n - 1), e = termExp(n, al, be, rr), c = comb(n, rr), S = Math.pow(2, n - 1), base = baseTex(al, be, 1, 1);
      return {
        sig: 'be:' + base + n + e.txt(),
        text: join(L('Suma coeficienților binomiali de pe locurile pare în dezvoltarea puterii binomului $' + base + '^{n}$ este egală cu ' + S + '. Aflați coeficientul lui $' + xp(e) + '$ în dezvoltare.', 'Сумма биномиальных коэффициентов, стоящих на чётных местах, в разложении степени бинома $' + base + '^{n}$ равна ' + S + '. Найдите коэффициент при $' + xp(e) + '$ в разложении.', 'The sum of the binomial coefficients in the even places of $' + base + '^{n}$ equals ' + S + '. Find the coefficient of $' + xp(e) + '$ in the expansion.'), same('')),
        fields: FIELD(new Fr(c)),
        hint: L('Suma coeficienților de pe locurile pare (și de pe cele impare) este $2^{n-1}$.', 'Сумма коэффициентов на чётных местах (как и на нечётных) равна $2^{n-1}$.', 'The sum of the coefficients in even places (and in odd places) is $2^{n-1}$.'),
        sol: [same('$2^{n-1}=' + S + '\\Rightarrow n=' + n + '$.'), same('$' + al.tex() + '(' + n + '-k)+(' + be.tex() + ')k=' + e.tex() + '\\Rightarrow k=' + rr + '$.'), same('$C_{' + n + '}^{' + rr + '}=' + c + '$.')],
        barem: BAREM,
        selfTest() { return coefAt(expand(n, al, be, 1, 1), e) === c ? true : 'coef'; }
      };
    }
  }

  /* ---------- 6. число рациональных членов ---------- */
  const SQ = (p, A) => (p === 2 ? '\\sqrt{' + A + '}' : '\\sqrt[' + p + ']{' + A + '}');
  function famRational(r) {
    if (r.int(0, 1)) {
      const p = r.pick([2, 3, 4, 5]), q = r.pick([2, 3, 5]);
      if (p === q) return famRational(r);
      const A = r.pick([2, 3, 5, 7]), B = r.pick([2, 3, 5, 7, 11]);
      if (A === B) return famRational(r);
      const n = r.int(8, 45);
      let cnt = 0; for (let k = 0; k <= n; k++) if ((n - k) % p === 0 && k % q === 0) cnt++;
      return {
        sig: 'br:' + p + q + A + B + n,
        text: join(L('Aflați numărul termenilor raționali din dezvoltarea puterii binomului $\\left(' + SQ(p, A) + '+' + SQ(q, B) + '\\right)^{' + n + '}$.', 'Найдите количество рациональных членов в разложении степени бинома $\\left(' + SQ(p, A) + '+' + SQ(q, B) + '\\right)^{' + n + '}$.', 'Find the number of rational terms in the expansion of $\\left(' + SQ(p, A) + '+' + SQ(q, B) + '\\right)^{' + n + '}$.'), same('')),
        fields: FIELD(new Fr(cnt)),
        hint: L('$T_{k+1}=C_n^k\\,A^{\\frac{n-k}{' + p + '}}B^{\\frac k{' + q + '}}$ este rațional dacă $' + p + '\\mid n-k$ și $' + q + '\\mid k$.', '$T_{k+1}=C_n^k\\,A^{\\frac{n-k}{' + p + '}}B^{\\frac k{' + q + '}}$ рационален, если $' + p + '\\mid n-k$ и $' + q + '\\mid k$.', '$T_{k+1}=C_n^k\\,A^{\\frac{n-k}{' + p + '}}B^{\\frac k{' + q + '}}$ is rational when $' + p + '\\mid n-k$ and $' + q + '\\mid k$.'),
        sol: [same('$' + p + '\\mid(' + n + '-k),\\ ' + q + '\\mid k,\\ 0\\le k\\le' + n + '$.'), same('$k\\in\\{' + Array.from({ length: n + 1 }, (_, k) => k).filter(k => (n - k) % p === 0 && k % q === 0).join(',\\ ') + '\\}$ — ' + cnt + '.')],
        barem: BAREM,
        selfTest() { // перебор по членам с двумя независимыми показателями
          const m = new Map(); let cur = new Map([['0,0', [0, 0, 1]]]);
          for (let i = 0; i < n; i++) { const nx = new Map(); cur.forEach(([e1, e2, c]) => { const a = [e1 + 1, e2, c], b = [e1, e2 + 1, c]; [a, b].forEach(t => { const k = t[0] + ',' + t[1]; const o = nx.get(k); if (o) o[2] += t[2]; else nx.set(k, t.slice()); }); }); cur = nx; }
          let c2 = 0; cur.forEach(([e1, e2]) => { if (e1 % p === 0 && e2 % q === 0) c2++; }); void m; return c2 === cnt ? true : 'rational ' + c2 + ' vs ' + cnt;
        }
      };
    }
    // (b^{1/p} + b^{-1/q})^n, где n задаётся через биномиальный коэффициент второго члена
    const b = r.pick([2, 3, 5]), p = r.pick([2, 3, 4]), q = r.pick([3, 5, 6]), n = r.pick([60, 90, 120, 150, 180, 105, 75]);
    if (p === q) return famRational(r);
    let cnt = 0; for (let k = 0; k <= n; k++) { const e = new Fr(n - k, p).sub(new Fr(k, q)); if (e.d === 1) cnt++; }
    return {
      sig: 'br2:' + b + p + q + n,
      text: join(L('În dezvoltarea puterii binomului $\\left(' + SQ(p, b) + '+\\dfrac{1}{' + SQ(q, b) + '}\\right)^{m}$ coeficientul binomial al termenului al doilea este ' + n + '. Aflați numărul termenilor raționali.', 'В разложении степени бинома $\\left(' + SQ(p, b) + '+\\dfrac{1}{' + SQ(q, b) + '}\\right)^{m}$ биномиальный коэффициент второго члена равен ' + n + '. Найдите количество рациональных членов в разложении.', 'In the expansion of $\\left(' + SQ(p, b) + '+\\dfrac{1}{' + SQ(q, b) + '}\\right)^{m}$ the binomial coefficient of the second term is ' + n + '. Find the number of rational terms.'), same('')),
      fields: FIELD(new Fr(cnt)),
      hint: L('Al doilea termen are coeficientul $C_m^1=m$. Termenul $k+1$ este $b^{\\frac{m-k}{' + p + '}-\\frac{k}{' + q + '}}$ — rațional dacă exponentul este întreg.', 'У второго члена коэффициент $C_m^1=m$. Член $k+1$ равен $b^{\\frac{m-k}{' + p + '}-\\frac{k}{' + q + '}}$ — рационален, если показатель целый.', 'The second term has coefficient $C_m^1=m$. Term $k+1$ is $b^{\\frac{m-k}{' + p + '}-\\frac{k}{' + q + '}}$ — rational when the exponent is an integer.'),
      sol: [same('$C_m^1=m=' + n + '$.'), same('$\\dfrac{' + n + '-k}{' + p + '}-\\dfrac k{' + q + '}\\in\\mathbb Z$, $\\ 0\\le k\\le' + n + '$ — ' + cnt + '.')],
      barem: BAREM,
      selfTest() { let c2 = 0; for (let k = 0; k <= n; k++) { const num = q * (n - k) - p * k, den = p * q; if (num % den === 0) c2++; } return c2 === cnt && comb(n, 1) === n ? true : 'rational2'; }
    };
  }

  const th = (h, p) => ({ h, p });
  C.registerTopic({
    id: 'binomial', n: 18,
    title: L('Binomul lui Newton', 'Бином Ньютона', 'Binomial theorem'),
    max: 8,
    families: [
      { id: 'bn-coeff', lvl: 1, exam: false, gen: famCoeff },
      { id: 'bn-binomcoef', lvl: 2, exam: false, gen: famBinomCoef },
      { id: 'bn-middle', lvl: 2, exam: false, gen: famMiddle },
      { id: 'bn-sum', lvl: 2, exam: false, gen: famSumCoef },
      { id: 'bn-even', lvl: 3, exam: true, gen: famEvenPlaces },
      { id: 'bn-rational', lvl: 3, exam: true, gen: famRational }
    ],
    theory: [
      th(L('1. Formula binomului', '1. Формула бинома', '1. The binomial formula'), L('$(a+b)^n=\\sum_{k=0}^nC_n^ka^{n-k}b^k$; $\\ T_{k+1}=C_n^ka^{n-k}b^k$; $\\ C_n^k=\\dfrac{n!}{k!(n-k)!}$. Dezvoltarea are $n+1$ termeni.', '$(a+b)^n=\\sum_{k=0}^nC_n^ka^{n-k}b^k$; $\\ T_{k+1}=C_n^ka^{n-k}b^k$; $\\ C_n^k=\\dfrac{n!}{k!(n-k)!}$. В разложении $n+1$ членов.', '$(a+b)^n=\\sum_{k=0}^nC_n^ka^{n-k}b^k$; $\\ T_{k+1}=C_n^ka^{n-k}b^k$; $\\ C_n^k=\\dfrac{n!}{k!(n-k)!}$. The expansion has $n+1$ terms.')),
      th(L('2. Termen cu $x^m$', '2. Член с $x^m$', '2. The term with $x^m$'), L('Scrieți exponentul lui $x$ în $T_{k+1}$ ca funcție de $k$ și egalați cu $m$ (pentru termenul liber: $m=0$). Dacă $k$ nu este număr natural $\\le n$, un asemenea termen nu există.', 'Запишите показатель $x$ в $T_{k+1}$ как функцию $k$ и приравняйте к $m$ (для свободного члена $m=0$). Если $k$ не натуральное число $\\le n$, такого члена нет.', 'Write the exponent of $x$ in $T_{k+1}$ as a function of $k$ and set it equal to $m$ (for the constant term $m=0$). If $k$ is not an integer $\\le n$, there is no such term.')),
      th(L('3. Sume și termenul din mijloc', '3. Суммы и средний член', '3. Sums and the middle term'), L('$\\sum C_n^k=2^n$; suma pe locurile pare $=$ suma pe locurile impare $=2^{n-1}$. Termenul din mijloc ($n$ par): $T_{n/2+1}$.', '$\\sum C_n^k=2^n$; сумма на чётных местах $=$ сумме на нечётных $=2^{n-1}$. Средний член ($n$ чётное): $T_{n/2+1}$.', '$\\sum C_n^k=2^n$; the sum over even places $=$ the sum over odd places $=2^{n-1}$. The middle term ($n$ even): $T_{n/2+1}$.')),
      th(L('4. Termeni raționali', '4. Рациональные члены', '4. Rational terms'), L('În $\\left(\\sqrt[p]A+\\sqrt[q]B\\right)^n$ termenul $T_{k+1}$ este rațional dacă $p\\mid n-k$ și $q\\mid k$.', 'В $\\left(\\sqrt[p]A+\\sqrt[q]B\\right)^n$ член $T_{k+1}$ рационален, если $p\\mid n-k$ и $q\\mid k$.', 'In $\\left(\\sqrt[p]A+\\sqrt[q]B\\right)^n$ the term $T_{k+1}$ is rational when $p\\mid n-k$ and $q\\mid k$.')),
      th(L('5. Introducerea răspunsului', '5. Ввод ответа', '5. Typing the answer'), L('Număr: <code>84</code>. Termen: <code>70*x^(-2)</code>, <code>126*x^(1/3)</code>.', 'Число: <code>84</code>. Член: <code>70*x^(-2)</code>, <code>126*x^(1/3)</code>.', 'Number: <code>84</code>. A term: <code>70*x^(-2)</code>, <code>126*x^(1/3)</code>.'))
    ],
    example: {
      src: L('Examen 2025, sesiunea de bază, item 12 (8 p.)', 'Экзамен 2025, основная сессия, задание 12 (8 б.)', 'Exam 2025, main session, item 12 (8 pts)'),
      text: join(L('Suma coeficienților binomiali de pe locurile pare în dezvoltarea puterii binomului $\\left(\\sqrt[3]{x}+\\dfrac{1}{\\sqrt{x}}\\right)^{n}$ este egală cu 256. Aflați coeficientul lui $\\dfrac{1}{x^2}$ în dezvoltare.', 'Сумма биномиальных коэффициентов, стоящих на чётных местах, в разложении степени бинома $\\left(\\sqrt[3]{x}+\\dfrac{1}{\\sqrt{x}}\\right)^{n}$ равна 256. Найдите коэффициент $\\dfrac{1}{x^2}$ в разложении.', 'The sum of the binomial coefficients in even places of $\\left(\\sqrt[3]{x}+\\dfrac{1}{\\sqrt{x}}\\right)^{n}$ is 256. Find the coefficient of $\\dfrac{1}{x^2}$.'), same('')),
      steps: [
        { pts: 2, t: same('$2^{n-1}=256\\Rightarrow n=9$') },
        { pts: 2, t: same('$T_{k+1}=C_9^kx^{\\frac{9-k}{3}-\\frac k2}$') },
        { pts: 1, t: same('$\\dfrac{9-k}3-\\dfrac k2=-2$') },
        { pts: 2, t: same('$k=6$') },
        { pts: 1, t: same('$C_9^6=84$') }
      ],
      answer: '$84$'
    }
  });
})();
