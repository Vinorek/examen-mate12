/* Тема 17. Вероятность: классическое определение, числа из цифр, кости, выборки, перестановки, карточки с буквами,
   независимые события, формула полной вероятности (задание 11, 8 баллов). Ответ каждой задачи проверяется перебором. */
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
  const BAREM = [{ pts: 3, t: L('Numărul cazurilor posibile $n$', 'Число всех возможных исходов $n$', 'The number of possible outcomes $n$') }, { pts: 3, t: L('Numărul cazurilor favorabile $m$', 'Число благоприятных исходов $m$', 'The number of favourable outcomes $m$') }, { pts: 2, t: L('Probabilitatea $p=\\dfrac mn$', 'Вероятность $p=\\dfrac mn$', 'The probability $p=\\dfrac mn$') }];
  const FIND = L('Aflați probabilitatea ca ', 'Найдите вероятность того, что ', 'Find the probability that ');
  const fact = n => (n <= 1 ? 1 : n * fact(n - 1));
  const comb = (n, k) => { if (k < 0 || k > n) return 0; let r = 1; for (let i = 1; i <= k; i++) r = r * (n - k + i) / i; return Math.round(r); };
  const perm = (n, k) => { let r = 1; for (let i = 0; i < k; i++) r *= n - i; return r; };
  const frac = (m, n) => new Fr(m, n);
  const pf = f => '\\dfrac{' + f.n + '}{' + f.d + '}';
  const ruPl = (n, one, few, many) => { const a = n % 100, b = n % 10; return a > 10 && a < 15 ? many : b === 1 ? one : b >= 2 && b <= 4 ? few : many; };
  const sol2 = (n, m, p) => { const nv = String(n).split('=').pop(); return [same('$n=' + n + '$.'), same('$m=' + m + '$.'), same('$p=\\dfrac mn=\\dfrac{' + m + '}{' + nv + '}=' + p.tex() + '$.')]; };
  const HINT = L('Probabilitatea clasică: $p=\\dfrac{\\text{cazuri favorabile}}{\\text{cazuri posibile}}$.', 'Классическая вероятность: $p=\\dfrac{\\text{благоприятные исходы}}{\\text{все исходы}}$.', 'Classical probability: $p=\\dfrac{\\text{favourable}}{\\text{possible}}$.');

  /* ---------- 1. числа из цифр ---------- */
  function enumNumbers(pool, k, rep) {
    const out = [];
    const rec = (cur, used) => {
      if (cur.length === k) { out.push(cur.slice()); return; }
      pool.forEach((d, i) => { if (!rep && used[i]) return; used[i] = true; cur.push(d); rec(cur, used); cur.pop(); used[i] = false; });
    };
    rec([], []);
    return out;
  }
  const POOLS = [[1, 2, 3, 4, 5, 6, 7, 8, 9], [1, 2, 3, 4, 5, 6], [2, 3, 4, 5, 6], [1, 2, 3, 4, 5], [1, 2, 3, 4, 5, 6, 7]];
  function famDigits(r) {
    for (let guard = 0; guard < 100; guard++) {
      const pool = r.pick(POOLS), rep = r.int(0, 1) === 1;
      const k = rep ? r.pick([3, 3, 4].filter(x => Math.pow(pool.length, x) <= 7000)) : r.pick([3, 4, 5].filter(x => x <= pool.length && perm(pool.length, x) <= 3000));
      if (!k) continue;
      const events = rep ? ['sum', 'even', 'distinct', 'div5'] : ['sum', 'even', 'increasing', 'div5'];
      const ev = r.pick(events);
      if (ev === 'div5' && !pool.includes(5)) continue;
      const all = enumNumbers(pool, k, rep);
      let pred, evText, s = null;
      if (ev === 'sum') {
        const sums = {}; all.forEach(a => { const t = a.reduce((x, y) => x + y, 0); sums[t] = (sums[t] || 0) + 1; });
        const cand = Object.keys(sums).map(Number).filter(t => sums[t] >= 2 && sums[t] <= all.length / 3);
        if (!cand.length) continue;
        s = r.pick(cand);
        pred = a => a.reduce((x, y) => x + y, 0) === s;
        evText = L('suma cifrelor numărului format este egală cu ' + s, 'сумма цифр образованного числа равна ' + s, 'the sum of the digits of the number equals ' + s);
      } else if (ev === 'even') { pred = a => a[a.length - 1] % 2 === 0; evText = L('numărul format este par', 'образованное число чётное', 'the number formed is even'); if (!pool.some(d => d % 2 === 0)) continue; }
      else if (ev === 'div5') { pred = a => a[a.length - 1] === 5; evText = L('numărul format se împarte la 5', 'образованное число делится на 5', 'the number formed is divisible by 5'); }
      else if (ev === 'distinct') { pred = a => new Set(a).size === a.length; evText = L('cifrele numărului format nu se repetă', 'цифры образованного числа не повторяются', 'the digits of the number formed are all different'); }
      else { pred = a => a.every((d, i) => i === 0 || d > a[i - 1]); evText = L('cifrele numărului format sunt în ordine strict crescătoare', 'цифры образованного числа расположены в строго возрастающем порядке', 'the digits of the number formed are in strictly increasing order'); }
      const m = all.filter(pred).length;
      if (m === 0 || m === all.length) continue;
      const p = frac(m, all.length);
      const dg = pool.join(', ');
      return {
        sig: 'dg:' + dg + k + rep + ev + s,
        text: join(L('Cu cifrele ' + dg + ' se formează un număr de ' + k + ' cifre (' + (rep ? 'cifrele se pot repeta' : 'cifrele nu se repetă') + '). ', 'С цифрами ' + dg + ' образуют ' + k + '-значное число (' + (rep ? 'цифры могут повторяться' : 'цифры не повторяются') + '). ', 'A ' + k + '-digit number is formed from the digits ' + dg + ' (' + (rep ? 'digits may repeat' : 'no digit repeats') + '). '), FIND, evText, same('.')),
        fields: FIELD(p), hint: HINT,
        sol: sol2(rep ? pool.length + '^{' + k + '}=' + all.length : 'A_{' + pool.length + '}^{' + k + '}=' + all.length, m, p), barem: BAREM,
        selfTest() { const all2 = enumNumbers(pool, k, rep); return all2.length === all.length && all2.filter(pred).length === m && Math.abs(m / all.length - p.num()) < 1e-12 ? true : 'count'; }
      };
    }
    return famDigits(r);
  }

  /* ---------- 2. игральные кости ---------- */
  function famDice(r) {
    const kind = r.pick(['sum', 'product', 'binom']);
    if (kind === 'sum') {
      const d = r.pick([2, 3]), tot = Math.pow(6, d);
      let s; do { s = r.int(d + 1, 6 * d - 1); } while (false);
      let m = 0; const rec = (i, acc) => { if (i === d) { if (acc === s) m++; return; } for (let v = 1; v <= 6; v++) rec(i + 1, acc + v); }; rec(0, 0);
      const p = frac(m, tot);
      return { sig: 'ds:' + d + s, text: join(L('Se aruncă simultan ' + d + ' zaruri. ', 'Одновременно подбрасывают ' + d + ' игральные кости. ', d + ' dice are rolled at once. '), FIND, L('suma punctelor este ' + s, 'сумма выпавших очков равна ' + s, 'the sum of the points is ' + s), same('.')), fields: FIELD(p), hint: HINT, sol: sol2('6^{' + d + '}=' + tot, m, p), barem: BAREM, selfTest() { let c = 0; for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) for (let e = 1; e <= (d === 3 ? 6 : 1); e++) if (a + b + (d === 3 ? e : 0) === s) c++; return c === m ? true : 'sum'; } };
    }
    if (kind === 'product') {
      const d = r.pick([3, 4]), tot = Math.pow(6, d);
      const prods = {}; const rec = (i, acc) => { if (i === d) { prods[acc] = (prods[acc] || 0) + 1; return; } for (let v = 1; v <= 6; v++) rec(i + 1, acc * v); }; rec(0, 1);
      const cand = Object.keys(prods).map(Number).filter(x => prods[x] >= 3 && prods[x] <= tot / 6);
      const pr = r.pick(cand), m = prods[pr], p = frac(m, tot);
      return { sig: 'dp:' + d + pr, text: join(L('Se aruncă simultan ' + d + ' zaruri. ', 'Подбрасывают одновременно ' + d + ' игральные кости. ', d + ' dice are rolled at once. '), FIND, L('produsul punctelor este ' + pr, 'произведение выпавших очков равно ' + pr, 'the product of the points is ' + pr), same('.')), fields: FIELD(p), hint: HINT, sol: sol2('6^{' + d + '}=' + tot, m, p), barem: BAREM, selfTest() { let c = 0; const rr = (i, acc) => { if (i === d) { if (acc === pr) c++; return; } for (let v = 1; v <= 6; v++) rr(i + 1, acc * v); }; rr(0, 1); return c === m ? true : 'product'; } };
    }
    const n = r.pick([4, 5]), k = r.int(1, n - 1), div = r.pick([3, 2]);
    const pr = div === 3 ? new Fr(1, 3) : new Fr(1, 2);
    const p = new Fr(comb(n, k)).mul(pr.n === 1 && pr.d === 3 ? new Fr(Math.pow(1, k) * Math.pow(2, n - k), Math.pow(3, n)) : new Fr(1, Math.pow(2, n)));
    return {
      sig: 'db:' + n + k + div,
      text: join(L('Zarul se aruncă de ' + n + ' ori. ', 'Игральную кость бросают ' + n + ' раз. ', 'A die is rolled ' + n + ' times. '), FIND, L('doar la ' + k + (k === 1 ? ' aruncare' : ' aruncări') + ' numărul de puncte se împarte la ' + div, 'только при ' + k + ' подбрасываниях число выпавших очков делится на ' + div, 'the number of points is divisible by ' + div + ' in exactly ' + k + ' of the throws'), same('.')),
      fields: FIELD(p), hint: L('Aruncările sunt independente: $p=C_n^kp_1^k(1-p_1)^{n-k}$, $p_1=\\frac{' + (div === 3 ? 2 : 3) + '}{6}$.', 'Броски независимы: $p=C_n^kp_1^k(1-p_1)^{n-k}$, где $p_1=\\frac{' + (div === 3 ? 2 : 3) + '}{6}$.', 'The throws are independent: $p=C_n^kp_1^k(1-p_1)^{n-k}$, with $p_1=\\frac{' + (div === 3 ? 2 : 3) + '}{6}$.'),
      sol: [same('$p_1=' + pr.tex() + '$ (' + (div === 3 ? '3, 6' : '2, 4, 6') + ').'), same('$p=C_{' + n + '}^{' + k + '}\\cdot\\left(' + pr.tex() + '\\right)^{' + k + '}\\left(' + new Fr(1).sub(pr).tex() + '\\right)^{' + (n - k) + '}=' + p.tex() + '$.')], barem: BAREM,
      selfTest() { let m = 0; const tot = Math.pow(6, n); for (let code = 0; code < tot; code++) { let c = code, cnt = 0; for (let i = 0; i < n; i++) { const v = (c % 6) + 1; c = Math.floor(c / 6); if (v % div === 0) cnt++; } if (cnt === k) m++; } return Math.abs(m / tot - p.num()) < 1e-12 ? true : 'binom ' + m + '/' + tot; }
    };
  }

  /* ---------- 3. выбор команды из групп ---------- */
  function famTeam(r) {
    for (;;) {
      const g = [r.int(2, 6), r.int(2, 6), r.int(2, 7)], N = g[0] + g[1] + g[2], t = r.int(3, Math.min(8, N - 2));
      const ev = r.pick(['each', 'none3', 'only3']);
      // формулы
      let m;
      if (ev === 'each') { m = 0; for (let a = 1; a <= g[0]; a++) for (let b = 1; b <= g[1]; b++) { const c = t - a - b; if (c >= 1 && c <= g[2]) m += comb(g[0], a) * comb(g[1], b) * comb(g[2], c); } }
      else if (ev === 'none3') m = comb(g[0] + g[1], t);
      else m = comb(g[2], t) > 0 ? comb(g[2], t) : 0;
      const n = comb(N, t);
      if (m === 0 || m === n || n > 20000) continue;
      const p = frac(m, n);
      const names = [['din lice', 'из лицея', 'from the lyceum'], ['din colegiu', 'из колледжа', 'from the college'], ['din universitate', 'из университета', 'from the university']];
      const evText = ev === 'each' ? L('în echipă sunt cel puțin câte un voluntar din fiecare instituție', 'в команде есть хотя бы по одному волонтёру из каждого учебного заведения', 'the team has at least one volunteer from each institution') : ev === 'none3' ? L('în echipă nu sunt voluntari din universitate', 'в команде нет волонтёров из университета', 'the team has no volunteers from the university') : L('toți membrii echipei sunt din universitate', 'все члены команды из университета', 'all team members are from the university');
      return {
        sig: 'tm:' + g.join(',') + t + ev,
        text: join(L('La un eveniment participă ' + g[0] + ' voluntari din lice, ' + g[1] + ' din colegiu și ' + g[2] + ' din universitate. Se formează aleatoriu o echipă de ' + t + ' voluntari. ', 'В одном мероприятии участвуют ' + g[0] + ' ' + ruPl(g[0], 'волонтёр', 'волонтёра', 'волонтёров') + ' из лицея, ' + g[1] + ' из колледжа и ' + g[2] + ' из университета. Случайным образом формируется команда из ' + t + ' волонтёров. ', g[0] + ' volunteers from the lyceum, ' + g[1] + ' from the college and ' + g[2] + ' from the university take part. A team of ' + t + ' volunteers is chosen at random. '), FIND, evText, same('.')),
        fields: FIELD(p), hint: HINT, sol: sol2('C_{' + N + '}^{' + t + '}=' + n, m, p), barem: BAREM,
        selfTest() { // перебор всех сочетаний
          const lab = []; g.forEach((cnt, gi) => { for (let i = 0; i < cnt; i++) lab.push(gi); });
          let total = 0, good = 0; const pick = [];
          const rec = (start) => { if (pick.length === t) { total++; const c = [0, 0, 0]; pick.forEach(i => c[lab[i]]++); if (ev === 'each' ? c.every(x => x > 0) : ev === 'none3' ? c[2] === 0 : c[2] === t) good++; return; } for (let i = start; i < lab.length; i++) { pick.push(i); rec(i + 1); pick.pop(); } };
          rec(0); return total === n && good === m ? true : 'combos ' + good + '/' + total + ' vs ' + m + '/' + n;
        }
      };
    }
  }

  /* ---------- 4. перестановки: участники пересекают финиш ---------- */
  function famOrder(r) {
    const n = r.int(4, 7), ev = r.pick(['adjacent', 'between', 'firstlast']);
    let m, tot = fact(n), evText;
    const bet = r.int(1, Math.min(3, n - 2));
    if (ev === 'adjacent') { m = 2 * fact(n - 1); evText = L('Ana și Maria termină una după alta (consecutiv)', 'Анна и Мария пересекут финиш одна сразу за другой', 'Ana and Maria finish one right after the other'); }
    else if (ev === 'between') { m = 2 * (n - bet - 1) * fact(n - 2); evText = L('între Ana și Maria termină exact ' + bet + (bet === 1 ? ' copil' : ' copii'), 'между Анной и Марией финишируют ровно ' + bet + ' ' + (bet === 1 ? 'ребёнок' : 'ребёнка'), 'exactly ' + bet + ' ' + (bet === 1 ? 'child finishes' : 'children finish') + ' between Ana and Maria'); }
    else { m = fact(n - 2); evText = L('Ana termină prima, iar Maria — ultima', 'Анна финиширует первой, а Мария — последней', 'Ana finishes first and Maria last'); }
    const p = frac(m, tot);
    return {
      sig: 'od:' + n + ev + (ev === 'between' ? bet : ''),
      text: join(L('Șapte copii'.replace('Șapte', String(n)) + ', printre care Ana și Maria, participă la un maraton și trec linia de sosire în momente diferite. ', n + ' ' + ruPl(n, 'ребёнок', 'ребёнка', 'детей') + ', среди которых Анна и Мария, участвуют в марафоне. Дети пересекают финишную прямую в разные моменты времени. ', n + ' children, including Ana and Maria, run a marathon and cross the finish line at different times. '), FIND, evText, same('.')),
      fields: FIELD(p), hint: HINT, sol: sol2(n + '!=' + tot, m, p), barem: BAREM,
      selfTest() {
        const arr = Array.from({ length: n }, (_, i) => i); let total = 0, good = 0;
        const rec = (cur, used) => { if (cur.length === n) { total++; const a = cur.indexOf(0), b = cur.indexOf(1), d = Math.abs(a - b); if (ev === 'adjacent' ? d === 1 : ev === 'between' ? d === bet + 1 : (a === 0 && b === n - 1)) good++; return; } arr.forEach(x => { if (used[x]) return; used[x] = true; cur.push(x); rec(cur, used); cur.pop(); used[x] = false; }); };
        rec([], []); return total === tot && good === m ? true : 'perm ' + good + '/' + total + ' vs ' + m;
      }
    };
  }

  /* ---------- 5. карточки с буквами ---------- */
  const WORDS = ['APOLLO', 'ALFABET', 'PROBLEMA', 'MATEMATICA', 'BANANA', 'MISSISSIPPI', 'LICEU'];
  function famLetters(r) {
    for (let g = 0; g < 100; g++) {
      const w = r.pick(['APOLLO', 'BANANA', 'ANANAS', 'MALAMA', 'LOLLOP', 'KOKOS']);
      const cards = w.split(''), k = r.pick([3, 4]);
      // случайный целевой набор букв из карточек
      const idx = Array.from({ length: cards.length }, (_, i) => i).sort(() => r.next() - 0.5).slice(0, k);
      const target = idx.map(i => cards[i]).join('');
      let total = 0, good = 0; const used = [];
      const rec = (cur) => { if (cur.length === k) { total++; if (cur.map(i => cards[i]).join('') === target) good++; return; } cards.forEach((c, i) => { if (used[i]) return; used[i] = true; cur.push(i); rec(cur); cur.pop(); used[i] = false; }); };
      rec([]);
      if (good === 0 || good === total) continue;
      const p = frac(good, total);
      return {
        sig: 'lt:' + w + target,
        text: join(L('Pe ' + cards.length + ' cartonașe identice sunt scrise literele ' + cards.join(', ') + ', câte o literă pe cartonaș. Se extrag succesiv ' + k + ' cartonașe (fără întoarcere) și se așază în ordinea extragerii. ', 'На ' + cards.length + ' одинаковых карточках написаны буквы ' + cards.join(', ') + ', по одной букве на каждой карточке. Последовательно извлекаются ' + k + ' карточки и выкладываются в порядке извлечения. ', cards.length + ' identical cards carry the letters ' + cards.join(', ') + ', one per card. ' + k + ' cards are drawn one after another (without replacement) and laid out in the order drawn. '), FIND, L('se obține cuvântul „' + target + '”', 'получится слово «' + target + '»', 'the word “' + target + '” is obtained'), same('.')),
        fields: FIELD(p), hint: HINT, sol: sol2('A_{' + cards.length + '}^{' + k + '}=' + total, good, p), barem: BAREM,
        selfTest() { let t2 = 0, g2 = 0; const u2 = []; const rr = (cur) => { if (cur.length === k) { t2++; if (cur.map(i => cards[i]).join('') === target) g2++; return; } cards.forEach((c, i) => { if (u2[i]) return; u2[i] = true; cur.push(i); rr(cur); cur.pop(); u2[i] = false; }); }; rr([]); return t2 === perm(cards.length, k) && g2 === good ? true : 'letters'; }
      };
    }
    return famDigits(r);
  }

  /* ---------- 6. успех команды: «хотя бы двое из трёх» ---------- */
  const PROBS = [new Fr(1, 2), new Fr(2, 3), new Fr(3, 4), new Fr(1, 3), new Fr(4, 5), new Fr(3, 5), new Fr(1, 4)];
  function famAtLeast(r) {
    const ps = [r.pick(PROBS), r.pick(PROBS), r.pick(PROBS)], need = r.pick([1, 2]);
    let p = new Fr(0);
    for (let mask = 0; mask < 8; mask++) { let pr = new Fr(1), c = 0; for (let i = 0; i < 3; i++) { if (mask & (1 << i)) { pr = pr.mul(ps[i]); c++; } else pr = pr.mul(new Fr(1).sub(ps[i])); } if (c >= need) p = p.add(pr); }
    if (p.eq(1) || p.n === 0) return famAtLeast(r);
    return {
      sig: 'al:' + ps.map(x => x.txt()).join(',') + need,
      text: join(L('O echipă de trei sportivi trece în etapa următoare dacă cel puțin ' + need + ' membri ai echipei îndeplinesc normativul. Probabilitățile de reușită ale sportivilor sunt ' + ps.map(x => x.txt()).join(', ') + '. ', 'Спортивная команда из трёх спортсменов допущена в следующий этап, если по крайней мере ' + need + ' ' + (need === 1 ? 'член команды сдаёт' : 'члена команды сдают') + ' нормативы. Вероятности сдать норматив у спортсменов: ' + ps.map(x => x.txt()).join(', ') + '. ', 'A team of three athletes advances if at least ' + need + ' of them pass the standard. Their success probabilities are ' + ps.map(x => x.txt()).join(', ') + '. '), FIND, L('echipa trece în etapa următoare', 'команда допущена в следующий этап', 'the team advances'), same('.')),
      fields: FIELD(p),
      hint: L('Evenimentele sunt independente; sumați probabilitățile cazurilor favorabile (sau folosiți evenimentul contrar).', 'События независимы; сложите вероятности благоприятных случаев (или используйте противоположное событие).', 'The events are independent; add the probabilities of the favourable cases (or use the complement).'),
      sol: [L('Cazuri favorabile — combinații de reușite/eșecuri; pentru fiecare înmulțim probabilitățile.', 'Благоприятные случаи — комбинации успехов и неудач; для каждой перемножаем вероятности.', 'The favourable cases are combinations of successes and failures; multiply the probabilities in each.'), same('$p=' + p.tex() + '$.')], barem: BAREM,
      selfTest() { let s = 0; for (let mask = 0; mask < 8; mask++) { let pr = 1, c = 0; for (let i = 0; i < 3; i++) { if (mask & (1 << i)) { pr *= ps[i].num(); c++; } else pr *= 1 - ps[i].num(); } if (c >= need) s += pr; } return Math.abs(s - p.num()) < 1e-12 ? true : 'prob'; }
    };
  }

  /* ---------- 7. перекладывание: формула полной вероятности ---------- */
  function famTransfer(r) {
    const a = r.int(1, 6), b = r.int(1, 6), c = r.int(1, 6), d = r.int(1, 6);
    const p = new Fr(a, a + b).mul(new Fr(c + 1, c + d + 1)).add(new Fr(b, a + b).mul(new Fr(c, c + d + 1)));
    return {
      sig: 'tr:' + [a, b, c, d].join(','),
      text: join(L('Într-o cutie sunt ' + a + ' bomboane cu lămâie și ' + b + ' cu vanilie; în altă cutie — ' + c + ' cu lămâie și ' + d + ' cu vanilie. Din prima cutie se alege aleatoriu o bomboană și se trece în a doua cutie, apoi din a doua se alege aleatoriu o bomboană. ', 'В одной коробке ' + a + ' ' + ruPl(a, 'шоколадка', 'шоколадки', 'шоколадок') + ' с лимонной начинкой и ' + b + ' с ванильной, в другой — ' + c + ' с лимонной и ' + d + ' с ванильной. Из первой коробки случайно берут шоколадку и перекладывают во вторую, затем из второй случайно берут одну шоколадку. ', 'One box has ' + a + ' lemon and ' + b + ' vanilla chocolates; another has ' + c + ' lemon and ' + d + ' vanilla. A random chocolate from the first box is moved to the second box, then a random chocolate is taken from the second box. '), FIND, L('bomboana aleasă este cu lămâie', 'выбранная шоколадка с лимонной начинкой', 'the chocolate taken is lemon'), same('.')),
      fields: FIELD(p),
      hint: L('Formula probabilității totale: considerați două ipoteze — s-a transferat o bomboană cu lămâie / cu vanilie.', 'Формула полной вероятности: две гипотезы — переложили лимонную / ванильную.', 'Total probability: two hypotheses — a lemon / a vanilla chocolate was moved.'),
      sol: [same('$P(H_1)=\\dfrac{' + a + '}{' + (a + b) + '},\\ P(H_2)=\\dfrac{' + b + '}{' + (a + b) + '}$.'), same('$p=\\dfrac{' + a + '}{' + (a + b) + '}\\cdot\\dfrac{' + (c + 1) + '}{' + (c + d + 1) + '}+\\dfrac{' + b + '}{' + (a + b) + '}\\cdot\\dfrac{' + c + '}{' + (c + d + 1) + '}=' + p.tex() + '$.')],
      barem: [{ pts: 2, t: L('Ipotezele', 'Гипотезы', 'The hypotheses') }, { pts: 3, t: L('Probabilitățile condiționate', 'Условные вероятности', 'The conditional probabilities') }, { pts: 3, t: L('Formula probabilității totale', 'Формула полной вероятности', 'The total probability formula') }],
      selfTest() { // дерево исходов (перебор по конкретным шоколадкам)
        const A = [...Array(a).fill(1), ...Array(b).fill(0)];
        let num = 0, den = 0;
        A.forEach(mv => { const B = [...Array(c).fill(1), ...Array(d).fill(0), mv]; B.forEach(x => { den++; if (x === 1) num++; }); });
        return Math.abs(num / den - p.num()) < 1e-12 ? true : 'tree ' + num + '/' + den;
      }
    };
  }

  /* ---------- 8. три точки на двух параллельных прямых: образуют треугольник ---------- */
  function famPoints(r) {
    const a = r.int(3, 6), b = r.int(3, 7), ev = r.pick(['triangle', 'collinear']);
    const tot = comb(a + b, 3), col = comb(a, 3) + comb(b, 3), m = ev === 'triangle' ? tot - col : col;
    const p = frac(m, tot);
    return {
      sig: 'pt:' + a + b + ev,
      text: join(L('Sunt date două drepte paralele. Pe una sunt fixate ' + a + ' puncte, pe cealaltă — ' + b + ' puncte. Se aleg aleatoriu 3 dintre punctele fixate. ', 'Даны две параллельные прямые. На одной прямой фиксированы ' + a + ' ' + ruPl(a, 'точка', 'точки', 'точек') + ', а на другой — ' + b + ' ' + ruPl(b, 'точка', 'точки', 'точек') + '. Произвольным образом выбирают 3 из фиксированных точек. ', 'Two parallel lines are given. ' + a + ' points are fixed on one line and ' + b + ' on the other. 3 of the fixed points are chosen at random. '), FIND, ev === 'triangle' ? L('punctele alese sunt vârfurile unui triunghi', 'выбранные точки являются вершинами треугольника', 'the chosen points are the vertices of a triangle') : L('punctele alese sunt coliniare', 'выбранные точки лежат на одной прямой', 'the chosen points are collinear'), same('.')),
      fields: FIELD(p), hint: HINT,
      sol: [same('$n=C_{' + (a + b) + '}^3=' + tot + '$.'), same('$' + (ev === 'triangle' ? 'm=' + tot + '-(C_{' + a + '}^3+C_{' + b + '}^3)' : 'm=C_{' + a + '}^3+C_{' + b + '}^3') + '=' + m + '$.'), same('$p=' + p.tex() + '$.')], barem: BAREM,
      selfTest() { const pts = []; for (let i = 0; i < a; i++) pts.push([i, 0]); for (let i = 0; i < b; i++) pts.push([i + 0.5, 1]); let t = 0, g = 0; for (let i = 0; i < pts.length; i++) for (let j = i + 1; j < pts.length; j++) for (let k = j + 1; k < pts.length; k++) { t++; const cr = (pts[j][0] - pts[i][0]) * (pts[k][1] - pts[i][1]) - (pts[j][1] - pts[i][1]) * (pts[k][0] - pts[i][0]); const tri = Math.abs(cr) > 1e-9; if (ev === 'triangle' ? tri : !tri) g++; } return t === tot && g === m ? true : 'geometry ' + g + '/' + t; }
    };
  }

  const th = (h, p) => ({ h, p });
  C.registerTopic({
    id: 'probability', n: 17,
    title: L('Probabilități', 'Вероятность', 'Probability'),
    max: 8,
    families: [
      { id: 'pb-digits', lvl: 1, exam: false, gen: famDigits },
      { id: 'pb-order', lvl: 1, exam: false, gen: famOrder },
      { id: 'pb-dice', lvl: 2, exam: false, gen: famDice },
      { id: 'pb-team', lvl: 2, exam: false, gen: famTeam },
      { id: 'pb-letters', lvl: 2, exam: false, gen: famLetters },
      { id: 'pb-atleast', lvl: 3, exam: true, gen: famAtLeast },
      { id: 'pb-transfer', lvl: 3, exam: true, gen: famTransfer },
      { id: 'pb-points', lvl: 3, exam: true, gen: famPoints }
    ],
    theory: [
      th(L('1. Definiția clasică', '1. Классическое определение', '1. Classical definition'), L('$p=\\dfrac mn$: $n$ — numărul tuturor rezultatelor egal posibile, $m$ — al celor favorabile. Mai întâi numărați $n$, apoi $m$.', '$p=\\dfrac mn$: $n$ — число всех равновозможных исходов, $m$ — благоприятных. Сначала найдите $n$, потом $m$.', '$p=\\dfrac mn$: $n$ is the number of equally likely outcomes, $m$ the favourable ones. Count $n$ first, then $m$.')),
      th(L('2. Formule de numărare', '2. Формулы подсчёта', '2. Counting formulas'), L('$P_n=n!$, $\\ A_n^k=\\dfrac{n!}{(n-k)!}$, $\\ C_n^k=\\dfrac{n!}{k!(n-k)!}$. Cu repetiții: $n^k$. Zaruri: $6^d$ rezultate.', '$P_n=n!$, $\\ A_n^k=\\dfrac{n!}{(n-k)!}$, $\\ C_n^k=\\dfrac{n!}{k!(n-k)!}$. С повторениями: $n^k$. Кости: $6^d$ исходов.', '$P_n=n!$, $\\ A_n^k=\\dfrac{n!}{(n-k)!}$, $\\ C_n^k=\\dfrac{n!}{k!(n-k)!}$. With repetition: $n^k$. Dice: $6^d$ outcomes.')),
      th(L('3. Evenimente independente', '3. Независимые события', '3. Independent events'), L('$P(A\\cap B)=P(A)P(B)$; contrar: $P(\\bar A)=1-P(A)$; „cel puțin unul” $=1-P(\\text{niciunul})$. Repetări: $P_n(k)=C_n^kp^kq^{n-k}$.', '$P(A\\cap B)=P(A)P(B)$; противоположное: $P(\\bar A)=1-P(A)$; «хотя бы один» $=1-P(\\text{ни одного})$. Повторные испытания: $P_n(k)=C_n^kp^kq^{n-k}$.', '$P(A\\cap B)=P(A)P(B)$; complement: $P(\\bar A)=1-P(A)$; “at least one” $=1-P(\\text{none})$. Repeated trials: $P_n(k)=C_n^kp^kq^{n-k}$.')),
      th(L('4. Probabilitatea totală', '4. Полная вероятность', '4. Total probability'), L('$P(A)=\\sum P(H_i)P(A\\mid H_i)$ pentru ipoteze $H_i$ care formează un sistem complet.', '$P(A)=\\sum P(H_i)P(A\\mid H_i)$ для гипотез $H_i$, образующих полную группу.', '$P(A)=\\sum P(H_i)P(A\\mid H_i)$ for hypotheses $H_i$ forming a complete system.')),
      th(L('5. Introducerea răspunsului', '5. Ввод ответа', '5. Typing the answer'), L('Fracție ireductibilă: <code>2/243</code>, <code>6/7</code>.', 'Несократимая дробь: <code>2/243</code>, <code>6/7</code>.', 'An irreducible fraction: <code>2/243</code>, <code>6/7</code>.'))
    ],
    example: {
      src: L('Examen 2025, sesiunea de bază, item 11 (8 p.)', 'Экзамен 2025, основная сессия, задание 11 (8 б.)', 'Exam 2025, main session, item 11 (8 pts)'),
      text: join(L('Cu cifrele 1, 2, 3, 4, 5, 6, 7, 8, 9 se formează un număr de trei cifre. Aflați probabilitatea ca suma cifrelor numărului format să fie egală cu 5.', 'С цифрами 1, 2, 3, 4, 5, 6, 7, 8, 9 образуют трёхзначное число. Найдите вероятность, что сумма цифр образованного числа равна 5.', 'A three-digit number is formed from the digits 1–9. Find the probability that the sum of its digits is 5.'), same('')),
      steps: [
        { pts: 3, t: same('$n=9^3=729$') },
        { pts: 3, t: same('$m=6$: $(1,1,3),(1,3,1),(3,1,1),(1,2,2),(2,1,2),(2,2,1)$') },
        { pts: 2, t: same('$p=\\dfrac{6}{729}=\\dfrac{2}{243}$') }
      ],
      answer: '$p=\\dfrac2{243}$'
    }
  });
})();
