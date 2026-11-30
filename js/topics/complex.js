/* Тема 2. Комплексные числа (задания 2, 3 и 4 экзамена: сопряжённое, модуль, уравнения в ℂ, определитель, параметры). */
(function () {
  'use strict';
  const isNode = typeof module !== 'undefined' && module.exports;
  const C = isNode ? require('../core.js') : window.Core;
  if (isNode) require('../gen.js');
  const { Fr, Cx, L } = C;
  const { same, join } = C.gen;

  const Z = (a, b) => new Cx(a, b);
  const I = Z(0, 1);
  /* Z в скобках, если есть и вещественная, и мнимая части */
  const par = z => (z.re.n !== 0 && z.im.n !== 0 ? '(' + z.tex() + ')' : z.tex());
  const parT = z => (z.re.n !== 0 && z.im.n !== 0 ? '(' + z.txt() + ')' : z.txt());
  const pf = z => '(' + z.tex() + ')';
  /* коэффициент перед переменной: 1 -> '', -1 -> '-', действительное -> число, комплексное -> (a+bi) */
  const coefTex = z => (z.im.n === 0 ? (z.re.eq(1) ? '' : z.re.eq(-1) ? '-' : z.re.tex()) : z.re.n === 0 ? (z.im.eq(1) ? 'i' : z.im.eq(-1) ? '-i' : z.im.tex() + 'i') : '(' + z.tex() + ')');
  const joinTerms = arr => arr.filter(t => t !== '').map((t, i) => (i === 0 ? t : t[0] === '-' ? t : '+' + t)).join('');
  const ipow = n => I.pow(n);
  const withK = (k, n) => { const v = Z(k, 0).mul(ipow(n)); return { z: v, tex: (k === 1 ? '' : k === -1 ? '-' : String(k)) + 'i^{' + n + '}', txt: (k === 1 ? '' : k === -1 ? '-' : String(k) + '*') + 'i^' + n, k }; };
  const signed = (t, tx, neg) => ({ tex: (neg ? '-' : '+') + t, txt: (neg ? '-' : '+') + tx });
  /* вычислить текстовую запись (парсером ученика) с подстановкой значений */
  const evalTxt = (txt, subs) => {
    let s = txt;
    Object.keys(subs).forEach(k => { s = s.split('<' + k + '>').join('(' + subs[k] + ')'); });
    return C.parseCplx(s);
  };
  const close = (a, b) => Math.abs(a[0] - b[0]) < 1e-9 && Math.abs(a[1] - b[1]) < 1e-9;
  const rad = n => {
    let s = 1, m = n;
    for (let k = 2; k * k <= m; k++) while (m % (k * k) === 0) { m /= k * k; s *= k; }
    if (m === 1) return new Fr(s);
    return new C.R(s * Math.sqrt(m), (s > 1 ? s : '') + '\\sqrt{' + m + '}', (s > 1 ? s : '') + '√' + m);
  };
  const smallG = (r, lim, nz) => { for (;;) { const z = Z(r.int(-lim, lim), r.int(-lim, lim)); if (!nz || (z.re.n !== 0 || z.im.n !== 0)) return z; } };
  const ZLBL = 'z =';
  const ICOND = L('unde $i^2=-1$', 'где $i^2=-1$', 'where $i^2=-1$');
  const bar = '\\bar{z}';

  /* ---------- 1. значение выражения: сопряжённое, модуль, Re, Im ---------- */
  function exprForm(r, intOnly) {
    const kind = r.pick(['prod', 'prod', 'sq', 'quot', 'pow']);
    let z, tex, txt;
    if (kind === 'prod') {
      const a = smallG(r, 3, true), b = smallG(r, 3, true), w = withK(r.nz(-4, 4), r.int(2, 7)), neg = r.int(0, 1);
      z = a.mul(b); tex = pf(a) + pf(b); txt = parT(a) + '*' + parT(b);
      if (r.int(0, 2)) { const s = signed(w.tex, w.txt, false); z = z.add(w.z); tex += (w.k < 0 ? w.tex : '+' + w.tex); txt += (w.k < 0 ? w.txt : '+' + w.txt); void neg; void s; }
    } else if (kind === 'sq') {
      const a = smallG(r, 3, true), k = r.nz(-9, 9);
      z = a.mul(a).add(Z(0, k)); tex = pf(a) + '^{2}' + (k < 0 ? '-' : '+') + Math.abs(k) + 'i'; txt = '(' + a.txt() + ')^2' + (k < 0 ? '-' : '+') + Math.abs(k) + 'i';
    } else if (kind === 'quot') {
      const z0 = smallG(r, 3, false), d = smallG(r, 3, true);
      if (z0.re.n === 0 && z0.im.n === 0) return exprForm(r, intOnly);
      const nmr = z0.mul(d);
      z = z0; tex = '\\frac{' + nmr.tex() + '}{' + d.tex() + '}'; txt = '(' + nmr.txt() + ')/(' + d.txt() + ')';
      if (r.int(0, 1)) { const w = withK(r.nz(-3, 3), r.int(2, 5)); z = z.add(w.z); tex += (w.k < 0 ? w.tex : '+' + w.tex); txt += (w.k < 0 ? w.txt : '+' + w.txt); }
    } else {
      const base = r.pick([Z(1, 1), Z(1, -1), Z(2, 1), Z(1, 2), Z(0, 1)]), n = r.int(2, 6);
      z = base.pow(n); tex = pf(base) + '^{' + n + '}'; txt = '(' + base.txt() + ')^' + n;
    }
    return { z, tex, txt };
  }
  const ASK = {
    conj: { t: L('Aflați conjugatul numărului complex', 'Найдите комплексно-сопряжённое число к числу', 'Find the complex conjugate of the number') },
    mod: { t: L('Aflați modulul numărului complex', 'Найдите модуль комплексного числа', 'Find the modulus of the complex number') },
    re: { t: L('Aflați partea reală a numărului complex', 'Найдите действительную часть комплексного числа', 'Find the real part of the complex number') },
    im: { t: L('Aflați partea imaginară a numărului complex', 'Найдите мнимую часть комплексного числа', 'Find the imaginary part of the complex number') }
  };
  function famValue(r, kinds) {
    const ex = exprForm(r);
    const ask = r.pick(kinds);
    let ans, type = 'num', solLast;
    if (ask === 'conj') { ans = ex.z.conj(); type = 'cplx'; solLast = L('Conjugatul: $\\bar z=' + ans.tex() + '$.', 'Сопряжённое: $\\bar z=' + ans.tex() + '$.', 'Conjugate: $\\bar z=' + ans.tex() + '$.'); }
    else if (ask === 'mod') { ans = rad(ex.z.abs2().num()); solLast = same('$|z|=\\sqrt{(' + ex.z.re.tex() + ')^2+(' + ex.z.im.tex() + ')^2}=\\sqrt{' + ex.z.abs2().tex() + '}=' + ans.tex() + '$.'); }
    else if (ask === 're') { ans = ex.z.re; solLast = same('$\\operatorname{Re}z=' + ans.tex() + '$.'); }
    else { ans = ex.z.im; solLast = same('$\\operatorname{Im}z=' + ans.tex() + '$.'); }
    const nz = ex.z.tex();
    return {
      sig: ask + ':' + ex.tex,
      text: join(ASK[ask].t, same(' $z=' + ex.tex + '$, '), ICOND, same('.')),
      fields: [{ label: type === 'cplx' ? ZLBL.replace('z', '\\bar z') : L('Răspuns:', 'Ответ:', 'Answer:'), type, ans }],
      hint: L('Efectuați mai întâi operațiile și aduceți $z$ la forma $a+bi$.', 'Сначала выполните действия и приведите $z$ к виду $a+bi$.', 'First carry out the operations and bring $z$ to the form $a+bi$.'),
      sol: [L('Calculăm: $z=' + nz + '$ (folosim $i^2=-1$, $i^3=-i$, $i^4=1$).', 'Вычисляем: $z=' + nz + '$ (используем $i^2=-1$, $i^3=-i$, $i^4=1$).', 'Compute: $z=' + nz + '$ (use $i^2=-1$, $i^3=-i$, $i^4=1$).'), solLast],
      barem: [{ pts: 3, t: L('Aducerea la forma algebrică', 'Приведение к алгебраической форме', 'Bringing to algebraic form') }, { pts: 2, t: L('Cerința problemei și răspunsul', 'Требуемое по условию и ответ', 'The required quantity and answer') }],
      selfTest() {
        const v = evalTxt(ex.txt, {});
        if (!close(v, ex.z.nums())) return 'expr ' + v + ' vs ' + ex.z.nums();
        const vt = evalTxt(C.gen.texToTxt(ex.tex), {});
        if (!close(vt, ex.z.nums())) return 'TeX ' + ex.tex + ' evaluates to ' + vt + ' vs ' + ex.z.nums();
        const a = ask === 'conj' ? v.map((q, i) => (i ? -q : q)) : null;
        if (ask === 'conj' && !close(a, C.cOf(ans))) return 'conj';
        if (ask === 'mod' && Math.abs(Math.hypot(v[0], v[1]) - C.aNum(ans)) > 1e-9) return 'mod';
        if (ask === 're' && Math.abs(v[0] - C.aNum(ans)) > 1e-9) return 're';
        if (ask === 'im' && Math.abs(v[1] - C.aNum(ans)) > 1e-9) return 'im';
        return true;
      }
    };
  }

  /* ---------- 2. линейное уравнение α z + β = γ ---------- */
  function famLinear(r) {
    const z0 = smallG(r, 4, false), al = smallG(r, 3, true), be = r.int(0, 2) ? smallG(r, 3, false) : Z(0, 0);
    const ga = al.mul(z0).add(be);
    const lhs = joinTerms([coefTex(al) + 'z', be.re.n === 0 && be.im.n === 0 ? '' : be.tex()]);
    const lhsT = parT(al) + '*<z>' + (be.re.n === 0 && be.im.n === 0 ? '' : '+' + parT(be));
    return {
      sig: 'lin:' + lhs + ga.tex(),
      text: join(C.L('Rezolvați în $\\mathbb{C}$ ecuația ', 'Решите на множестве $\\mathbb{C}$ уравнение ', 'Solve over $\\mathbb{C}$ the equation '), same('$' + lhs + '=' + ga.tex() + '$, '), ICOND, same('.')),
      fields: [{ label: ZLBL, type: 'cplx', ans: z0 }],
      hint: L('Exprimați $z$ și amplificați fracția cu conjugatul numitorului.', 'Выразите $z$ и умножьте числитель и знаменатель на число, сопряжённое знаменателю.', 'Express $z$ and multiply numerator and denominator by the conjugate of the denominator.'),
      sol: [
        same('$z=\\dfrac{' + ga.sub(be).tex() + '}{' + al.tex() + '}$.'),
        L('Amplificăm cu conjugatul: $z=\\dfrac{(' + ga.sub(be).tex() + ')(' + al.conj().tex() + ')}{' + al.abs2().tex() + '}=' + z0.tex() + '$.', 'Домножаем на сопряжённое: $z=\\dfrac{(' + ga.sub(be).tex() + ')(' + al.conj().tex() + ')}{' + al.abs2().tex() + '}=' + z0.tex() + '$.', 'Multiply by the conjugate: $z=\\dfrac{(' + ga.sub(be).tex() + ')(' + al.conj().tex() + ')}{' + al.abs2().tex() + '}=' + z0.tex() + '$.')
      ],
      barem: [{ pts: 2, t: L('Exprimarea lui $z$', 'Выражение $z$', 'Expressing $z$') }, { pts: 2, t: L('Amplificarea cu conjugatul', 'Умножение на сопряжённое', 'Multiplying by the conjugate') }, { pts: 1, t: L('Răspunsul', 'Ответ', 'Answer') }],
      selfTest() {
        const v = evalTxt(lhsT, { z: z0.txt() });
        if (!close(v, ga.nums())) return 'plug ' + v;
        const vt = evalTxt(C.gen.texToTxt(lhs, ['z']), { z: z0.txt() });
        return close(vt, ga.nums()) ? true : 'TeX ' + lhs + ' -> ' + vt;
      }
    };
  }

  /* ---------- 3. параметр a: чисто мнимое / действительное ---------- */
  function famParam(r) {
    for (;;) {
      const b = r.nz(-3, 3), c = r.nz(-3, 3), d = r.nz(-3, 3), w = withK(r.nz(-3, 3), r.int(2, 7));
      const pureIm = r.int(0, 1);
      const reK = w.z.re, imK = w.z.im;
      // z = (a + b i)(c + d i) + w;  Re = a c − b d + Re(w);  Im = a d + b c + Im(w)
      let a;
      if (pureIm) a = new Fr(b * d, 1).sub(reK).div(c); else a = new Fr(-b * c, 1).sub(imK).div(d);
      const re = a.mul(c).sub(b * d).add(reK), im = a.mul(d).add(b * c).add(imK);
      if (pureIm && im.n === 0) continue;
      const bi = (b < 0 ? '-' : '+') + (Math.abs(b) === 1 ? '' : Math.abs(b)) + 'i';
      const sec = '(' + c + (d < 0 ? '-' : '+') + (Math.abs(d) === 1 ? '' : Math.abs(d)) + 'i)';
      const kt = (w.k < 0 ? w.tex : '+' + w.tex), kx = (w.k < 0 ? w.txt : '+' + w.txt);
      const ztex = '(a' + bi + ')' + sec + kt, ztxt = '(<a>' + bi + ')' + sec + kx;
      return {
        sig: 'par:' + ztex + pureIm,
        text: join(L('Aflați valorile reale ale lui $a$ pentru care numărul complex $z=' + ztex + '$ este ' + (pureIm ? 'pur imaginar' : 'real') + ', ', 'Найдите действительные значения $a$, при которых комплексное число $z=' + ztex + '$ является ' + (pureIm ? 'чисто мнимым' : 'действительным') + ', ', 'Find the real values of $a$ for which the complex number $z=' + ztex + '$ is ' + (pureIm ? 'purely imaginary' : 'real') + ', '), ICOND, same('.')),
        fields: [{ label: 'a =', type: 'num', ans: a }],
        hint: pureIm ? L('Număr pur imaginar: partea reală este $0$, iar cea imaginară $\\ne0$.', 'Чисто мнимое число: действительная часть равна $0$, мнимая не равна $0$.', 'Purely imaginary: the real part is $0$, the imaginary part is not $0$.') : L('Număr real: partea imaginară este $0$.', 'Действительное число: мнимая часть равна $0$.', 'Real number: the imaginary part is $0$.'),
        sol: [
          L('Aducem $z$ la forma algebrică: $\\operatorname{Re}z=' + (c === 1 ? '' : c) + 'a' + (-b * d < 0 ? '' : '+') + (-b * d + reK.num()) + '$, $\\operatorname{Im}z=' + (d === 1 ? '' : d) + 'a' + (b * c + imK.num() < 0 ? '' : '+') + (b * c + imK.num()) + '$.',
            'Приводим $z$ к алгебраической форме: $\\operatorname{Re}z=' + (c === 1 ? '' : c) + 'a' + (-b * d + reK.num() < 0 ? '' : '+') + (-b * d + reK.num()) + '$, $\\operatorname{Im}z=' + (d === 1 ? '' : d) + 'a' + (b * c + imK.num() < 0 ? '' : '+') + (b * c + imK.num()) + '$.',
            'Bring $z$ to algebraic form: $\\operatorname{Re}z=' + (c === 1 ? '' : c) + 'a' + (-b * d + reK.num() < 0 ? '' : '+') + (-b * d + reK.num()) + '$, $\\operatorname{Im}z=' + (d === 1 ? '' : d) + 'a' + (b * c + imK.num() < 0 ? '' : '+') + (b * c + imK.num()) + '$.'),
          L(pureIm ? 'Punem $\\operatorname{Re}z=0$ și obținem $a=' + a.tex() + '$ (verificăm: $\\operatorname{Im}z=' + im.tex() + '\\ne0$).' : 'Punem $\\operatorname{Im}z=0$ și obținem $a=' + a.tex() + '$.',
            pureIm ? 'Приравниваем $\\operatorname{Re}z=0$, получаем $a=' + a.tex() + '$ (проверка: $\\operatorname{Im}z=' + im.tex() + '\\ne0$).' : 'Приравниваем $\\operatorname{Im}z=0$, получаем $a=' + a.tex() + '$.',
            pureIm ? 'Set $\\operatorname{Re}z=0$ to get $a=' + a.tex() + '$ (check: $\\operatorname{Im}z=' + im.tex() + '\\ne0$).' : 'Set $\\operatorname{Im}z=0$ to get $a=' + a.tex() + '$.')
        ],
        barem: [{ pts: 2, t: L('Aducerea la forma $x+yi$', 'Приведение к виду $x+yi$', 'Bringing to the form $x+yi$') }, { pts: 2, t: L('Condiția pentru partea reală/imaginară', 'Условие на действительную/мнимую часть', 'Condition on the real/imaginary part') }, { pts: 1, t: L('Valoarea lui $a$', 'Значение $a$', 'The value of $a$') }],
        selfTest() {
          const v = evalTxt(ztxt, { a: a.txt() });
          const vt = evalTxt(C.gen.texToTxt(ztex, ['a']), { a: a.txt() });
          if (!close(v, vt)) return 'TeX ' + ztex + ' -> ' + vt + ' vs ' + v;
          if (pureIm) return Math.abs(v[0]) < 1e-9 && Math.abs(v[1]) > 1e-9 ? true : 'pure im ' + v;
          return Math.abs(v[1]) < 1e-9 ? true : 'real ' + v;
        }
      };
    }
  }

  /* ---------- 4. система из z и сопряжённого ---------- */
  function famConjEq(r) {
    for (;;) {
      const z0 = smallG(r, 4, true), al = smallG(r, 3, true), be = smallG(r, 3, true);
      if (al.abs2().eq(be.abs2())) continue;
      const ga = al.mul(z0).add(be.mul(z0.conj()));
      const lhs = joinTerms([coefTex(al) + 'z', coefTex(be) + bar]);
      return {
        sig: 'conj:' + lhs + ga.tex(),
        text: join(C.L('Aflați numărul complex $z$ care verifică egalitatea $' + lhs + '=' + ga.tex() + '$, unde $\\bar z$ este conjugatul lui $z$ și ', 'Найдите комплексное число $z$, удовлетворяющее равенству $' + lhs + '=' + ga.tex() + '$, где $\\bar z$ — комплексно-сопряжённое к $z$, ', 'Find the complex number $z$ satisfying $' + lhs + '=' + ga.tex() + '$, where $\\bar z$ is the conjugate of $z$ and '), ICOND, same('.')),
        fields: [{ label: ZLBL, type: 'cplx', ans: z0 }],
        hint: L('Scrieți $z=a+bi$, atunci $\\bar z=a-bi$, și egalați părțile reale și imaginare.', 'Запишите $z=a+bi$, тогда $\\bar z=a-bi$, и приравняйте действительные и мнимые части.', 'Write $z=a+bi$, so $\\bar z=a-bi$, then equate real and imaginary parts.'),
        sol: [
          same('$z=a+bi,\\ \\bar z=a-bi$.'),
          L('Înlocuim și egalăm părțile reale și imaginare — obținem un sistem liniar în $a,b$.', 'Подставляем и приравниваем действительные и мнимые части — получаем линейную систему относительно $a,b$.', 'Substitute and equate real and imaginary parts — a linear system in $a,b$.'),
          same('$a=' + z0.re.tex() + ',\\ b=' + z0.im.tex() + '$, ' + 'z$=' + z0.tex() + '$.'.replace('z$', '$z'))
        ],
        barem: [{ pts: 2, t: L('Scrierea $z=a+bi$ și a conjugatului', 'Запись $z=a+bi$ и сопряжённого', 'Writing $z=a+bi$ and its conjugate') }, { pts: 3, t: L('Sistemul liniar pentru $a,b$', 'Линейная система для $a,b$', 'The linear system for $a,b$') }, { pts: 3, t: L('Rezolvarea sistemului și răspunsul', 'Решение системы и ответ', 'Solving the system and answer') }],
        selfTest() {
          const subs = { z: z0.txt(), w: z0.conj().txt() };
          const v = evalTxt(parT(al) + '*<z>+' + parT(be) + '*<w>', subs);
          if (!close(v, ga.nums())) return 'plug ' + v;
          const vt = evalTxt(C.gen.texToTxt(lhs, ['z']), subs);
          return close(vt, ga.nums()) ? true : 'TeX ' + lhs + ' -> ' + vt;
        }
      };
    }
  }

  /* ---------- 5. |z| = r и условие на части ---------- */
  function famModCond(r) {
    const k = r.pick([1, 2, 3, 4, -1, -2, -3]), m = r.int(1, 5);
    const N = 1 + k * k, rr = rad(m * m * N);
    const z1 = Z(-k * m, m), z2 = Z(k * m, -m);
    const kk = Math.abs(k);
    const cA = '(1' + (k < 0 ? '+' : '-') + (kk === 1 ? '' : kk) + 'i)z+(1' + (k < 0 ? '-' : '+') + (kk === 1 ? '' : kk) + 'i)' + bar + '=0';
    const cT = '(1' + (k < 0 ? '+' : '-') + (kk === 1 ? '' : kk) + 'i)*<z>+(1' + (k < 0 ? '-' : '+') + (kk === 1 ? '' : kk) + 'i)*<w>';
    return {
      sig: 'mc:' + k + ':' + m,
      text: join(C.L('Aflați numerele complexe $z=a+bi$, $a,b\\in\\mathbb{R}$, pentru care $|z|=' + rr.tex() + '$ și $' + cA + '$, ', 'Найдите комплексные числа $z=a+bi$, $a,b\\in\\mathbb{R}$, для которых $|z|=' + rr.tex() + '$ и $' + cA + '$, ', 'Find the complex numbers $z=a+bi$, $a,b\\in\\mathbb{R}$, with $|z|=' + rr.tex() + '$ and $' + cA + '$, '), ICOND, same('.')),
      fields: [{ label: 'z \\in', type: 'cplxs', ans: [z1, z2] }],
      hint: L('Din a doua condiție exprimați o legătură între $a$ și $b$, apoi folosiți $|z|^2=a^2+b^2$.', 'Из второго условия получите связь между $a$ и $b$, затем используйте $|z|^2=a^2+b^2$.', 'From the second condition get a relation between $a$ and $b$, then use $|z|^2=a^2+b^2$.'),
      sol: [
        L('A doua condiție dă $2(a' + (k > 0 ? '+' : '-') + (kk === 1 ? '' : kk) + 'b)=0$, adică $a=' + (-k) + 'b$.', 'Второе условие даёт $2(a' + (k > 0 ? '+' : '-') + (kk === 1 ? '' : kk) + 'b)=0$, то есть $a=' + (-k) + 'b$.', 'The second condition gives $2(a' + (k > 0 ? '+' : '-') + (kk === 1 ? '' : kk) + 'b)=0$, i.e. $a=' + (-k) + 'b$.'),
        same('$|z|^2=a^2+b^2=' + N + 'b^2=' + (m * m * N) + '\\Rightarrow b=\\pm' + m + '$.'),
        L('$z=' + z1.tex() + '$ sau $z=' + z2.tex() + '$.', '$z=' + z1.tex() + '$ или $z=' + z2.tex() + '$.', '$z=' + z1.tex() + '$ or $z=' + z2.tex() + '$.')
      ],
      barem: [{ pts: 3, t: L('Relația dintre $a$ și $b$', 'Связь между $a$ и $b$', 'Relation between $a$ and $b$') }, { pts: 3, t: L('Folosirea modulului', 'Использование модуля', 'Using the modulus') }, { pts: 2, t: L('Ambele soluții', 'Оба решения', 'Both solutions') }],
      selfTest() {
        for (const z of [z1, z2]) {
          const v = evalTxt(cT, { z: z.txt(), w: z.conj().txt() });
          if (Math.abs(v[0]) > 1e-9 || Math.abs(v[1]) > 1e-9) return 'cond ' + v;
          const vt = evalTxt(C.gen.texToTxt(cA.replace('=0', ''), ['z']), { z: z.txt(), w: z.conj().txt() });
          if (Math.abs(vt[0]) > 1e-9 || Math.abs(vt[1]) > 1e-9) return 'TeX cond ' + cA + ' -> ' + vt;
          if (Math.abs(Math.hypot(...z.nums()) - C.aNum(rr)) > 1e-9) return 'modulus';
        }
        return true;
      }
    };
  }

  /* ---------- 6. определитель с z ---------- */
  function famDet(r) {
    for (;;) {
      const z1 = smallG(r, 3, false), z2 = smallG(r, 3, false);
      if (z1.eq(z2)) continue;
      const pv = r.pick([Z(1, 0), Z(0, 1), Z(-1, 0), Z(0, -1)]);
      const s = z1.add(z2).neg(), q = z1.mul(z2).mul(pv.conj()).neg(); // det = z(z+s) − p·q, нужно p·q = −z1·z2
      const mat = '\\begin{vmatrix}z&' + pv.tex() + '\\\\' + q.tex() + '&z' + (s.re.n === 0 && s.im.n === 0 ? '' : (s.re.n < 0 || (s.re.n === 0 && s.im.n < 0) ? s.tex() : '+' + s.tex())) + '\\end{vmatrix}';
      const qT = parT(q), sT = parT(s);
      return {
        sig: 'det:' + mat,
        text: join(C.L('Rezolvați în $\\mathbb{C}$ ecuația $' + mat + '=0$, ', 'Решите на множестве $\\mathbb{C}$ уравнение $' + mat + '=0$, ', 'Solve over $\\mathbb{C}$ the equation $' + mat + '=0$, '), ICOND, same('.')),
        fields: [{ label: 'z \\in', type: 'cplxs', ans: [z1, z2] }],
        hint: L('Dezvoltați determinantul: $z(z+s)-pq=0$ — ecuație pătratică în $\\mathbb{C}$.', 'Раскройте определитель: $z(z+s)-pq=0$ — квадратное уравнение над $\\mathbb{C}$.', 'Expand the determinant: $z(z+s)-pq=0$ — a quadratic equation over $\\mathbb{C}$.'),
        sol: [
          same('$z(z' + (s.re.n === 0 && s.im.n === 0 ? '' : '+' + par(s)) + ')-' + par(pv) + par(q) + '=0$.'),
          same('$z^2' + (s.re.n === 0 && s.im.n === 0 ? '' : '+' + par(s) + 'z') + '+' + par(pv.mul(q).neg()) + '=0$.'),
          L('Rădăcinile (Viète: suma $=' + s.neg().tex() + '$, produsul $=' + z1.mul(z2).tex() + '$): $z_1=' + z1.tex() + '$, $z_2=' + z2.tex() + '$.', 'Корни (Виет: сумма $=' + s.neg().tex() + '$, произведение $=' + z1.mul(z2).tex() + '$): $z_1=' + z1.tex() + '$, $z_2=' + z2.tex() + '$.', 'The roots (Vieta: sum $=' + s.neg().tex() + '$, product $=' + z1.mul(z2).tex() + '$): $z_1=' + z1.tex() + '$, $z_2=' + z2.tex() + '$.')
        ],
        barem: [{ pts: 2, t: L('Dezvoltarea determinantului', 'Раскрытие определителя', 'Expanding the determinant') }, { pts: 3, t: L('Ecuația pătratică', 'Квадратное уравнение', 'The quadratic equation') }, { pts: 3, t: L('Ambele rădăcini', 'Оба корня', 'Both roots') }],
        selfTest() {
          for (const z of [z1, z2]) {
            const v = evalTxt('<z>*(<z>+' + sT + ')-' + parT(pv) + '*' + qT, { z: z.txt() });
            if (Math.abs(v[0]) > 1e-9 || Math.abs(v[1]) > 1e-9) return 'det ' + v;
          }
          return true;
        }
      };
    }
  }

  /* ---------- 7. z0 — корень z² + p z + q + c i = 0, найти p и q ---------- */
  function famQuadParam(r) {
    for (;;) {
      const z0 = Z(r.int(1, 4), r.nz(-3, 3)), p = r.nz(-4, 4);
      const t = z0.mul(z0).add(z0.mul(p));
      const q = -t.re.num(), c = -t.im.num();
      if (c === 0) continue;
      const cT = (c < 0 ? '-' : '+') + (Math.abs(c) === 1 ? '' : Math.abs(c)) + 'i';
      return {
        sig: 'qp:' + z0.tex() + ':' + p,
        text: join(C.L('Aflați valorile reale $p$ și $q$ pentru care numărul complex $z=' + z0.tex() + '$ este soluție a ecuației $z^2+pz+q' + cT + '=0$, ', 'Найдите действительные значения $p$ и $q$, при которых комплексное число $z=' + z0.tex() + '$ является решением уравнения $z^2+pz+q' + cT + '=0$, ', 'Find the real values $p$ and $q$ for which $z=' + z0.tex() + '$ is a solution of $z^2+pz+q' + cT + '=0$, '), ICOND, same('.')),
        fields: [{ label: 'p =', type: 'num', ans: new Fr(p) }, { label: 'q =', type: 'num', ans: new Fr(q) }],
        hint: L('Înlocuiți $z$ și egalați cu zero partea reală și partea imaginară.', 'Подставьте $z$ и приравняйте к нулю действительную и мнимую части.', 'Substitute $z$ and set the real and imaginary parts equal to zero.'),
        sol: [
          same('$z^2=' + z0.mul(z0).tex() + '$.'),
          L('Partea imaginară: $' + z0.mul(z0).im.tex() + (z0.im.n < 0 ? '' : '+') + z0.im.tex() + 'p' + cT.replace('i', '') + '=0\\Rightarrow p=' + p + '$.', 'Мнимая часть: $' + z0.mul(z0).im.tex() + (z0.im.n < 0 ? '' : '+') + z0.im.tex() + 'p' + cT.replace('i', '') + '=0\\Rightarrow p=' + p + '$.', 'Imaginary part: $' + z0.mul(z0).im.tex() + (z0.im.n < 0 ? '' : '+') + z0.im.tex() + 'p' + cT.replace('i', '') + '=0\\Rightarrow p=' + p + '$.'),
          L('Partea reală: $' + z0.mul(z0).re.tex() + '+' + z0.re.tex() + 'p+q=0\\Rightarrow q=' + q + '$.', 'Действительная часть: $' + z0.mul(z0).re.tex() + '+' + z0.re.tex() + 'p+q=0\\Rightarrow q=' + q + '$.', 'Real part: $' + z0.mul(z0).re.tex() + '+' + z0.re.tex() + 'p+q=0\\Rightarrow q=' + q + '$.')
        ],
        barem: [{ pts: 2, t: L('Calcul $z^2$ și înlocuire', 'Вычисление $z^2$ и подстановка', 'Computing $z^2$ and substituting') }, { pts: 3, t: L('Sistemul pentru $p$, $q$', 'Система для $p$, $q$', 'The system for $p$, $q$') }, { pts: 3, t: L('Valorile $p$ și $q$', 'Значения $p$ и $q$', 'The values of $p$ and $q$') }],
        selfTest() { const v = evalTxt('<z>^2+(' + p + ')*<z>+(' + q + ')+(' + c + ')*i', { z: z0.txt() }); return Math.abs(v[0]) < 1e-9 && Math.abs(v[1]) < 1e-9 ? true : 'plug ' + v; }
      };
    }
  }

  /* ---------- 8. степень числа на единичной окружности ---------- */
  const UNITS = [
    { j: 1, z: '\\frac12+\\frac{\\sqrt3}{2}i' }, { j: 2, z: '-\\frac12+\\frac{\\sqrt3}{2}i' }, { j: 4, z: '-\\frac12-\\frac{\\sqrt3}{2}i' }, { j: 5, z: '\\frac12-\\frac{\\sqrt3}{2}i' }
  ];
  const SIX = [
    { re: 1, im: 0, tex: '1', txt: '1' }, { re: 0.5, im: Math.sqrt(3) / 2, tex: '\\frac12+\\frac{\\sqrt3}{2}i', txt: '1/2+√3/2*i' },
    { re: -0.5, im: Math.sqrt(3) / 2, tex: '-\\frac12+\\frac{\\sqrt3}{2}i', txt: '-1/2+√3/2*i' }, { re: -1, im: 0, tex: '-1', txt: '-1' },
    { re: -0.5, im: -Math.sqrt(3) / 2, tex: '-\\frac12-\\frac{\\sqrt3}{2}i', txt: '-1/2-√3/2*i' }, { re: 0.5, im: -Math.sqrt(3) / 2, tex: '\\frac12-\\frac{\\sqrt3}{2}i', txt: '1/2-√3/2*i' }
  ];
  function famPolar(r) {
    const u = r.pick(UNITS), n = r.int(7, 2030);
    const k = (u.j * n) % 6, a = SIX[k];
    const ans = { re: a.re, im: a.im, tex: () => a.tex, txt: () => a.txt, num: () => [a.re, a.im] };
    const th = u.j * 60;
    return {
      sig: 'polar:' + u.j + ':' + n,
      text: join(C.L('Fie $z=' + u.z + '$. Calculați $z^{' + n + '}$, ', 'Дано число $z=' + u.z + '$. Вычислите $z^{' + n + '}$, ', 'Given $z=' + u.z + '$. Compute $z^{' + n + '}$, '), ICOND, same('.')),
      fields: [{ label: 'z^{' + n + '} =', type: 'cplx', ans }],
      hint: L('Scrieți $z$ sub formă trigonometrică și folosiți formula lui Moivre.', 'Запишите $z$ в тригонометрической форме и примените формулу Муавра.', 'Write $z$ in trigonometric form and use de Moivre\'s formula.'),
      sol: [
        same('$|z|=1,\\ z=\\cos' + th + '^\\circ+i\\sin' + th + '^\\circ$.'),
        same('$z^{' + n + '}=\\cos(' + n + '\\cdot' + th + '^\\circ)+i\\sin(' + n + '\\cdot' + th + '^\\circ)$.'),
        L('$' + n + '\\cdot' + th + '^\\circ=' + (n * th) + '^\\circ$, iar $' + (n * th) + '=360\\cdot' + Math.floor(n * th / 360) + '+' + ((n * th) % 360) + '$, deci unghiul este $' + ((n * th) % 360) + '^\\circ$.', '$' + n + '\\cdot' + th + '^\\circ=' + (n * th) + '^\\circ$, а $' + (n * th) + '=360\\cdot' + Math.floor(n * th / 360) + '+' + ((n * th) % 360) + '$, значит угол равен $' + ((n * th) % 360) + '^\\circ$.', '$' + n + '\\cdot' + th + '^\\circ=' + (n * th) + '^\\circ$ and $' + (n * th) + '=360\\cdot' + Math.floor(n * th / 360) + '+' + ((n * th) % 360) + '$, so the angle is $' + ((n * th) % 360) + '^\\circ$.'),
        same('$z^{' + n + '}=' + a.tex + '$.')
      ],
      barem: [{ pts: 3, t: L('Forma trigonometrică', 'Тригонометрическая форма', 'Trigonometric form') }, { pts: 3, t: L('Formula lui Moivre', 'Формула Муавра', 'de Moivre\'s formula') }, { pts: 2, t: L('Reducerea unghiului și răspunsul', 'Приведение угла и ответ', 'Reducing the angle and answer') }],
      selfTest() {
        const ang = th * Math.PI / 180 * n;
        return Math.abs(Math.cos(ang) - a.re) < 1e-9 && Math.abs(Math.sin(ang) - a.im) < 1e-9 ? true : 'angle';
      }
    };
  }

  const th = (h, p) => ({ h, p });
  C.registerTopic({
    id: 'complex', n: 2,
    title: L('Numere complexe', 'Комплексные числа', 'Complex numbers'),
    max: 8,
    families: [
      { id: 'cx-value', lvl: 1, exam: false, gen: r => famValue(r, ['conj', 'mod', 're', 'im']) },
      { id: 'cx-lin', lvl: 2, exam: false, gen: famLinear },
      { id: 'cx-param', lvl: 2, exam: false, gen: famParam },
      { id: 'cx-conjeq', lvl: 3, exam: true, gen: famConjEq },
      { id: 'cx-modcond', lvl: 3, exam: true, gen: famModCond },
      { id: 'cx-det', lvl: 3, exam: true, gen: famDet },
      { id: 'cx-quadp', lvl: 3, exam: true, gen: famQuadParam },
      { id: 'cx-polar', lvl: 3, exam: true, gen: famPolar }
    ],
    theory: [
      th(L('1. Forma algebrică', '1. Алгебраическая форма', '1. Algebraic form'), L('$z=a+bi$, $i^2=-1$; $i^3=-i$, $i^4=1$, $i^{n+4}=i^n$. $\\operatorname{Re}z=a$, $\\operatorname{Im}z=b$, $\\bar z=a-bi$, $|z|=\\sqrt{a^2+b^2}$.', '$z=a+bi$, $i^2=-1$; $i^3=-i$, $i^4=1$, $i^{n+4}=i^n$. $\\operatorname{Re}z=a$, $\\operatorname{Im}z=b$, $\\bar z=a-bi$, $|z|=\\sqrt{a^2+b^2}$.', '$z=a+bi$, $i^2=-1$; $i^3=-i$, $i^4=1$, $i^{n+4}=i^n$. $\\operatorname{Re}z=a$, $\\operatorname{Im}z=b$, $\\bar z=a-bi$, $|z|=\\sqrt{a^2+b^2}$.')),
      th(L('2. Împărțirea', '2. Деление', '2. Division'), L('$\\dfrac{z_1}{z_2}=\\dfrac{z_1\\bar z_2}{|z_2|^2}$ — amplificăm cu conjugatul numitorului. $z\\bar z=|z|^2$.', '$\\dfrac{z_1}{z_2}=\\dfrac{z_1\\bar z_2}{|z_2|^2}$ — домножаем на сопряжённое знаменателя. $z\\bar z=|z|^2$.', '$\\dfrac{z_1}{z_2}=\\dfrac{z_1\\bar z_2}{|z_2|^2}$ — multiply by the conjugate of the denominator. $z\\bar z=|z|^2$.')),
      th(L('3. Egalitatea', '3. Равенство', '3. Equality'), L('$a+bi=c+di\\iff a=c,\\ b=d$. Pur imaginar: $\\operatorname{Re}z=0$, $\\operatorname{Im}z\\ne0$. Real: $\\operatorname{Im}z=0$. Pentru ecuații cu $\\bar z$ scrieți $z=a+bi$.', '$a+bi=c+di\\iff a=c,\\ b=d$. Чисто мнимое: $\\operatorname{Re}z=0$, $\\operatorname{Im}z\\ne0$. Действительное: $\\operatorname{Im}z=0$. В уравнениях с $\\bar z$ записывайте $z=a+bi$.', '$a+bi=c+di\\iff a=c,\\ b=d$. Purely imaginary: $\\operatorname{Re}z=0$, $\\operatorname{Im}z\\ne0$. Real: $\\operatorname{Im}z=0$. For equations with $\\bar z$ write $z=a+bi$.')),
      th(L('4. Forma trigonometrică', '4. Тригонометрическая форма', '4. Trigonometric form'), L('$z=r(\\cos\\varphi+i\\sin\\varphi)$, $\\ z^n=r^n(\\cos n\\varphi+i\\sin n\\varphi)$ (Moivre). Unghiul se reduce modulo $360^\\circ$.', '$z=r(\\cos\\varphi+i\\sin\\varphi)$, $\\ z^n=r^n(\\cos n\\varphi+i\\sin n\\varphi)$ (Муавр). Угол приводится по модулю $360^\\circ$.', '$z=r(\\cos\\varphi+i\\sin\\varphi)$, $\\ z^n=r^n(\\cos n\\varphi+i\\sin n\\varphi)$ (de Moivre). Reduce the angle modulo $360^\\circ$.')),
      th(L('5. Cum se introduce răspunsul', '5. Как вводить ответ', '5. How to type the answer'), L('Exemple: <code>1/2-3i</code>, <code>2+i; -2-i</code>, <code>1/2-sqrt(3)/2*i</code>.', 'Примеры: <code>1/2-3i</code>, <code>2+i; -2-i</code>, <code>1/2-sqrt(3)/2*i</code>.', 'Examples: <code>1/2-3i</code>, <code>2+i; -2-i</code>, <code>1/2-sqrt(3)/2*i</code>.'))
    ],
    example: {
      src: L('Examen 2025, sesiunea de bază, item 2 (5 p.)', 'Экзамен 2025, основная сессия, задание 2 (5 б.)', 'Exam 2025, main session, item 2 (5 pts)'),
      text: join(C.L('Fie $z=\\dfrac{3-i}{1+3i}$, unde $i^2=-1$. Arătați că $z$ este număr complex pur imaginar.', 'Пусть $z=\\dfrac{3-i}{1+3i}$, где $i^2=-1$. Покажите, что $z$ есть чисто мнимое комплексное число.', 'Let $z=\\dfrac{3-i}{1+3i}$, where $i^2=-1$. Show that $z$ is a purely imaginary complex number.'), same('')),
      steps: [
        { pts: 1, t: same('$z=\\dfrac{(3-i)(1-3i)}{(1+3i)(1-3i)}$') },
        { pts: 1, t: same('$(1+3i)(1-3i)=10$') },
        { pts: 2, t: same('$(3-i)(1-3i)=-10i$') },
        { pts: 1, t: same('$z=-i$ — $\\operatorname{Re}z=0$') }
      ],
      answer: '$z=-i$'
    }
  });
})();
