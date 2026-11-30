/* Список тем по ТИПАМ задач (а не по номерам заданий экзамена): один тип встречается в разных заданиях.
   ready:true — тема уже есть в js/topics/<id>.js. Основание: docs/EXAM-ANALYSIS.md */
(function (root) {
  'use strict';
  const L = (ro, ru, en) => ({ ro, ru, en });
  const ALG = L('Algebră', 'Алгебра', 'Algebra');
  const GEO = L('Geometrie', 'Геометрия', 'Geometry');
  const ANA = L('Analiză matematică', 'Математический анализ', 'Calculus');
  const COM = L('Combinatorică și probabilități', 'Комбинаторика и вероятность', 'Combinatorics and probability');
  const T = (id, n, ico, ready, sect, title, desc) => ({ id, n, ico, ready, sect, title, desc });
  root.TOPIC_META = [
    T('powers-roots-logs', 1, '√', false, ALG, L('Puteri, radicali, logaritmi', 'Степени, корни, логарифмы', 'Powers, roots, logarithms'),
      L('Calcularea valorii expresiei.', 'Вычисление значения выражения.', 'Evaluating expressions.')),
    T('complex', 2, 'i', false, ALG, L('Numere complexe', 'Комплексные числа', 'Complex numbers'),
      L('Conjugat, modul, ecuații în ℂ, forma trigonometrică.', 'Сопряжённое, модуль, уравнения в ℂ, тригонометрическая форма.', 'Conjugate, modulus, equations in ℂ, trigonometric form.')),
    T('polynomials', 3, 'P(x)', false, ALG, L('Polinoame', 'Многочлены', 'Polynomials'),
      L('Rest, divizibilitate, rădăcini, parametri.', 'Остаток, делимость, корни, параметры.', 'Remainder, divisibility, roots, parameters.')),
    T('exponential', 4, 'aˣ', false, ALG, L('Ecuații și inecuații exponențiale', 'Показательные уравнения и неравенства', 'Exponential equations and inequalities'),
      L('Aceeași bază, substituție, inegalități.', 'Одно основание, замена переменной, неравенства.', 'Common base, substitution, inequalities.')),
    T('log-ineq', 5, 'log', true, ALG, L('Inecuații logaritmice', 'Логарифмические неравенства', 'Logarithmic inequalities'),
      L('Domeniu, monotonie, răspuns ca reuniune de intervale. (Ecuațiile logaritmice urmează.)', 'ОДЗ, монотонность, ответ в виде объединения промежутков. (Логарифмические уравнения — следом.)', 'Domain, monotonicity, answer as a union of intervals. (Logarithmic equations to come.)')),
    T('irrational', 6, '√x', false, ALG, L('Ecuații și inecuații iraționale', 'Иррациональные уравнения и неравенства', 'Irrational equations and inequalities'),
      L('Ridicarea la pătrat, verificarea rădăcinilor.', 'Возведение в квадрат, отбор корней.', 'Squaring and checking roots.')),
    T('trigonometry', 7, 'sin', false, ALG, L('Trigonometrie', 'Тригонометрия', 'Trigonometry'),
      L('Valoarea expresiei, ecuații trigonometrice.', 'Значение выражения, тригонометрические уравнения.', 'Expression values, trigonometric equations.')),
    T('matrices', 8, '▦', false, ALG, L('Matrice și determinanți', 'Матрицы и определители', 'Matrices and determinants'),
      L('Matrice inversabilă, ecuația det = 0, parametri.', 'Обратимая матрица, уравнение det = 0, параметры.', 'Invertible matrix, det = 0, parameters.')),
    T('modulus-mixed', 9, '|x|', false, ALG, L('Inecuații cu modul și mixte', 'Неравенства с модулем и смешанные', 'Modulus and mixed inequalities'),
      L('Modul, produs cu radical, metoda intervalelor.', 'Модуль, множитель с корнем, метод интервалов.', 'Modulus, factor with a radical, interval method.')),
    T('plane-triangles', 10, '△', false, GEO, L('Triunghiuri și asemănare', 'Треугольники и подобие', 'Triangles and similarity'),
      L('Bisectoare, mediane, teorema sinusurilor și a cosinusului.', 'Биссектриса, медианы, теоремы синусов и косинусов.', 'Bisector, medians, laws of sines and cosines.')),
    T('quadrilaterals-circle', 11, '◯', false, GEO, L('Patrulatere și cerc', 'Четырёхугольники и окружность', 'Quadrilaterals and circle'),
      L('Trapez, paralelogram, arce, unghiuri înscrise.', 'Трапеция, параллелограмм, дуги, вписанные углы.', 'Trapezoid, parallelogram, arcs, inscribed angles.')),
    T('solids', 12, '▭', false, GEO, L('Corpuri geometrice', 'Тела: призма, цилиндр, конус, шар', 'Solids: prism, cylinder, cone, sphere'),
      L('Arii și volume.', 'Площади и объёмы.', 'Areas and volumes.')),
    T('pyramids', 13, '◭', false, GEO, L('Piramide și unghiuri diedre', 'Пирамиды и двугранные углы', 'Pyramids and dihedral angles'),
      L('Înălțime, unghiuri la bază, distanțe până la plan.', 'Высота, углы при основании, расстояния до плоскости.', 'Height, base angles, distances to a plane.')),
    T('functions-sequences', 14, 'aₙ', false, ANA, L('Funcții și șiruri', 'Функции и последовательности', 'Functions and sequences'),
      L('Monotonie, paritate, mulțimea valorilor, progresii.', 'Монотонность, чётность, множество значений, прогрессии.', 'Monotonicity, parity, range, progressions.')),
    T('derivative', 15, 'f′', false, ANA, L('Limite și derivată', 'Предел и производная', 'Limits and derivative'),
      L('Limită, tangentă, extreme, asimptote.', 'Предел, касательная, экстремумы, асимптоты.', 'Limit, tangent line, extrema, asymptotes.')),
    T('integral', 16, '∫', false, ANA, L('Integrala', 'Интеграл', 'Integral'),
      L('Primitivă, aria figurii, volumul corpului de rotație.', 'Первообразная, площадь фигуры, объём тела вращения.', 'Antiderivative, area, volume of revolution.')),
    T('probability', 17, 'P', false, COM, L('Probabilități', 'Вероятность', 'Probability'),
      L('Numere din cifre, zaruri, echipe, „cel puțin k”.', 'Числа из цифр, кости, команды, «по крайней мере k».', 'Numbers from digits, dice, teams, “at least k”.')),
    T('binomial', 18, 'Cₙᵏ', false, COM, L('Binomul lui Newton', 'Бином Ньютона', 'Binomial theorem'),
      L('Termen cu putere dată, termen mijlociu, termeni raționali.', 'Член с заданной степенью, средний член, рациональные члены.', 'Term with a given power, middle term, rational terms.'))
  ];
})(typeof window !== 'undefined' ? window : globalThis);
