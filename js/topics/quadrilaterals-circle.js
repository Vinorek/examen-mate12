/* Тема 11. Четырёхугольники и окружность: ромб, параллелограмм, трапеция (в т.ч. с вписанной окружностью), дуги и углы, хорды и секущие. */
(function () {
  'use strict';
  const isNode = typeof module !== 'undefined' && module.exports;
  const C = isNode ? require('../core.js') : window.Core;
  if (isNode) require('../gen.js');
  const G = C.gen;
  const { Fr, L } = C;
  const { same, join, UL, exactVal, radical, isSquare } = G;

  const ANS = L('Răspuns:', 'Ответ:', 'Answer:');
  const FIELD = ans => [{ label: ANS, type: 'num', ans }];
  const DEG = [{ label: L('Grade:', 'Градусы:', 'Degrees:'), type: 'num' }];
  const B5 = [{ pts: 2, t: L('Teorema / formula aplicată', 'Применённая теорема / формула', 'The theorem / formula used') }, { pts: 2, t: L('Calcule', 'Вычисления', 'Computations') }, { pts: 1, t: L('Răspunsul', 'Ответ', 'The answer') }];
  const B8 = [{ pts: 3, t: L('Aplicarea corectă a teoremelor', 'Верное применение теорем', 'Applying the theorems correctly') }, { pts: 3, t: L('Etapele intermediare', 'Промежуточные этапы', 'The intermediate steps') }, { pts: 2, t: L('Răspunsul', 'Ответ', 'The answer') }];
  const dist = (P, Q) => Math.hypot(P[0] - Q[0], P[1] - Q[1]);
  const shoelace = pts => { let s = 0; pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length]; s += p[0] * q[1] - q[0] * p[1]; }); return Math.abs(s) / 2; };
  const deg = x => x * Math.PI / 180;
  const ok = (a, b) => (Math.abs(a - b) < 1e-9 ? true : a + ' vs ' + b);

  /* ---------- 1. ромб ---------- */
  const RH = [[6, 8], [10, 24], [12, 16], [16, 30], [18, 24], [30, 40], [14, 48], [20, 48], [24, 32]];
  const RHASK = {
    side: { t: UL('lungimea laturii rombului', 'длину стороны ромба', 'the side of the rhombus') },
    area: { t: UL('aria rombului', 'площадь ромба', 'the area of the rhombus') },
    inr: { t: UL('raza cercului înscris în romb', 'радиус вписанной в ромб окружности', 'the radius of the circle inscribed in the rhombus') },
    height: { t: UL('înălțimea rombului', 'высоту ромба', 'the height of the rhombus') }
  };
  function famRhombus(r) {
    const [d1, d2] = r.pick(RH), k = r.pick(['side', 'area', 'inr', 'height']);
    const s = Math.round(Math.hypot(d1 / 2, d2 / 2)), S = new Fr(d1 * d2, 2);
    const val = k === 'side' ? new Fr(s) : k === 'area' ? S : k === 'inr' ? new Fr(d1 * d2, 4 * s) : new Fr(d1 * d2, 2 * s);
    return {
      sig: 'rh:' + d1 + d2 + k,
      text: join(UL('Diagonalele unui romb au lungimile de ' + d1 + ' {u} și ' + d2 + ' {u}. Aflați ', 'Диагонали ромба равны ' + d1 + ' {u} и ' + d2 + ' {u}. Найдите ', 'The diagonals of a rhombus are ' + d1 + ' {u} and ' + d2 + ' {u}. Find '), RHASK[k].t, same('.')),
      fields: FIELD(val),
      hint: L('Diagonalele rombului sunt perpendiculare și se înjumătățesc.', 'Диагонали ромба перпендикулярны и делятся пополам.', 'The diagonals of a rhombus are perpendicular and bisect each other.'),
      sol: [same('$a=\\sqrt{' + (d1 / 2) + '^2+' + (d2 / 2) + '^2}=' + s + '$, $S=\\dfrac{d_1d_2}2=' + S.tex() + '$.'), same(k === 'side' ? '$a=' + s + '$.' : k === 'area' ? '$S=' + S.tex() + '$.' : k === 'inr' ? '$r=\\dfrac{S}{2a}=\\dfrac{' + S.tex() + '}{' + 2 * s + '}=' + val.tex() + '$.' : '$h=\\dfrac Sa=\\dfrac{' + S.tex() + '}{' + s + '}=' + val.tex() + '$.')],
      barem: B5,
      selfTest() { const P = [[d1 / 2, 0], [0, d2 / 2], [-d1 / 2, 0], [0, -d2 / 2]], a = dist(P[0], P[1]), Sx = shoelace(P); const ex = { side: a, area: Sx, inr: Sx / (2 * a), height: Sx / a }[k]; return ok(ex, val.num()); }
    };
  }

  /* ---------- 2. параллелограмм с углом 60° / 120° ---------- */
  const PASK = {
    area: { t: UL('aria paralelogramului', 'площадь параллелограмма', 'the area of the parallelogram') },
    h: { t: UL('înălțimea dusă pe latura cea mai mare', 'высоту, проведённую к большей стороне', 'the altitude to the longer side') },
    dmin: { t: UL('diagonala mică', 'меньшую диагональ', 'the shorter diagonal') },
    dmax: { t: UL('diagonala mare', 'большую диагональ', 'the longer diagonal') }
  };
  function famParallelogram(r) {
    let a, b, ang, k;
    do { a = r.int(2, 10); b = r.int(a, 12); ang = r.pick([60, 120]); k = r.pick(['area', 'h', 'dmin', 'dmax']); } while ((k === 'dmin' && G.sqfree(a * a + b * b - a * b) > 70) || (k === 'dmax' && G.sqfree(a * a + b * b + a * b) > 70));
    const val = k === 'area' ? exactVal(new Fr(a * b, 2), 3) : k === 'h' ? exactVal(new Fr(Math.min(a, b), 2), 3) : k === 'dmin' ? radical(new Fr(a * a + b * b - a * b)) : radical(new Fr(a * a + b * b + a * b));
    return {
      sig: 'pg:' + a + b + ang + k,
      text: join(UL('Laturile unui paralelogram sunt de ' + a + ' {u} și ' + b + ' {u}, iar unul dintre unghiuri are ' + ang + '°. Aflați ', 'Стороны параллелограмма равны ' + a + ' {u} и ' + b + ' {u}, а один из углов равен ' + ang + '°. Найдите ', 'The sides of a parallelogram are ' + a + ' {u} and ' + b + ' {u}, and one angle is ' + ang + '°. Find '), PASK[k].t, same('.')),
      fields: FIELD(val),
      hint: L('Unghiurile alăturate sunt suplementare; $\\sin60^\\circ=\\sin120^\\circ=\\frac{\\sqrt3}2$. Diagonalele: teorema cosinusului.', 'Соседние углы дополняют друг друга до $180^\\circ$; $\\sin60^\\circ=\\sin120^\\circ=\\frac{\\sqrt3}2$. Диагонали — теорема косинусов.', 'Adjacent angles are supplementary; $\\sin60^\\circ=\\sin120^\\circ=\\frac{\\sqrt3}2$. Diagonals — law of cosines.'),
      sol: [same(k === 'area' ? '$S=ab\\sin' + ang + '^\\circ=' + a + '\\cdot' + b + '\\cdot\\dfrac{\\sqrt3}2$.' : k === 'h' ? '$h=\\dfrac{S}{\\max(a,b)}=\\min(a,b)\\cdot\\sin' + ang + '^\\circ$.' : '$d^2=a^2+b^2\\mp ab$ (cos 60° = ½).'), same('$' + val.tex() + '$.')],
      barem: B8,
      selfTest() {
        const th = deg(60), A = [0, 0], B = [a, 0], D = [b * Math.cos(th), b * Math.sin(th)], Cc = [B[0] + D[0], B[1] + D[1]];
        const S = shoelace([A, B, Cc, D]); const d1 = dist(B, D), d2 = dist(A, Cc);
        const ex = { area: S, h: S / Math.max(a, b), dmin: Math.min(d1, d2), dmax: Math.max(d1, d2) }[k];
        return ok(ex, val.num());
      }
    };
  }

  /* ---------- 3. равнобедренная трапеция с вписанной окружностью ---------- */
  const INC = [[1, 4], [2, 8], [3, 12], [4, 9], [4, 16], [1, 9], [9, 16], [2, 18], [8, 18], [6, 24], [4, 25], [5, 20]];
  const TASK = {
    leg: { t: UL('lungimea laturii neparalele', 'длину боковой стороны', 'the length of a leg') },
    h: { t: UL('înălțimea trapezului', 'высоту трапеции', 'the height of the trapezoid') },
    r: { t: UL('raza cercului înscris', 'радиус вписанной окружности', 'the radius of the inscribed circle') },
    S: { t: UL('aria trapezului', 'площадь трапеции', 'the area of the trapezoid') }
  };
  function famTrapIncircle(r) {
    const [a, b] = r.pick(INC), k = r.pick(['leg', 'leg', 'h', 'r', 'S']);
    const h = Math.round(Math.sqrt(a * b)), leg = new Fr(a + b, 2);
    const val = k === 'leg' ? leg : k === 'h' ? new Fr(h) : k === 'r' ? new Fr(h, 2) : new Fr((a + b) * h, 2);
    return {
      sig: 'ti:' + a + b + k,
      text: join(UL('Într-un trapez isoscel cu bazele de ' + a + ' {u} și ' + b + ' {u} se poate înscrie un cerc. Aflați ', 'В равнобедренную трапецию с основаниями ' + a + ' {u} и ' + b + ' {u} можно вписать окружность. Найдите ', 'A circle can be inscribed in an isosceles trapezoid with bases ' + a + ' {u} and ' + b + ' {u}. Find '), TASK[k].t, same('.')),
      fields: FIELD(val),
      hint: L('Trapez circumscriptibil: suma bazelor $=$ suma laturilor neparalele, deci $2\\ell=a+b$.', 'Трапеция описана около окружности: сумма оснований равна сумме боковых сторон, то есть $2\\ell=a+b$.', 'A tangential trapezoid: the sum of the bases equals the sum of the legs, so $2\\ell=a+b$.'),
      sol: [same('$2\\ell=' + a + '+' + b + '\\Rightarrow\\ell=' + leg.tex() + '$.'), same('$h=\\sqrt{\\ell^2-\\left(\\dfrac{' + (b - a) + '}2\\right)^2}=\\sqrt{' + a * b + '}=' + h + '$.'), same(k === 'leg' ? '$\\ell=' + val.tex() + '$.' : k === 'h' ? '$h=' + h + '$.' : k === 'r' ? '$r=\\dfrac h2=' + val.tex() + '$.' : '$S=\\dfrac{a+b}2h=' + val.tex() + '$.')],
      barem: B5,
      selfTest() { const dd = (b - a) / 2, l = (a + b) / 2, hh = Math.sqrt(l * l - dd * dd); const S = (a + b) / 2 * hh; const ex = { leg: l, h: hh, r: S / ((a + b + 2 * l) / 2), S }[k]; return ok(ex, val.num()); }
    };
  }

  /* ---------- 4. равнобедренная трапеция с известным острым углом ---------- */
  const TRIG = { 45: { tan: [1, 1], cosInv: [1, 2] }, 60: { tan: [1, 3], cosInv: [2, 1] }, 30: { tan: [new Fr(1, 3), 3], cosInv: [new Fr(2, 3), 3] } };
  function famTrapAngle(r) {
    const a = r.int(2, 8), d = r.int(1, 6), b = a + 2 * d, ang = r.pick([45, 60, 30]), k = r.pick(['h', 'leg', 'S']);
    const T = TRIG[ang];
    const hh = ang === 45 ? new Fr(d) : ang === 60 ? exactVal(new Fr(d), 3) : exactVal(new Fr(d, 3), 3);
    const leg = ang === 45 ? exactVal(new Fr(d), 2) : ang === 60 ? new Fr(2 * d) : exactVal(new Fr(2 * d, 3), 3);
    const S = ang === 45 ? new Fr((a + b) * d, 2) : ang === 60 ? exactVal(new Fr((a + b) * d, 2), 3) : exactVal(new Fr((a + b) * d, 6), 3);
    void T;
    const val = k === 'h' ? hh : k === 'leg' ? leg : S;
    return {
      sig: 'ta:' + a + b + ang + k,
      text: join(UL('Bazele unui trapez isoscel sunt de ' + a + ' {u} și ' + b + ' {u}, iar unghiul ascuțit are ' + ang + '°. Aflați ', 'Основания равнобедренной трапеции равны ' + a + ' {u} и ' + b + ' {u}, а острый угол равен ' + ang + '°. Найдите ', 'The bases of an isosceles trapezoid are ' + a + ' {u} and ' + b + ' {u}, and the acute angle is ' + ang + '°. Find '), TASK[k === 'S' ? 'S' : k].t, same('.')),
      fields: FIELD(val),
      hint: L('Proiecția laturii neparalele pe baza mare este $\\frac{b-a}2$; folosiți $\\tan$ și $\\cos$ în triunghiul dreptunghic format.', 'Проекция боковой стороны на большее основание равна $\\frac{b-a}2$; используйте $\\tan$ и $\\cos$ в образовавшемся прямоугольном треугольнике.', 'The projection of a leg onto the longer base is $\\frac{b-a}2$; use $\\tan$ and $\\cos$ in the resulting right triangle.'),
      sol: [same('$\\dfrac{b-a}2=' + d + '$.'), same('$h=' + d + '\\cdot\\tan' + ang + '^\\circ=' + hh.tex() + '$, $\\ \\ell=\\dfrac{' + d + '}{\\cos' + ang + '^\\circ}=' + leg.tex() + '$.'), same(k === 'S' ? '$S=\\dfrac{a+b}2h=' + S.tex() + '$.' : '$' + val.tex() + '$.')],
      barem: B8,
      selfTest() { const th = deg(ang), hh_ = d * Math.tan(th), l = d / Math.cos(th); const Sx = (a + b) / 2 * hh_; const ex = { h: hh_, leg: l, S: Sx }[k]; return ok(ex, val.num()); }
    };
  }

  /* ---------- 5. прямоугольная трапеция с вписанной окружностью ---------- */
  function famRightTrap(r) {
    let a, b;
    do { a = r.int(2, 14); b = a + r.int(1, 14); } while ((2 * a * b) % (a + b) !== 0);
    const k = r.pick(['r', 'S', 'slant']);
    const h = new Fr(2 * a * b, a + b);
    const val = k === 'r' ? new Fr(a * b, a + b) : k === 'S' ? new Fr(a + b, 2).mul(h) : new Fr(a + b).sub(h);
    return {
      sig: 'rt:' + a + b + k,
      text: join(UL('Într-un trapez dreptunghic se poate înscrie un cerc; bazele au ' + a + ' {u} și ' + b + ' {u}. Aflați ', 'В прямоугольную трапецию можно вписать окружность; основания равны ' + a + ' {u} и ' + b + ' {u}. Найдите ', 'A circle can be inscribed in a right trapezoid; its bases are ' + a + ' {u} and ' + b + ' {u}. Find '), k === 'r' ? UL('raza cercului înscris', 'радиус вписанной окружности', 'the radius of the inscribed circle') : k === 'S' ? UL('aria trapezului', 'площадь трапеции', 'the area of the trapezoid') : UL('lungimea laturii oblice', 'длину наклонной боковой стороны', 'the length of the slanted leg'), same('.')),
      fields: FIELD(val),
      hint: L('Fie $h$ latura perpendiculară pe baze, $\\ell$ — cea oblică. Teorema lui Pitot: $a+b=h+\\ell$; în plus $\\ell^2=h^2+(b-a)^2$.', 'Пусть $h$ — боковая сторона, перпендикулярная основаниям, $\\ell$ — наклонная. Теорема Пито: $a+b=h+\\ell$; кроме того $\\ell^2=h^2+(b-a)^2$.', 'Let $h$ be the leg perpendicular to the bases and $\\ell$ the slanted one. Pitot: $a+b=h+\\ell$; also $\\ell^2=h^2+(b-a)^2$.'),
      sol: [same('$(a+b-h)^2=h^2+(b-a)^2\\Rightarrow h=\\dfrac{2ab}{a+b}=' + h.tex() + '$.'), same('$r=\\dfrac h2=' + new Fr(a * b, a + b).tex() + '$, $\\ \\ell=a+b-h=' + new Fr(a + b).sub(h).tex() + '$.'), same('$' + val.tex() + '$.')],
      barem: B8,
      selfTest() { const hh = h.num(), A = [0, 0], D = [b, 0], B = [0, hh], Cc = [a, hh]; const l = dist(Cc, D); if (Math.abs(l - (a + b - hh)) > 1e-9) return 'pitot'; const S = shoelace([A, D, Cc, B]); const p = (a + b + hh + l) / 2; const ex = { r: S / p, S, slant: l }[k]; return ok(ex, val.num()); }
    };
  }

  /* ---------- 6. дуги и вписанные углы ---------- */
  function famArc(r) {
    const th = r.pick([20, 30, 40, 45, 60, 75]);
    const variant = r.pick(['arc', 'circ']);
    if (variant === 'arc') {
      const len = r.pick([12, 18, 24, 36, 72, 90]);
      const val = new Fr(len * th, 180);
      return {
        sig: 'arc:' + len + th,
        text: join(UL('Punctele $A$, $B$, $C$ aparțin unui cerc și $m(\\angle ABC)=' + th + '^\\circ$. Aflați lungimea arcului mic $AC$, dacă lungimea cercului este ' + len + ' {u}.', 'Точки $A$, $B$, $C$ принадлежат окружности так, что $m(\\angle ABC)=' + th + '^\\circ$. Найдите длину меньшей дуги $AC$, если длина окружности равна ' + len + ' {u}.', 'Points $A$, $B$, $C$ lie on a circle with $m(\\angle ABC)=' + th + '^\\circ$. Find the length of the minor arc $AC$ if the circumference is ' + len + ' {u}.'), same('')),
        fields: FIELD(val),
        hint: L('Unghiul înscris este jumătate din arcul subântins: arcul $AC=2\\cdot' + th + '^\\circ$.', 'Вписанный угол равен половине дуги, на которую опирается: дуга $AC=2\\cdot' + th + '^\\circ$.', 'An inscribed angle is half of its arc: arc $AC=2\\cdot' + th + '^\\circ$.'),
        sol: [same('$\\breve{AC}=2\\cdot' + th + '^\\circ=' + 2 * th + '^\\circ$.'), same('$\\ell=' + len + '\\cdot\\dfrac{' + 2 * th + '}{360}=' + val.tex() + '$.')],
        barem: B5,
        selfTest() { return ok(len * (2 * th) / 360, val.num()); }
      };
    }
    const arcK = r.pick([1, 2, 3, 4]);
    const val = exactVal(new Fr(arcK * 360, 2 * th), 1, true);
    return {
      sig: 'arcc:' + arcK + th,
      text: join(UL('Punctele $A$, $B$, $C$ aparțin unui cerc și $m(\\angle ABC)=' + th + '^\\circ$. Lungimea arcului mic $AC$ este de $' + arcK + '\\pi$ {u}. Aflați lungimea cercului.', 'Точки $A$, $B$, $C$ принадлежат окружности так, что $m(\\angle ABC)=' + th + '^\\circ$. Длина меньшей дуги $AC$ равна $' + arcK + '\\pi$ {u}. Найдите длину окружности.', 'Points $A$, $B$, $C$ lie on a circle with $m(\\angle ABC)=' + th + '^\\circ$. The minor arc $AC$ has length $' + arcK + '\\pi$ {u}. Find the circumference.'), same('')),
      fields: FIELD(val),
      hint: L('Arcul $AC$ are $2\\cdot' + th + '^\\circ$ din cercul de $360^\\circ$.', 'Дуга $AC$ составляет $2\\cdot' + th + '^\\circ$ из $360^\\circ$.', 'Arc $AC$ is $2\\cdot' + th + '^\\circ$ of $360^\\circ$.'),
      sol: [same('$\\dfrac{\\ell_{AC}}{\\ell}=\\dfrac{' + 2 * th + '}{360}\\Rightarrow\\ell=' + arcK + '\\pi\\cdot\\dfrac{360}{' + 2 * th + '}=' + val.tex() + '$.')],
      barem: B5,
      selfTest() { return ok(arcK * Math.PI * 360 / (2 * th), val.num()); }
    };
  }

  /* ---------- 7. хорда по радиусу и вписанному углу ---------- */
  function famChord(r) {
    const R = r.int(2, 12), th = r.pick([30, 45, 60, 90, 120, 135, 150]);
    const val = th === 30 || th === 150 ? new Fr(R) : th === 45 || th === 135 ? exactVal(new Fr(R), 2) : th === 60 || th === 120 ? exactVal(new Fr(R), 3) : new Fr(2 * R);
    return {
      sig: 'ch:' + R + th,
      text: join(UL('Punctele $A$, $B$, $C$ aparțin unui cerc de rază ' + R + ' {u} și $m(\\angle ABC)=' + th + '^\\circ$. Aflați lungimea coardei $AC$.', 'Точки $A$, $B$, $C$ принадлежат окружности радиуса ' + R + ' {u}, $m(\\angle ABC)=' + th + '^\\circ$. Найдите длину хорды $AC$.', 'Points $A$, $B$, $C$ lie on a circle of radius ' + R + ' {u}, $m(\\angle ABC)=' + th + '^\\circ$. Find the chord $AC$.'), same('')),
      fields: FIELD(val),
      hint: L('Teorema sinusurilor în $\\triangle ABC$: $AC=2R\\sin B$.', 'Теорема синусов в $\\triangle ABC$: $AC=2R\\sin B$.', 'Law of sines in $\\triangle ABC$: $AC=2R\\sin B$.'),
      sol: [same('$AC=2R\\sin B=2\\cdot' + R + '\\cdot\\sin' + th + '^\\circ=' + val.tex() + '$.')],
      barem: B5,
      selfTest() { return ok(2 * R * Math.sin(deg(th)), val.num()); }
    };
  }

  /* ---------- 8. пересекающиеся хорды, секущая и касательная ---------- */
  function famPower(r) {
    const mode = r.pick(['chords', 'tangent']);
    if (mode === 'chords') {
      for (;;) {
        const a = r.int(2, 9), b = r.int(2, 9), c = r.int(2, 9);
        if ((a * b) % c !== 0) continue;
        const val = new Fr(a * b, c);
        return {
          sig: 'pw:' + a + b + c,
          text: join(UL('Coardele $AB$ și $CD$ ale unui cerc se intersectează în punctul $M$, iar $AM=' + a + '$ {u}, $MB=' + b + '$ {u}, $CM=' + c + '$ {u}. Aflați $MD$.', 'Хорды $AB$ и $CD$ окружности пересекаются в точке $M$, причём $AM=' + a + '$ {u}, $MB=' + b + '$ {u}, $CM=' + c + '$ {u}. Найдите $MD$.', 'Chords $AB$ and $CD$ of a circle meet at $M$, with $AM=' + a + '$ {u}, $MB=' + b + '$ {u}, $CM=' + c + '$ {u}. Find $MD$.'), same('')),
          fields: FIELD(val),
          hint: L('$AM\\cdot MB=CM\\cdot MD$.', '$AM\\cdot MB=CM\\cdot MD$.', '$AM\\cdot MB=CM\\cdot MD$.'),
          sol: [same('$MD=\\dfrac{AM\\cdot MB}{CM}=\\dfrac{' + a + '\\cdot' + b + '}{' + c + '}=' + val.tex() + '$.')],
          barem: B5,
          selfTest() { return ok(a * b / c, val.num()); }
        };
      }
    }
    for (;;) {
      const e = r.int(1, 9), i = r.int(1, 12);
      if (!isSquare(e * (e + i))) continue;
      const t = Math.round(Math.sqrt(e * (e + i)));
      return {
        sig: 'pwt:' + e + i,
        text: join(UL('Din punctul $P$ exterior unui cerc se duce secanta $PAB$ ($A$ între $P$ și $B$), $PA=' + e + '$ {u}, $AB=' + i + '$ {u}. Aflați lungimea tangentei $PT$ la cerc.', 'Из точки $P$ вне окружности проведена секущая $PAB$ ($A$ между $P$ и $B$), $PA=' + e + '$ {u}, $AB=' + i + '$ {u}. Найдите длину касательной $PT$ к окружности.', 'From a point $P$ outside a circle a secant $PAB$ is drawn ($A$ between $P$ and $B$), $PA=' + e + '$ {u}, $AB=' + i + '$ {u}. Find the tangent length $PT$.'), same('')),
        fields: FIELD(new Fr(t)),
        hint: L('$PT^2=PA\\cdot PB$.', '$PT^2=PA\\cdot PB$.', '$PT^2=PA\\cdot PB$.'),
        sol: [same('$PT^2=PA\\cdot PB=' + e + '\\cdot' + (e + i) + '=' + e * (e + i) + '\\Rightarrow PT=' + t + '$.')],
        barem: B5,
        selfTest() { return ok(Math.sqrt(e * (e + i)), t); }
      };
    }
  }

  /* ---------- 9. вписанная и описанная окружности: длина, площадь круга ---------- */
  const CIRC_TRI = [[3, 4, 5], [5, 12, 13], [8, 15, 17], [6, 8, 10], [9, 12, 15], [7, 24, 25]];
  function famCircleArea(r) {
    const [a, b, c] = r.pick(CIRC_TRI), which = r.pick(['in', 'out']), what = r.pick(['area', 'len']);
    const rad = which === 'in' ? new Fr(a + b - c, 2) : new Fr(c, 2);
    const val = what === 'area' ? exactVal(rad.mul(rad), 1, true) : exactVal(rad.mul(2), 1, true);
    return {
      sig: 'ca:' + a + b + which + what,
      text: join(UL('Într-un triunghi dreptunghic catetele sunt de ' + a + ' {u} și ' + b + ' {u}. Aflați ' + (what === 'area' ? 'aria discului mărginit de cercul ' : 'lungimea cercului ') + (which === 'in' ? 'înscris' : 'circumscris') + ' triunghiului.', 'В прямоугольном треугольнике катеты равны ' + a + ' {u} и ' + b + ' {u}. Найдите ' + (what === 'area' ? 'площадь круга, ограниченного окружностью, ' : 'длину окружности, ') + (which === 'in' ? 'вписанной в' : 'описанной около') + ' треугольник.', 'In a right triangle the legs are ' + a + ' {u} and ' + b + ' {u}. Find the ' + (what === 'area' ? 'area of the disc bounded by the ' : 'circumference of the ') + (which === 'in' ? 'inscribed' : 'circumscribed') + ' circle.'), same('')),
      fields: FIELD(val),
      hint: L('Raza înscrisă: $r=\\frac{a+b-c}2$; raza circumscrisă: $R=\\frac c2$. Aria $=\\pi\\rho^2$, lungimea $=2\\pi\\rho$.', 'Вписанная: $r=\\frac{a+b-c}2$; описанная: $R=\\frac c2$. Площадь $=\\pi\\rho^2$, длина $=2\\pi\\rho$.', 'Inscribed: $r=\\frac{a+b-c}2$; circumscribed: $R=\\frac c2$. Area $=\\pi\\rho^2$, length $=2\\pi\\rho$.'),
      sol: [same('$c=' + c + '$, $\\ \\rho=' + rad.tex() + '$.'), same('$' + (what === 'area' ? '\\pi\\rho^2' : '2\\pi\\rho') + '=' + val.tex() + '$.')],
      barem: B5,
      selfTest() { const rho = which === 'in' ? (a + b - c) / 2 : c / 2; return ok(what === 'area' ? Math.PI * rho * rho : 2 * Math.PI * rho, val.num()); }
    };
  }

  /* ---------- 10. вписанный четырёхугольник ---------- */
  function famCyclicQuad(r) {
    const A = r.int(50, 120), B = r.int(55, 125), which = r.pick(['C', 'D']);
    const val = new Fr(which === 'C' ? 180 - A : 180 - B);
    return {
      sig: 'cq:' + A + B + which,
      text: join(C.L('Patrulaterul $ABCD$ este înscris într-un cerc, $m(\\angle A)=' + A + '^\\circ$ și $m(\\angle B)=' + B + '^\\circ$. Aflați $m(\\angle ' + which + ')$ (în grade).', 'Четырёхугольник $ABCD$ вписан в окружность, $m(\\angle A)=' + A + '^\\circ$ и $m(\\angle B)=' + B + '^\\circ$. Найдите $m(\\angle ' + which + ')$ (в градусах).', 'Quadrilateral $ABCD$ is inscribed in a circle, $m(\\angle A)=' + A + '^\\circ$ and $m(\\angle B)=' + B + '^\\circ$. Find $m(\\angle ' + which + ')$ (in degrees).'), same('')),
      fields: [{ label: L('Grade:', 'Градусы:', 'Degrees:'), type: 'num', ans: val }],
      hint: L('În patrulaterul înscris unghiurile opuse au suma $180^\\circ$.', 'В вписанном четырёхугольнике сумма противоположных углов равна $180^\\circ$.', 'In a cyclic quadrilateral opposite angles sum to $180^\\circ$.'),
      sol: [same('$\\angle ' + which + '=180^\\circ-\\angle ' + (which === 'C' ? 'A' : 'B') + '=' + val.tex() + '^\\circ$.')],
      barem: B5,
      selfTest() { return ok(180 - (which === 'C' ? A : B), val.num()); }
    };
  }

  const th = (h, p) => ({ h, p });
  void DEG;
  C.registerTopic({
    id: 'quadrilaterals-circle', n: 11,
    title: L('Patrulatere și cerc', 'Четырёхугольники и окружность', 'Quadrilaterals and circle'),
    max: 8,
    families: [
      { id: 'q-rhombus', lvl: 1, exam: false, gen: famRhombus },
      { id: 'q-cyclic', lvl: 1, exam: false, gen: famCyclicQuad },
      { id: 'q-arc', lvl: 1, exam: false, gen: famArc },
      { id: 'q-circle-area', lvl: 1, exam: false, gen: famCircleArea },
      { id: 'q-parallelogram', lvl: 2, exam: false, gen: famParallelogram },
      { id: 'q-trap-incircle', lvl: 2, exam: false, gen: famTrapIncircle },
      { id: 'q-chord', lvl: 2, exam: false, gen: famChord },
      { id: 'q-power', lvl: 2, exam: false, gen: famPower },
      { id: 'q-trap-angle', lvl: 3, exam: true, gen: famTrapAngle },
      { id: 'q-right-trap', lvl: 3, exam: true, gen: famRightTrap }
    ],
    theory: [
      th(L('1. Paralelogram și romb', '1. Параллелограмм и ромб', '1. Parallelogram and rhombus'), L('$S=ab\\sin\\alpha$, $\\ d_1^2+d_2^2=2(a^2+b^2)$. Rombul: diagonalele sunt perpendiculare, $S=\\frac{d_1d_2}2$, $r=\\frac{S}{2a}$.', '$S=ab\\sin\\alpha$, $\\ d_1^2+d_2^2=2(a^2+b^2)$. Ромб: диагонали перпендикулярны, $S=\\frac{d_1d_2}2$, $r=\\frac{S}{2a}$.', '$S=ab\\sin\\alpha$, $\\ d_1^2+d_2^2=2(a^2+b^2)$. Rhombus: diagonals are perpendicular, $S=\\frac{d_1d_2}2$, $r=\\frac{S}{2a}$.')),
      th(L('2. Trapezul', '2. Трапеция', '2. The trapezoid'), L('$S=\\frac{a+b}2h$. Trapez circumscris: $a+b=c+d$. Isoscel: proiecția laturii pe baza mare $=\\frac{b-a}2$.', '$S=\\frac{a+b}2h$. Описанная трапеция: $a+b=c+d$. Равнобедренная: проекция боковой стороны на большее основание $=\\frac{b-a}2$.', '$S=\\frac{a+b}2h$. Tangential trapezoid: $a+b=c+d$. Isosceles: the projection of a leg on the longer base is $\\frac{b-a}2$.')),
      th(L('3. Unghiuri și arce', '3. Углы и дуги', '3. Angles and arcs'), L('Unghiul înscris $=\\frac12$ arc. Unghiul la centru $=$ arc. Patrulater înscris: unghiurile opuse sunt suplementare. Lungimea arcului: $\\ell=2\\pi R\\cdot\\frac{\\alpha}{360}$.', 'Вписанный угол $=\\frac12$ дуги. Центральный угол $=$ дуга. Вписанный четырёхугольник: противоположные углы дополняют друг друга до $180^\\circ$. Длина дуги: $\\ell=2\\pi R\\cdot\\frac{\\alpha}{360}$.', 'Inscribed angle $=\\frac12$ arc. Central angle $=$ arc. Cyclic quadrilateral: opposite angles are supplementary. Arc length: $\\ell=2\\pi R\\cdot\\frac{\\alpha}{360}$.')),
      th(L('4. Coarde și secante', '4. Хорды и секущие', '4. Chords and secants'), L('$AM\\cdot MB=CM\\cdot MD$; $\\ PT^2=PA\\cdot PB$; coarda $=2R\\sin(\\text{unghi înscris})$.', '$AM\\cdot MB=CM\\cdot MD$; $\\ PT^2=PA\\cdot PB$; хорда $=2R\\sin(\\text{вписанный угол})$.', '$AM\\cdot MB=CM\\cdot MD$; $\\ PT^2=PA\\cdot PB$; chord $=2R\\sin(\\text{inscribed angle})$.')),
      th(L('5. Introducerea răspunsului', '5. Ввод ответа', '5. Typing the answer'), L('Exemple: <code>12</code>, <code>9*√3/2</code>, <code>16*π</code>, <code>50/3</code>.', 'Примеры: <code>12</code>, <code>9*√3/2</code>, <code>16*π</code>, <code>50/3</code>.', 'Examples: <code>12</code>, <code>9*√3/2</code>, <code>16*π</code>, <code>50/3</code>.'))
    ],
    example: {
      src: L('Examen 2022, varianta pentru exersare, item 6', 'Экзамен 2022, тренировочный вариант, задание 6', 'Exam 2022, practice paper, item 6'),
      text: join(UL('În trapezul $ABCD$ cu $BC\\parallel AD$ se poate înscrie un cerc, $m(\\angle A)=m(\\angle B)=90^\\circ$, $BC=3$ {u}, $CD=5$ {u}, $AD=6$ {u}. Aflați raza cercului înscris.', 'В трапецию $ABCD$ можно вписать окружность, $m(\\angle A)=m(\\angle B)=90^\\circ$, $BC=3$ {u}, $CD=5$ {u}, $AD=6$ {u}. Найдите радиус окружности.', 'A circle can be inscribed in trapezoid $ABCD$, $m(\\angle A)=m(\\angle B)=90^\\circ$, $BC=3$ {u}, $CD=5$ {u}, $AD=6$ {u}. Find the radius.'), same('')),
      steps: [
        { pts: 2, t: same('$AB+CD=BC+AD\\Rightarrow AB=3+6-5=4$') },
        { pts: 2, t: same('$AB=2r\\Rightarrow r=2$') }
      ],
      answer: '$r=2$ см'
    }
  });
})();
