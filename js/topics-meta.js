/* Список тем (по структуре экзамена «Математика, реальный профиль», 12 класс).
   ready:true — тема уже есть в js/topics/<id>.js */
(function (root) {
  'use strict';
  const L = (ro, ru, en) => ({ ro, ru, en });
  root.TOPIC_META = [
    { id: 'powers-roots', n: 1, ico: '√', ready: false, sect: L('Algebră', 'Алгебра', 'Algebra'),
      title: L('Puteri și radicali', 'Степени и корни', 'Powers and roots'),
      desc: L('Calcule cu puteri raționale și radicali.', 'Вычисления со степенями и корнями.', 'Computing with rational powers and radicals.') },
    { id: 'complex', n: 2, ico: 'i', ready: false, sect: L('Algebră', 'Алгебра', 'Algebra'),
      title: L('Numere complexe', 'Комплексные числа', 'Complex numbers'),
      desc: L('Forma algebrică, împărțire, modul.', 'Алгебраическая форма, деление, модуль.', 'Algebraic form, division, modulus.') },
    { id: 'irrational-eq', n: 3, ico: '√x', ready: false, sect: L('Algebră', 'Алгебра', 'Algebra'),
      title: L('Ecuații iraționale', 'Иррациональные уравнения', 'Irrational equations'),
      desc: L('Ridicarea la pătrat și verificarea rădăcinilor.', 'Возведение в квадрат и отбор корней.', 'Squaring and checking the roots.') },
    { id: 'log-ineq', n: 4, ico: 'log', ready: true, sect: L('Algebră', 'Алгебра', 'Algebra'),
      title: L('Inecuații logaritmice', 'Логарифмические неравенства', 'Logarithmic inequalities'),
      desc: L('Domeniu, monotonie, rezolvare și răspuns ca reuniune de intervale.', 'ОДЗ, монотонность, решение и ответ в виде объединения промежутков.', 'Domain, monotonicity, solving, answer as a union of intervals.') },
    { id: 'matrices', n: 5, ico: '▦', ready: false, sect: L('Algebră', 'Алгебра', 'Algebra'),
      title: L('Matrice și determinanți', 'Матрицы и определители', 'Matrices and determinants'),
      desc: L('Determinant, matrice inversabilă, parametri.', 'Определитель, обратимая матрица, параметры.', 'Determinant, invertible matrix, parameters.') },
    { id: 'solids-rev', n: 6, ico: '◯', ready: false, sect: L('Geometrie', 'Геометрия', 'Geometry'),
      title: L('Corpuri de rotație', 'Тела вращения', 'Solids of revolution'),
      desc: L('Cilindru, con, sferă: arii și volume.', 'Цилиндр, конус, шар: площади и объёмы.', 'Cylinder, cone, sphere: areas and volumes.') },
    { id: 'similarity', n: 7, ico: '△', ready: false, sect: L('Geometrie', 'Геометрия', 'Geometry'),
      title: L('Asemănare și trapez', 'Подобие и трапеция', 'Similarity and trapezoid'),
      desc: L('Triunghiuri asemenea, aria trapezului.', 'Подобные треугольники, площадь трапеции.', 'Similar triangles, trapezoid area.') },
    { id: 'pyramids', n: 8, ico: '◭', ready: false, sect: L('Geometrie', 'Геометрия', 'Geometry'),
      title: L('Piramide și unghiuri diedre', 'Пирамиды и двугранные углы', 'Pyramids and dihedral angles'),
      desc: L('Înălțimea piramidei, raza cercului înscris.', 'Высота пирамиды, радиус вписанной окружности.', 'Pyramid height, inscribed circle radius.') },
    { id: 'sequences', n: 9, ico: 'aₙ', ready: false, sect: L('Analiză matematică', 'Математический анализ', 'Calculus'),
      title: L('Șiruri', 'Последовательности', 'Sequences'),
      desc: L('Monotonie, mărginire, limite.', 'Монотонность, ограниченность, пределы.', 'Monotonicity, boundedness, limits.') },
    { id: 'calculus', n: 10, ico: '∫', ready: false, sect: L('Analiză matematică', 'Математический анализ', 'Calculus'),
      title: L('Limite, tangentă, integrală', 'Предел, касательная, интеграл', 'Limits, tangent, integral'),
      desc: L('Limită, ecuația tangentei, aria cu integrala.', 'Предел, уравнение касательной, площадь через интеграл.', 'Limit, tangent line, area via integral.') },
    { id: 'probability', n: 11, ico: 'P', ready: false, sect: L('Combinatorică și probabilități', 'Комбинаторика и вероятность', 'Combinatorics and probability'),
      title: L('Probabilități', 'Вероятность', 'Probability'),
      desc: L('Cazuri favorabile / posibile, numere formate cu cifre.', 'Благоприятные / возможные исходы, числа из цифр.', 'Favourable / possible outcomes, numbers from digits.') },
    { id: 'binomial', n: 12, ico: 'Cₙᵏ', ready: false, sect: L('Combinatorică și probabilități', 'Комбинаторика и вероятность', 'Combinatorics and probability'),
      title: L('Binomul lui Newton', 'Бином Ньютона', 'Binomial theorem'),
      desc: L('Termenul general, coeficienți binomiali.', 'Общий член, биномиальные коэффициенты.', 'General term, binomial coefficients.') }
  ];
})(typeof window !== 'undefined' ? window : globalThis);
