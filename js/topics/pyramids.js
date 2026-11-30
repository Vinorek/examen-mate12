/* Тема 13. Пирамиды и двугранные углы: правильные пирамиды, боковые грани под одним углом к основанию,
   перпендикуляр к плоскости, отрезок, пересекающий плоскость, усечённая пирамида, сечение (задания 7–8). */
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
  const B5 = [{ pts: 2, t: L('Elementele piramidei (apotema, muchia...)', 'Элементы пирамиды (апофема, ребро...)', 'The elements of the pyramid (apothem, edge...)') }, { pts: 2, t: L('Aplicarea formulei', 'Применение формулы', 'Applying the formula') }, { pts: 1, t: L('Răspunsul', 'Ответ', 'The answer') }];
  const B8 = [{ pts: 2, t: L('Construcția / unghiul diedru', 'Построение / двугранный угол', 'The construction / the dihedral angle') }, { pts: 3, t: L('Raza cercului înscris în bază', 'Радиус вписанной в основание окружности', 'The radius of the circle inscribed in the base') }, { pts: 3, t: L('Mărimea cerută', 'Требуемая величина', 'The required quantity') }];
  const ok = (a, b) => (Math.abs(a - b) < 1e-8 * Math.max(1, Math.abs(a)) ? true : a + ' vs ' + b);
  const TRIP = [[3, 4, 5], [5, 12, 13], [6, 8, 10], [8, 15, 17], [9, 12, 15], [7, 24, 25], [12, 16, 20], [10, 24, 26]];
  const sub3 = (p, q) => [p[0] - q[0], p[1] - q[1], p[2] - q[2]];
  const cross = (u, v) => [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
  const norm = u => Math.hypot(u[0], u[1], u[2]);
  const dot = (u, v) => u[0] * v[0] + u[1] * v[1] + u[2] * v[2];
  const triArea = (P, Q, R_) => norm(cross(sub3(Q, P), sub3(R_, P))) / 2;
  const shoelace = pts => { let s = 0; pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length]; s += p[0] * q[1] - q[0] * p[1]; }); return Math.abs(s) / 2; };

  /* ---------- 1. правильная четырёхугольная пирамида ---------- */
  const ASK4 = {
    V: ['volumul', 'объём', 'the volume'], Sl: ['aria laterală', 'площадь боковой поверхности', 'the lateral surface area'],
    m: ['lungimea apotemei', 'длину апофемы', 'the apothem'], e: ['lungimea muchiei laterale', 'длину бокового ребра', 'the lateral edge']
  };
  function famReg4(r) {
    for (;;) {
      const [x, y, z] = r.pick(TRIP), sw = r.int(0, 1);
      const half = sw ? x : y, h = sw ? y : x, m = z, a = 2 * half;
      const k = r.pick(['V', 'Sl', 'm', 'e']);
      if (k === 'V' && (a * a * h) % 3 !== 0) continue;
      if (k === 'e' && G.sqfree(h * h + 2 * half * half) > 70) continue;
      const val = k === 'V' ? new Fr(a * a * h, 3) : k === 'Sl' ? new Fr(2 * a * m) : k === 'm' ? new Fr(m) : radical(new Fr(h * h + a * a / 2));
      const given = r.pick(['ah', 'sv']);
      if (given === 'sv' && (a * a * h) % 3 !== 0) continue;
      const V = new Fr(a * a * h, 3);
      const text = given === 'ah' ? UL('Într-o piramidă patrulateră regulată latura bazei este de ' + a + ' {u}, iar înălțimea — de ' + h + ' {u}. Aflați ', 'В правильной четырёхугольной пирамиде сторона основания равна ' + a + ' {u}, а высота — ' + h + ' {u}. Найдите ', 'In a regular quadrangular pyramid the base side is ' + a + ' {u} and the height is ' + h + ' {u}. Find ')
        : UL('Volumul unei piramide patrulatere regulate este de ' + V.tex() + ' {u3}, iar aria bazei — de ' + a * a + ' {u2}. Aflați ', 'Объём правильной четырёхугольной пирамиды равен $' + V.tex() + '$ {u3}, а площадь основания равна ' + a * a + ' {u2}. Найдите ', 'The volume of a regular quadrangular pyramid is $' + V.tex() + '$ {u3} and the base area is ' + a * a + ' {u2}. Find ');
      return {
        sig: 'r4:' + a + h + k + given,
        text: join(text, UL(ASK4[k][0] + '.', ASK4[k][1] + '.', ASK4[k][2] + '.')),
        fields: FIELD(val),
        hint: L('Apotema $m=\\sqrt{h^2+\\left(\\frac a2\\right)^2}$; muchia laterală $e=\\sqrt{h^2+\\frac{a^2}2}$; $V=\\frac13a^2h$, $\\ S_l=2am$.', 'Апофема $m=\\sqrt{h^2+\\left(\\frac a2\\right)^2}$; боковое ребро $e=\\sqrt{h^2+\\frac{a^2}2}$; $V=\\frac13a^2h$, $\\ S_l=2am$.', 'Apothem $m=\\sqrt{h^2+\\left(\\frac a2\\right)^2}$; lateral edge $e=\\sqrt{h^2+\\frac{a^2}2}$; $V=\\frac13a^2h$, $\\ S_l=2am$.'),
        sol: [same(given === 'sv' ? '$a=\\sqrt{' + a * a + '}=' + a + '$, $\\ h=\\dfrac{3V}{S_b}=' + h + '$.' : '$a=' + a + ',\\ h=' + h + '$.'), same('$m=\\sqrt{' + h + '^2+' + half + '^2}=' + m + '$.'), same(k === 'V' ? '$V=\\frac13a^2h=' + val.tex() + '$.' : k === 'Sl' ? '$S_l=2am=2\\cdot' + a + '\\cdot' + m + '=' + val.tex() + '$.' : k === 'm' ? '$m=' + m + '$.' : '$e=\\sqrt{h^2+\\frac{a^2}2}=' + val.tex() + '$.')],
        barem: B5,
        selfTest() {
          const A = [[half, half, 0], [-half, half, 0], [-half, -half, 0], [half, -half, 0]], T = [0, 0, h];
          let Sl = 0; for (let i = 0; i < 4; i++) Sl += triArea(T, A[i], A[(i + 1) % 4]);
          const mid = [(A[0][0] + A[1][0]) / 2, (A[0][1] + A[1][1]) / 2, 0];
          const ex = { V: a * a * h / 3, Sl, m: norm(sub3(T, mid)), e: norm(sub3(T, A[0])) }[k];
          return ok(ex, val.num());
        }
      };
    }
  }

  /* ---------- 2. правильная треугольная пирамида ---------- */
  const T3 = [];
  for (let h = 1; h <= 12; h++) for (let t = 1; t <= 8; t++) { const e2 = h * h + 3 * t * t; if (isSquare(e2)) T3.push([h, 3 * t, Math.sqrt(e2)]); }
  function famReg3(r) {
    const [h, a, e] = r.pick(T3), k = r.pick(['e', 'V', 'm']);
    const val = k === 'e' ? new Fr(e) : k === 'V' ? exactVal(new Fr(a * a * h, 12), 3) : radical(new Fr(h * h + a * a / 12));
    return {
      sig: 'r3:' + h + a + k,
      text: join(UL('Într-o piramidă triunghiulară regulată înălțimea are ' + h + ' {u}, iar muchia bazei — ' + a + ' {u}. Aflați ', 'В правильной треугольной пирамиде высота имеет длину ' + h + ' {u}, а ребро основания — ' + a + ' {u}. Найдите ', 'In a regular triangular pyramid the height is ' + h + ' {u} and the base edge is ' + a + ' {u}. Find '), k === 'e' ? UL('lungimea muchiei laterale.', 'длину бокового ребра.', 'the lateral edge.') : k === 'V' ? UL('volumul piramidei.', 'объём пирамиды.', 'the volume of the pyramid.') : UL('lungimea apotemei piramidei.', 'длину апофемы пирамиды.', 'the apothem of the pyramid.')),
      fields: FIELD(val),
      hint: L('Piciorul înălțimii este centrul bazei: distanța până la vârf $R=\\dfrac a{\\sqrt3}$, până la latură $\\rho=\\dfrac a{2\\sqrt3}$.', 'Основание высоты — центр основания: расстояние до вершины $R=\\dfrac a{\\sqrt3}$, до стороны $\\rho=\\dfrac a{2\\sqrt3}$.', 'The foot of the height is the centre of the base: distance to a vertex $R=\\dfrac a{\\sqrt3}$, to a side $\\rho=\\dfrac a{2\\sqrt3}$.'),
      sol: [same('$R=\\dfrac a{\\sqrt3}$, $\\ R^2=\\dfrac{a^2}{3}=' + a * a / 3 + '$.'), same(k === 'e' ? '$e=\\sqrt{h^2+R^2}=\\sqrt{' + h * h + '+' + a * a / 3 + '}=' + e + '$.' : k === 'V' ? '$V=\\frac13\\cdot\\dfrac{a^2\\sqrt3}4\\cdot h=' + val.tex() + '$.' : '$m=\\sqrt{h^2+\\rho^2}=' + val.tex() + '$.')],
      barem: B8,
      selfTest() {
        const R_ = a / Math.sqrt(3), A = [0, 1, 2].map(i => [R_ * Math.cos(2 * Math.PI * i / 3), R_ * Math.sin(2 * Math.PI * i / 3), 0]), T = [0, 0, h];
        const Sb = triArea(A[0], A[1], A[2]), mid = [(A[0][0] + A[1][0]) / 2, (A[0][1] + A[1][1]) / 2, 0];
        const ex = { e: norm(sub3(T, A[0])), V: Sb * h / 3, m: norm(sub3(T, mid)) }[k];
        return ok(ex, val.num());
      }
    };
  }

  /* ---------- 3. все боковые грани под одним углом к основанию ---------- */
  const RH = [[6, 8], [10, 24], [12, 16], [16, 30], [18, 24], [30, 40], [14, 48], [20, 48], [24, 32]];
  const INC = [[1, 4], [2, 8], [3, 12], [4, 9], [4, 16], [1, 9], [9, 16], [2, 18], [8, 18]];
  const HER = [[3, 4, 5, 6], [13, 14, 15, 84], [5, 5, 6, 12], [5, 5, 8, 12], [10, 13, 13, 60], [8, 15, 17, 60], [13, 13, 10, 60], [9, 10, 17, 36], [7, 15, 20, 42], [10, 10, 12, 48], [6, 25, 29, 60], [13, 20, 21, 126]];
  const PHI = { 45: { tan: [1, 1], cosInv: [1, 2] }, 60: { tan: [1, 3], cosInv: [2, 1] }, 30: { tan: [new Fr(1, 3), 3], cosInv: [new Fr(2, 3), 3] } };
  function baseShape(r) {
    const type = r.pick(['rhombus', 'trap', 'tri']);
    if (type === 'rhombus') {
      const [d1, d2] = r.pick(RH), s = Math.round(Math.hypot(d1 / 2, d2 / 2));
      return { text: UL('un romb cu diagonalele de ' + d1 + ' {u} și ' + d2 + ' {u}', 'ромб с диагоналями ' + d1 + ' {u} и ' + d2 + ' {u}', 'a rhombus with diagonals ' + d1 + ' {u} and ' + d2 + ' {u}'), S: new Fr(d1 * d2, 2), r: new Fr(d1 * d2, 4 * s), pts: [[d1 / 2, 0], [0, d2 / 2], [-d1 / 2, 0], [0, -d2 / 2]], key: 'rh' + d1 + d2, rtex: new Fr(d1 * d2, 4 * s).tex() };
    }
    if (type === 'trap') {
      const [a, b] = r.pick(INC), hh = Math.round(Math.sqrt(a * b));
      return { text: UL('un trapez isoscel cu bazele de ' + a + ' {u} și ' + b + ' {u}, în care se poate înscrie un cerc', 'равнобедренная трапеция с основаниями ' + a + ' {u} и ' + b + ' {u}, в которую можно вписать окружность', 'an isosceles trapezoid with bases ' + a + ' {u} and ' + b + ' {u}, in which a circle can be inscribed'), S: new Fr((a + b) * hh, 2), r: new Fr(hh, 2), pts: [[-b / 2, 0], [b / 2, 0], [a / 2, hh], [-a / 2, hh]], key: 'tr' + a + b, rtex: new Fr(hh, 2).tex() };
    }
    const [a, b, c, S] = r.pick(HER);
    const cosA = (b * b + c * c - a * a) / (2 * b * c), sinA = Math.sqrt(1 - cosA * cosA);
    return { text: UL('un triunghi cu laturile de ' + a + ' {u}, ' + b + ' {u} și ' + c + ' {u}', 'треугольник со сторонами ' + a + ' {u}, ' + b + ' {u} и ' + c + ' {u}', 'a triangle with sides ' + a + ' {u}, ' + b + ' {u} and ' + c + ' {u}'), S: new Fr(S), r: new Fr(2 * S, a + b + c), pts: [[0, 0], [c, 0], [b * cosA, b * sinA]], key: 'th' + a + b + c, rtex: new Fr(2 * S, a + b + c).tex() };
  }
  const PASK = { h: ['lungimea înălțimii', 'длину высоты', 'the height'], V: ['volumul', 'объём', 'the volume'], Sl: ['aria laterală', 'площадь боковой поверхности', 'the lateral surface area'] };
  function famDihedral(r) {
    const base = baseShape(r), phi = r.pick([45, 60, 30]), k = r.pick(['h', 'V', 'Sl']);
    const tanF = phi === 45 ? [1, 1] : phi === 60 ? [1, 3] : [new Fr(1, 3), 3];
    const hh = phi === 45 ? base.r : phi === 60 ? exactVal(base.r, 3) : exactVal(base.r.div(3), 3);
    const hq = phi === 45 ? base.r : phi === 60 ? base.r : base.r.div(3); // коэффициент перед корнем (или без)
    const m = phi === 45 ? 1 : 3;
    const vq = base.S.mul(hq).div(3);
    const V = phi === 45 ? exactVal(vq, 1) : exactVal(vq, m);
    const Sl = phi === 45 ? exactVal(base.S, 2) : phi === 60 ? base.S.mul(2) : exactVal(base.S.mul(2).div(3), 3);
    const val = k === 'h' ? hh : k === 'V' ? V : Sl;
    void tanF;
    return {
      sig: 'dh:' + base.key + phi + k,
      text: join(UL('Baza unei piramide este ', 'Основанием пирамиды служит ', 'The base of a pyramid is '), base.text, UL('. Toate fețele laterale formează cu planul bazei unghiuri de ' + phi + '°. Aflați ' + PASK[k][0] + ' piramidei.', '. Все боковые грани пирамиды образуют с плоскостью основания углы в ' + phi + '°. Найдите ' + PASK[k][1] + ' пирамиды.', '. All the lateral faces make ' + phi + '° with the plane of the base. Find ' + PASK[k][2] + ' of the pyramid.')),
      fields: FIELD(val),
      hint: L('Dacă fețele laterale formează unghiuri egale cu baza, piciorul înălțimii este centrul cercului înscris în bază: $h=r\\tan\\varphi$, $\\ S_l=\\dfrac{S_b}{\\cos\\varphi}$.', 'Если боковые грани наклонены к основанию одинаково, основание высоты — центр вписанной в основание окружности: $h=r\\tan\\varphi$, $\\ S_{бок}=\\dfrac{S_b}{\\cos\\varphi}$.', 'If the lateral faces make equal angles with the base, the foot of the height is the incentre of the base: $h=r\\tan\\varphi$, $\\ S_l=\\dfrac{S_b}{\\cos\\varphi}$.'),
      sol: [same('$S_b=' + base.S.tex() + '$, $\\ r=' + base.rtex + '$.'), same('$h=r\\tan' + phi + '^\\circ=' + hh.tex() + '$.'), same(k === 'h' ? '$h=' + hh.tex() + '$.' : k === 'V' ? '$V=\\frac13S_bh=' + V.tex() + '$.' : '$S_l=\\dfrac{S_b}{\\cos' + phi + '^\\circ}=' + Sl.tex() + '$.')],
      barem: B8,
      selfTest() {
        const P = base.pts, Sb = shoelace(P), n = P.length;
        let per = 0; for (let i = 0; i < n; i++) per += Math.hypot(P[i][0] - P[(i + 1) % n][0], P[i][1] - P[(i + 1) % n][1]);
        const rr = 2 * Sb / per, h = rr * Math.tan(phi * Math.PI / 180);
        const slant = Math.hypot(h, rr), lat = per * slant / 2; // Σ ½·сторона·апофема
        return ok({ h, V: Sb * h / 3, Sl: lat }[k], val.num());
      }
    };
  }
  function famDihedralAngle(r) {
    const base = baseShape(r), phi = r.pick([45, 60, 30]);
    const hh = phi === 45 ? base.r : phi === 60 ? exactVal(base.r, 3) : exactVal(base.r.div(3), 3);
    return {
      sig: 'da:' + base.key + phi,
      text: join(UL('Baza unei piramide este ', 'Основанием пирамиды служит ', 'The base of a pyramid is '), base.text, UL('. Toate fețele laterale sunt înclinate la fel față de bază, iar înălțimea piramidei este de $' + hh.tex() + '$ {u}. Aflați unghiul diedru la bază (în grade).', '. Все боковые грани наклонены к основанию одинаково, а высота пирамиды равна $' + hh.tex() + '$ {u}. Найдите двугранный угол при основании (в градусах).', '. All the lateral faces are inclined to the base equally, and the height of the pyramid is $' + hh.tex() + '$ {u}. Find the dihedral angle at the base (in degrees).')),
      fields: [{ label: L('Unghi (grade):', 'Угол (в градусах):', 'Angle (degrees):'), type: 'num', ans: new Fr(phi) }],
      hint: L('Aflați raza cercului înscris în bază; $\\tan\\varphi=\\dfrac hr$.', 'Найдите радиус вписанной в основание окружности; $\\tan\\varphi=\\dfrac hr$.', 'Find the inradius of the base; $\\tan\\varphi=\\dfrac hr$.'),
      sol: [same('$S_b=' + base.S.tex() + ',\\ r=' + base.rtex + '$.'), same('$\\tan\\varphi=\\dfrac{' + hh.tex() + '}{' + base.rtex + '}=' + (phi === 45 ? '1' : phi === 60 ? '\\sqrt3' : '\\dfrac{\\sqrt3}3') + '\\Rightarrow\\varphi=' + phi + '^\\circ$.')],
      barem: B8,
      selfTest() { const P = base.pts, Sb = shoelace(P), n = P.length; let per = 0; for (let i = 0; i < n; i++) per += Math.hypot(P[i][0] - P[(i + 1) % n][0], P[i][1] - P[(i + 1) % n][1]); const rr = 2 * Sb / per; return ok(Math.atan(hh.num() / rr) * 180 / Math.PI, phi); }
    };
  }

  /* ---------- 4. перпендикуляр к плоскости фигуры ---------- */
  const QUAD = [];
  for (let a = 1; a <= 12; a++) for (let b = a; b <= 12; b++) for (let h = 1; h <= 12; h++) { const s = a * a + b * b + h * h; if (isSquare(s)) QUAD.push([a, b, h, Math.sqrt(s)]); }
  const EQ = [];
  for (let a = 2; a <= 16; a += 2) for (let h = 1; h <= 15; h++) { const s = h * h + 3 * a * a / 4; if (isSquare(s)) EQ.push([a, h, Math.sqrt(s)]); }
  function famPerp(r) {
    if (r.int(0, 1)) {
      const [a, b, h, d] = r.pick(QUAD);
      return {
        sig: 'pp1:' + a + b + h,
        text: join(UL('Se dă dreptunghiul $ABCD$ cu $AB=' + a + '$ {u} și $AD=' + b + '$ {u}. Din punctul $A$ se ridică perpendiculara $AM=' + h + '$ {u} pe planul dreptunghiului. Aflați lungimea segmentului $MC$.', 'Дан прямоугольник $ABCD$, в котором $AB=' + a + '$ {u} и $AD=' + b + '$ {u}. Из точки $A$ поднимается перпендикуляр $AM=' + h + '$ {u} к плоскости прямоугольника. Найдите длину отрезка $MC$.', 'Given rectangle $ABCD$ with $AB=' + a + '$ {u} and $AD=' + b + '$ {u}. From $A$ a perpendicular $AM=' + h + '$ {u} is raised to the plane of the rectangle. Find $MC$.'), same('')),
        fields: FIELD(new Fr(d)),
        hint: L('$AC=\\sqrt{AB^2+AD^2}$, apoi $MC=\\sqrt{AM^2+AC^2}$ (triunghiul $MAC$ este dreptunghic în $A$).', '$AC=\\sqrt{AB^2+AD^2}$, затем $MC=\\sqrt{AM^2+AC^2}$ (треугольник $MAC$ прямоугольный в $A$).', '$AC=\\sqrt{AB^2+AD^2}$, then $MC=\\sqrt{AM^2+AC^2}$ ($\\triangle MAC$ is right-angled at $A$).'),
        sol: [same('$AC^2=' + a + '^2+' + b + '^2=' + (a * a + b * b) + '$.'), same('$MC^2=' + h + '^2+' + (a * a + b * b) + '=' + d * d + '\\Rightarrow MC=' + d + '$.')],
        barem: B5,
        selfTest() { return ok(norm([a, b, h]), d); }
      };
    }
    const [a, h, d] = r.pick(EQ);
    return {
      sig: 'pp2:' + a + h,
      text: join(UL('Din vârful $A$ al triunghiului echilateral $ABC$ cu latura de ' + a + ' {u} se ridică perpendiculara $AM=' + h + '$ {u} pe planul triunghiului. Aflați distanța de la $M$ la dreapta $BC$.', 'Из вершины $A$ равностороннего треугольника $ABC$ со стороной ' + a + ' {u} перпендикулярно плоскости треугольника построен отрезок $AM=' + h + '$ {u}. Найдите расстояние от точки $M$ до прямой $BC$.', 'From vertex $A$ of an equilateral triangle $ABC$ with side ' + a + ' {u} a perpendicular $AM=' + h + '$ {u} is raised to the plane. Find the distance from $M$ to line $BC$.'), same('')),
      fields: FIELD(new Fr(d)),
      hint: L('Fie $AD\\perp BC$; conform teoremei celor trei perpendiculare $MD\\perp BC$, iar $AD=\\dfrac{a\\sqrt3}2$.', 'Пусть $AD\\perp BC$; по теореме о трёх перпендикулярах $MD\\perp BC$, а $AD=\\dfrac{a\\sqrt3}2$.', 'Let $AD\\perp BC$; by the three perpendiculars theorem $MD\\perp BC$, and $AD=\\dfrac{a\\sqrt3}2$.'),
      sol: [same('$AD=\\dfrac{' + a + '\\sqrt3}2$, $\\ AD^2=' + 3 * a * a / 4 + '$.'), same('$MD=\\sqrt{AM^2+AD^2}=\\sqrt{' + h * h + '+' + 3 * a * a / 4 + '}=' + d + '$.')],
      barem: B8,
      selfTest() { const A = [0, 0, 0], B = [a / 2, Math.sqrt(3) * a / 2, 0], Cc = [-a / 2, Math.sqrt(3) * a / 2, 0], M = [0, 0, h]; const BC = sub3(Cc, B), BM = sub3(M, B); const dd = norm(cross(BC, BM)) / norm(BC); void A; return ok(dd, d); }
    };
  }

  /* ---------- 5. отрезок, пересекающий плоскость ---------- */
  function famSegPlane(r) {
    for (;;) {
      const p = r.int(2, 7), q = r.int(2, 9), t = r.int(1, 4);
      if (p === q) continue;
      const Lg = (p + q) * t;
      const am = new Fr(Lg * p, p + q), mb = new Fr(Lg * q, p + q);
      return {
        sig: 'sg:' + p + q + Lg,
        text: join(UL('Segmentul $AB$ de ' + Lg + ' {u} intersectează planul $\\alpha$ în punctul $M$. Capetele segmentului se află la distanțele de ' + p + ' {u} și ' + q + ' {u} de plan. Aflați lungimile segmentelor $AM$ și $MB$.', 'Отрезок $AB$ длиной ' + Lg + ' {u} пересекает плоскость $\\alpha$ в точке $M$. Концы отрезка $AB$ находятся на расстоянии ' + p + ' {u} и ' + q + ' {u} от плоскости $\\alpha$. Найдите длины отрезков $AM$ и $MB$.', 'Segment $AB$ of length ' + Lg + ' {u} meets the plane $\\alpha$ at $M$. The ends of the segment are at distances ' + p + ' {u} and ' + q + ' {u} from the plane. Find $AM$ and $MB$.'), same('')),
        fields: [{ label: 'AM =', type: 'num', ans: am }, { label: 'MB =', type: 'num', ans: mb }],
        hint: L('Perpendicularele din $A$ și $B$ pe plan formează triunghiuri asemenea: $\\dfrac{AM}{MB}=\\dfrac{d_A}{d_B}$.', 'Перпендикуляры из $A$ и $B$ на плоскость дают подобные треугольники: $\\dfrac{AM}{MB}=\\dfrac{d_A}{d_B}$.', 'The perpendiculars from $A$ and $B$ to the plane give similar triangles: $\\dfrac{AM}{MB}=\\dfrac{d_A}{d_B}$.'),
        sol: [same('$\\dfrac{AM}{MB}=\\dfrac{' + p + '}{' + q + '}$, $\\ AM+MB=' + Lg + '$.'), same('$AM=' + am.tex() + ',\\ MB=' + mb.tex() + '$.')],
        barem: B8,
        selfTest() { const u = [Lg * p / (p + q), Lg * q / (p + q)]; return Math.abs(u[0] / u[1] - p / q) < 1e-12 && Math.abs(u[0] + u[1] - Lg) < 1e-12 && Math.abs(am.num() - u[0]) < 1e-12 ? true : 'ratio'; }
      };
    }
  }

  /* ---------- 6. усечённая пирамида: объём или высота ---------- */
  function famTrunc(r) {
    const mode = r.pick(['quadV', 'quadH', 'triV']);
    if (mode === 'triV') {
      const a = r.int(2, 6), b = a + r.int(1, 6), h = r.int(1, 9);
      const val = exactVal(new Fr(h * (a * a + a * b + b * b), 12), 3);
      return {
        sig: 'tv:' + a + b + h,
        text: join(UL('O piramidă triunghiulară regulată trunchiată are muchiile bazelor de ' + a + ' {u} și ' + b + ' {u} și înălțimea de ' + h + ' {u}. Aflați volumul ei.', 'Правильная треугольная усечённая пирамида имеет рёбра оснований ' + a + ' {u} и ' + b + ' {u} и высоту ' + h + ' {u}. Найдите её объём.', 'A regular triangular frustum has base edges ' + a + ' {u} and ' + b + ' {u} and height ' + h + ' {u}. Find its volume.'), same('')),
        fields: FIELD(val),
        hint: L('$V=\\dfrac h3\\left(S_1+S_2+\\sqrt{S_1S_2}\\right)$, $\\ S=\\dfrac{a^2\\sqrt3}4$.', '$V=\\dfrac h3\\left(S_1+S_2+\\sqrt{S_1S_2}\\right)$, $\\ S=\\dfrac{a^2\\sqrt3}4$.', '$V=\\dfrac h3\\left(S_1+S_2+\\sqrt{S_1S_2}\\right)$, $\\ S=\\dfrac{a^2\\sqrt3}4$.'),
        sol: [same('$S_1=\\dfrac{' + a * a + '\\sqrt3}4,\\ S_2=\\dfrac{' + b * b + '\\sqrt3}4,\\ \\sqrt{S_1S_2}=\\dfrac{' + a * b + '\\sqrt3}4$.'), same('$V=\\dfrac h3\\cdot\\dfrac{\\sqrt3}4(a^2+ab+b^2)=' + val.tex() + '$.')],
        barem: B8,
        selfTest() { const S1 = a * a * Math.sqrt(3) / 4, S2 = b * b * Math.sqrt(3) / 4; return ok(h / 3 * (S1 + S2 + Math.sqrt(S1 * S2)), val.num()); }
      };
    }
    const a = r.int(2, 6), b = a + r.int(1, 6), h = r.int(1, 8), Vq = new Fr(h * (a * a + a * b + b * b), 3);
    if (mode === 'quadV') {
      return {
        sig: 'qv:' + a + b + h,
        text: join(UL('O piramidă patrulateră regulată trunchiată are laturile bazelor de ' + a + ' {u} și ' + b + ' {u} și înălțimea de ' + h + ' {u}. Aflați volumul ei.', 'Правильная четырёхугольная усечённая пирамида имеет стороны оснований ' + a + ' {u} и ' + b + ' {u} и высоту ' + h + ' {u}. Найдите её объём.', 'A regular quadrangular frustum has base sides ' + a + ' {u} and ' + b + ' {u} and height ' + h + ' {u}. Find its volume.'), same('')),
        fields: FIELD(Vq),
        hint: L('$V=\\dfrac h3\\left(S_1+S_2+\\sqrt{S_1S_2}\\right)=\\dfrac h3(a^2+ab+b^2)$.', '$V=\\dfrac h3\\left(S_1+S_2+\\sqrt{S_1S_2}\\right)=\\dfrac h3(a^2+ab+b^2)$.', '$V=\\dfrac h3\\left(S_1+S_2+\\sqrt{S_1S_2}\\right)=\\dfrac h3(a^2+ab+b^2)$.'),
        sol: [same('$V=\\dfrac{' + h + '}{3}(' + a * a + '+' + a * b + '+' + b * b + ')=' + Vq.tex() + '$.')],
        barem: B5,
        selfTest() { return ok(h / 3 * (a * a + Math.sqrt(a * a * b * b) + b * b), Vq.num()); }
      };
    }
    return {
      sig: 'qh:' + a + b + h,
      text: join(UL('Volumul unei piramide patrulatere regulate trunchiate este de $' + Vq.tex() + '$ {u3}, iar laturile bazelor — ' + a + ' {u} și ' + b + ' {u}. Aflați înălțimea.', 'Объём правильной четырёхугольной усечённой пирамиды равен $' + Vq.tex() + '$ {u3}, а стороны оснований — ' + a + ' {u} и ' + b + ' {u}. Найдите высоту.', 'The volume of a regular quadrangular frustum is $' + Vq.tex() + '$ {u3} and the base sides are ' + a + ' {u} and ' + b + ' {u}. Find the height.'), same('')),
      fields: FIELD(new Fr(h)),
      hint: L('$h=\\dfrac{3V}{a^2+ab+b^2}$.', '$h=\\dfrac{3V}{a^2+ab+b^2}$.', '$h=\\dfrac{3V}{a^2+ab+b^2}$.'),
      sol: [same('$h=\\dfrac{3\\cdot' + Vq.tex() + '}{' + (a * a + a * b + b * b) + '}=' + h + '$.')],
      barem: B5,
      selfTest() { return ok(3 * Vq.num() / (a * a + a * b + b * b), h); }
    };
  }

  /* ---------- 7. сечение пирамиды, параллельное основанию ---------- */
  function famPyrSection(r) {
    const a = r.int(2, 9), H = r.int(3, 12), d = r.int(1, H - 1);
    const rs = new Fr(a * d, H), val = rs.mul(rs);
    return {
      sig: 'ps:' + a + H + d,
      text: join(UL('Într-o piramidă patrulateră regulată latura bazei este de ' + a + ' {u}, iar înălțimea — de ' + H + ' {u}. La distanța de ' + d + ' {u} de vârf se duce un plan paralel cu baza. Aflați aria secțiunii.', 'В правильной четырёхугольной пирамиде сторона основания равна ' + a + ' {u}, а высота — ' + H + ' {u}. На расстоянии ' + d + ' {u} от вершины проведена плоскость, параллельная основанию. Найдите площадь сечения.', 'In a regular quadrangular pyramid the base side is ' + a + ' {u} and the height is ' + H + ' {u}. A plane parallel to the base is drawn at distance ' + d + ' {u} from the apex. Find the area of the section.'), same('')),
      fields: FIELD(val),
      hint: L('Secțiunea este un pătrat asemenea cu baza, raportul $\\dfrac dH$.', 'Сечение — квадрат, подобный основанию, с коэффициентом $\\dfrac dH$.', 'The section is a square similar to the base with ratio $\\dfrac dH$.'),
      sol: [same('$k=\\dfrac{' + d + '}{' + H + '}$, $\\ s=ak=' + rs.tex() + '$.'), same('$S=s^2=' + val.tex() + '$.')],
      barem: B8,
      selfTest() { return ok((a * d / H) ** 2, val.num()); }
    };
  }

  const th = (h, p) => ({ h, p });
  C.registerTopic({
    id: 'pyramids', n: 13,
    title: L('Piramide și unghiuri diedre', 'Пирамиды и двугранные углы', 'Pyramids and dihedral angles'),
    max: 8,
    families: [
      { id: 'py-reg4', lvl: 1, exam: false, gen: famReg4 },
      { id: 'py-perp', lvl: 1, exam: false, gen: famPerp },
      { id: 'py-reg3', lvl: 2, exam: false, gen: famReg3 },
      { id: 'py-section', lvl: 2, exam: false, gen: famPyrSection },
      { id: 'py-trunc', lvl: 2, exam: false, gen: famTrunc },
      { id: 'py-seg', lvl: 3, exam: true, gen: famSegPlane },
      { id: 'py-dihedral', lvl: 3, exam: true, gen: famDihedral },
      { id: 'py-dihedral-angle', lvl: 3, exam: true, gen: famDihedralAngle }
    ],
    theory: [
      th(L('1. Piramida regulată', '1. Правильная пирамида', '1. The regular pyramid'), L('Piciorul înălțimii — centrul bazei. Apotema $m=\\sqrt{h^2+\\rho^2}$ ($\\rho$ — raza cercului înscris în bază), muchia laterală $e=\\sqrt{h^2+R^2}$. $V=\\frac13S_bh$, $\\ S_l=\\frac12P_bm$.', 'Основание высоты — центр основания. Апофема $m=\\sqrt{h^2+\\rho^2}$ ($\\rho$ — радиус вписанной в основание окружности), боковое ребро $e=\\sqrt{h^2+R^2}$. $V=\\frac13S_bh$, $\\ S_{бок}=\\frac12P_bm$.', 'The foot of the height is the centre of the base. Apothem $m=\\sqrt{h^2+\\rho^2}$ ($\\rho$ the inradius of the base), lateral edge $e=\\sqrt{h^2+R^2}$. $V=\\frac13S_bh$, $\\ S_l=\\frac12P_bm$.')),
      th(L('2. Fețe cu aceeași înclinare', '2. Грани с одним углом наклона', '2. Faces with equal inclination'), L('Dacă toate fețele laterale formează unghiul $\\varphi$ cu baza, piciorul înălțimii este centrul cercului înscris în bază: $h=r\\tan\\varphi$, $\\ S_l=\\dfrac{S_b}{\\cos\\varphi}$. $\\ r=\\dfrac{S_b}{p}$ ($p$ — semiperimetrul).', 'Если все боковые грани образуют с основанием угол $\\varphi$, основание высоты — центр вписанной в основание окружности: $h=r\\tan\\varphi$, $\\ S_{бок}=\\dfrac{S_b}{\\cos\\varphi}$. $\\ r=\\dfrac{S_b}{p}$ ($p$ — полупериметр).', 'If all lateral faces make the angle $\\varphi$ with the base, the foot of the height is the incentre of the base: $h=r\\tan\\varphi$, $\\ S_l=\\dfrac{S_b}{\\cos\\varphi}$. $\\ r=\\dfrac{S_b}{p}$ ($p$ the semiperimeter).')),
      th(L('3. Perpendiculara pe plan', '3. Перпендикуляр к плоскости', '3. A perpendicular to a plane'), L('Teorema celor trei perpendiculare: dacă $AM\\perp(ABC)$ și $AD\\perp BC$, atunci $MD\\perp BC$. Distanța de la $M$ la $BC$ este $MD=\\sqrt{AM^2+AD^2}$.', 'Теорема о трёх перпендикулярах: если $AM\\perp(ABC)$ и $AD\\perp BC$, то $MD\\perp BC$. Расстояние от $M$ до $BC$ равно $MD=\\sqrt{AM^2+AD^2}$.', 'Three perpendiculars theorem: if $AM\\perp(ABC)$ and $AD\\perp BC$ then $MD\\perp BC$. The distance from $M$ to $BC$ is $MD=\\sqrt{AM^2+AD^2}$.')),
      th(L('4. Trunchi de piramidă și secțiuni', '4. Усечённая пирамида и сечения', '4. Frustum and sections'), L('$V=\\frac h3\\left(S_1+S_2+\\sqrt{S_1S_2}\\right)$. Secțiunea paralelă cu baza este asemenea cu baza; raportul ariilor $=k^2$, $k=\\frac{\\text{dist. de la vârf}}{h}$.', '$V=\\frac h3\\left(S_1+S_2+\\sqrt{S_1S_2}\\right)$. Сечение, параллельное основанию, подобно основанию; отношение площадей $=k^2$, $k=\\frac{\\text{расст. от вершины}}{h}$.', '$V=\\frac h3\\left(S_1+S_2+\\sqrt{S_1S_2}\\right)$. A section parallel to the base is similar to it; the area ratio is $k^2$, $k=\\frac{\\text{distance from apex}}{h}$.')),
      th(L('5. Introducerea răspunsului', '5. Ввод ответа', '5. Typing the answer'), L('Exemple: <code>80</code>, <code>12*√3</code>, <code>2*√10</code>, <code>25/3</code>.', 'Примеры: <code>80</code>, <code>12*√3</code>, <code>2*√10</code>, <code>25/3</code>.', 'Examples: <code>80</code>, <code>12*√3</code>, <code>2*√10</code>, <code>25/3</code>.'))
    ],
    example: {
      src: L('Examen 2025, sesiunea de bază, item 8 (8 p.)', 'Экзамен 2025, основная сессия, задание 8 (8 б.)', 'Exam 2025, main session, item 8 (8 pts)'),
      text: join(UL('Baza unei piramide este un romb cu diagonalele de 30 {u} și 40 {u}. Toate fețele laterale formează cu planul bazei unghiuri de $60^\\circ$. Aflați lungimea înălțimii piramidei.', 'Основанием пирамиды служит ромб с диагоналями 30 {u} и 40 {u}. Все боковые грани пирамиды образуют с плоскостью основания пирамиды углы в $60^\\circ$. Найдите длину высоты пирамиды.', 'The base of a pyramid is a rhombus with diagonals 30 {u} and 40 {u}. All the lateral faces make $60^\\circ$ with the base. Find the height of the pyramid.'), same('')),
      steps: [
        { pts: 2, t: same('$a=\\sqrt{15^2+20^2}=25$') },
        { pts: 1, t: same('Двугранный угол при основании: $\\varphi=60^\\circ$') },
        { pts: 3, t: same('$S_b=\\dfrac{30\\cdot40}2=600$, $\\ S_b=2a\\cdot r\\Rightarrow r=\\dfrac{600}{50}=12$') },
        { pts: 2, t: same('$h=r\\tan60^\\circ=12\\sqrt3$') }
      ],
      answer: '$h=12\\sqrt3$ см'
    }
  });
})();
