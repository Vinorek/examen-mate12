/* Тема 12. Тела: куб, призма, цилиндр, конус, шар — площади и объёмы (задания 6–7). */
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
  const B5 = [{ pts: 2, t: L('Formula / elementele corpului', 'Формула / элементы тела', 'The formula / the elements of the solid') }, { pts: 2, t: L('Calcule', 'Вычисления', 'Computations') }, { pts: 1, t: L('Răspunsul', 'Ответ', 'The answer') }];
  const B8 = [{ pts: 3, t: L('Elementele corpului (raza, înălțimea...)', 'Элементы тела (радиус, высота...)', 'The elements of the solid (radius, height...)') }, { pts: 3, t: L('Aplicarea formulei', 'Применение формулы', 'Applying the formula') }, { pts: 2, t: L('Răspunsul', 'Ответ', 'The answer') }];
  const ok = (a, b) => (Math.abs(a - b) < 1e-8 * Math.max(1, Math.abs(a)) ? true : a + ' vs ' + b);
  const PI = Math.PI, S3 = Math.sqrt(3);
  const TRIP = [[3, 4, 5], [5, 12, 13], [6, 8, 10], [8, 15, 17], [9, 12, 15], [7, 24, 25], [12, 16, 20], [10, 24, 26]];

  /* ---------- 1. куб ---------- */
  function famCube(r) {
    const a = r.int(2, 9), mode = r.pick(['vol', 'edges', 'edge', 'diag']);
    let text, ans, sol, hint, test;
    if (mode === 'vol') {
      ans = new Fr(6 * a * a);
      text = UL('Volumul unui cub este de ' + a * a * a + ' {u3}. Aflați aria totală a cubului.', 'Объём куба равен ' + a * a * a + ' {u3}. Найдите площадь полной поверхности куба.', 'The volume of a cube is ' + a * a * a + ' {u3}. Find the total surface area of the cube.');
      sol = [same('$a^3=' + a * a * a + '\\Rightarrow a=' + a + '$.'), same('$S=6a^2=6\\cdot' + a * a + '=' + 6 * a * a + '$.')];
      hint = L('Aflați muchia din volum: $a=\\sqrt[3]{V}$.', 'Найдите ребро по объёму: $a=\\sqrt[3]{V}$.', 'Find the edge from the volume: $a=\\sqrt[3]{V}$.');
      test = () => ok(6 * Math.cbrt(a * a * a) ** 2, ans.num());
    } else if (mode === 'edges') {
      ans = new Fr(6 * a * a);
      text = UL('Suma lungimilor muchiilor unui cub este de ' + 12 * a + ' {u}. Aflați aria totală a cubului.', 'Сумма длин рёбер куба равна ' + 12 * a + ' {u}. Найдите площадь полной поверхности куба.', 'The sum of the edge lengths of a cube is ' + 12 * a + ' {u}. Find the total surface area of the cube.');
      sol = [same('$12a=' + 12 * a + '\\Rightarrow a=' + a + '$.'), same('$S=6a^2=' + 6 * a * a + '$.')];
      hint = L('Cubul are 12 muchii egale.', 'У куба 12 равных рёбер.', 'A cube has 12 equal edges.');
      test = () => ok(6 * (12 * a / 12) ** 2, ans.num());
    } else if (mode === 'edge') {
      ans = exactVal(new Fr(a), 3);
      text = UL('Muchia unui cub este de ' + a + ' {u}. Aflați lungimea diagonalei cubului.', 'Ребро куба равно ' + a + ' {u}. Найдите длину диагонали куба.', 'The edge of a cube is ' + a + ' {u}. Find the length of the space diagonal.');
      sol = [same('$d=\\sqrt{a^2+a^2+a^2}=a\\sqrt3=' + ans.tex() + '$.')];
      hint = L('Diagonala cubului $=a\\sqrt3$.', 'Диагональ куба $=a\\sqrt3$.', 'The space diagonal $=a\\sqrt3$.');
      test = () => ok(Math.sqrt(3 * a * a), ans.num());
    } else {
      ans = new Fr(a * a * a);
      text = UL('Diagonala unui cub are lungimea de $' + (a === 1 ? '' : a) + '\\sqrt3$ {u}. Aflați volumul cubului.', 'Диагональ куба равна $' + (a === 1 ? '' : a) + '\\sqrt3$ {u}. Найдите объём куба.', 'The space diagonal of a cube is $' + (a === 1 ? '' : a) + '\\sqrt3$ {u}. Find the volume of the cube.');
      sol = [same('$a\\sqrt3=' + (a === 1 ? '' : a) + '\\sqrt3\\Rightarrow a=' + a + '$.'), same('$V=a^3=' + a * a * a + '$.')];
      hint = L('Diagonala cubului $=a\\sqrt3$.', 'Диагональ куба $=a\\sqrt3$.', 'The space diagonal $=a\\sqrt3$.');
      test = () => ok((a * S3 / S3) ** 3, ans.num());
    }
    return { sig: 'cube:' + mode + a, text: join(text, same('')), fields: FIELD(ans), hint, sol, barem: B5, selfTest: test };
  }

  /* ---------- 2. правильная четырёхугольная призма: основание a, боковая диагональ ---------- */
  const QASK = {
    V: { t: UL('volumul prismei', 'объём призмы', 'the volume of the prism') },
    Sl: { t: UL('aria laterală', 'площадь боковой поверхности', 'the lateral surface area') },
    St: { t: UL('aria totală', 'площадь полной поверхности', 'the total surface area') },
    D: { t: UL('lungimea diagonalei prismei', 'длину диагонали призмы', 'the length of the diagonal of the prism') }
  };
  function famPrismQuad(r) {
    const [x, y, z] = r.pick(TRIP), swap = r.int(0, 1), k = r.pick(['V', 'Sl', 'St', 'D']);
    const a = swap ? x : y, h = swap ? y : x, d = z;
    const val = k === 'V' ? new Fr(a * a * h) : k === 'Sl' ? new Fr(4 * a * h) : k === 'St' ? new Fr(2 * a * a + 4 * a * h) : radical(new Fr(2 * a * a + h * h));
    return {
      sig: 'pq:' + a + h + k,
      text: join(UL('Într-o prismă patrulateră regulată aria bazei este de ' + a * a + ' {u2}, iar diagonala unei fețe laterale — de ' + d + ' {u}. Aflați ', 'В правильной четырёхугольной призме площадь основания равна ' + a * a + ' {u2}, а длина диагонали боковой грани равна ' + d + ' {u}. Найдите ', 'In a regular quadrangular prism the base area is ' + a * a + ' {u2} and the diagonal of a lateral face is ' + d + ' {u}. Find '), QASK[k].t, same('.')),
      fields: FIELD(val),
      hint: L('Latura bazei $a=\\sqrt{S_b}$; înălțimea din triunghiul dreptunghic: $h=\\sqrt{d^2-a^2}$.', 'Сторона основания $a=\\sqrt{S_b}$; высота из прямоугольного треугольника: $h=\\sqrt{d^2-a^2}$.', 'The base side $a=\\sqrt{S_b}$; the height from the right triangle: $h=\\sqrt{d^2-a^2}$.'),
      sol: [same('$a=\\sqrt{' + a * a + '}=' + a + '$, $\\ h=\\sqrt{' + d + '^2-' + a + '^2}=' + h + '$.'), same(k === 'V' ? '$V=a^2h=' + val.tex() + '$.' : k === 'Sl' ? '$S_l=4ah=' + val.tex() + '$.' : k === 'St' ? '$S_t=2a^2+4ah=' + val.tex() + '$.' : '$D=\\sqrt{2a^2+h^2}=' + val.tex() + '$.')],
      barem: B8,
      selfTest() { const hh = Math.sqrt(d * d - a * a); const ex = { V: a * a * hh, Sl: 4 * a * hh, St: 2 * a * a + 4 * a * hh, D: Math.sqrt(a * a + a * a + hh * hh) }[k]; return ok(ex, val.num()); }
    };
  }

  /* ---------- 3. правильная треугольная призма ---------- */
  function famPrismTri(r) {
    const a = r.int(2, 8), h = r.int(1, 9), k = r.pick(['V', 'Sl', 'St']);
    const val = k === 'V' ? exactVal(new Fr(a * a * h, 4), 3) : k === 'Sl' ? new Fr(3 * a * h) : exactVal(new Fr(a * a, 2), 3).add ? null : null;
    let ans = val;
    if (k === 'St') { ans = new C.R(3 * a * h + a * a * S3 / 2, '', ''); const q = new Fr(3 * a * h), t = exactVal(new Fr(a * a, 2), 3); ans = new C.R(q.num() + t.num(), q.tex() + '+' + t.tex(), q.txt() + '+' + t.txt()); }
    return {
      sig: 'pt:' + a + h + k,
      text: join(UL('Într-o prismă triunghiulară regulată latura bazei este de ' + a + ' {u}, iar înălțimea — de ' + h + ' {u}. Aflați ' + (k === 'V' ? 'volumul' : k === 'Sl' ? 'aria laterală' : 'aria totală') + ' prismei.', 'В правильной треугольной призме сторона основания равна ' + a + ' {u}, а высота — ' + h + ' {u}. Найдите ' + (k === 'V' ? 'объём' : k === 'Sl' ? 'площадь боковой поверхности' : 'площадь полной поверхности') + ' призмы.', 'In a regular triangular prism the base side is ' + a + ' {u} and the height is ' + h + ' {u}. Find the ' + (k === 'V' ? 'volume' : k === 'Sl' ? 'lateral surface area' : 'total surface area') + ' of the prism.'), same('')),
      fields: FIELD(ans),
      hint: L('Aria bazei (triunghi echilateral): $\\dfrac{a^2\\sqrt3}4$.', 'Площадь основания (правильный треугольник): $\\dfrac{a^2\\sqrt3}4$.', 'Base area (equilateral triangle): $\\dfrac{a^2\\sqrt3}4$.'),
      sol: [same('$S_b=\\dfrac{a^2\\sqrt3}{4}=\\dfrac{' + a * a + '\\sqrt3}{4}$.'), same(k === 'V' ? '$V=S_bh=' + ans.tex() + '$.' : k === 'Sl' ? '$S_l=3ah=' + ans.tex() + '$.' : '$S_t=3ah+2S_b=' + ans.tex() + '$.')],
      barem: B8,
      selfTest() { const Sb = a * a * S3 / 4; const ex = { V: Sb * h, Sl: 3 * a * h, St: 3 * a * h + 2 * Sb }[k]; return ok(ex, ans.num()); }
    };
  }

  /* ---------- 4. прямая призма с ромбом в основании: диагональ призмы ---------- */
  const RH = [[6, 8], [10, 24], [12, 16], [16, 30], [18, 24], [14, 48]];
  function famPrismRhombus(r) {
    let d1, d2, h, k, bigD, smallD;
    do { [d1, d2] = r.pick(RH); h = r.int(2, 14); k = r.pick(['big', 'small']); bigD = Math.max(d1, d2); smallD = Math.min(d1, d2); } while (G.sqfree((k === 'big' ? bigD : smallD) ** 2 + h * h) > 70);
    const val = radical(new Fr(k === 'big' ? bigD * bigD + h * h : smallD * smallD + h * h));
    return {
      sig: 'pr:' + d1 + d2 + h + k,
      text: join(UL('Baza unei prisme drepte este un romb cu diagonalele de ' + smallD + ' {u} și ' + bigD + ' {u}, iar muchia laterală are ' + h + ' {u}. Aflați lungimea diagonalei ' + (k === 'big' ? 'mari' : 'mici') + ' a prismei.', 'Основанием прямой призмы служит ромб с диагоналями ' + smallD + ' {u} и ' + bigD + ' {u}, боковое ребро равно ' + h + ' {u}. Найдите длину ' + (k === 'big' ? 'большей' : 'меньшей') + ' диагонали призмы.', 'The base of a right prism is a rhombus with diagonals ' + smallD + ' {u} and ' + bigD + ' {u}; the lateral edge is ' + h + ' {u}. Find the length of the ' + (k === 'big' ? 'longer' : 'shorter') + ' diagonal of the prism.'), same('')),
      fields: FIELD(val),
      hint: L('Diagonala prismei, diagonala bazei și muchia laterală formează un triunghi dreptunghic.', 'Диагональ призмы, диагональ основания и боковое ребро образуют прямоугольный треугольник.', 'The prism diagonal, the base diagonal and the lateral edge form a right triangle.'),
      sol: [same('$D^2=d^2+h^2=' + (k === 'big' ? bigD : smallD) + '^2+' + h + '^2$.'), same('$D=' + val.tex() + '$.')],
      barem: B5,
      selfTest() { return ok(Math.hypot(k === 'big' ? bigD : smallD, h), val.num()); }
    };
  }

  /* ---------- 5. цилиндр ---------- */
  const CASK = { V: ['volumul', 'объём', 'the volume'], Sl: ['aria laterală', 'площадь боковой поверхности', 'the lateral surface area'], St: ['aria totală', 'площадь полной поверхности', 'the total surface area'] };
  function famCylBasic(r) {
    const R = r.int(1, 9), h = r.int(1, 12), k = r.pick(['V', 'Sl', 'St']);
    const val = exactVal(new Fr(k === 'V' ? R * R * h : k === 'Sl' ? 2 * R * h : 2 * R * (R + h)), 1, true);
    return {
      sig: 'cy:' + R + h + k,
      text: join(UL('Un cilindru circular drept are raza bazei de ' + R + ' {u} și înălțimea de ' + h + ' {u}. Aflați ' + CASK[k][0] + '.', 'Прямой круговой цилиндр имеет радиус основания ' + R + ' {u} и высоту ' + h + ' {u}. Найдите ' + CASK[k][1] + '.', 'A right circular cylinder has base radius ' + R + ' {u} and height ' + h + ' {u}. Find ' + CASK[k][2] + '.'), same('')),
      fields: FIELD(val),
      hint: L('$V=\\pi R^2h$, $\\ S_l=2\\pi Rh$, $\\ S_t=2\\pi R(R+h)$.', '$V=\\pi R^2h$, $\\ S_l=2\\pi Rh$, $\\ S_t=2\\pi R(R+h)$.', '$V=\\pi R^2h$, $\\ S_l=2\\pi Rh$, $\\ S_t=2\\pi R(R+h)$.'),
      sol: [same('$' + (k === 'V' ? 'V=\\pi R^2h' : k === 'Sl' ? 'S_l=2\\pi Rh' : 'S_t=2\\pi R(R+h)') + '=' + val.tex() + '$.')],
      barem: B5,
      selfTest() { return ok(PI * (k === 'V' ? R * R * h : k === 'Sl' ? 2 * R * h : 2 * R * (R + h)), val.num()); }
    };
  }
  function famCylAxial(r) {
    const mode = r.pick(['diag', 'base']);
    if (mode === 'diag') {
      const d = r.pick([2, 4, 6, 8]);
      const val = exactVal(new Fr(d * d * d, 16), 2, true);
      return {
        sig: 'cd:' + d,
        text: join(UL('Secțiunea axială a unui cilindru circular drept este un pătrat cu diagonala de ' + d + ' {u}. Aflați volumul cilindrului.', 'Осевым сечением прямого кругового цилиндра является квадрат с диагональю ' + d + ' {u}. Найдите объём цилиндра.', 'The axial section of a right circular cylinder is a square with diagonal ' + d + ' {u}. Find the volume of the cylinder.'), same('')),
        fields: FIELD(val),
        hint: L('Latura pătratului $s=\\dfrac d{\\sqrt2}$; $h=s$, $R=\\dfrac s2$.', 'Сторона квадрата $s=\\dfrac d{\\sqrt2}$; $h=s$, $R=\\dfrac s2$.', 'The square side $s=\\dfrac d{\\sqrt2}$; $h=s$, $R=\\dfrac s2$.'),
        sol: [same('$s=\\dfrac{' + d + '}{\\sqrt2}=' + exactVal(new Fr(d, 2), 2).tex() + '$, $\\ R=\\dfrac s2$.'), same('$V=\\pi R^2h=\\pi\\cdot\\dfrac{s^2}{4}\\cdot s=' + val.tex() + '$.')],
        barem: B8,
        selfTest() { const s = d / Math.SQRT2; return ok(PI * (s / 2) ** 2 * s, val.num()); }
      };
    }
    const R = r.int(2, 8);
    const val = exactVal(new Fr(2 * R * R * R), 1, true);
    return {
      sig: 'cb:' + R,
      text: join(UL('Într-un cilindru circular drept înălțimea este congruentă cu diametrul bazei. Aria bazei este de $' + R * R + '\\pi$ {u2}. Aflați volumul cilindrului.', 'В прямом круговом цилиндре высота конгруэнтна диаметру основания. Площадь основания цилиндра равна $' + R * R + '\\pi$ {u2}. Найдите объём цилиндра.', 'In a right circular cylinder the height equals the base diameter. The base area is $' + R * R + '\\pi$ {u2}. Find the volume.'), same('')),
      fields: FIELD(val),
      hint: L('$\\pi R^2=' + R * R + '\\pi\\Rightarrow R$; apoi $h=2R$.', '$\\pi R^2=' + R * R + '\\pi\\Rightarrow R$; затем $h=2R$.', '$\\pi R^2=' + R * R + '\\pi\\Rightarrow R$; then $h=2R$.'),
      sol: [same('$R=' + R + '$, $h=' + 2 * R + '$.'), same('$V=\\pi R^2h=' + val.tex() + '$.')],
      barem: B5,
      selfTest() { return ok(PI * R * R * 2 * R, val.num()); }
    };
  }

  /* ---------- 6. конус: r, h, l ---------- */
  const NASK = { V: ['volumul', 'объём', 'the volume'], Sl: ['aria laterală', 'площадь боковой поверхности', 'the lateral surface area'], St: ['aria totală', 'площадь полной поверхности', 'the total surface area'] };
  function famCone(r) {
    const [x, y, l] = r.pick(TRIP), sw = r.int(0, 1), R = sw ? x : y, h = sw ? y : x, k = r.pick(['V', 'Sl', 'St']);
    const given = r.pick(['rh', 'lh', 'rl']);
    const q = k === 'V' ? new Fr(R * R * h, 3) : k === 'Sl' ? new Fr(R * l) : new Fr(R * (R + l));
    const val = exactVal(q, 1, true);
    const gtxt = given === 'rh' ? UL('raza bazei $R=' + R + '$ {u} și înălțimea $h=' + h + '$ {u}', 'радиус основания $R=' + R + '$ {u} и высота $h=' + h + '$ {u}', 'base radius $R=' + R + '$ {u} and height $h=' + h + '$ {u}')
      : given === 'lh' ? UL('generatoarea $\\ell=' + l + '$ {u} și înălțimea $h=' + h + '$ {u}', 'образующая $\\ell=' + l + '$ {u} и высота $h=' + h + '$ {u}', 'slant height $\\ell=' + l + '$ {u} and height $h=' + h + '$ {u}')
        : UL('raza bazei $R=' + R + '$ {u} și generatoarea $\\ell=' + l + '$ {u}', 'радиус основания $R=' + R + '$ {u} и образующая $\\ell=' + l + '$ {u}', 'base radius $R=' + R + '$ {u} and slant height $\\ell=' + l + '$ {u}');
    return {
      sig: 'co:' + R + h + k + given,
      text: join(UL('Un con circular drept are ', 'Прямой круговой конус имеет ', 'A right circular cone has '), gtxt, UL('. Aflați ' + NASK[k][0] + '.', '. Найдите ' + NASK[k][1] + '.', '. Find ' + NASK[k][2] + '.')),
      fields: FIELD(val),
      hint: L('$\\ell^2=R^2+h^2$; $\\ V=\\frac13\\pi R^2h$, $\\ S_l=\\pi R\\ell$, $\\ S_t=\\pi R(R+\\ell)$.', '$\\ell^2=R^2+h^2$; $\\ V=\\frac13\\pi R^2h$, $\\ S_l=\\pi R\\ell$, $\\ S_t=\\pi R(R+\\ell)$.', '$\\ell^2=R^2+h^2$; $\\ V=\\frac13\\pi R^2h$, $\\ S_l=\\pi R\\ell$, $\\ S_t=\\pi R(R+\\ell)$.'),
      sol: [same('$R=' + R + ',\\ h=' + h + ',\\ \\ell=' + l + '$ ($\\ell^2=R^2+h^2$).'), same('$' + (k === 'V' ? 'V=\\frac13\\pi R^2h' : k === 'Sl' ? 'S_l=\\pi R\\ell' : 'S_t=\\pi R(R+\\ell)') + '=' + val.tex() + '$.')],
      barem: B8,
      selfTest() { if (Math.abs(R * R + h * h - l * l) > 1e-9) return 'triple'; return ok(PI * (k === 'V' ? R * R * h / 3 : k === 'Sl' ? R * l : R * (R + l)), val.num()); }
    };
  }
  /* осевое сечение — прямоугольный треугольник: l = h√2, r = h */
  function famConeRight(r) {
    const h = r.int(1, 9), k = r.pick(['Sl', 'V', 'St']);
    const val = k === 'Sl' ? exactVal(new Fr(h * h), 2, true) : k === 'V' ? exactVal(new Fr(h * h * h, 3), 1, true) : null;
    let ans = val;
    if (k === 'St') { const a = exactVal(new Fr(h * h), 1, true), b = exactVal(new Fr(h * h), 2, true); ans = new C.R(a.num() + b.num(), a.tex() + '+' + b.tex(), a.txt() + '+' + b.txt()); }
    return {
      sig: 'cr:' + h + k,
      text: join(UL('Secțiunea axială a unui con circular drept este un triunghi dreptunghic, iar înălțimea conului este de ' + h + ' {u}. Aflați ' + NASK[k][0] + '.', 'Осевое сечение прямого кругового конуса есть прямоугольный треугольник, а высота конуса равна ' + h + ' {u}. Найдите ' + NASK[k][1] + '.', 'The axial section of a right circular cone is a right triangle and the height of the cone is ' + h + ' {u}. Find ' + NASK[k][2] + '.'), same('')),
      fields: FIELD(ans),
      hint: L('Triunghiul dreptunghic isoscel cu ipotenuza $=2R$: înălțimea $h=R$, generatoarea $\\ell=R\\sqrt2$.', 'Прямоугольный равнобедренный треугольник с гипотенузой $2R$: высота $h=R$, образующая $\\ell=R\\sqrt2$.', 'An isosceles right triangle with hypotenuse $2R$: height $h=R$, slant height $\\ell=R\\sqrt2$.'),
      sol: [same('$R=h=' + h + '$, $\\ \\ell=h\\sqrt2=' + exactVal(new Fr(h), 2).tex() + '$.'), same('$' + (k === 'V' ? 'V=\\frac13\\pi R^2h' : k === 'Sl' ? 'S_l=\\pi R\\ell' : 'S_t=\\pi R(R+\\ell)') + '=' + ans.tex() + '$.')],
      barem: B8,
      selfTest() { const l = h * Math.SQRT2; return ok(PI * (k === 'V' ? h * h * h / 3 : k === 'Sl' ? h * l : h * (h + l)), ans.num()); }
    };
  }

  /* ---------- 7. шар и переплавка ---------- */
  function famSphere(r) {
    const R = r.pick([3, 6, 9]), mode = r.pick(['surf', 'rad', 'melt']);
    const V = 4 * R * R * R / 3;
    if (mode === 'surf') {
      const val = exactVal(new Fr(4 * R * R), 1, true);
      return { sig: 'sp:' + R + mode, text: join(UL('Volumul unei sfere este de $' + V + '\\pi$ {u3}. Aflați aria sferei.', 'Объём шара равен $' + V + '\\pi$ {u3}. Найдите площадь поверхности шара.', 'The volume of a sphere is $' + V + '\\pi$ {u3}. Find its surface area.'), same('')), fields: FIELD(val), hint: L('$V=\\frac43\\pi R^3$, $\\ S=4\\pi R^2$.', '$V=\\frac43\\pi R^3$, $\\ S=4\\pi R^2$.', '$V=\\frac43\\pi R^3$, $\\ S=4\\pi R^2$.'), sol: [same('$\\frac43R^3=' + V + '\\Rightarrow R=' + R + '$.'), same('$S=4\\pi R^2=' + val.tex() + '$.')], barem: B5, selfTest() { return ok(4 * PI * (3 * V / 4) ** (2 / 3), val.num()); } };
    }
    if (mode === 'rad') {
      const val = new Fr(R);
      return { sig: 'sp:' + R + mode, text: join(UL('Aria unei sfere este de $' + 4 * R * R + '\\pi$ {u2}. Aflați raza sferei.', 'Площадь поверхности шара равна $' + 4 * R * R + '\\pi$ {u2}. Найдите радиус шара.', 'The surface area of a sphere is $' + 4 * R * R + '\\pi$ {u2}. Find the radius.'), same('')), fields: FIELD(val), hint: L('$S=4\\pi R^2$.', '$S=4\\pi R^2$.', '$S=4\\pi R^2$.'), sol: [same('$4R^2=' + 4 * R * R + '\\Rightarrow R=' + R + '$.')], barem: B5, selfTest() { return ok(Math.sqrt(4 * R * R / 4), R); } };
    }
    const val = new Fr(4 * R, 3);
    return { sig: 'sp:' + R + mode, text: join(UL('O bilă metalică cu volumul de $' + V + '\\pi$ {u3} a fost topită și turnată într-un cilindru circular drept cu raza bazei congruentă cu raza bilei. Aflați înălțimea cilindrului.', 'Металлический шар с объёмом $' + V + '\\pi$ {u3} расплавили в прямой круговой цилиндр с радиусом основания, конгруэнтным радиусу шара. Определите длину высоты цилиндра.', 'A metal ball of volume $' + V + '\\pi$ {u3} is melted into a right circular cylinder whose base radius equals the radius of the ball. Find the height of the cylinder.'), same('')), fields: FIELD(val), hint: L('Volumele sunt egale: $\\frac43\\pi R^3=\\pi R^2h$.', 'Объёмы равны: $\\frac43\\pi R^3=\\pi R^2h$.', 'The volumes are equal: $\\frac43\\pi R^3=\\pi R^2h$.'), sol: [same('$R=' + R + '$.'), same('$\\frac43\\pi R^3=\\pi R^2h\\Rightarrow h=\\frac43R=' + val.tex() + '$.')], barem: B8, selfTest() { return ok(V * PI / (PI * R * R), val.num()); } };
  }

  /* ---------- 8. сечение конуса плоскостью, параллельной основанию (экзамен 2025) ---------- */
  function famConeSection(r) {
    for (;;) {
      const R = r.int(2, 6), H = r.int(3, 12), d = r.int(1, H - 1);
      if ((R * R * H) % 3 !== 0) continue;
      const V = new Fr(R * R * H, 3), rs = new Fr(R * d, H);
      const val = exactVal(rs.mul(rs), 1, true);
      return {
        sig: 'cs:' + R + H + d,
        text: join(UL('Într-un con circular drept înălțimea are ' + H + ' {u}, iar volumul este de $' + V.tex() + '\\pi$ {u3}. La distanța de ' + d + ' {u} de vârf se duce un plan paralel cu baza. Aflați aria secțiunii.', 'В прямом круговом конусе высота имеет длину ' + H + ' {u}, а объём равен $' + V.tex() + '\\pi$ {u3}. На расстоянии ' + d + ' {u} от вершины проведена плоскость, параллельная основанию. Найдите площадь сечения.', 'In a right circular cone the height is ' + H + ' {u} and the volume is $' + V.tex() + '\\pi$ {u3}. A plane parallel to the base is drawn at distance ' + d + ' {u} from the apex. Find the area of the section.'), same('')),
        fields: FIELD(val),
        hint: L('Aflați raza bazei din volum; secțiunea este un cerc asemenea cu baza, raportul $\\frac dH$.', 'Найдите радиус основания из объёма; сечение — круг, подобный основанию, с коэффициентом $\\frac dH$.', 'Find the base radius from the volume; the section is a circle similar to the base with ratio $\\frac dH$.'),
        sol: [same('$\\frac13\\pi R^2\\cdot' + H + '=' + V.tex() + '\\pi\\Rightarrow R=' + R + '$.'), same('$\\dfrac{r}{R}=\\dfrac{' + d + '}{' + H + '}\\Rightarrow r=' + rs.tex() + '$.'), same('$S=\\pi r^2=' + val.tex() + '$.')],
        barem: [{ pts: 2, t: L('Raza bazei', 'Радиус основания', 'The base radius') }, { pts: 2, t: L('Raportul de asemănare', 'Отношение подобия', 'The similarity ratio') }, { pts: 2, t: L('Raza secțiunii', 'Радиус сечения', 'The section radius') }, { pts: 2, t: L('Aria secțiunii', 'Площадь сечения', 'The section area') }],
        selfTest() { const Rn = Math.sqrt(3 * (V.num() * PI) / (PI * H)); const rn = Rn * d / H; return ok(PI * rn * rn, val.num()); }
      };
    }
  }

  /* ---------- 9. шар и куб: вписанный / описанный ---------- */
  function famSphereCube(r) {
    const a = r.int(2, 10), mode = r.pick(['in', 'out']), what = r.pick(['V', 'S']);
    const val = mode === 'in' ? (what === 'V' ? exactVal(new Fr(a * a * a, 6), 1, true) : exactVal(new Fr(a * a), 1, true))
      : (what === 'V' ? exactVal(new Fr(a * a * a, 2), 3, true) : exactVal(new Fr(3 * a * a), 1, true));
    return {
      sig: 'sc:' + a + mode + what,
      text: join(UL('Muchia unui cub este de ' + a + ' {u}. Aflați ' + (what === 'V' ? 'volumul' : 'aria') + ' sferei ' + (mode === 'in' ? 'înscrise în cub' : 'circumscrise cubului') + '.', 'Ребро куба равно ' + a + ' {u}. Найдите ' + (what === 'V' ? 'объём' : 'площадь поверхности') + ' шара, ' + (mode === 'in' ? 'вписанного в куб' : 'описанного около куба') + '.', 'The edge of a cube is ' + a + ' {u}. Find the ' + (what === 'V' ? 'volume' : 'surface area') + ' of the ' + (mode === 'in' ? 'sphere inscribed in the cube' : 'sphere circumscribed about the cube') + '.'), same('')),
      fields: FIELD(val),
      hint: mode === 'in' ? L('Raza sferei înscrise $R=\\frac a2$.', 'Радиус вписанного шара $R=\\frac a2$.', 'The radius of the inscribed sphere is $R=\\frac a2$.') : L('Diametrul sferei circumscrise este diagonala cubului: $2R=a\\sqrt3$.', 'Диаметр описанного шара — диагональ куба: $2R=a\\sqrt3$.', 'The diameter of the circumscribed sphere is the cube diagonal: $2R=a\\sqrt3$.'),
      sol: [same(mode === 'in' ? '$R=\\dfrac a2=' + new Fr(a, 2).tex() + '$.' : '$R=\\dfrac{a\\sqrt3}2=' + exactVal(new Fr(a, 2), 3).tex() + '$.'), same('$' + (what === 'V' ? 'V=\\frac43\\pi R^3' : 'S=4\\pi R^2') + '=' + val.tex() + '$.')],
      barem: B8,
      selfTest() { const Rn = mode === 'in' ? a / 2 : a * S3 / 2; return ok(what === 'V' ? 4 / 3 * PI * Rn ** 3 : 4 * PI * Rn * Rn, val.num()); }
    };
  }

  const th = (h, p) => ({ h, p });
  C.registerTopic({
    id: 'solids', n: 12,
    title: L('Corpuri geometrice', 'Тела: призма, цилиндр, конус, шар', 'Solids: prism, cylinder, cone, sphere'),
    max: 8,
    families: [
      { id: 'so-cube', lvl: 1, exam: false, gen: famCube },
      { id: 'so-cyl', lvl: 1, exam: false, gen: famCylBasic },
      { id: 'so-sphere', lvl: 1, exam: false, gen: famSphere },
      { id: 'so-prism-quad', lvl: 2, exam: false, gen: famPrismQuad },
      { id: 'so-prism-tri', lvl: 2, exam: false, gen: famPrismTri },
      { id: 'so-cone', lvl: 2, exam: false, gen: famCone },
      { id: 'so-cyl-axial', lvl: 2, exam: false, gen: famCylAxial },
      { id: 'so-prism-rhomb', lvl: 3, exam: true, gen: famPrismRhombus },
      { id: 'so-cone-right', lvl: 3, exam: true, gen: famConeRight },
      { id: 'so-cone-section', lvl: 3, exam: true, gen: famConeSection },
      { id: 'so-sphere-cube', lvl: 3, exam: true, gen: famSphereCube }
    ],
    theory: [
      th(L('1. Cub și prismă', '1. Куб и призма', '1. Cube and prism'), L('Cub: $V=a^3$, $S=6a^2$, diagonala $=a\\sqrt3$. Prismă: $V=S_bh$, $S_l=P_bh$. Prismă patrulateră regulată: diagonala $D=\\sqrt{2a^2+h^2}$.', 'Куб: $V=a^3$, $S=6a^2$, диагональ $=a\\sqrt3$. Призма: $V=S_bh$, $S_l=P_bh$. Правильная четырёхугольная призма: диагональ $D=\\sqrt{2a^2+h^2}$.', 'Cube: $V=a^3$, $S=6a^2$, diagonal $=a\\sqrt3$. Prism: $V=S_bh$, $S_l=P_bh$. Regular quadrangular prism: diagonal $D=\\sqrt{2a^2+h^2}$.')),
      th(L('2. Cilindru', '2. Цилиндр', '2. Cylinder'), L('$V=\\pi R^2h$, $\\ S_l=2\\pi Rh$, $\\ S_t=2\\pi R(R+h)$. Secțiunea axială — dreptunghi $2R\\times h$.', '$V=\\pi R^2h$, $\\ S_l=2\\pi Rh$, $\\ S_t=2\\pi R(R+h)$. Осевое сечение — прямоугольник $2R\\times h$.', '$V=\\pi R^2h$, $\\ S_l=2\\pi Rh$, $\\ S_t=2\\pi R(R+h)$. The axial section is a $2R\\times h$ rectangle.')),
      th(L('3. Con', '3. Конус', '3. Cone'), L('$\\ell^2=R^2+h^2$; $V=\\frac13\\pi R^2h$, $\\ S_l=\\pi R\\ell$, $\\ S_t=\\pi R(R+\\ell)$. Secțiune paralelă cu baza — cerc asemenea, raportul $=\\frac{\\text{distanța de la vârf}}{h}$.', '$\\ell^2=R^2+h^2$; $V=\\frac13\\pi R^2h$, $\\ S_l=\\pi R\\ell$, $\\ S_t=\\pi R(R+\\ell)$. Сечение, параллельное основанию, — подобный круг, коэффициент $=\\frac{\\text{расстояние от вершины}}{h}$.', '$\\ell^2=R^2+h^2$; $V=\\frac13\\pi R^2h$, $\\ S_l=\\pi R\\ell$, $\\ S_t=\\pi R(R+\\ell)$. A section parallel to the base is a similar circle with ratio $=\\frac{\\text{distance from the apex}}{h}$.')),
      th(L('4. Sferă', '4. Шар', '4. Sphere'), L('$V=\\frac43\\pi R^3$, $\\ S=4\\pi R^2$. Cub înscris: $R=\\frac a2$; circumscris: $2R=a\\sqrt3$. La topire volumul se păstrează.', '$V=\\frac43\\pi R^3$, $\\ S=4\\pi R^2$. Вписанный в куб шар: $R=\\frac a2$; описанный: $2R=a\\sqrt3$. При переплавке объём сохраняется.', '$V=\\frac43\\pi R^3$, $\\ S=4\\pi R^2$. Sphere inscribed in a cube: $R=\\frac a2$; circumscribed: $2R=a\\sqrt3$. Melting preserves the volume.')),
      th(L('5. Introducerea răspunsului', '5. Ввод ответа', '5. Typing the answer'), L('Răspunsuri cu $\\pi$ și radicali: <code>16*π</code>, <code>4*√2*π</code>, <code>2*√3</code>, <code>4*π/3</code>.', 'Ответы с $\\pi$ и корнями: <code>16*π</code>, <code>4*√2*π</code>, <code>2*√3</code>, <code>4*π/3</code>.', 'Answers with $\\pi$ and radicals: <code>16*π</code>, <code>4*√2*π</code>, <code>2*√3</code>, <code>4*π/3</code>.'))
    ],
    example: {
      src: L('Examen 2025, sesiunea de bază, item 6 (5 p.)', 'Экзамен 2025, основная сессия, задание 6 (5 б.)', 'Exam 2025, main session, item 6 (5 pts)'),
      text: join(UL('Într-un cilindru circular drept înălțimea este congruentă cu diametrul bazei. Aria bazei este de $4\\pi$ {u2}. Aflați volumul cilindrului.', 'В прямом круговом цилиндре высота конгруэнтна диаметру основания. Площадь основания цилиндра равна $4\\pi$ {u2}. Найдите объём цилиндра.', 'In a right circular cylinder the height equals the base diameter. The base area is $4\\pi$ {u2}. Find the volume.'), same('')),
      steps: [
        { pts: 2, t: same('$\\pi R^2=4\\pi\\Rightarrow R=2$') },
        { pts: 2, t: same('$h=2R=4$') },
        { pts: 1, t: same('$V=\\pi R^2h=16\\pi$') }
      ],
      answer: '$V=16\\pi$ см$^3$'
    }
  });
})();
