// assets/app.js — A or B 主应用（答题 + 设置 + 持久化 + 音乐 + 阅读）
(function () {
  'use strict';

  const STORE = 'aorb:';
  const DEFAULT_GOAL = 9;
  const TTS_RATE = 0.95;

  const THEMES = window.THEMES || {};
  const WORD_DATA = window.WORD_DATA || { lists: [], words: [] };
  const READING_DATA = window.READING_DATA || [];
  const MUSIC_TRACKS = window.MUSIC_TRACKS || [];
  const Music = window.Music;

  const $ = (s) => document.querySelector(s);
  const $$ = (s) => Array.from(document.querySelectorAll(s));

  const shell = $('#shell');
  const quizEl = $('#quiz');
  const settingsEl = $('#settings');
  const stemEl = $('#stem');
  const optionsWrap = $('#options-wrap');
const optionsCol = $('#options-col');
  const dotEl = $('#dot');
  const loaderEl = $('#loader');
  const quizHintEl = $('#quiz-hint');
  const settingsHintEl = $('#settings-hint');
  const completeEl = $('#complete');

  // ---------------- 状态 ----------------
  let state = {
    dailyGoal: DEFAULT_GOAL,
    theme: 'dark-plus',
    font: 'default',
    list: 'spoken',
    tts: true,
    musicVol: 0.5,
    musicTrack: 0,
    mastered: {},   // listId -> [word]
    favorites: [],  // [word]
    cleared: [],    // [listId]
    quizHint: false,
    settingsHint: false,
    settingsTab: 'learn',
    learnView: 'main',
    round: null
  };

  let round = null; // 当前轮次快照（指向 state.round）
  let ttsUtt = null;
  let rafId = null;
  let music = null;
  let confettiRaf = null;
  let waveformRaf = null;
  let confettiParticles = [];

  function loadState() {
    try {
      const raw = localStorage.getItem(STORE + 'state');
      if (raw) state = { ...state, ...JSON.parse(raw) };
    } catch (e) { /* ignore */ }
    if (!state.mastered) state.mastered = {};
    if (!state.favorites) state.favorites = [];
    if (!state.cleared) state.cleared = [];
    if (state.dailyGoal < 3 || state.dailyGoal > 30) state.dailyGoal = DEFAULT_GOAL;
    round = state.round || null;
  }

  function saveState() {
    state.round = round;
    try {
      localStorage.setItem(STORE + 'state', JSON.stringify(state));
    } catch (e) { /* quota ignore */ }
  }

  // ---------------- 数据 ----------------
  function lists() { return WORD_DATA.lists || []; }
  function allWords() { return WORD_DATA.words || []; }
  function effectiveWords(listId) {
    return allWords().filter((w) => w.lists && w.lists.includes(listId) && !state.cleared.includes(listId));
  }
  function wordCount(listId) { return effectiveWords(listId).length; }
  function masteredSet(listId) { return new Set(state.mastered[listId] || []); }
  function isMastered(w, listId) { return masteredSet(listId).has(w.w); }
  function isFavorite(w) { return state.favorites.includes(w.w); }

  // ---------------- 主题 / 字体 ----------------
  function applyTheme(id) {
    const t = THEMES[id] || THEMES['dark-plus'];
    const root = document.documentElement;
    Object.entries(t.vars || {}).forEach(([k, v]) => root.style.setProperty(k, v));
    root.setAttribute('data-theme', id);
    state.theme = id;
    saveState();
  }

  const FONT_MAP = {
    default: 'system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial, sans-serif',
    Georgia: 'Georgia, serif',
    'Times New Roman': '"Times New Roman", serif',
    Verdana: 'Verdana, sans-serif',
    'Courier New': '"Courier New", monospace'
  };

  function applyFont(id) {
    document.documentElement.style.setProperty('--font-family', FONT_MAP[id] || FONT_MAP.default);
    state.font = id;
    saveState();
  }

  // ---------------- 点阵数字 (5x7) ----------------
  const DIGIT = [
    '.###.\n#...#\n#...#\n#...#\n#...#\n#...#\n.###.', // 0
    '..#..\n.##..\n..#..\n..#..\n..#..\n..#..\n.###.', // 1
    '.###.\n....#\n....#\n.###.\n#....\n#....\n.###.', // 2
    '.###.\n....#\n....#\n.##..\n....#\n....#\n.###.', // 3
    '#...#\n#...#\n#...#\n.###.\n....#\n....#\n....#', // 4
    '.###.\n#....\n#....\n.###.\n....#\n....#\n.###.', // 5
    '.###.\n#....\n#....\n.###.\n#...#\n#...#\n.###.', // 6
    '.###.\n....#\n....#\n..#..\n..#..\n..#..\n..#..', // 7
    '.###.\n#...#\n#...#\n.###.\n#...#\n#...#\n.###.', // 8
    '.###.\n#...#\n#...#\n.###.\n....#\n....#\n.###.'  // 9
  ];

  function renderDot() {
    const n = Math.max(0, Math.min(99, round ? round.remaining : 0));
    const s = String(n);
    let html = '';
    for (const ch of s) {
      const pat = DIGIT[+ch];
      html += '<div class="digit">' +
        pat.split('\n').map((row) =>
          '<div class="dot-row">' +
          row.split('').map((c) => '<div class="dot' + (c === '#' ? ' lit' : '') + '"></div>').join('') +
          '</div>'
        ).join('') +
        '</div>';
    }
    dotEl.innerHTML = html;
  }

  // ---------------- 答题核心 ----------------
  function startRound() {
    round = {
      list: state.list,
      goal: state.dailyGoal,
      remaining: state.dailyGoal,
      correctCount: 0,
      usedCorrect: [],   // 本轮答对过的词 w
      usedWrong: [],     // 本轮答错过的词 w（不再出题）
      history: [],       // 本轮答对词列表（完成页排名）
      current: null,
      options: [],
      correctIdx: 0,
      selIdx: -1,
      feedback: false
    };
    state.round = round;
    saveState();
    drawQuestion();
  }

  function pickTarget(words) {
    const pool = words.filter((w) => !round.usedCorrect.includes(w.w) && !round.usedWrong.includes(w.w));
    const src = pool.length ? pool : words.filter((w) => !round.usedCorrect.includes(w.w));
    return src[Math.floor(Math.random() * src.length)];
  }

  function drawQuestion() {
    if (!round) return;
    if (round.feedback) return;
    const words = effectiveWords(round.list);
    if (words.length === 0) {
      stemEl.textContent = '该词表暂无词汇';
      optionsWrap.innerHTML = '';
      renderDot();
      return;
    }
    const target = pickTarget(words);
    const others = words.filter((w) => w.w !== target.w);
    const distractor = others.length ? others[Math.floor(Math.random() * others.length)] : target;
    let opts = [target, distractor];
    if (Math.random() < 0.5) opts.reverse();
    round.current = target;
    round.options = opts;
    round.correctIdx = opts.indexOf(target);
    round.selIdx = -1;
    round.feedback = false;

    // 过渡：先把旧选项滑出，题干 scramble，再换新内容
    const hasPrev = document.querySelectorAll('#options-col .option').length > 0;
    if (hasPrev) {
      transitionToNext(() => commitQuestion(target, opts));
    } else {
      commitQuestion(target, opts);
    }

    speak(target.def);
    renderDot();
    saveState();
  }

  function commitQuestion(target, opts) {
    stemEl.textContent = target.def;
    stemEl.classList.remove('favorited');
    if (isFavorite(target)) stemEl.classList.add('favorited');
    stemEl.querySelector?.('.stamp')?.remove();

    optionsCol.innerHTML = opts.map((w, i) =>
      '<button class="option" type="button" data-idx="' + i + '">' +
      '<span class="ipa">' + (w.ipa || '') + '</span>' +
      '<span class="word">' + w.w + '</span>' +
      '<span class="mark"></span>' +
      '</button>'
    ).join('');
    $$('#options-col .option').forEach((el) => {
      el.addEventListener('click', function () { selectOption(+this.dataset.idx); });
      el.addEventListener('keydown', function (ev) {
        if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); selectOption(+this.dataset.idx); }
      });
    });
    // 进入动画
    $$('#options-col .option').forEach((el, i) => {
      el.className = 'option enter' + (i === 0 ? 'R' : 'L');
    });
    requestAnimationFrame(() => {
      $$('#options-col .option').forEach((el) => { el.className = 'option'; });
    });
  }

  function transitionToNext(cb) {
    const btns = $$('#options-col .option');
    btns.forEach((el, i) => {
      el.className = 'option exit' + (i === 0 ? 'L' : 'R');
    });
    startScramble(stemEl.textContent || '', cb);
    setTimeout(() => {
      // 内容由 cb 在 scramble 结束后填入（保持与视觉同步）
    }, 300);
  }

  function startScramble(nextText, cb) {
    const stem = stemEl;
    let start = performance.now();
    const dur = 240;
    const pool = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    cancelAnimationFrame(rafId);
    function frame(now) {
      const t = Math.min(1, (now - start) / dur);
      let out = '';
      for (let i = 0; i < nextText.length; i++) {
        if (t < 1 && Math.random() < 0.55) out += pool[Math.floor(Math.random() * pool.length)];
        else out += nextText[i];
      }
      stem.textContent = out;
      if (t < 1) {
        rafId = requestAnimationFrame(frame);
      } else {
        rafId = null;
        if (cb) cb();
      }
    }
    rafId = requestAnimationFrame(frame);
  }

  function speak(text) {
    if (!state.tts || !window.speechSynthesis) return;
    try { window.speechSynthesis.cancel(); } catch (e) {}
    ttsUtt = new SpeechSynthesisUtterance(String(text));
    ttsUtt.lang = 'en-US';
    ttsUtt.rate = TTS_RATE;
    ttsUtt.volume = 1;
    window.speechSynthesis.speak(ttsUtt);
    ttsUtt.onend = function () { if (ttsUtt === this) ttsUtt = null; };
  }

  function selectOption(idx) {
    if (!round || round.feedback) return;
    round.feedback = true;
    round.selIdx = idx;
    const correct = idx === round.correctIdx;
    const target = round.current;

    if (correct) {
      round.correctCount++;
      round.remaining = Math.max(0, round.remaining - 1);
      round.usedCorrect.push(target.w);
      if (!state.mastered[round.list]) state.mastered[round.list] = [];
      if (!state.mastered[round.list].includes(target.w)) state.mastered[round.list].push(target.w);
      round.history.push(target.w);
    } else {
      if (!round.usedWrong.includes(target.w)) round.usedWrong.push(target.w);
    }
    state.round = round;
    saveState();
    applyFeedbackUI(correct);

    const delay = correct ? 900 : 1400;
    setTimeout(() => {
      clearFeedbackUI();
      round.feedback = false;
      if (round.remaining <= 0) {
        showCompletion();
      } else {
        drawQuestion();
      }
    }, delay);
  }

  function applyFeedbackUI(correct) {
    const btns = $$('#options-col .option');
    btns.forEach((el) => { el.classList.add('disabled'); el.classList.remove('correct', 'wrong', 'reveal'); });
    const sel = btns[round.selIdx];
    const ans = btns[round.correctIdx];
    if (sel) {
      sel.classList.add(correct ? 'correct' : 'wrong');
      sel.querySelector('.mark').textContent = correct ? '✓' : '✕';
      sel.querySelector('.mark').style.color = correct ? 'var(--mark-ok)' : 'var(--mark-no)';
      sel.querySelector('.mark').style.opacity = '1';
    }
    if (ans && ans !== sel) {
      ans.classList.add('reveal');
      ans.querySelector('.mark').textContent = '✓';
      ans.querySelector('.mark').style.color = 'var(--mark-ok)';
      ans.querySelector('.mark').style.opacity = '1';
    }
    // 词颜色由 CSS 类控制
  }

  function clearFeedbackUI() {
    const btns = $$('#options-col .option');
    btns.forEach((el) => {
      el.classList.remove('disabled', 'correct', 'wrong', 'reveal');
      const m = el.querySelector('.mark');
      if (m) { m.textContent = ''; m.style.opacity = '0'; }
    });
  }

  // ---------------- 完成页 ----------------
  function showCompletion() {
    completeEl.classList.add('show');
    renderCompletionList();
    startConfetti();
  }

  function renderCompletionList() {
    const cont = $('#complete-words');
    if (!round || !round.history.length) {
      cont.innerHTML = '<span class="chip empty">本轮无答对单词</span>';
      return;
    }
    cont.innerHTML = round.history.map((name, i) => {
      const w = allWords().find((x) => x.w === name) || { w: name, ipa: '' };
      return '<span class="chip" title="' + (w.ipa || '') + '"><span class="rank">' + (i + 1) + '.</span> ' + w.w + '</span>';
    }).join('');
  }

  $('#complete-done').addEventListener('click', function () {
    completeEl.classList.remove('show');
    stopConfetti();
    startRound();
  });

  // ---------------- 纸屑 ----------------
  function startConfetti() {
    const canvas = $('#confetti');
    const ctx = canvas.getContext('2d');
    const resize = () => { canvas.width = canvas.offsetWidth || 390; canvas.height = 150; };
    resize();
    const colors = ['#fbbf24', '#3b82f6', '#22c55e', '#ef4444', '#a78bfa', '#38bdf8', '#fb923c'];
    confettiParticles = [];
    for (let i = 0; i < 44; i++) {
      confettiParticles.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        vx: (Math.random() - 0.5) * 1.2,
        vy: -1.5 - Math.random() * 2,
        size: 4 + Math.random() * 6,
        color: colors[Math.floor(Math.random() * colors.length)],
        rot: Math.random() * 360,
        vrot: (Math.random() - 0.5) * 4
      });
    }
    function anim() {
      if (!completeEl.classList.contains('show')) return;
      resize();
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      confettiParticles.forEach((p) => {
        p.x += p.vx; p.y += p.vy; p.rot += p.vrot; p.vy += 0.06;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size);
        ctx.restore();
        if (p.y > canvas.height + 20) { p.y = -20; p.x = Math.random() * canvas.width; }
      });
      confettiRaf = requestAnimationFrame(anim);
    }
    confettiRaf = requestAnimationFrame(anim);
  }

  function stopConfetti() {
    if (confettiRaf) cancelAnimationFrame(confettiRaf);
  }

  // ---------------- 题干收藏 ----------------
  stemEl.addEventListener('click', function () {
    if (!round || round.feedback) return;
    const target = round.current;
    const was = isFavorite(target);
    if (was) {
      state.favorites = state.favorites.filter((w) => w !== target.w);
      stemEl.classList.remove('favorited');
    } else {
      state.favorites.push(target.w);
      stemEl.classList.add('favorited');
      showStamp();
    }
    saveState();
  });

  function showStamp() {
    const stamp = document.createElement('span');
    stamp.className = 'stamp';
    stamp.textContent = '★ Saved!';
    stemEl.appendChild(stamp);
    setTimeout(() => stamp.remove(), 1200);
  }

  // ---------------- 键盘 ----------------
  document.addEventListener('keydown', function (ev) {
    if (shell.scrollTop > 40) return; // 设置页打开时不拦截
    if (completeEl.classList.contains('show')) return;
    const tag = (ev.target && ev.target.tagName || '').toUpperCase();
    if (tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA') return;
    if (ev.key === 'ArrowUp' || ev.key === 'a' || ev.key === 'A' || ev.key === '1') {
      ev.preventDefault(); selectOption(0);
    } else if (ev.key === 'ArrowDown' || ev.key === 'b' || ev.key === 'B' || ev.key === '2') {
      ev.preventDefault(); selectOption(1);
    }
  });

  // ---------------- 初始化 ----------------
  loadState();
  applyTheme(state.theme);
  applyFont(state.font);

  // 载入页
  setTimeout(() => {
    loaderEl.style.opacity = '0';
    setTimeout(() => { loaderEl.style.display = 'none'; }, 400);
    if (!state.quizHint) {
      quizHintEl.style.display = 'flex';
    }
    if (!round) startRound();
    else { round.feedback = false; drawQuestion(); }
  }, 700);

  $('#quiz-hint .close').addEventListener('click', function () {
    quizHintEl.style.display = 'none';
    state.quizHint = true;
    saveState();
  });

  // 答题页滚轮/触摸下滚 → 设置（由 CSS scroll-snap 天然处理；此处仅确保可滚）
  quizEl.addEventListener('scroll', function () { /* snap 由 CSS 控制 */ });

  // 返回答题：主页图标 / 上滑到顶（shell snap 处理），此处主页按钮换新题
  document.querySelectorAll('.iconbtn[data-tab="home"]').forEach((b) => {
    b.addEventListener('click', function () {
      shell.scrollTop = 0;
      drawQuestion();
    });
  });

  // ---------------- 设置页 ----------------
  const ICON_TABS = [
    { id: 'look', label: '外观', icon: '<circle cx="12" cy="12" r="10"/><path d="M12 8v4M12 16v4M8 12h4M16 12h4"/>' },
    { id: 'lists', label: '词表', icon: '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="M6 8h8M6 12h6"/>' },
    { id: 'music', label: '音乐', icon: '<path d="M12 3v10M8 21v-6M16 21v-6"/><circle cx="8" cy="21" r="2"/><circle cx="16" cy="21" r="2"/>' },
    { id: 'reading', label: '阅读', icon: '<path d="M2 4h16v16H2zM8 8l4 4M12 8l-4 4"/>' },
    { id: 'learn', label: '学习', icon: '<path d="M12 6v12M4 12h16M8 18l4-4 4 4"/>' },
    { id: 'home', label: '主页', icon: '<path d="M3 12l2-2m0 0l7-7 7 7M3 12v8a2 2 0 002 2h12a2 2 0 002-2v-8M3 12l13 13"/>' }
  ];

  function renderIconBar() {
    const bar = $('#iconbar');
    if (!bar) return;
    bar.innerHTML = ICON_TABS.map((tb) =>
      '<button class="iconbtn' + (state.settingsTab === tb.id ? ' active' : '') + '" data-tab="' + tb.id + '" title="' + tb.label + '">' +
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' + tb.icon + '</svg><span>' + tb.label + '</span>' +
      '</button>'
    ).join('');
    $$('#iconbar .iconbtn').forEach((b) => {
      b.addEventListener('click', function () {
        if (this.dataset.tab === 'home') {
          shell.scrollTo({ top: 0, behavior: 'smooth' });
          if (round && !round.feedback) drawQuestion();
          return;
        }
        state.settingsTab = this.dataset.tab;
        saveState();
        renderSettings(state.settingsTab);
      });
    });
  }

  function renderSettings(tab) {
    state.settingsTab = tab;
    renderIconBar();
    const main = $('#settings-main');
    if (!main) return;
    if (tab === 'look') main.innerHTML = renderLookPanel();
    else if (tab === 'lists') main.innerHTML = renderListsPanel();
    else if (tab === 'music') main.innerHTML = renderMusicPanel();
    else if (tab === 'reading') main.innerHTML = renderReadingPanel();
    else if (tab === 'learn') main.innerHTML = renderLearnPanel();
    else main.innerHTML = renderLearnPanel();
    wireSettingsPanel(tab);
  }

  function renderLookPanel() {
    const themeOpts = Object.entries(THEMES).map(([id, th]) =>
      '<option value="' + id + '">' + th.name + '</option>'
    ).join('');
    const fontOpts = Object.keys(FONT_MAP).map((id) =>
      '<option value="' + id + '">' + id + '</option>'
    ).join('');
    return [
      '<div class="field">',
      '<label>配色主题</label>',
      '<select id="theme-select">' + themeOpts + '</select>',
      '</div>',
      '<div class="field">',
      '<label>字体</label>',
      '<select id="font-select">' + fontOpts + '</select>',
      '</div>',
      '<p class="font-hint">更改后立即生效，刷新后保留。</p>'
    ].join('');
  }

  function renderListsPanel() {
    const ls = lists();
    let cards = '';
    ls.forEach((li) => {
      const c = wordCount(li.id);
      const sel = li.id === state.list ? ' selected' : '';
      cards += '<div class="list-card' + sel + '" data-id="' + li.id + '">' +
        '<div class="name">' + li.name + '</div>' +
        '<div class="desc">' + (li.desc || '') + '</div>' +
        '<div class="count">' + c + ' 词</div>' +
        '</div>';
    });
    return '<div class="list-grid">' + cards + '</div>' +
      '<button class="btn-restore" id="btn-restore-all">恢复全部数据（出厂重置）</button>';
  }

  function renderMusicPanel() {
    const trk = MUSIC_TRACKS[state.musicTrack] || { name: '—' };
    const playing = music && music.playing && music.index === state.musicTrack;
    const mark = playing ? '⏸' : '▶';
    let rows = '';
    MUSIC_TRACKS.forEach((t, i) => {
      const cur = i === state.musicTrack;
      const p = playing && cur;
      rows += '<li class="track' + (cur ? ' current' : '') + (p ? ' playing' : '') + '" data-i="' + i + '">' +
        t.name + '<span class="track-mark">' + mark + '</span>' +
        '</li>';
    });
    return [
      '<div class="music-now">当前：<b>' + trk.name + '</b> <button class="music-play" id="btn-music-toggle">' + mark + '</button></div>',
      '<canvas id="waveform"></canvas>',
      '<ul class="music-list">' + rows + '</ul>',
      '<div class="vol-box">',
      '<label>音量</label>',
      '<input type="range" id="music-vol" min="0" max="1" step="0.05" value="' + state.musicVol + '">',
      '</div>',
      '<p class="music-note">音乐由 WebAudio 实时生成，无外部音频文件。切换页面不中断；刷新后不自动播放。</p>'
    ].join('');
  }

  function renderReadingPanel() {
    let items = '';
    READING_DATA.forEach((it, i) => {
      items += '<div class="reading-item">' +
        '<div class="reading-head" data-i="' + i + '">' + it.q + '<span class="arrow">▾</span></div>' +
        '<div class="reading-summary">' + it.summary + '</div>' +
        '<div class="reading-body" id="read-body-' + i + '">' +
        '<div class="en">' + it.a_en + '</div>' +
        '<div class="zh">' + it.a_zh + '</div>' +
        '</div></div>';
    });
    return '<div class="reading-list">' + items + '</div>';
  }

  function renderLearnPanel() {
    const words = effectiveWords(state.list);
    const masteredCount = masteredSet(state.list).size;
    const pct = words.length ? Math.round(masteredCount / words.length * 100) : 0;
    const favCount = state.favorites.length;
    return [
      '<div class="goal-box">',
      '<div class="field"><label>每日目标（3–30，左右键可调）</label></div>',
      '<div style="font-size:clamp(24px,6vw,34px);font-weight:800;color:var(--accent);" id="goal-val">' + state.dailyGoal + '</div>',
      '<input type="range" id="goal-slider" min="3" max="30" value="' + state.dailyGoal + '">',
      '<div class="mastery">已掌握 <b id="mastery-x">' + masteredCount + '</b>/<b id="mastery-y">' + words.length + '</b></div>',
      '<div class="progress-bar"><div style="width:' + pct + '%;"></div></div>',
      '</div>',
      '<button class="folder-btn" id="btn-folder"><span class="folder-icon"></span> 词库工具</button>',
      '<div class="learn-tools" id="learn-tools">',
      '<div class="tool-item" data-view="favorites">收藏的词 <span class="badge">(' + favCount + '个)</span></div>',
      '<div class="tool-item" data-view="list">查看完整词表 <span class="badge">(' + words.length + '个词)</span></div>',
      '<div class="tool-item danger" data-action="reset">重置本词表进度</div>',
      '<div class="tool-item danger" data-action="clear">清空本词表</div>',
      '</div>',
      '<div class="learn-view" id="learn-view"></div>',
      '<label style="margin-top:18px;display:flex;align-items:center;gap:8px;cursor:pointer;">' +
      '<input type="checkbox" id="tts-toggle"' + (state.tts ? ' checked' : '') + '> 自动朗读题干（新题自动读英文释义）</label>'
    ].join('');
  }

  function wireSettingsPanel(tab) {
    if (tab === 'look') {
      const ts = $('#theme-select'); if (ts) { ts.value = state.theme; ts.onchange = (e) => applyTheme(e.target.value); }
      const fs = $('#font-select'); if (fs) { fs.value = state.font; fs.onchange = (e) => applyFont(e.target.value); }
    }
    if (tab === 'lists') {
      $$('.list-card').forEach((card) => {
        card.addEventListener('click', function () {
          state.list = this.dataset.id;
          if (round) { round = null; state.round = null; }
          saveState();
          renderSettings('lists');
          startRound();
        });
      });
      $('#btn-restore-all').addEventListener('click', function () {
        if (!confirm('确定恢复全部出厂数据吗？已清空的词表会重新显示，进度与收藏保留。')) return;
        state.cleared = [];
        saveState();
        renderSettings('lists');
      });
    }
    if (tab === 'music') wireMusicPanel();
    if (tab === 'reading') wireReadingPanel();
    if (tab === 'learn') wireLearnPanel();
  }

  // 音乐面板交互
  function wireMusicPanel() {
    const vol = $('#music-vol');
    if (vol) {
      vol.value = state.musicVol;
      vol.oninput = (e) => { state.musicVol = +e.target.value; if (music) music.setVolume(state.musicVol); saveState(); };
    }
    const toggle = $('#btn-music-toggle');
    if (toggle) {
      toggle.onclick = function () {
        const playing = music && music.playing && music.index === state.musicTrack;
        if (playing) { music.pause(); }
        else { music.play(state.musicTrack); }
        saveState();
        renderMusicPanelState();
      };
    }
    $$('.music-list .track').forEach((li) => {
      li.onclick = function () {
        const i = +this.dataset.i;
        const same = i === state.musicTrack;
        state.musicTrack = i;
        if (same && music && music.playing) { music.pause(); }
        else { music.play(i); }
        saveState();
        renderMusicPanelState();
      };
    });
    animateWaveform();
  }

  function renderMusicPanelState() {
    renderSettings('music'); // 重新渲染高亮（内部已 wire）
  }

  function animateWaveform() {
    if (waveformRaf) cancelAnimationFrame(waveformRaf);
    const canvas = $('#waveform');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const resize = () => { canvas.width = canvas.offsetWidth || 300; canvas.height = 56; };
    resize();
    function drawBars(ctx, data) {
      const w = canvas.width, h = canvas.height;
      ctx.clearRect(0, 0, w, h);
      const count = Math.max(8, Math.floor(w / 10));
      const barW = w / count * 0.55;
      for (let i = 0; i < count; i++) {
        const v = data[Math.floor(i * data.length / count)] || 0;
        const hgt = (v / 255) * (h - 12) + 2;
        const x = (w / count) * i + (w / count - barW) / 2;
        ctx.fillStyle = 'var(--accent)';
        ctx.fillRect(x, h - hgt - 4, barW, hgt);
      }
    }
    function frame() {
      if (!music || !music.playing) {
        drawBars(ctx, new Uint8Array(canvas.width ? Math.min(32, canvas.width / 2) : 16));
        return;
      }
      const data = music.getByteData() || new Uint8Array(16);
      drawBars(ctx, data);
      waveformRaf = requestAnimationFrame(frame);
    }
    frame();
  }

  // 阅读面板交互
  function wireReadingPanel() {
    $$('.reading-head').forEach((h) => {
      h.onclick = function () {
        const i = +this.dataset.i;
        const body = $('#read-body-' + i);
        const open = body.classList.contains('open');
        $$('.reading-body').forEach((b) => b.classList.remove('open'));
        $$('.reading-head').forEach((hh) => hh.classList.remove('open'));
        if (!open) {
          body.classList.add('open');
          this.classList.add('open');
        }
      };
    });
  }

  // 学习面板交互
  function wireLearnPanel() {
    const slider = $('#goal-slider');
    const valEl = $('#goal-val');
    if (slider) {
      slider.value = state.dailyGoal;
      if (valEl) valEl.textContent = state.dailyGoal;
      slider.oninput = (e) => {
        const g = +e.target.value;
        state.dailyGoal = g;
        if (valEl) valEl.textContent = g;
        saveState();
        if (round) {
          const rem = g - round.correctCount;
          if (rem <= 0) {
            showCompletion();
          } else {
            round.remaining = rem;
            renderDot();
          }
        }
      };
      slider.onkeydown = (e) => {
        if (e.key === 'ArrowLeft') { e.preventDefault(); slider.value = Math.max(3, +slider.value - 1); slider.dispatchEvent(new Event('input')); }
        if (e.key === 'ArrowRight') { e.preventDefault(); slider.value = Math.min(30, +slider.value + 1); slider.dispatchEvent(new Event('input')); }
      };
    }
    const tts = $('#tts-toggle');
    if (tts) {
      tts.checked = state.tts;
      tts.onchange = (e) => { state.tts = e.target.checked; saveState(); };
    }
    $('#btn-folder').onclick = function () {
      const tools = $('#learn-tools');
      tools.style.display = tools.style.display === 'none' ? '' : 'none';
    };
    $$('.tool-item').forEach((it) => {
      it.onclick = function () {
        const view = this.dataset.view;
        const action = this.dataset.action;
        if (view === 'favorites') renderLearnView('favorites');
        else if (view === 'list') renderLearnView('list');
        else if (action === 'reset') {
          if (confirm('重置「' + state.list + '」的已掌握进度吗？')) {
            state.mastered[state.list] = [];
            saveState();
            renderSettings('learn');
          }
        } else if (action === 'clear') {
          if (confirm('清空「' + state.list + '」的全部词汇吗？可在词表页恢复。')) {
            if (!state.cleared.includes(state.list)) state.cleared.push(state.list);
            saveState();
            renderSettings('learn');
            if (round && round.list === state.list) startRound();
          }
        }
      };
    });
    updateLearnMastery();
  }

  function updateLearnMastery() {
    const words = effectiveWords(state.list);
    const m = masteredSet(state.list).size;
    const x = $('#mastery-x'), y = $('#mastery-y'), bar = $('#settings-main .progress-bar > div');
    if (x) x.textContent = m;
    if (y) y.textContent = words.length;
    if (bar) bar.style.width = (words.length ? Math.round(m / words.length * 100) : 0) + '%';
  }

  function renderLearnView(view) {
    state.learnView = view;
    const cont = $('#learn-view');
    if (!cont) return;
    cont.innerHTML = '<button class="learn-back" id="learn-back">← 返回</button>' + learnViewContent(view);
    $('#learn-back').onclick = function () {
      state.learnView = 'main';
      renderSettings('learn');
    };
    wireLearnView(view);
  }

  function learnViewContent(view) {
    if (view === 'favorites') {
      const favs = state.favorites.map((w) => allWords().find((x) => x.w === w)).filter(Boolean);
      let rows = '';
      favs.forEach((w, i) => {
        rows += '<tr>' +
          '<td>' + (i + 1) + '</td>' +
          '<td><span class="word" style="color:var(--word);font-weight:700">' + w.w + '</span></td>' +
          '<td class="ipa">' + (w.ipa || '') + '</td>' +
          '<td class="zh" data-w="' + w.w + '">' + w.zh + '</td>' +
          '<td class="star" data-w="' + w.w + '">★</td>' +
          '</tr>';
      });
      return '<div class="learn-view"><table class="full"><thead><tr>' +
        '<th>排名</th><th>单词</th><th>音标</th><th>中文释义（点击显示）</th><th>星标（点击取消收藏）</th></tr></thead><tbody>' +
        rows + '</tbody></table>' +
        (favs.length ? '' : '<p class="empty-msg">暂无收藏的词</p>') + '</div>';
    }
    if (view === 'list') {
      const words = effectiveWords(state.list);
      const q = '<input type="text" id="list-search" placeholder="搜索单词/释义">';
      const filtered = words; // 搜索由 wire 处理
      let rows = '';
      words.forEach((w, i) => {
        const mk = isMastered(w, state.list) ? '<span class="mastered-mark">●已掌握</span>' : '';
        rows += '<tr>' +
          '<td>' + (i + 1) + '</td>' +
          '<td><span class="word" style="color:var(--word);font-weight:700">' + w.w + '</span>' + mk + '</td>' +
          '<td class="ipa">' + (w.ipa || '') + '</td>' +
          '<td class="zh" data-w="' + w.w + '">' + w.zh + '</td>' +
          '<td class="star ' + (isFavorite(w) ? '' : 'off') + '" data-w="' + w.w + '">★</td>' +
          '</tr>';
      });
      return [
        '<div class="learn-view"><div class="search-box">' + q + '</div>',
        '<table class="full"><thead><tr>' +
        '<th>排名</th><th>单词</th><th>音标</th><th>中文释义（点击显示）</th><th>星标</th></tr></thead><tbody>' +
        rows + '</tbody></table>',
        '<div class="pagination" id="list-pagination"></div>',
        '<p class="font-hint">共 ' + words.length + ' 个词；已掌握标记显示累计答对去重数。</p></div>'
      ].join('');
    }
    return '<p class="empty-msg">未知视图</p>';
  }

  function wireLearnView(view) {
    if (view === 'favorites') {
      $$('#learn-view .star').forEach((td) => {
        td.onclick = function () {
          const w = this.dataset.w;
          state.favorites = state.favorites.filter((x) => x !== w);
          saveState();
          renderLearnView('favorites');
          wireLearnView('favorites');
        };
      });
      $$('#learn-view .zh').forEach((td) => {
        td.onclick = function () { td.classList.toggle('show'); };
      });
    }
    if (view === 'list') {
      const search = $('#list-search');
      if (search) {
        search.oninput = function () {
          const q = this.value.toLowerCase();
          const words = effectiveWords(state.list).filter((w) =>
            w.w.toLowerCase().includes(q) || (w.ipa || '').includes(q) || w.zh.includes(q)
          );
          renderListTable(words);
          wireListTable(words);
        };
      }
      renderListTable(effectiveWords(state.list));
      wireListTable(effectiveWords(state.list));
    }
  }

  function renderListTable(words) {
    let rows = '';
    words.forEach((w, i) => {
      const mk = isMastered(w, state.list) ? '<span class="mastered-mark">●已掌握</span>' : '';
      rows += '<tr>' +
        '<td>' + (i + 1) + '</td>' +
        '<td><span class="word" style="color:var(--word);font-weight:700">' + w.w + '</span>' + mk + '</td>' +
        '<td class="ipa">' + (w.ipa || '') + '</td>' +
        '<td class="zh" data-w="' + w.w + '">' + w.zh + '</td>' +
        '<td class="star ' + (isFavorite(w) ? '' : 'off') + '" data-w="' + w.w + '">★</td>' +
        '</tr>';
    });
    $('#learn-view tbody').innerHTML = rows;
  }

  function wireListTable(words) {
    $$('#learn-view .star').forEach((td) => {
      td.onclick = function () {
        const w = this.dataset.w;
        if (isFavorite({ w })) state.favorites = state.favorites.filter((x) => x !== w);
        else state.favorites.push(w);
        saveState();
        renderLearnView('list');
        wireLearnView('list');
      };
    });
    $$('#learn-view .zh').forEach((td) => {
      td.onclick = function () { td.classList.toggle('show'); };
    });
  }

  // 设置页首次提示
  function maybeShowSettingsHint() {
    if (!state.settingsHint) {
      settingsHintEl.style.display = 'flex';
    }
  }

  // 打开设置页（shell 滚动到底）
  function openSettings() {
    shell.scrollTop = window.innerHeight;
    maybeShowSettingsHint();
  }

  // 答题页向下滚动进入设置：shell scroll-snap 天然处理，此处在滚动结束时触发提示
  shell.addEventListener('scroll', function () {
    if (shell.scrollTop > 40 && !state.settingsHint) maybeShowSettingsHint();
  });

  $('#settings-hint .close').addEventListener('click', function () {
    settingsHintEl.style.display = 'none';
    state.settingsHint = true;
    saveState();
  });

  // 返回答题：滚轮回到顶由 snap 处理；确保回来时换新题
  // 当 shell 滚回答题页且处于答题区顶部，换一题
  let lastScroll = 0;
  shell.addEventListener('scroll', function () {
    const atTop = shell.scrollTop <= 10;
    if (atTop && lastScroll > 10 && !completeEl.classList.contains('show')) {
      drawQuestion();
    }
    lastScroll = shell.scrollTop;
  });

  // 页面可见性：切回时若音乐可用继续；不做额外操作

  // ---------------- 入口 ----------------
  if (music === null && Music) music = new Music();
  renderSettings(state.settingsTab === 'home' ? 'learn' : (state.settingsTab || 'learn'));

  // 暴露供调试
  window.__AORB = { state, startRound, drawQuestion, applyTheme, applyFont, music };

})();
