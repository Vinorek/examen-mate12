/* Тема 10. Треугольники и подобие: Пифагор, формула Герона, биссектриса, средняя линия, подобие, теоремы косинусов и синусов (задания 6–8). */
(function () {
  'use strict';
  const isNode = typeof module !== 'undefined' && module.exports;
  const C = isNode ? require('../core.js') : window.Core;
  if (isNode) require('../gen.js');
  const G = C.gen;
  const { Fr, L } = C;
  const { same, join, UL, exactVal, radical, isSquare } = G;

  const ANS = L('Răspuns:', 'Ответ:', 'Answer:');
  const FIELD = (ans, unit) => [{ label: ANS, type: 'num', ans }];
  const B5 = [{ pts: 2, t: L('Teorema / formula aplicată', 'Применённая теорема / формула', 'The theorem / formula used') }, { pts: 2, t: L('Calcule', 'Вычисления', 'Computations') }, { pts: 1, t: L('Răspunsul', 'Ответ', 'The answer') }];
  const B8 = [{ pts: 3, t: L('Aplicarea corectă a teoremelor', 'Верное применение теорем', 'Applying the theorems correctly') }, { pts: 3, t: L('Etapele intermediare', 'Промежуточные этапы', 'The intermediate steps') }, { pts: 2, t: L('Răspunsul', 'Ответ', 'The answer') }];

  /* координаты треугольника по сторонам a=BC, b=CA, c=AB: A=(0,0), B=(c,0) */
  function coords(a, b, c) {
    const cosA = (b * b + c * c - a * a) / (2 * b * c), sinA = Math.sqrt(Math.max(0, 1 - cosA * cosA));
    return { A: [0, 0], B: [c, 0], C: [b * cosA, b * sinA] };
  }
  const dist = (P, Q) => Math.hypot(P[0] - Q[0], P[1] - Q[1]);
  const area = (A, B, Cc) => Math.abs((B[0] - A[0]) * (Cc[1] - A[1]) - (B[1] - A[1]) * (Cc[0] - A[0])) / 2;

  /* треугольники с целой площадью (Герон) */
  const HERON = [];
  for (let a = 3; a <= 30; a++) for (let b = a; b <= 30; b++) for (let c = b; c <= 30; c++) {
    if (a + b <= c) continue;
    const p2 = a + b + c, v = p2 * (p2 - 2 * a) * (p2 - 2 * b) * (p2 - 2 * c);
    if (v % 16 === 0 && isSquare(v / 16) && v > 0) HERON.push([a, b, c, Math.sqrt(v / 16)]);
  }
  const NICE_HERON = HERON.filter(t => t[2] <= 26);

  /* ---------- 1. прямоугольный треугольник по катетам ---------- */
  const RIGHT = [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [6, 8, 10], [9, 12, 15], [20, 21, 29], [12, 16, 20], [10, 24, 26]];
  const RASK = {
    area: { t: UL('aria triunghiului', 'площадь треугольника', 'the area of the triangle') },
    perim: { t: UL('perimetrul triunghiului', 'периметр треугольника', 'the perimeter of the triangle') },
    alt: { t: UL('lungimea înălțimii duse pe ipotenuză', 'длину высоты, проведённой к гипотенузе', 'the length of the altitude to the hypotenuse') },
    inr: { t: UL('raza cercului înscris', 'радиус вписанной окружности', 'the radius of the inscribed circle') },
    cir: { t: UL('raza cercului circumscris', 'радиус описанной окружности', 'the radius of the circumscribed circle') }
  };
  function famRight(r) {
    const [a, b, c] = r.pick(RIGHT), k = r.pick(['area', 'perim', 'alt', 'inr', 'cir']);
    const val = k === 'area' ? new Fr(a * b, 2) : k === 'perim' ? new Fr(a + b + c) : k === 'alt' ? new Fr(a * b, c) : k === 'inr' ? new Fr(a + b - c, 2) : new Fr(c, 2);
    const formula = { area: '$S=\\frac{ab}2=\\frac{' + a + '\\cdot' + b + '}2$', perim: '$P=a+b+c=' + a + '+' + b + '+' + c + '$', alt: '$h=\\frac{ab}{c}=\\frac{' + a + '\\cdot' + b + '}{' + c + '}$', inr: '$r=\\frac{a+b-c}2=\\frac{' + a + '+' + b + '-' + c + '}2$', cir: '$R=\\frac c2=\\frac{' + c + '}2$' }[k];
    return {
      sig: 'rt:' + a + b + k,
      text: join(UL('Într-un triunghi dreptunghic catetele sunt de {a} {u} și {b} {u}. Aflați '.replace('{a}', a).replace('{b}', b), 'В прямоугольном треугольнике катеты равны {a} {u} и {b} {u}. Найдите '.replace('{a}', a).replace('{b}', b), 'In a right triangle the legs are {a} {u} and {b} {u}. Find '.replace('{a}', a).replace('{b}', b)), RASK[k].t, same('.')),
      fields: FIELD(val),
      hint: L('Aflați mai întâi ipotenuza: $c=\\sqrt{a^2+b^2}$.', 'Сначала найдите гипотенузу: $c=\\sqrt{a^2+b^2}$.', 'First find the hypotenuse: $c=\\sqrt{a^2+b^2}$.'),
      sol: [same('$c=\\sqrt{' + a + '^2+' + b + '^2}=' + c + '$.'), same(formula + '$=' + val.tex() + '$.')],
      barem: B5,
      selfTest() { const T = coords(c, b, a); const S = area(T.A, T.B, T.C); const ex = { area: S, perim: a + b + c, alt: 2 * S / c, inr: S / ((a + b + c) / 2), cir: a * b * c / (4 * S) }[k]; return Math.abs(ex - val.num()) < 1e-9 ? true : ex + ' vs ' + val.num(); }
    };
  }

  /* ---------- 2. острые углы по гипотенузе и катету ---------- */
  function famRightAngle(r) {
    const c = r.pick([4, 6, 8, 10, 12, 14]), ang = r.pick([30, 45, 60]);
    const leg = ang === 30 ? exactVal(new Fr(c, 2), 1) : ang === 45 ? exactVal(new Fr(c, 2), 2) : exactVal(new Fr(c, 2), 3);
    const given = r.pick(['small', 'big']); // даём катет напротив 30/45/60
    const legAng = given === 'small' ? ang : 90 - ang; // напротив какого угла этот катет
    const L1 = legAng === 30 ? exactVal(new Fr(c, 2), 1) : legAng === 45 ? exactVal(new Fr(c, 2), 2) : exactVal(new Fr(c, 2), 3);
    const smaller = Math.min(ang, 90 - ang);
    void leg;
    return {
      sig: 'ra:' + c + legAng,
      text: join(UL('Într-un triunghi dreptunghic ipotenuza are lungimea de ' + c + ' {u}, iar un catet — de $' + (L1 instanceof Fr ? L1.tex() : L1.tex()) + '$ {u}. Aflați măsura (în grade) a unghiului ascuțit mai mic.', 'В прямоугольном треугольнике гипотенуза равна ' + c + ' {u}, а один из катетов — $' + L1.tex() + '$ {u}. Найдите величину (в градусах) меньшего острого угла.', 'In a right triangle the hypotenuse is ' + c + ' {u} and one leg is $' + L1.tex() + '$ {u}. Find the smaller acute angle (in degrees).'), same('')),
      fields: [{ label: L('Unghi (grade):', 'Угол (в градусах):', 'Angle (degrees):'), type: 'num', ans: new Fr(smaller) }],
      hint: L('$\\sin\\alpha=\\frac{\\text{catetul opus}}{\\text{ipotenuza}}$.', '$\\sin\\alpha=\\dfrac{\\text{противолежащий катет}}{\\text{гипотенуза}}$.', '$\\sin\\alpha=\\dfrac{\\text{opposite leg}}{\\text{hypotenuse}}$.'),
      sol: [same('$\\sin\\alpha=\\dfrac{' + L1.tex() + '}{' + c + '}=' + (legAng === 30 ? '\\frac12' : legAng === 45 ? '\\frac{\\sqrt2}2' : '\\frac{\\sqrt3}2') + '\\Rightarrow\\alpha=' + legAng + '^\\circ$.'), same('$\\min(' + legAng + '^\\circ,\\ ' + (90 - legAng) + '^\\circ)=' + smaller + '^\\circ$.')],
      barem: B5,
      selfTest() { const al = Math.asin(L1.num() / c) * 180 / Math.PI; return Math.abs(Math.min(al, 90 - al) - smaller) < 1e-7 ? true : al; }
    };
  }

  /* ---------- 3. формула Герона и связанные величины ---------- */
  const HASK = {
    S: { t: UL('aria triunghiului', 'площадь треугольника', 'the area of the triangle') },
    h: { t: UL('lungimea înălțimii duse pe latura cea mai mare', 'длину высоты, проведённой к большей стороне', 'the length of the altitude to the longest side') },
    r: { t: UL('raza cercului înscris', 'радиус вписанной окружности', 'the radius of the inscribed circle') },
    R: { t: UL('raza cercului circumscris', 'радиус описанной окружности', 'the radius of the circumscribed circle') }
  };
  function famHeron(r) {
    const [a, b, c, S] = r.pick(NICE_HERON), k = r.pick(['S', 'h', 'r', 'R']);
    const p = (a + b + c) / 2;
    const val = k === 'S' ? new Fr(S) : k === 'h' ? new Fr(2 * S, c) : k === 'r' ? new Fr(S * 2, a + b + c) : new Fr(a * b * c, 4 * S);
    const f = { S: '$S=\\sqrt{p(p-a)(p-b)(p-c)}=\\sqrt{' + p + '\\cdot' + (p - a) + '\\cdot' + (p - b) + '\\cdot' + (p - c) + '}=' + S + '$', h: '$h=\\dfrac{2S}{c}=\\dfrac{2\\cdot' + S + '}{' + c + '}$', r: '$r=\\dfrac Sp=\\dfrac{' + S + '}{' + p + '}$', R: '$R=\\dfrac{abc}{4S}=\\dfrac{' + a + '\\cdot' + b + '\\cdot' + c + '}{4\\cdot' + S + '}$' }[k];
    return {
      sig: 'hr:' + a + b + c + k,
      text: join(UL('Laturile unui triunghi sunt de ' + a + ' {u}, ' + b + ' {u} și ' + c + ' {u}. Aflați ', 'Стороны треугольника равны ' + a + ' {u}, ' + b + ' {u} и ' + c + ' {u}. Найдите ', 'The sides of a triangle are ' + a + ' {u}, ' + b + ' {u} and ' + c + ' {u}. Find '), HASK[k].t, same('.')),
      fields: FIELD(val),
      hint: L('Aria — formula lui Heron: $S=\\sqrt{p(p-a)(p-b)(p-c)}$, $p$ — semiperimetrul.', 'Площадь — формула Герона: $S=\\sqrt{p(p-a)(p-b)(p-c)}$, $p$ — полупериметр.', 'The area — Heron\'s formula: $S=\\sqrt{p(p-a)(p-b)(p-c)}$, $p$ the semiperimeter.'),
      sol: [same('$p=' + p + '$, $S=' + S + '$.'), same(f + (k === 'S' ? '' : '$=' + val.tex() + '$') + '.')],
      barem: B8,
      selfTest() { const T = coords(a, b, c), Sx = area(T.A, T.B, T.C); const ex = { S: Sx, h: 2 * Sx / c, r: Sx / p, R: a * b * c / (4 * Sx) }[k]; return Math.abs(ex - val.num()) < 1e-9 ? true : ex + ' vs ' + val.num(); }
    };
  }

  /* ---------- 4. теорема о биссектрисе ---------- */
  function validTriple(r, lo, hi) { for (;;) { const a = r.int(lo, hi), b = r.int(lo, hi), c = r.int(lo, hi); if (a + b > c && a + c > b && b + c > a) return [a, b, c]; } }
  function famBisector(r) {
    const [a, b, c] = validTriple(r, 4, 16); // a=BC, b=AC, c=AB, AD — биссектриса угла A
    const ask = r.pick(['BD', 'DC']);
    const BD = new Fr(a * c, b + c), DC = new Fr(a * b, b + c), val = ask === 'BD' ? BD : DC;
    return {
      sig: 'bs:' + a + b + c + ask,
      text: join(UL('În triunghiul $ABC$: $AB=' + c + '$ {u}, $AC=' + b + '$ {u}, $BC=' + a + '$ {u}. Bisectoarea unghiului $A$ intersectează latura $BC$ în punctul $D$. Aflați lungimea segmentului $' + ask + '$.', 'В треугольнике $ABC$: $AB=' + c + '$ {u}, $AC=' + b + '$ {u}, $BC=' + a + '$ {u}. Биссектриса угла $A$ пересекает сторону $BC$ в точке $D$. Найдите длину отрезка $' + ask + '$.', 'In triangle $ABC$: $AB=' + c + '$ {u}, $AC=' + b + '$ {u}, $BC=' + a + '$ {u}. The bisector of angle $A$ meets $BC$ at $D$. Find the length of $' + ask + '$.'), same('')),
      fields: FIELD(val),
      hint: L('Teorema bisectoarei: $\\dfrac{BD}{DC}=\\dfrac{AB}{AC}$.', 'Теорема о биссектрисе: $\\dfrac{BD}{DC}=\\dfrac{AB}{AC}$.', 'Angle bisector theorem: $\\dfrac{BD}{DC}=\\dfrac{AB}{AC}$.'),
      sol: [same('$\\dfrac{BD}{DC}=\\dfrac{' + c + '}{' + b + '}$, $BD+DC=' + a + '$.'), same('$BD=' + BD.tex() + ',\\ DC=' + DC.tex() + '$.')],
      barem: B5,
      selfTest() { const T = coords(a, b, c), D = [T.B[0] + (T.C[0] - T.B[0]) * (a * c / (b + c)) / a, T.B[1] + (T.C[1] - T.B[1]) * (a * c / (b + c)) / a]; const ang1 = Math.atan2(D[1], D[0]), angC = Math.atan2(T.C[1], T.C[0]); if (Math.abs(ang1 - angC / 2) > 1e-9) return 'not bisector'; return Math.abs((ask === 'BD' ? dist(T.B, D) : dist(D, T.C)) - val.num()) < 1e-9 ? true : 'len'; }
    };
  }
  function famBisectorLen(r) {
    for (;;) {
      const [a, b, c] = validTriple(r, 4, 18);
      const l2 = new Fr(b * c).mul(new Fr(1).sub(new Fr(a * a, (b + c) * (b + c))));
      if (l2.n <= 0 || !G.niceRad(l2)) continue;
      { // l = √(bc((b+c)²−a²))/(b+c): коэффициент при корне должен быть целым или полуцелым
        const nm = b * c * ((b + c) * (b + c) - a * a), sf = G.sqfree(nm), s = Math.round(Math.sqrt(nm / sf));
        if (nm <= 0 || (2 * s) % (b + c) !== 0) continue;
      }
      const val = radical(l2);
      return {
        sig: 'bl:' + a + b + c,
        text: join(UL('În triunghiul $ABC$: $AB=' + c + '$ {u}, $AC=' + b + '$ {u}, $BC=' + a + '$ {u}, iar $AD$ este bisectoarea unghiului $A$ ($D\\in BC$). Aflați lungimea bisectoarei $AD$.', 'В треугольнике $ABC$: $AB=' + c + '$ {u}, $AC=' + b + '$ {u}, $BC=' + a + '$ {u}, $AD$ — биссектриса угла $A$ ($D\\in BC$). Найдите длину биссектрисы $AD$.', 'In triangle $ABC$: $AB=' + c + '$ {u}, $AC=' + b + '$ {u}, $BC=' + a + '$ {u}; $AD$ is the bisector of angle $A$ ($D\\in BC$). Find the length of $AD$.'), same('')),
        fields: FIELD(val),
        hint: L('Aflați $BD$ cu teorema bisectoarei, apoi $AD$ cu teorema cosinusului sau cu formula $AD^2=bc-BD\\cdot DC$.', 'Найдите $BD$ по теореме о биссектрисе, затем $AD$ по теореме косинусов или по формуле $AD^2=bc-BD\\cdot DC$.', 'Find $BD$ by the bisector theorem, then $AD$ by the law of cosines or $AD^2=bc-BD\\cdot DC$.'),
        sol: [
          same('$BD=\\dfrac{' + a + '\\cdot' + c + '}{' + (b + c) + '},\\ DC=\\dfrac{' + a + '\\cdot' + b + '}{' + (b + c) + '}$.'),
          same('$AD^2=AB\\cdot AC-BD\\cdot DC=' + (b * c) + '-' + new Fr(a * c, b + c).mul(new Fr(a * b, b + c)).tex() + '=' + l2.tex() + '$.'),
          same('$AD=' + val.tex() + '$.')
        ],
        barem: B8,
        selfTest() { const T = coords(a, b, c), t = a * c / (b + c) / a, D = [T.B[0] + (T.C[0] - T.B[0]) * t, T.B[1] + (T.C[1] - T.B[1]) * t]; return Math.abs(dist(T.A, D) - val.num()) < 1e-9 ? true : dist(T.A, D) + ' vs ' + val.num(); }
      };
    }
  }

  /* ---------- 5. средние линии ---------- */
  function famMidline(r) {
    const m = [r.int(2, 9), r.int(2, 9), r.int(2, 9)];
    if (!(m[0] + m[1] > m[2] && m[0] + m[2] > m[1] && m[1] + m[2] > m[0])) return famMidline(r);
    const val = new Fr(2 * (m[0] + m[1] + m[2]));
    return {
      sig: 'ml:' + m.join(','),
      text: join(UL('Punctele $M$, $N$, $P$ sunt mijloacele laturilor triunghiului $ABC$, iar $MN=' + m[0] + '$ {u}, $NP=' + m[1] + '$ {u}, $PM=' + m[2] + '$ {u}. Aflați perimetrul triunghiului $ABC$.', 'Точки $M$, $N$, $P$ — середины сторон треугольника $ABC$, причём $MN=' + m[0] + '$ {u}, $NP=' + m[1] + '$ {u}, $PM=' + m[2] + '$ {u}. Найдите периметр треугольника $ABC$.', 'Points $M$, $N$, $P$ are the midpoints of the sides of triangle $ABC$ with $MN=' + m[0] + '$ {u}, $NP=' + m[1] + '$ {u}, $PM=' + m[2] + '$ {u}. Find the perimeter of $ABC$.'), same('')),
      fields: FIELD(val),
      hint: L('Linia mijlocie este jumătate din latura paralelă cu ea.', 'Средняя линия равна половине параллельной ей стороны.', 'A midline is half of the side parallel to it.'),
      sol: [same('$AB,BC,CA=2\\cdot' + m.join(',\\ 2\\cdot') + '$.'), same('$P=2(' + m.join('+') + ')=' + val.tex() + '$.')],
      barem: B5,
      selfTest() { return 2 * (m[0] + m[1] + m[2]) === val.num() ? true : 'sum'; }
    };
  }

  /* ---------- 6. подобие: MN ∥ AC в равнобедренном треугольнике ---------- */
  const ISO = [[13, 10, 12], [26, 20, 24], [17, 16, 15], [25, 14, 24], [10, 12, 8], [25, 30, 20], [15, 18, 12], [20, 24, 16], [41, 18, 40]];
  const SASK = {
    MN: { t: UL('lungimea segmentului $MN$', 'длину отрезка $MN$', 'the length of $MN$') },
    trap: { t: UL('aria trapezului $AMNC$', 'площадь трапеции $AMNC$', 'the area of trapezoid $AMNC$') },
    small: { t: UL('perimetrul triunghiului $BMN$', 'периметр треугольника $BMN$', 'the perimeter of triangle $BMN$') }
  };
  function famSimilar(r) {
    const [Lg, bs, h] = r.pick(ISO), d = r.int(2, h - 2), ask = r.pick(['MN', 'trap', 'small']);
    const MN = new Fr(bs * d, h);
    const val = ask === 'MN' ? MN : ask === 'trap' ? MN.add(bs).mul(h - d).div(2) : new Fr(2 * Lg + bs, 1).mul(new Fr(d, h));
    return {
      sig: 'sm:' + Lg + bs + d + ask,
      text: join(UL('Se dă triunghiul isoscel $ABC$ în care $AB=BC=' + Lg + '$ {u} și $AC=' + bs + '$ {u}. La distanța de ' + d + ' {u} de vârful $B$ se duce dreapta $MN$, $M\\in(AB)$, $N\\in(BC)$, $MN\\parallel AC$. Aflați ', 'Дан равнобедренный треугольник $ABC$, в котором $AB=BC=' + Lg + '$ {u} и $AC=' + bs + '$ {u}. На расстоянии ' + d + ' {u} от вершины $B$ проведена прямая $MN$, $M\\in(AB)$, $N\\in(BC)$, $MN\\parallel AC$. Найдите ', 'Given an isosceles triangle $ABC$ with $AB=BC=' + Lg + '$ {u} and $AC=' + bs + '$ {u}. A line $MN$, $M\\in(AB)$, $N\\in(BC)$, $MN\\parallel AC$, is drawn at distance ' + d + ' {u} from $B$. Find '), SASK[ask].t, same('.')),
      fields: FIELD(val),
      hint: L('Aflați înălțimea $h$ din $B$; triunghiurile $BMN$ și $BAC$ sunt asemenea cu raportul $\\frac{' + d + '}{h}$.', 'Найдите высоту $h$ из $B$; треугольники $BMN$ и $BAC$ подобны с коэффициентом $\\frac{' + d + '}{h}$.', 'Find the altitude $h$ from $B$; triangles $BMN$ and $BAC$ are similar with ratio $\\frac{' + d + '}{h}$.'),
      sol: [
        same('$h=\\sqrt{' + Lg + '^2-' + (bs / 2) + '^2}=' + h + '$.'),
        same('$\\dfrac{MN}{AC}=\\dfrac{' + d + '}{' + h + '}\\Rightarrow MN=' + MN.tex() + '$.'),
        ask === 'MN' ? same('$MN=' + MN.tex() + '$.') : ask === 'trap' ? same('$S=\\dfrac{AC+MN}{2}\\cdot(h-' + d + ')=\\dfrac{' + bs + '+' + MN.tex() + '}{2}\\cdot' + (h - d) + '=' + val.tex() + '$.') : same('$P_{BMN}=P_{ABC}\\cdot\\dfrac{' + d + '}{' + h + '}=' + (2 * Lg + bs) + '\\cdot\\dfrac{' + d + '}{' + h + '}=' + val.tex() + '$.')
      ],
      barem: [{ pts: 2, t: L('Înălțimea triunghiului', 'Высота треугольника', 'The altitude') }, { pts: 2, t: L('Triunghiuri asemenea, raportul', 'Подобные треугольники, отношение', 'Similar triangles, the ratio') }, { pts: 2, t: L('Lungimea $MN$', 'Длина $MN$', 'The length $MN$') }, { pts: 2, t: L('Mărimea cerută', 'Требуемая величина', 'The required quantity') }],
      selfTest() { const T = coords(Lg, Lg, bs); /* A=(0,0), B=(bs,0), C: AC=Lg, BC=Lg -> здесь переименуем */ const P = { A: [0, 0], C: [bs, 0], B: [bs / 2, Math.sqrt(Lg * Lg - bs * bs / 4)] }; const k = d / P.B[1]; const M = [P.B[0] + (P.A[0] - P.B[0]) * k, P.B[1] + (P.A[1] - P.B[1]) * k], N = [P.B[0] + (P.C[0] - P.B[0]) * k, P.B[1] + (P.C[1] - P.B[1]) * k]; void T; if (Math.abs(M[1] - (P.B[1] - d)) > 1e-9) return 'not at distance d'; const mn = dist(M, N); const ex = ask === 'MN' ? mn : ask === 'trap' ? (bs + mn) / 2 * (P.B[1] - d) : dist(P.B, M) + dist(P.B, N) + mn; return Math.abs(ex - val.num()) < 1e-9 ? true : ex + ' vs ' + val.num(); }
    };
  }

  /* ---------- 7. теорема косинусов: сторона, угол; площадь, радиус по синусу ---------- */
  const COSANG = [];
  for (let a = 2; a <= 20; a++) for (let b = a; b <= 20; b++) {
    [[60, -1], [120, 1]].forEach(([ang, sg]) => { const c2 = a * a + b * b + sg * a * b; if (isSquare(c2) && a + b > Math.sqrt(c2)) COSANG.push([a, b, Math.round(Math.sqrt(c2)), ang]); });
  }
  const SIN = { 30: [new Fr(1, 2), 1], 45: [new Fr(1, 2), 2], 60: [new Fr(1, 2), 3], 120: [new Fr(1, 2), 3], 135: [new Fr(1, 2), 2], 150: [new Fr(1, 2), 1] };
  function famCosSide(r) {
    let a, b, ang, c2;
    do { a = r.int(2, 12); b = r.int(2, 12); ang = r.pick([60, 120]); c2 = a * a + b * b + (ang === 120 ? 1 : -1) * a * b; } while (G.sqfree(c2) > 70);
    const val = radical(new Fr(c2));
    return {
      sig: 'cs:' + a + b + ang,
      text: join(UL('În triunghiul $ABC$: $AB=' + a + '$ {u}, $AC=' + b + '$ {u} și $m(\\angle A)=' + ang + '^\\circ$. Aflați lungimea laturii $BC$.', 'В треугольнике $ABC$: $AB=' + a + '$ {u}, $AC=' + b + '$ {u} и $m(\\angle A)=' + ang + '^\\circ$. Найдите длину стороны $BC$.', 'In triangle $ABC$: $AB=' + a + '$ {u}, $AC=' + b + '$ {u} and $m(\\angle A)=' + ang + '^\\circ$. Find the length of $BC$.'), same('')),
      fields: FIELD(val),
      hint: L('Teorema cosinusului: $BC^2=AB^2+AC^2-2\\cdot AB\\cdot AC\\cos A$.', 'Теорема косинусов: $BC^2=AB^2+AC^2-2\\cdot AB\\cdot AC\\cos A$.', 'Law of cosines: $BC^2=AB^2+AC^2-2\\cdot AB\\cdot AC\\cos A$.'),
      sol: [same('$BC^2=' + a + '^2+' + b + '^2-2\\cdot' + a + '\\cdot' + b + '\\cdot\\cos' + ang + '^\\circ=' + c2 + '$.'), same('$BC=' + val.tex() + '$.')],
      barem: B8,
      selfTest() { const A = [0, 0], B = [a, 0], Cc = [b * Math.cos(ang * Math.PI / 180), b * Math.sin(ang * Math.PI / 180)]; return Math.abs(dist(B, Cc) - val.num()) < 1e-9 ? true : 'side'; }
    };
  }
  function famCosAngle(r) {
    const [a, b, c, ang] = r.pick(COSANG);
    return {
      sig: 'ca:' + a + b + c,
      text: join(UL('Laturile unui triunghi sunt de ' + a + ' {u}, ' + b + ' {u} și ' + c + ' {u}. Aflați măsura (în grade) a unghiului opus laturii de ' + c + ' {u}.', 'Стороны треугольника равны ' + a + ' {u}, ' + b + ' {u} и ' + c + ' {u}. Найдите величину (в градусах) угла, лежащего против стороны ' + c + ' {u}.', 'The sides of a triangle are ' + a + ' {u}, ' + b + ' {u} and ' + c + ' {u}. Find the angle (in degrees) opposite the side ' + c + ' {u}.'), same('')),
      fields: [{ label: L('Unghi (grade):', 'Угол (в градусах):', 'Angle (degrees):'), type: 'num', ans: new Fr(ang) }],
      hint: L('$\\cos\\gamma=\\dfrac{a^2+b^2-c^2}{2ab}$.', '$\\cos\\gamma=\\dfrac{a^2+b^2-c^2}{2ab}$.', '$\\cos\\gamma=\\dfrac{a^2+b^2-c^2}{2ab}$.'),
      sol: [same('$\\cos\\gamma=\\dfrac{' + a + '^2+' + b + '^2-' + c + '^2}{2\\cdot' + a + '\\cdot' + b + '}=' + new Fr(a * a + b * b - c * c, 2 * a * b).tex() + '$.'), same('$\\gamma=' + ang + '^\\circ$.')],
      barem: B8,
      selfTest() { return Math.abs(Math.acos((a * a + b * b - c * c) / (2 * a * b)) * 180 / Math.PI - ang) < 1e-7 ? true : 'angle'; }
    };
  }
  function famSinArea(r) {
    const a = r.int(2, 12), b = r.int(2, 12), ang = r.pick([30, 45, 60, 120, 135, 150, 90]);
    const val = ang === 90 ? new Fr(a * b, 2) : exactVal(new Fr(a * b, 2).mul(SIN[ang][0].mul(2)).div(2).mul(2), SIN[ang][1]);
    // sin: 30 -> 1/2, 45 -> √2/2, 60 -> √3/2  => S = ab/2 * sin
    const coef = new Fr(a * b, 2);
    const area_ = ang === 90 ? coef : ang === 30 || ang === 150 ? coef.mul(new Fr(1, 2)) : exactVal(coef.mul(new Fr(1, 2)), ang === 45 || ang === 135 ? 2 : 3);
    void val;
    return {
      sig: 'sa:' + a + b + ang,
      text: join(UL('Două laturi ale unui triunghi sunt de ' + a + ' {u} și ' + b + ' {u}, iar unghiul dintre ele are ' + ang + '°. Aflați aria triunghiului.', 'Две стороны треугольника равны ' + a + ' {u} и ' + b + ' {u}, а угол между ними равен ' + ang + '°. Найдите площадь треугольника.', 'Two sides of a triangle are ' + a + ' {u} and ' + b + ' {u}, and the angle between them is ' + ang + '°. Find the area of the triangle.'), same('')),
      fields: FIELD(area_),
      hint: L('$S=\\frac12ab\\sin\\gamma$.', '$S=\\frac12ab\\sin\\gamma$.', '$S=\\frac12ab\\sin\\gamma$.'),
      sol: [same('$S=\\frac12\\cdot' + a + '\\cdot' + b + '\\cdot\\sin' + ang + '^\\circ=' + area_.tex() + '$.')],
      barem: B5,
      selfTest() { const th = ang * Math.PI / 180; return Math.abs(0.5 * a * b * Math.sin(th) - area_.num()) < 1e-9 ? true : 'area'; }
    };
  }
  function famCircum(r) {
    const a = r.int(2, 14), ang = r.pick([30, 45, 60, 120, 135, 150]);
    const s = ang === 30 || ang === 150 ? 1 : ang === 45 || ang === 135 ? 2 : 3; // R = a/(2 sin A)
    const val = ang === 30 || ang === 150 ? new Fr(a) : ang === 45 || ang === 135 ? exactVal(new Fr(a, 2), 2) : exactVal(new Fr(a, 3), 3);
    void s;
    return {
      sig: 'cr:' + a + ang,
      text: join(UL('În triunghiul $ABC$: $BC=' + a + '$ {u} și $m(\\angle A)=' + ang + '^\\circ$. Aflați raza cercului circumscris triunghiului.', 'В треугольнике $ABC$: $BC=' + a + '$ {u} и $m(\\angle A)=' + ang + '^\\circ$. Найдите радиус окружности, описанной около треугольника.', 'In triangle $ABC$: $BC=' + a + '$ {u} and $m(\\angle A)=' + ang + '^\\circ$. Find the circumradius.'), same('')),
      fields: FIELD(val),
      hint: L('Teorema sinusurilor: $\\dfrac{BC}{\\sin A}=2R$.', 'Теорема синусов: $\\dfrac{BC}{\\sin A}=2R$.', 'Law of sines: $\\dfrac{BC}{\\sin A}=2R$.'),
      sol: [same('$2R=\\dfrac{' + a + '}{\\sin' + ang + '^\\circ}\\Rightarrow R=' + val.tex() + '$.')],
      barem: B5,
      selfTest() { return Math.abs(a / (2 * Math.sin(ang * Math.PI / 180)) - val.num()) < 1e-9 ? true : 'R'; }
    };
  }

  const th = (h, p) => ({ h, p });
  C.registerTopic({
    id: 'plane-triangles', n: 10,
    title: L('Triunghiuri și asemănare', 'Треугольники и подобие', 'Triangles and similarity'),
    max: 8,
    families: [
      { id: 'tr-right', lvl: 1, exam: false, gen: famRight },
      { id: 'tr-midline', lvl: 1, exam: false, gen: famMidline },
      { id: 'tr-sinarea', lvl: 1, exam: false, gen: famSinArea },
      { id: 'tr-rightangle', lvl: 2, exam: false, gen: famRightAngle },
      { id: 'tr-heron', lvl: 2, exam: false, gen: famHeron },
      { id: 'tr-bisector', lvl: 2, exam: false, gen: famBisector },
      { id: 'tr-similar', lvl: 2, exam: false, gen: famSimilar },
      { id: 'tr-cosside', lvl: 3, exam: true, gen: famCosSide },
      { id: 'tr-cosangle', lvl: 3, exam: true, gen: famCosAngle },
      { id: 'tr-bislen', lvl: 3, exam: true, gen: famBisectorLen },
      { id: 'tr-circum', lvl: 3, exam: true, gen: famCircum }
    ],
    theory: [
      th(L('1. Triunghiul dreptunghic', '1. Прямоугольный треугольник', '1. The right triangle'), L('$c^2=a^2+b^2$, $\\ S=\\frac{ab}2$, $\\ h_c=\\frac{ab}c$, $\\ r=\\frac{a+b-c}2$, $\\ R=\\frac c2$.', '$c^2=a^2+b^2$, $\\ S=\\frac{ab}2$, $\\ h_c=\\frac{ab}c$, $\\ r=\\frac{a+b-c}2$, $\\ R=\\frac c2$.', '$c^2=a^2+b^2$, $\\ S=\\frac{ab}2$, $\\ h_c=\\frac{ab}c$, $\\ r=\\frac{a+b-c}2$, $\\ R=\\frac c2$.')),
      th(L('2. Formule pentru arie', '2. Формулы площади', '2. Area formulas'), L('$S=\\sqrt{p(p-a)(p-b)(p-c)}$, $\\ S=\\frac12ab\\sin C$, $\\ S=pr$, $\\ R=\\frac{abc}{4S}$.', '$S=\\sqrt{p(p-a)(p-b)(p-c)}$, $\\ S=\\frac12ab\\sin C$, $\\ S=pr$, $\\ R=\\frac{abc}{4S}$.', '$S=\\sqrt{p(p-a)(p-b)(p-c)}$, $\\ S=\\frac12ab\\sin C$, $\\ S=pr$, $\\ R=\\frac{abc}{4S}$.')),
      th(L('3. Teoremele cosinusului și sinusului', '3. Теоремы косинусов и синусов', '3. Laws of cosines and sines'), L('$a^2=b^2+c^2-2bc\\cos A$, $\\ \\dfrac a{\\sin A}=2R$.', '$a^2=b^2+c^2-2bc\\cos A$, $\\ \\dfrac a{\\sin A}=2R$.', '$a^2=b^2+c^2-2bc\\cos A$, $\\ \\dfrac a{\\sin A}=2R$.')),
      th(L('4. Bisectoarea', '4. Биссектриса', '4. The bisector'), L('$\\dfrac{BD}{DC}=\\dfrac{AB}{AC}$; lungimea bisectoarei: $AD^2=AB\\cdot AC-BD\\cdot DC$.', '$\\dfrac{BD}{DC}=\\dfrac{AB}{AC}$; длина биссектрисы: $AD^2=AB\\cdot AC-BD\\cdot DC$.', '$\\dfrac{BD}{DC}=\\dfrac{AB}{AC}$; bisector length: $AD^2=AB\\cdot AC-BD\\cdot DC$.')),
      th(L('5. Asemănarea', '5. Подобие', '5. Similarity'), L('Dacă $MN\\parallel AC$, atunci $\\triangle BMN\\sim\\triangle BAC$; raportul perimetrelor $=k$, al ariilor $=k^2$. Linia mijlocie $=\\frac12$ din latura paralelă.', 'Если $MN\\parallel AC$, то $\\triangle BMN\\sim\\triangle BAC$; отношение периметров $=k$, площадей $=k^2$. Средняя линия равна половине параллельной стороны.', 'If $MN\\parallel AC$ then $\\triangle BMN\\sim\\triangle BAC$; the ratio of perimeters is $k$, of areas $k^2$. A midline is half of the parallel side.')),
      th(L('6. Introducerea răspunsului', '6. Ввод ответа', '6. Typing the answer'), L('Exemple: <code>105</code>, <code>2√10</code>, <code>3*√3/2</code>, <code>25/3</code>.', 'Примеры: <code>105</code>, <code>2√10</code>, <code>3*√3/2</code>, <code>25/3</code>.', 'Examples: <code>105</code>, <code>2√10</code>, <code>3*√3/2</code>, <code>25/3</code>.'))
    ],
    example: {
      src: L('Examen 2025, sesiunea de bază, item 8 (8 p.)', 'Экзамен 2025, претест, задание 8 (8 б.)', 'Exam 2025, pre-test, item 8 (8 pts)'),
      text: join(UL('Se dă triunghiul $ABC$ în care $AC=BC=12$ {u}, $AB=6$ {u}, iar $AD$ ($D\\in BC$) este bisectoarea unghiului $A$. Aflați lungimea bisectoarei $AD$.', 'Дан треугольник $ABC$, в котором $AC=BC=12$ {u}, $AB=6$ {u}, и $AD$ ($D\\in BC$) есть биссектриса. Найдите длину биссектрисы $AD$.', 'Given triangle $ABC$ with $AC=BC=12$ {u}, $AB=6$ {u}, and $AD$ ($D\\in BC$) the bisector. Find $AD$.'), same('')),
      steps: [
        { pts: 3, t: same('$\\cos C=\\dfrac{12^2+12^2-6^2}{2\\cdot12\\cdot12}=\\dfrac78$') },
        { pts: 3, t: same('$\\dfrac{BD}{DC}=\\dfrac{AB}{AC}=\\dfrac12,\\ BC=12\\Rightarrow CD=8$') },
        { pts: 2, t: same('$AD^2=12^2+8^2-2\\cdot12\\cdot8\\cdot\\dfrac78=40\\Rightarrow AD=2\\sqrt{10}$') }
      ],
      answer: '$AD=2\\sqrt{10}$ см'
    }
  });
})();
