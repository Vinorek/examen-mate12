/* Examen Mate 12 — интерфейс: главная и страница темы. Работает поверх js/core.js, KaTeX — vendor/katex. */
(function () {
  'use strict';
  const C = window.Core;

  /* ---------- безопасное хранилище ---------- */
  const store = {
    get(k, d) { try { const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* приватный режим */ } }
  };

  /* ---------- тексты интерфейса ---------- */
  const U = {
    siteTitle: C.L('Examen Mate 12', 'Examen Mate 12', 'Examen Mate 12'),
    siteSub: C.L('Pregătire pentru bacalaureat · matematică, profil real', 'Подготовка к экзамену · математика, реальный профиль', 'Exam prep · mathematics, real profile'),
    heroTitle: C.L('Pregătire pentru examenul de matematică, clasa a 12-a', 'Подготовка к экзамену по математике, 12 класс', 'Maths exam preparation, grade 12'),
    heroSub: C.L('Teme după structura examenului: teorie, probleme generate cu verificarea răspunsului și barem.', 'Темы по структуре экзамена: теория, генерируемые задачи с проверкой ответа и баремом.', 'Topics follow the exam structure: theory, generated problems with answer checking and a marking scheme.'),
    soon: C.L('în curând', 'скоро', 'soon'), ready: C.L('disponibil', 'доступно', 'available'),
    theory: C.L('Teorie', 'Теория', 'Theory'), train: C.L('Antrenament', 'Тренажёр', 'Practice'), example: C.L('Item de examen', 'Задание с экзамена', 'Exam item'),
    level: C.L('Nivel', 'Уровень', 'Level'), exam: C.L('Examen', 'Экзамен', 'Exam'),
    variant: C.L('Varianta', 'Вариант', 'Variant'), newVar: C.L('Variantă nouă', 'Новый вариант', 'New variant'),
    task: C.L('Problema', 'Задача', 'Problem'), solved: C.L('Rezolvate', 'Решено', 'Solved'),
    check: C.L('Verifică', 'Проверить', 'Check'), hint: C.L('Indiciu', 'Подсказка', 'Hint'), solution: C.L('Rezolvare', 'Решение', 'Solution'),
    next: C.L('Următoarea', 'Следующая', 'Next'), answer: C.L('Răspuns', 'Ответ', 'Answer'),
    ok: C.L('Corect!', 'Верно!', 'Correct!'),
    bad: C.L('Incorect. Verificați condițiile de existență, rădăcinile străine și forma răspunsului.', 'Неверно. Проверьте ОДЗ, посторонние корни и форму записи ответа.', 'Not correct. Check the domain, extraneous roots and the form of the answer.'),
    syntax: C.L('Nu înțeleg formatul. Exemplu: ', 'Не понимаю формат. Пример: ', 'Unrecognised format. Example: '),
    empty: C.L('Introduceți răspunsul.', 'Введите ответ.', 'Enter an answer.'),
    barem: C.L('Barem — bifați etapele pe care le-ați făcut', 'Барем — отметьте этапы, которые вы выполнили', 'Marking scheme — tick the steps you did'),
    score: C.L('Punctaj', 'Баллы', 'Score'), home: C.L('Toate temele', 'Все темы', 'All topics'),
    copyLink: C.L('Copiază linkul', 'Скопировать ссылку', 'Copy link'), copied: C.L('Copiat', 'Скопировано', 'Copied'),
    footer: C.L('Proiect educațional. Itemii din examene aparțin Agenției Naționale pentru Curriculum și Evaluare.', 'Учебный проект. Задания экзаменов принадлежат Национальному агентству по куррикулуму и оцениванию.', 'Educational project. Exam items belong to the National Agency for Curriculum and Assessment.')
  };

  const S = { lang: store.get('m12-lang', null), theme: store.get('m12-theme', null) };
  if (!C.LANGS.includes(S.lang)) {
    const nav = (navigator.language || 'ro').slice(0, 2);
    S.lang = nav === 'ru' ? 'ru' : nav === 'en' ? 'en' : 'ro';
  }
  const t = k => U[k][S.lang];
  const lt = o => o[S.lang];

  /* примеры ввода и клавиатура по типам ответа */
  const EXAMPLE = { poly2: '', set: '(0;1/3]∪[1;4/3)', nums: '{-2/3; 1}', num: '-8,  1/3,  2√3', cplx: '1/2-3i', cplxs: '2+i; -2-i', poly: 'x^2+2x-1', choice: '' };
  const KEYS = {
    set: ['(', ')', '[', ']', ';', '∪', '∞', '/', '-', '√', 'π', '{', '}'],
    nums: ['{', '}', ';', '/', '-', '√', 'π', '^'],
    num: ['/', '-', '√', 'π', '^', '(', ')'],
    cplx: ['i', '+', '-', '/', '√', '(', ')'],
    cplxs: ['i', ';', '+', '-', '/', '√', '(', ')'],
    poly: ['x', '^', '+', '-', '*', '/', '(', ')', 'e', 'ln(', 'exp(', 'sin(', 'cos(']
  };

  /* ---------- математика (KaTeX) ---------- */
  const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  function M(str) {
    return String(str).split('$').map((seg, i) => {
      if (i % 2 === 0) return seg.replace(/&(?!amp;|lt;|gt;)/g, '&amp;').replace(/<(?!\/?code>)/g, '&lt;');
      try { return window.katex.renderToString(seg, { throwOnError: false, output: 'html' }); } catch (e) { return esc(seg); }
    }).join('');
  }

  const flabel = f => (typeof f.label === 'string' ? M('$' + f.label + '$') : esc(lt(f.label)));

  /* ---------- тема оформления ---------- */
  function applyTheme() {
    if (S.theme) document.documentElement.setAttribute('data-theme', S.theme);
    else document.documentElement.removeAttribute('data-theme');
  }
  applyTheme();

  function header(rerender, back) {
    const h = document.getElementById('top');
    h.innerHTML =
      '<a class="brand" href="' + (back ? 'index.html' : '#') + '"><span class="logo">∑</span><span><b>' + t('siteTitle') + '</b><small>' + (back ? '← ' + t('home') : t('siteSub')) + '</small></span></a>' +
      '<div class="tools"><div class="seg" role="group" aria-label="language">' +
      C.LANGS.map(l => '<button class="chip' + (l === S.lang ? ' on' : '') + '" data-l="' + l + '">' + l.toUpperCase() + '</button>').join('') +
      '</div><div class="seg"><button class="chip" id="themeBtn" aria-label="theme">◐</button></div></div>';
    h.querySelectorAll('[data-l]').forEach(b => b.onclick = () => { S.lang = b.dataset.l; store.set('m12-lang', S.lang); document.documentElement.lang = S.lang; rerender(); });
    h.querySelector('#themeBtn').onclick = () => {
      const dark = S.theme ? S.theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
      S.theme = dark ? 'light' : 'dark'; store.set('m12-theme', S.theme); applyTheme();
    };
    document.getElementById('foot').textContent = t('footer');
  }

  /* ---------- главная ---------- */
  function initHome() {
    const prog = store.get('m12-prog', {});
    function render() {
      header(render, false);
      let html = '<h1>' + t('heroTitle') + '</h1><p class="sub">' + t('heroSub') + '</p>', cur = null;
      window.TOPIC_META.forEach(m => {
        const sect = lt(m.sect);
        if (sect !== cur) { if (cur !== null) html += '</div>'; html += '<div class="sect">' + sect + '</div><div class="cards">'; cur = sect; }
        const pr = prog[m.id] || { solved: 0 };
        const tag = '<span class="tag' + (m.ready ? ' live' : '') + '">' + (m.ready ? t('ready') : t('soon')) + '</span>';
        const bar = m.ready ? '<div class="bar"><i style="width:' + Math.min(100, pr.solved * 2) + '%"></i></div>' : '';
        const inner = '<span class="ico">' + m.ico + '</span><b>' + m.n + '. ' + lt(m.title) + '</b><span class="d">' + lt(m.desc) + '</span>' + tag + bar;
        html += m.ready ? '<a class="gcard" href="topic.html?t=' + m.id + '">' + inner + '</a>' : '<div class="gcard soon">' + inner + '</div>';
      });
      document.getElementById('main').innerHTML = html + '</div>';
    }
    render();
  }

  /* ---------- страница темы ---------- */
  function initTopic() {
    const q = new URLSearchParams(location.search);
    const id = q.get('t');
    const meta = window.TOPIC_META.find(m => m.id === id && m.ready);
    if (!meta) { location.replace('index.html'); return; }
    const s = document.createElement('script');
    s.src = 'js/topics/' + id + '.js';
    s.onload = () => run(C.TOPICS[id]);
    s.onerror = () => { document.getElementById('main').textContent = 'Topic failed to load.'; };
    document.head.appendChild(s);

    function run(topic) {
      const st = {
        tab: 'train', lvl: 1, code: (q.get('code') || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8) || C.randomCode(6), n: 1,
        p: null, revealed: false, counted: false, status: null, value: '', baremOn: {}
      };
      const lv = q.get('lvl'); if (lv === 'exam') st.lvl = 'exam'; else if (['1', '2', '3'].includes(lv)) st.lvl = +lv;
      const progAll = () => store.get('m12-prog', {});
      const getProg = () => progAll()[id] || { solved: 0, tried: 0 };
      function bump(field) { const a = progAll(); const p = a[id] || { solved: 0, tried: 0 }; p[field]++; a[id] = p; store.set('m12-prog', a); }
      function newProblem() {
        st.p = C.nthProblem(topic, st.code, st.n, st.lvl);
        st.revealed = false; st.counted = false; st.status = null; st.values = []; st.statuses = null; st.baremOn = {};
        sync();
      }
      function sync() { history.replaceState(null, '', '?t=' + id + '&code=' + st.code + '&lvl=' + st.lvl); }

      function theoryHtml() {
        return topic.theory.map(b => '<div class="card th"><h3>' + M(lt(b.h)) + '</h3><p>' + M(lt(b.p)) + '</p></div>').join('');
      }
      function exampleHtml() {
        const e = topic.example;
        return '<div class="card"><div class="sub">' + lt(e.src) + '</div><div class="ptext">' + M(lt(e.text)) + '</div></div>' +
          '<div class="card"><h3>' + t('barem') + '</h3><ol>' + e.steps.map(x => '<li>' + M(lt(x.t)) + ' <b>(' + x.pts + ')</b></li>').join('') + '</ol><div class="answerline">' + t('answer') + ': ' + M(e.answer) + '</div></div>';
      }
      function solHtml() {
        const p = st.p;
        const max = p.barem.reduce((a, b) => a + b.pts, 0);
        const got = p.barem.reduce((a, b, i) => a + (st.baremOn[i] ? b.pts : 0), 0);
        return '<div class="sol"><b>' + t('solution') + '</b><ol>' + p.sol.map(x => '<li>' + M(lt(x)) + '</li>').join('') + '</ol></div>' +
          '<div class="barem"><b>' + t('barem') + '</b>' + p.barem.map((b, i) =>
            '<label><input type="checkbox" data-b="' + i + '"' + (st.baremOn[i] ? ' checked' : '') + '><span>' + M(lt(b.t)) + ' <b>(' + b.pts + ')</b></span></label>').join('') +
          '<div class="score">' + t('score') + ': ' + got + ' / ' + max + '</div></div>' +
          '<div class="answerline">' + t('answer') + ': ' + p.fields.map(f => (f.type === 'choice' ? (typeof f.label === 'string' ? M('$' + f.label + '$') : esc(lt(f.label))) + ' <b>' + esc(lt(f.options.find(o => o.v === f.ans).t)) + '</b>' : typeof f.label === 'string' ? M('$' + f.label + ' ' + C.fieldAnsTex(f) + '$') : esc(lt(f.label)) + ' ' + M('$' + C.fieldAnsTex(f) + '$'))).join(' &nbsp; ') + '</div>';
      }
      function trainHtml() {
        const p = st.p, pr = getProg();
        const lvls = [1, 2, 3, 'exam'].map(l => '<button class="lv' + (st.lvl === l ? ' on' : '') + '" data-lv="' + l + '">' + (l === 'exam' ? t('exam') : t('level') + ' ' + l) + '</button>').join('');
        const keys = [];
        p.fields.forEach(f => (KEYS[f.type] || []).forEach(k => { if (!keys.includes(k)) keys.push(k); }));
        const fieldsHtml = p.fields.map((f, i) => {
          const cls = st.statuses && st.statuses[i] === true ? ' ok' : st.statuses && st.statuses[i] === false ? ' bad' : '';
          if (f.type === 'choice') {
            const cur = (st.values && st.values[i]) || '';
            return '<div class="pfields"><span class="ptext">' + flabel(f) + '</span><select class="ans' + cls + '" data-f="' + i + '"><option value="">—</option>' + f.options.map(o => '<option value="' + esc(o.v) + '"' + (cur === o.v ? ' selected' : '') + '>' + esc(lt(o.t)) + '</option>').join('') + '</select></div>';
          }
          return '<div class="pfields"><span class="ptext">' + flabel(f) + '</span><input class="ans' + cls + '" data-f="' + i + '" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="' + esc(EXAMPLE[f.type] || '') + '" value="' + esc((st.values && st.values[i]) || '') + '"></div>';
        }).join('');
        return '<div class="levels">' + lvls + '</div>' +
          '<div class="row"><span>' + t('variant') + ':</span><input class="code" id="code" maxlength="8" value="' + st.code + '" aria-label="code"> ' +
          '<button class="btn alt" id="newVar">' + t('newVar') + '</button><button class="btn alt" id="copy">' + t('copyLink') + '</button>' +
          '<span class="stat">' + t('solved') + ': ' + pr.solved + '</span></div>' +
          '<div class="card"><div class="sub">' + t('task') + ' ' + st.n + '</div><div class="ptext">' + M(lt(p.text)) + '</div>' + fieldsHtml +
          '<div class="keypad">' + keys.map(k => '<button data-k="' + k + '">' + k + '</button>').join('') + '</div>' +
          '<div class="row"><button class="btn" id="check">' + t('check') + '</button><button class="btn alt" id="hint">' + t('hint') + '</button><button class="btn alt" id="sol">' + t('solution') + '</button><button class="btn alt" id="next">' + t('next') + ' →</button></div>' +
          '<div id="fb"></div><div id="hintbox"></div><div id="solbox">' + (st.revealed ? solHtml() : '') + '</div></div>';
      }

      function draw() {
        header(draw, true);
        document.title = lt(topic.title) + ' · Examen Mate 12';
        const tabs = [['theory', 'theory'], ['train', 'train'], ['example', 'example']]
          .map(([k, key]) => '<button class="tab' + (st.tab === k ? ' on' : '') + '" data-tab="' + k + '">' + t(key) + '</button>').join('');
        const body = st.tab === 'theory' ? theoryHtml() : st.tab === 'example' ? exampleHtml() : trainHtml();
        document.getElementById('main').innerHTML = '<h1>' + meta.n + '. ' + lt(topic.title) + '</h1><div class="tabs">' + tabs + '</div>' + body;
        document.querySelectorAll('[data-tab]').forEach(b => b.onclick = () => { st.tab = b.dataset.tab; draw(); });
        if (st.tab === 'train') bindTrain();
        if (st.status !== null) setFb(st.fbKind, st.fbText);
      }
      function setFb(kind, text) {
        st.fbKind = kind; st.fbText = text;
        const el = document.getElementById('fb');
        if (el) el.innerHTML = text ? '<div class="fb ' + kind + '">' + text + '</div>' : '';
      }
      function bindTrain() {
        const $ = s => document.getElementById(s);
        const inputs = [...document.querySelectorAll('.ans')];
        let focused = inputs[0];
        inputs.forEach(inp => { inp.onfocus = () => { focused = inp; }; });
        document.querySelectorAll('[data-lv]').forEach(b => b.onclick = () => { st.lvl = b.dataset.lv === 'exam' ? 'exam' : +b.dataset.lv; st.n = 1; newProblem(); draw(); });
        $('newVar').onclick = () => { st.code = C.randomCode(6); st.n = 1; newProblem(); draw(); };
        $('code').onchange = e => { const v = e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ''); if (v) { st.code = v; st.n = 1; newProblem(); draw(); } };
        $('copy').onclick = () => {
          const url = location.origin + location.pathname + '?t=' + id + '&code=' + st.code + '&lvl=' + st.lvl;
          try { navigator.clipboard.writeText(url); $('copy').textContent = t('copied'); } catch (e) { prompt('', url); }
        };
        document.querySelectorAll('[data-k]').forEach(b => b.onclick = () => {
          const a = focused, s0 = a.selectionStart, e0 = a.selectionEnd;
          a.value = a.value.slice(0, s0) + b.dataset.k + a.value.slice(e0);
          a.focus(); a.selectionStart = a.selectionEnd = s0 + b.dataset.k.length;
        });
        const doCheck = () => {
          st.values = inputs.map(i => i.value);
          const rs = st.p.fields.map((f, i) => C.checkField(f, st.values[i]));
          const bad = rs.findIndex(r => r.err);
          if (bad >= 0) { setFb('bad', t(rs[bad].err) + (rs[bad].err === 'syntax' ? EXAMPLE[st.p.fields[bad].type] : '')); return; }
          bump('tried');
          st.statuses = rs.map(r => r.ok);
          const all = rs.every(r => r.ok);
          st.status = all;
          inputs.forEach((inp, i) => { inp.className = 'ans ' + (rs[i].ok ? 'ok' : 'bad'); });
          if (all) { if (!st.revealed && !st.counted) { bump('solved'); st.counted = true; } setFb('good', '✓ ' + t('ok')); }
          else setFb('bad', t('bad'));
          const sv = document.querySelector('.stat'); if (sv) sv.textContent = t('solved') + ': ' + getProg().solved;
        };
        $('check').onclick = doCheck;
        inputs.forEach(inp => { inp.onkeydown = e => { if (e.key === 'Enter') doCheck(); }; });
        $('hint').onclick = () => { $('hintbox').innerHTML = '<div class="hintbox">' + M(lt(st.p.hint)) + '</div>'; };
        $('sol').onclick = () => {
          st.revealed = true;
          $('solbox').innerHTML = solHtml();
          bindBarem();
        };
        $('next').onclick = () => { st.n++; newProblem(); draw(); };
        if (st.revealed) bindBarem();
        function bindBarem() {
          document.querySelectorAll('[data-b]').forEach(cb => cb.onchange = () => { st.baremOn[cb.dataset.b] = cb.checked; $('solbox').innerHTML = solHtml(); bindBarem(); });
        }
      }
      newProblem();
      draw();
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    document.documentElement.lang = S.lang;
    if (document.body.dataset.page === 'topic') initTopic(); else initHome();
  });
})();
