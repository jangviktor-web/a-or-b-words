// assets/app.js — A or B 主应用（答题 + 设置 + 持久化 + 音乐 + 阅读）
(function () {
  'use strict';

  const STORE = 'aorb:';
  const DEFAULT_GOAL = 9;
  const TTS_RATE = 0.95;
  // SRS 间隔：box 0..5 → 10分钟/1天/3天/7天/15天/30天
  const BOX_MS = [10 * 60e3, 864e5, 3 * 864e5, 7 * 864e5, 15 * 864e5, 30 * 864e5];
  const MODES = [
    { id: 'def', name: '释义模式（英文释义 → 选词）' },
    { id: 'zh', name: '中文模式（中文释义 → 选词）' },
    { id: 'listen', name: '听力模式（听音 → 选词）' },
    { id: 'rev', name: '反向模式（英文词 → 选中文）' },
    { id: 'cloze', name: '例句填空（例句挖空 → 选词）' },
    { id: 'spell', name: '拼写模式（中文释义 → 拼写）' }
  ];

  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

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
  const stemSubEl = $('#stem-sub');
  const dueBannerEl = $('#due-banner');
  const toastEl = $('#toast');
  const comboEl = $('#combo');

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
    // v2 新增（旧数据缺失时走这些默认值）
    mode: 'def',          // def | zh | listen | rev
    explain: true,        // 答后讲解卡
    sfx: true,            // 对/错音效
    vibrate: true,        // 手机震动
    ttsRate: TTS_RATE,    // 0.7 - 1.2
    ttsLang: 'en-US',     // en-US | en-GB
    stemSize: 44,         // 题干字号 px（32-52）
    autoTheme: false,     // 跟随系统深浅色
    rain: false,          // 雨声层
    sleepMin: 0,          // 睡眠定时（分钟，0=关）
    combo: 0,             // v2.2 当前连对
    maxCombo: 0,          // v2.2 最高连对（成就用）
    fx: true,             // v2.3 特效总开关（火花/流光/磁吸/噪点）
    aurora: false,        // v2.3 背景极光（默认关）
    round: null
  };

  // v2：SRS 与统计单独存 localStorage（aorb:srs / aorb:stats）
  let srs = {};              // word -> {box, due, wrong, seen}
  let stats = { days: {} };  // 'YYYY-MM-DD' -> {answered, correct}
  let achievements = {};     // v2.2 aorb:achievements -> {id: 'YYYY-MM-DD'}

  let round = null; // 当前轮次快照（指向 state.round）
  let ttsUtt = null;
  let rafId = null;
  let music = null;
  let confettiRaf = null;
  let waveformRaf = null;
  let confettiParticles = [];

  // ---- v2.3 特效状态（放在 init 之前，避免 TDZ） ----
  let fxBursts = [];        // 活动火花
  let sparkRaf = null;
  let fxSparkCount = 0;     // 火花迸发计数（自检用）
  const reducedMotion = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  function loadState() {
    try {
      const raw = localStorage.getItem(STORE + 'state');
      if (raw) state = { ...state, ...JSON.parse(raw) };
    } catch (e) { /* ignore */ }
    if (!state.mastered) state.mastered = {};
    if (!state.favorites) state.favorites = [];
    if (!state.cleared) state.cleared = [];
    if (state.dailyGoal < 3 || state.dailyGoal > 30) state.dailyGoal = DEFAULT_GOAL;
    if (!MODES.some((m) => m.id === state.mode)) state.mode = 'def';
    if (typeof state.explain !== 'boolean') state.explain = true;
    if (typeof state.sfx !== 'boolean') state.sfx = true;
    if (typeof state.vibrate !== 'boolean') state.vibrate = true;
    if (typeof state.ttsRate !== 'number' || state.ttsRate < 0.7 || state.ttsRate > 1.2) state.ttsRate = TTS_RATE;
    if (state.ttsLang !== 'en-US' && state.ttsLang !== 'en-GB') state.ttsLang = 'en-US';
    if (typeof state.stemSize !== 'number' || state.stemSize < 32 || state.stemSize > 52) state.stemSize = 44;
    if (typeof state.autoTheme !== 'boolean') state.autoTheme = false;
    if (typeof state.rain !== 'boolean') state.rain = false;
    if (typeof state.sleepMin !== 'number') state.sleepMin = 0;
    if (typeof state.combo !== 'number' || state.combo < 0) state.combo = 0;
    if (typeof state.maxCombo !== 'number' || state.maxCombo < 0) state.maxCombo = 0;
    round = state.round || null;
    if (round) { if (!round.requeue) round.requeue = []; if (typeof round.answered !== 'number') round.answered = 0; }
  }

  // ---------------- SRS（aorb:srs） ----------------
  function loadSrs() {
    try { const r = localStorage.getItem(STORE + 'srs'); if (r) srs = JSON.parse(r) || {}; } catch (e) { srs = {}; }
    if (!srs || typeof srs !== 'object') srs = {};
  }
  function saveSrs() {
    try { localStorage.setItem(STORE + 'srs', JSON.stringify(srs)); } catch (e) { /* quota */ }
  }
  function srsMark(word, correct) {
    const now = Date.now();
    const r = srs[word] || { box: 0, due: 0, wrong: 0, seen: 0 };
    r.seen = (r.seen || 0) + 1;
    if (correct) {
      r.box = Math.min(5, (r.box || 0) + 1);
      r.due = now + BOX_MS[r.box];
    } else {
      r.box = 0;
      r.wrong = (r.wrong || 0) + 1;
      r.due = now + BOX_MS[0];
    }
    srs[word] = r;
    saveSrs();
    return r;
  }
  function weakWords(n) {
    return Object.keys(srs)
      .filter((w) => srs[w] && srs[w].wrong > 0)
      .sort((a, b) => (srs[b].wrong - srs[a].wrong) || (srs[b].seen - srs[a].seen))
      .slice(0, n || 20);
  }

  // ---------------- v2.2 今日待复习 ----------------
  function dueWords() {
    const now = Date.now();
    return Object.keys(srs)
      .filter((w) => srs[w] && srs[w].due && srs[w].due <= now && (srs[w].box || 0) < 5)
      .filter((w) => allWords().some((x) => x.w === w));
  }
  function renderDueBanner() {
    if (!dueBannerEl) return;
    const n = dueWords().length;
    if (n > 0) {
      dueBannerEl.textContent = '🔁 今日待复习 ' + n + ' 词 · 点此专项复习';
      dueBannerEl.classList.add('show');
    } else {
      dueBannerEl.classList.remove('show');
      dueBannerEl.textContent = '';
    }
  }

  // ---------------- v2.2 例句填空（cloze） ----------------
  // 在例句中定位目标词（或其词形变化）：优先词边界 + 后缀，其次词干退化（y→i、去 e），最后子串
  function findWordSpan(ex, word) {
    const w = String(word || '').trim();
    if (!ex || !w) return null;
    const escRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const tries = [w];
    if (/y$/i.test(w)) tries.push(w.slice(0, -1) + 'i');
    if (/e$/i.test(w)) tries.push(w.slice(0, -1));
    for (const t of tries) {
      const m = new RegExp('\\b' + escRe(t) + '[a-z]*\\b', 'i').exec(ex);
      if (m) return { start: m.index, end: m.index + m[0].length };
    }
    const idx = ex.toLowerCase().indexOf(w.toLowerCase());
    if (idx >= 0) {
      let end = idx + w.length;
      while (end < ex.length && /[a-z]/i.test(ex[end])) end++;
      return { start: idx, end };
    }
    return null;
  }
  function clozeFor(w) {
    const ex = exOf(w);
    if (!ex.ex) return null;
    const span = findWordSpan(ex.ex, w.w);
    if (!span) return null;
    return { text: ex.ex.slice(0, span.start) + '____' + ex.ex.slice(span.end), zh: ex.ex_zh || '' };
  }

  // ---------------- v2.2 智能干扰项 ----------------
  function levDist(a, b) {
    const s = String(a || ''), t = String(b || '');
    if (s === t) return 0;
    const m = s.length, n = t.length;
    if (!m) return n;
    if (!n) return m;
    let prev = new Array(n + 1);
    for (let j = 0; j <= n; j++) prev[j] = j;
    for (let i = 1; i <= m; i++) {
      const cur = new Array(n + 1);
      cur[0] = i;
      for (let j = 1; j <= n; j++) {
        cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (s[i - 1] === t[j - 1] ? 0 : 1));
      }
      prev = cur;
    }
    return prev[n];
  }
  function scoreDistractor(target, cand, mode) {
    let s = 0;
    if (mode === 'rev') {
      // 反向模式：干扰中文优先长度相近
      const a = String(target.zh || ''), b = String(cand.zh || '');
      const d = Math.abs(a.length - b.length);
      if (d <= 1) s += 3; else if (d <= 2) s += 2; else if (d <= 4) s += 1;
      if (a && b && a[0] === b[0]) s += 2;
      return s;
    }
    const a = String(target.w || '').toLowerCase(), b = String(cand.w || '').toLowerCase();
    if (a && b && a[0] === b[0]) s += 3;
    const d = levDist(a, b);
    if (d <= 3) s += 3; else if (d <= 5) s += 1;
    if (Math.abs(a.length - b.length) <= 2) s += 2;
    return s;
  }
  function pickDistractor(target, pool, mode) {
    const others = pool.filter((w) => w.w !== target.w);
    if (!others.length) return target;
    // 随机抽 20 个候选（Fisher-Yates 前 20）
    const arr = others.slice();
    const n = Math.min(20, arr.length);
    const sample = [];
    for (let i = 0; i < n; i++) {
      const j = i + Math.floor(Math.random() * (arr.length - i));
      const tmp = arr[i]; arr[i] = arr[j]; arr[j] = tmp;
      sample.push(arr[i]);
    }
    const scored = sample.map((w) => ({ w, s: scoreDistractor(target, w, mode) }));
    const max = Math.max.apply(null, scored.map((x) => x.s));
    if (max <= 0) return sample[Math.floor(Math.random() * sample.length)];
    const top = scored.filter((x) => x.s >= max - 1);
    return top[Math.floor(Math.random() * top.length)].w;
  }

  // ---------------- v2.2 成就 ----------------
  const ACHIEVEMENTS = [
    { id: 'correct10', name: '初露锋芒', desc: '累计答对 10 词', goal: 10, progress: () => totalCorrect() },
    { id: 'correct100', name: '百词斩', desc: '累计答对 100 词', goal: 100, progress: () => totalCorrect() },
    { id: 'correct1000', name: '千词王', desc: '累计答对 1000 词', goal: 1000, progress: () => totalCorrect() },
    { id: 'combo10', name: '连对 10', desc: '连续答对 10 题', goal: 10, progress: () => state.maxCombo || 0 },
    { id: 'combo30', name: '连对 30', desc: '连续答对 30 题', goal: 30, progress: () => state.maxCombo || 0 },
    { id: 'days3', name: '坚持 3 天', desc: '连续学习 3 天', goal: 3, progress: () => streakDays() },
    { id: 'days7', name: '坚持 7 天', desc: '连续学习 7 天', goal: 7, progress: () => streakDays() },
    { id: 'days30', name: '坚持 30 天', desc: '连续学习 30 天', goal: 30, progress: () => streakDays() },
    { id: 'fav20', name: '收藏家', desc: '收藏 20 个词', goal: 20, progress: () => state.favorites.length },
    { id: 'allclear', name: '全表通关', desc: '任一词表掌握 100%', goal: 1, progress: () => (anyListMastered() ? 1 : 0) },
    { id: 'nightowl', name: '夜猫子', desc: '23 点后答题', goal: 1, onAnswer: true, progress: () => (new Date().getHours() >= 23 ? 1 : 0) },
    { id: 'earlybird', name: '早起鸟', desc: '6 点前答题', goal: 1, onAnswer: true, progress: () => (new Date().getHours() < 6 ? 1 : 0) }
  ];
  function totalCorrect() {
    let c = 0;
    Object.values(stats.days || {}).forEach((d) => { c += (d && d.correct) || 0; });
    return c;
  }
  function anyListMastered() {
    return lists().some((li) => {
      const total = allWords().filter((w) => w.lists && w.lists.includes(li.id)).length;
      return total > 0 && ((state.mastered[li.id] || []).length >= total);
    });
  }
  function loadAchievements() {
    try { const r = localStorage.getItem(STORE + 'achievements'); if (r) achievements = JSON.parse(r) || {}; } catch (e) { achievements = {}; }
    if (!achievements || typeof achievements !== 'object') achievements = {};
  }
  function saveAchievements() {
    try { localStorage.setItem(STORE + 'achievements', JSON.stringify(achievements)); } catch (e) { /* quota */ }
  }
  function checkAchievements(fromAnswer) {
    const unlocked = [];
    ACHIEVEMENTS.forEach((a) => {
      if (achievements[a.id]) return;
      let p;
      try { p = a.onAnswer ? (fromAnswer ? a.progress() : 0) : a.progress(); } catch (e) { p = 0; }
      if ((p || 0) >= a.goal) { achievements[a.id] = dayKey(); unlocked.push(a); }
    });
    if (unlocked.length) {
      saveAchievements();
      unlocked.forEach((a) => showToast('🏆 解锁成就：' + a.name));
    }
    return unlocked;
  }
  let toastQueue = [];
  let toastBusy = false;
  function showToast(msg) {
    if (!toastEl) return;
    toastQueue.push(msg);
    if (!toastBusy) nextToast();
  }
  function nextToast() {
    const msg = toastQueue.shift();
    if (!msg) { toastBusy = false; return; }
    toastBusy = true;
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    setTimeout(() => {
      toastEl.classList.remove('show');
      setTimeout(nextToast, 150);
    }, 2500);
  }
  function renderCombo() {
    if (!comboEl) return;
    const c = state.combo || 0;
    comboEl.textContent = c >= 3 ? '🔥x' + c : '';
    // v2.3：连对流光（≥3 连对文字流光；≥10 题干也加微流光）
    comboEl.classList.toggle('shiny', c >= 3 && fxOn());
    if (stemEl) stemEl.classList.toggle('stem-shiny', c >= 10 && fxOn());
  }

  // ---------------- v2.3 特效核心 ----------------
  function fxOn() { return !!state.fx && !reducedMotion; }
  function auroraOn() { return !!state.aurora && fxOn(); }

  function applyFx() {
    var root = document.documentElement;
    root.classList.toggle('fx-off', !fxOn());
    root.classList.toggle('aurora-on', auroraOn());
    if (!fxOn()) stopSparks();
    var done = $('#complete-done');
    if (done) done.classList.toggle('star-border', fxOn());
    renderCombo();
  }

  function fxCanvas() {
    var cv = $('#fx-canvas');
    if (!cv) return null;
    var w = window.innerWidth, h = window.innerHeight;
    if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
    return cv;
  }

  // Click Spark：14 条短线从点击处飙出（≤700ms）
  function spawnSparks(x, y) {
    if (!fxOn()) return;
    var cv = fxCanvas();
    if (!cv) return;
    var accent = getComputedStyle(document.documentElement).getPropertyValue('--accent').trim() || '#3b82f6';
    var lines = [];
    for (var i = 0; i < 14; i++) {
      lines.push({ a: (Math.PI * 2 / 14) * i + (Math.random() - 0.5) * 0.4, v: 24 + Math.random() * 34, len: 5 + Math.random() * 7 });
    }
    fxBursts.push({ x: x, y: y, t0: performance.now(), color: accent, lines: lines });
    fxSparkCount++;
    if (!sparkRaf) sparkRaf = requestAnimationFrame(drawSparks);
  }

  function drawSparks(now) {
    var cv = fxCanvas();
    if (!cv) { sparkRaf = null; return; }
    var ctx = cv.getContext('2d');
    var DUR = 620;
    ctx.clearRect(0, 0, cv.width, cv.height);
    fxBursts = fxBursts.filter(function (b) { return now - b.t0 < DUR; });
    fxBursts.forEach(function (b) {
      var t = (now - b.t0) / DUR;
      var ease = 1 - Math.pow(1 - t, 3);
      ctx.strokeStyle = b.color;
      ctx.lineWidth = 2;
      ctx.lineCap = 'round';
      ctx.globalAlpha = 1 - t;
      b.lines.forEach(function (l) {
        var d1 = ease * l.v, d2 = d1 + l.len;
        ctx.beginPath();
        ctx.moveTo(b.x + Math.cos(l.a) * d1, b.y + Math.sin(l.a) * d1);
        ctx.lineTo(b.x + Math.cos(l.a) * d2, b.y + Math.sin(l.a) * d2);
        ctx.stroke();
      });
    });
    ctx.globalAlpha = 1;
    if (fxBursts.length) sparkRaf = requestAnimationFrame(drawSparks);
    else { sparkRaf = null; ctx.clearRect(0, 0, cv.width, cv.height); }
  }

  function stopSparks() {
    fxBursts = [];
    if (sparkRaf) { cancelAnimationFrame(sparkRaf); sparkRaf = null; }
    var cv = $('#fx-canvas');
    if (cv) { var c = cv.getContext('2d'); c.clearRect(0, 0, cv.width, cv.height); }
  }

  function sparkAtSelected() {
    if (!fxOn()) return;
    var el = state.mode === 'spell'
      ? $('#spell-input')
      : document.querySelectorAll('#options-col .option')[round.selIdx];
    var r = el ? el.getBoundingClientRect() : null;
    if (!r) { spawnSparks(window.innerWidth / 2, window.innerHeight / 2); return; }
    spawnSparks(r.left + r.width / 2, r.top + r.height / 2);
  }

  // Animated List：行 staggered 淡入（每行 30ms，上限 20 行）
  function applyStagger(sel) {
    if (!fxOn()) return;
    var rows = $$(sel).slice(0, 20);
    rows.forEach(function (r, i) {
      r.classList.add('fx-stagger');
      r.style.animationDelay = (i * 30) + 'ms';
    });
  }

  // Count Up：统计数字 0 → 目标值（600ms ease-out）+ 柱子生长
  function animateStatsNumbers() {
    $$('#settings-main .stat-num').forEach(function (el) {
      var m = /^(\d+)(%?)$/.exec(el.textContent.trim());
      if (!m) return;
      var target = +m[1], suf = m[2];
      if (!fxOn()) { el.textContent = target + suf; return; }
      var t0 = performance.now(), DUR = 600;
      el.textContent = '0' + suf;
      requestAnimationFrame(function step(now) {
        var p = Math.min(1, (now - t0) / DUR);
        var e = 1 - Math.pow(1 - p, 3);
        el.textContent = (p < 1 ? Math.round(target * e) : target) + suf;
        if (p < 1) requestAnimationFrame(step);
      });
    });
    $$('#settings-main .bars .bar').forEach(function (b) {
      var h = b.dataset.h;
      if (!h) return;
      b.style.transition = 'none';
      b.style.height = '0%';
      requestAnimationFrame(function () { b.style.transition = ''; b.style.height = h; });
    });
    $$('#settings-main .progress-bar > div').forEach(function (b) {
      var w = b.style.width;
      if (!w) return;
      b.style.transition = 'none';
      b.style.width = '0%';
      requestAnimationFrame(function () { b.style.transition = ''; b.style.width = w; });
    });
  }

  // Magnet：桌面端悬浮按钮指针靠近时磁吸偏移（≤6px）
  function initMagnet() {
    var btns = [$('#fab-stats'), $('#fab-settings')].filter(Boolean);
    if (!btns.length) return;
    if (window.matchMedia && window.matchMedia('(hover: none)').matches) return; // 移动端禁用
    window.addEventListener('pointermove', function (ev) {
      if (!fxOn()) return;
      btns.forEach(function (b) {
        var r = b.getBoundingClientRect();
        var dx = ev.clientX - (r.left + r.width / 2);
        var dy = ev.clientY - (r.top + r.height / 2);
        var d = Math.sqrt(dx * dx + dy * dy);
        var RANGE = 120;
        if (d < RANGE && d > 0.5) {
          var k = (1 - d / RANGE) * 6 / d;
          b.style.transform = 'translate(' + (dx * k).toFixed(2) + 'px,' + (dy * k).toFixed(2) + 'px)';
        } else if (b.style.transform) {
          b.style.transform = '';
        }
      });
    }, { passive: true });
  }

  // ---------------- 统计（aorb:stats） ----------------
  function dayKey(d) {
    const dt = d || new Date();
    return dt.getFullYear() + '-' + String(dt.getMonth() + 1).padStart(2, '0') + '-' + String(dt.getDate()).padStart(2, '0');
  }
  function loadStats() {
    try {
      const r = localStorage.getItem(STORE + 'stats');
      if (r) { const o = JSON.parse(r); stats = { days: (o && o.days) || {} }; }
    } catch (e) { stats = { days: {} }; }
    if (!stats || !stats.days) stats = { days: {} };
  }
  function saveStats() {
    try { localStorage.setItem(STORE + 'stats', JSON.stringify(stats)); } catch (e) { /* quota */ }
  }
  function statsRecord(correct) {
    const k = dayKey();
    const d = stats.days[k] || { answered: 0, correct: 0 };
    d.answered++;
    if (correct) d.correct++;
    stats.days[k] = d;
    saveStats();
  }
  function streakDays() {
    let n = 0;
    const d = new Date();
    // 今天没答则从昨天开始算
    if (!(stats.days[dayKey(d)] && stats.days[dayKey(d)].answered > 0)) d.setDate(d.getDate() - 1);
    for (let i = 0; i < 3650; i++) {
      const e = stats.days[dayKey(d)];
      if (e && e.answered > 0) { n++; d.setDate(d.getDate() - 1); } else break;
    }
    return n;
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
  // 例句容错：word.ex / word.ex_zh 可能缺失；也兼容 window.EXAMPLES 表
  function exOf(w) {
    const ext = (window.EXAMPLES && window.EXAMPLES[w && w.w]) || {};
    return {
      ex: (w && w.ex) || ext.ex || '',
      ex_zh: (w && w.ex_zh) || ext.ex_zh || ''
    };
  }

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
  function startRound(specialWords) {
    round = {
      list: state.list,
      goal: state.dailyGoal,
      remaining: specialWords && specialWords.length ? specialWords.length : state.dailyGoal,
      correctCount: 0,
      usedCorrect: [],   // 本轮答对过的词 w
      usedWrong: [],     // 本轮答错过的词 w（不再出题）
      history: [],       // 本轮答对词列表（完成页排名）
      requeue: [],       // 答错后段重现 [{w, at}]
      answered: 0,       // 本轮已答题数
      special: specialWords && specialWords.length ? specialWords.slice() : null, // 专项练词表（w 数组）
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

  function roundWords() {
    if (round && round.special && round.special.length) {
      return allWords().filter((w) => round.special.includes(w.w));
    }
    return effectiveWords(round.list);
  }

  function pickTarget(words) {
    const now = Date.now();
    const clozeOnly = state.mode === 'cloze';
    const okWord = (w) => !clozeOnly || !!clozeFor(w);
    // v2.2：例句填空模式只从有可用例句的词里出题（无例句/匹配不到目标词→跳过）
    let words2 = clozeOnly ? words.filter(okWord) : words;
    if (!words2.length) words2 = words;
    words = words2;
    // 1) 答错后段重现（本轮已答过 at 题后才重新插入）
    if (round.requeue && round.requeue.length) {
      const i = round.requeue.findIndex((r) => round.answered >= r.at);
      if (i >= 0) {
        const item = round.requeue.splice(i, 1)[0];
        const hit = words.find((x) => x.w === item.w) || allWords().find((x) => x.w === item.w);
        if (hit && okWord(hit)) return hit;
      }
    }
    const pool = words.filter((w) => !round.usedCorrect.includes(w.w) && !round.usedWrong.includes(w.w));
    const src = pool.length ? pool : words.filter((w) => !round.usedCorrect.includes(w.w));
    const cand = src.length ? src : words;
    // 2) SRS：优先 due 到期词
    const due = cand.filter((w) => srs[w.w] && srs[w.w].due && srs[w.w].due <= now);
    if (due.length) return due[Math.floor(Math.random() * due.length)];
    // 3) 其次新词
    const fresh = cand.filter((w) => !srs[w.w]);
    if (fresh.length) return fresh[Math.floor(Math.random() * fresh.length)];
    // 4) 其次未到期（due 最早的优先）
    const sorted = cand.slice().sort((a, b) => ((srs[a.w] && srs[a.w].due) || 0) - ((srs[b.w] && srs[b.w].due) || 0));
    return sorted[0] || cand[0];
  }

  function drawQuestion() {
    if (!round) return;
    if (round.feedback) return;
    if (!round.requeue) round.requeue = [];
    if (typeof round.answered !== 'number') round.answered = 0;
    const words = roundWords();
    if (words.length === 0) {
      stemEl.textContent = '该词表暂无词汇';
      optionsWrap.innerHTML = '';
      renderDot();
      return;
    }
    const target = pickTarget(words);
    const others = words.filter((w) => w.w !== target.w);
    // v2.2：智能干扰项（同首字母 / 编辑距离≤3 / 长度差≤2 打分；反向模式按中文长度）
    const distractor = pickDistractor(target, others.length ? others : words, state.mode);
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

    // 自动朗读：释义模式读释义（v1 行为），听力模式读单词；其余模式不自动读（会泄答案）
    if (state.mode === 'listen') speakWord(target.w);
    else if (state.mode === 'def') speak(target.def);
    renderDot();
    renderCombo();
    renderDueBanner();
    saveState();
  }

  // 题干内容按模式生成
  function stemTextFor(target) {
    if (state.mode === 'zh') return target.zh || target.w;
    if (state.mode === 'listen') return '🔊 点击重听';
    if (state.mode === 'rev') return target.w;
    if (state.mode === 'cloze') {
      const c = clozeFor(target);
      return c ? c.text : (target.def || target.w);
    }
    if (state.mode === 'spell') return target.zh || target.w;
    return target.def;
  }

  function commitQuestion(target, opts) {
    stemEl.textContent = stemTextFor(target);
    stemEl.classList.toggle('listen-stem', state.mode === 'listen');
    stemEl.classList.toggle('cloze-stem', state.mode === 'cloze');
    stemEl.classList.remove('favorited');
    if (isFavorite(target)) stemEl.classList.add('favorited');
    stemEl.querySelector?.('.stamp')?.remove();
    hideExplain();

    // v2.2：题干下方小字（例句中文 / 音标）
    if (stemSubEl) {
      if (state.mode === 'cloze') {
        const c = clozeFor(target);
        stemSubEl.textContent = c ? c.zh : '';
      } else if (state.mode === 'spell') {
        stemSubEl.textContent = target.ipa || '';
      } else {
        stemSubEl.textContent = '';
      }
    }

    // v2.2：拼写模式 → 选项区换成输入框 + 确认按钮
    if (state.mode === 'spell') {
      optionsCol.innerHTML = '<div class="spell-box">' +
        '<input id="spell-input" type="text" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" placeholder="输入英文拼写">' +
        '<button id="spell-submit" type="button">确认</button>' +
        '</div>';
      const inp = $('#spell-input');
      const sbtn = $('#spell-submit');
      if (sbtn) sbtn.addEventListener('click', submitSpell);
      if (inp) {
        inp.addEventListener('keydown', function (ev) {
          if (ev.key === 'Enter') { ev.preventDefault(); submitSpell(); }
        });
        try { inp.focus(); } catch (e) { /* ignore */ }
      }
      return;
    }

    optionsCol.innerHTML = opts.map((w, i) => {
      const label = state.mode === 'rev' ? (w.zh || w.w) : w.w;
      const ipa = state.mode === 'rev' ? '' : (w.ipa || '');
      return '<button class="option" type="button" data-idx="' + i + '">' +
        '<span class="ipa">' + esc(ipa) + '</span>' +
        '<span class="word">' + esc(label) + '</span>' +
        '<span class="mark"></span>' +
        '</button>';
    }).join('');
    $$('#options-col .option').forEach((el) => {
      el.addEventListener('click', function () { selectOption(+this.dataset.idx); });
      el.addEventListener('keydown', function (ev) {
        if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); selectOption(+this.dataset.idx); }
      });
      // v2.3：Spotlight（聚光灯跟随指针）+ Glare（扫光）
      el.addEventListener('pointermove', function (ev) {
        if (!fxOn()) return;
        var r = this.getBoundingClientRect();
        if (!r.width || !r.height) return;
        this.style.setProperty('--mx', (((ev.clientX - r.left) / r.width) * 100).toFixed(1) + '%');
        this.style.setProperty('--my', (((ev.clientY - r.top) / r.height) * 100).toFixed(1) + '%');
        this.classList.add('spot');
      });
      el.addEventListener('pointerleave', function () { this.classList.remove('spot'); });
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
    ttsUtt.lang = state.ttsLang || 'en-US';
    ttsUtt.rate = state.ttsRate || TTS_RATE;
    ttsUtt.volume = 1;
    window.speechSynthesis.speak(ttsUtt);
    ttsUtt.onend = function () { if (ttsUtt === this) ttsUtt = null; };
  }

  // 朗读单词（讲解卡按钮 / 听力模式）：不受「自动朗读」开关限制
  function speakWord(word) {
    if (!window.speechSynthesis) return;
    try { window.speechSynthesis.cancel(); } catch (e) {}
    const u = new SpeechSynthesisUtterance(String(word));
    u.lang = state.ttsLang || 'en-US';
    u.rate = state.ttsRate || TTS_RATE;
    u.volume = 1;
    window.speechSynthesis.speak(u);
  }

  // ---------------- 答后讲解卡 ----------------
  const explainEl = () => $('#explain');
  function hideExplain() {
    const el = explainEl();
    if (!el) return;
    el.classList.remove('show');
    el.innerHTML = '';
  }
  function showExplain(target, correct) {
    const el = explainEl();
    if (!el) return;
    if (!state.explain) { hideExplain(); return; }
    const ex = exOf(target);
    // v2.2：拼写模式答错 → 讲解卡显示正确拼写
    const spellLine = (state.mode === 'spell' && correct === false)
      ? '<div class="ex-line ex-spell">正确拼写：<b>' + esc(target.w) + '</b></div>'
      : '';
    el.innerHTML = spellLine +
      '<div class="ex-line ex-zh">' + esc(target.zh || '') + '</div>' +
      (ex.ex ? '<div class="ex-line ex-en">' + esc(ex.ex) + '</div>' : '') +
      (ex.ex_zh ? '<div class="ex-line ex-en-zh">' + esc(ex.ex_zh) + '</div>' : '') +
      '<button class="ex-speak" type="button" title="朗读单词">🔊 ' + esc(target.w) + '</button>';
    el.classList.add('show');
    const btn = el.querySelector('.ex-speak');
    if (btn) btn.onclick = function (ev) { ev.stopPropagation(); speakWord(target.w); };
  }

  function selectOption(idx) {
    if (!round || round.feedback) return;
    if (state.mode === 'spell') return;
    round.feedback = true;
    round.selIdx = idx;
    applyAnswer(idx === round.correctIdx);
  }

  // v2.2 拼写模式提交（大小写不敏感、去首尾空格）
  function submitSpell() {
    if (!round || round.feedback) return;
    const inp = $('#spell-input');
    if (!inp) return;
    const val = String(inp.value || '').trim();
    if (!val) return;
    round.feedback = true;
    round.selIdx = -1;
    const target = round.current;
    const correct = val.toLowerCase() === String(target.w || '').trim().toLowerCase();
    round.spellAnswer = val;
    applyAnswer(correct);
  }

  function applyAnswer(correct) {
    const target = round.current;
    round.answered = (round.answered || 0) + 1;

    if (correct) {
      round.correctCount++;
      round.remaining = Math.max(0, round.remaining - 1);
      if (!round.usedCorrect.includes(target.w)) round.usedCorrect.push(target.w);
      round.usedWrong = round.usedWrong.filter((w) => w !== target.w);
      if (!state.mastered[round.list]) state.mastered[round.list] = [];
      if (!state.mastered[round.list].includes(target.w)) state.mastered[round.list].push(target.w);
      round.history.push(target.w);
    } else {
      if (!round.usedWrong.includes(target.w)) round.usedWrong.push(target.w);
      // 本轮后段重现一次（3 题之后再插入）
      if (!round.requeue.some((r) => r.w === target.w)) {
        round.requeue.push({ w: target.w, at: round.answered + 3 });
      }
    }
    srsMark(target.w, correct);
    statsRecord(correct);
    playSfx(correct);
    // v2.3：答对 → Click Spark（在选项处迸发 14 条短线）
    if (correct) sparkAtSelected();
    if (!correct && state.vibrate && navigator.vibrate) { try { navigator.vibrate(60); } catch (e) {} }
    // v2.2：连对计数 + 成就检查
    state.combo = correct ? (state.combo || 0) + 1 : 0;
    if (state.combo > (state.maxCombo || 0)) state.maxCombo = state.combo;
    checkAchievements(true);
    renderCombo();
    renderDueBanner();
    state.round = round;
    saveState();
    applyFeedbackUI(correct);
    showExplain(target, correct);

    const delay = state.explain ? (correct ? 1400 : 2200) : (correct ? 900 : 1400);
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
    // v2.2：拼写模式给输入框标色
    if (state.mode === 'spell') {
      const inp = $('#spell-input');
      const sbtn = $('#spell-submit');
      if (inp) { inp.disabled = true; inp.classList.add(correct ? 'correct' : 'wrong'); }
      if (sbtn) sbtn.disabled = true;
      return;
    }
    const btns = $$('#options-col .option');
    btns.forEach((el) => { el.classList.add('disabled'); el.classList.remove('correct', 'wrong', 'reveal'); });
    const sel = btns[round.selIdx];
    const ans = btns[round.correctIdx];
    if (sel) {
      sel.classList.add(correct ? 'correct' : 'wrong');
      // v2.3：答错无火花，改用灰色小震
      if (!correct && fxOn()) {
        sel.classList.add('shake');
        setTimeout(function () { sel.classList.remove('shake'); }, 320);
      }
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
    if (state.mode === 'spell') { hideExplain(); return; }
    const btns = $$('#options-col .option');
    btns.forEach((el) => {
      el.classList.remove('disabled', 'correct', 'wrong', 'reveal');
      const m = el.querySelector('.mark');
      if (m) { m.textContent = ''; m.style.opacity = '0'; }
    });
    hideExplain();
  }

  // ---------------- 完成页 ----------------
  function showCompletion() {
    completeEl.classList.add('show');
    renderCompletionList();
    startConfetti();
  }

  // v2.2 成绩卡：800x1000 深色卡，纯 canvas 手绘，toDataURL 下载 PNG
  function makeScoreCard() {
    const W = 800, H = 1000;
    const cv = document.createElement('canvas');
    cv.width = W; cv.height = H;
    const ctx = cv.getContext('2d');
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#0a0a0a'); g.addColorStop(1, '#101a2e');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = '#3b82f6'; ctx.lineWidth = 6; ctx.strokeRect(16, 16, W - 32, H - 32);

    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 76px system-ui, sans-serif';
    ctx.fillText('A or B', W / 2, 132);
    ctx.font = '26px system-ui, sans-serif';
    ctx.fillStyle = '#9ca3af';
    ctx.fillText('英语口语高频词表 · 本轮成绩', W / 2, 178);

    const words = (round && round.history) || [];
    ctx.textAlign = 'left';
    ctx.font = 'bold 30px system-ui, sans-serif';
    ctx.fillStyle = '#60a5fa';
    ctx.fillText('本轮答对 ' + words.length + ' 词', 70, 258);
    ctx.font = '28px ui-monospace, Menlo, monospace';
    ctx.fillStyle = '#e5e7eb';
    const shown = words.slice(0, 18);
    shown.forEach((w, i) => {
      const col = i % 2, row = Math.floor(i / 2);
      ctx.fillText((i + 1) + '. ' + w, 70 + col * 350, 306 + row * 44);
    });
    if (words.length > shown.length) {
      ctx.fillStyle = '#9ca3af';
      ctx.fillText('… 共 ' + words.length + ' 词', 70, 306 + Math.ceil(shown.length / 2) * 44);
    }

    const today = stats.days[dayKey()] || { answered: 0, correct: 0 };
    const rate = today.answered ? Math.round(today.correct / today.answered * 100) : 0;
    const boxY = 720;
    ctx.fillStyle = '#131313';
    ctx.fillRect(56, boxY - 56, W - 112, 136);
    ctx.strokeStyle = '#272727'; ctx.lineWidth = 2;
    ctx.strokeRect(56, boxY - 56, W - 112, 136);
    const cols = [
      ['今日答题', String(today.answered)],
      ['正确率', rate + '%'],
      ['连续天数', String(streakDays())]
    ];
    cols.forEach((c, i) => {
      const x = 56 + (W - 112) * (i + 0.5) / 3;
      ctx.textAlign = 'center';
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 40px system-ui, sans-serif';
      ctx.fillText(c[1], x, boxY + 8);
      ctx.fillStyle = '#9ca3af';
      ctx.font = '22px system-ui, sans-serif';
      ctx.fillText(c[0], x, boxY + 46);
    });

    ctx.textAlign = 'center';
    ctx.fillStyle = '#9ca3af';
    ctx.font = '24px system-ui, sans-serif';
    ctx.fillText(dayKey(), W / 2, 886);
    ctx.fillStyle = '#60a5fa';
    ctx.font = '22px system-ui, sans-serif';
    ctx.fillText('https://jangviktor-web.github.io/a-or-b-words/', W / 2, 930);

    try {
      const url = cv.toDataURL('image/png');
      const a = document.createElement('a');
      a.href = url;
      a.download = 'aorb-score-' + dayKey() + '.png';
      document.body.appendChild(a);
      a.click();
      setTimeout(() => a.remove(), 500);
    } catch (e) { alert('生成成绩卡失败：' + e.message); }
    return cv;
  }
  var scoreBtn = $('#btn-scorecard');
  if (scoreBtn) scoreBtn.addEventListener('click', makeScoreCard);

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

  var fabS = $('#fab-settings'), fabT = $('#fab-stats');
  if (fabS) fabS.addEventListener('click', function () { document.querySelector('#settings').scrollIntoView({ behavior: 'smooth' }); });
  if (fabT) fabT.addEventListener('click', function () {
    document.querySelector('#settings').scrollIntoView({ behavior: 'smooth' });
    var bs = document.querySelectorAll('#iconbar button');
    if (bs[5]) bs[5].click();
  });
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

  // ---------------- 音效 / 雨声 / 睡眠定时 ----------------
  let sfxCtx = null;
  function audioCtx() {
    if (sfxCtx) return sfxCtx;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    try { sfxCtx = new AC(); } catch (e) { sfxCtx = null; }
    return sfxCtx;
  }
  function tone(ctx, freq, startAt, dur, gainPeak) {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.value = freq;
    g.gain.setValueAtTime(0, startAt);
    g.gain.linearRampToValueAtTime(gainPeak, startAt + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, startAt + dur);
    osc.connect(g).connect(ctx.destination);
    osc.start(startAt);
    osc.stop(startAt + dur + 0.02);
  }
  function playSfx(correct) {
    if (!state.sfx) return;
    const ctx = audioCtx();
    if (!ctx) return;
    try {
      if (ctx.state === 'suspended') ctx.resume();
      const t = ctx.currentTime;
      if (correct) {
        tone(ctx, 660, t, 0.12, 0.12);        // 双音上行
        tone(ctx, 990, t + 0.1, 0.16, 0.12);
      } else {
        tone(ctx, 180, t, 0.28, 0.16);        // 低沉单音
      }
    } catch (e) { /* ignore */ }
  }

  // 雨声层：独立 WebAudio 噪声源，叠在 music 之上（不改 music.js）
  let rainNode = null;
  function rainSet(on) {
    state.rain = !!on;
    saveState();
    if (!on) {
      if (rainNode) {
        try { rainNode.src.stop(); } catch (e) {}
        try { rainNode.gain.disconnect(); } catch (e) {}
        rainNode = null;
      }
      return;
    }
    const ctx = audioCtx();
    if (!ctx) return;
    try {
      if (ctx.state === 'suspended') ctx.resume();
      if (rainNode) return;
      const len = ctx.sampleRate * 2;
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
      const src = ctx.createBufferSource();
      src.buffer = buf;
      src.loop = true;
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass'; lp.frequency.value = 1200;
      const hp = ctx.createBiquadFilter();
      hp.type = 'highpass'; hp.frequency.value = 300;
      const g = ctx.createGain();
      g.gain.value = 0.10;
      src.connect(lp).connect(hp).connect(g).connect(ctx.destination);
      src.start();
      rainNode = { src, gain: g };
    } catch (e) { rainNode = null; }
  }

  let sleepTimer = null;
  let sleepFade = null;
  function clearSleepTimer() {
    if (sleepTimer) { clearTimeout(sleepTimer); sleepTimer = null; }
    if (sleepFade) { clearInterval(sleepFade); sleepFade = null; }
  }
  function setSleepTimer(min) {
    clearSleepTimer();
    state.sleepMin = min || 0;
    saveState();
    if (!min) return;
    sleepTimer = setTimeout(() => {
      sleepTimer = null;
      // 10 秒淡出后暂停音乐（同时关雨声）
      const startVol = state.musicVol || 0.5;
      const steps = 20;
      let i = 0;
      sleepFade = setInterval(() => {
        i++;
        const v = Math.max(0, startVol * (1 - i / steps));
        if (music) { try { music.setVolume(v); } catch (e) {} }
        if (i >= steps) {
          clearInterval(sleepFade); sleepFade = null;
          if (music) { try { music.pause(); } catch (e) {} }
          if (state.rain) rainSet(false);
          if (music) { try { music.setVolume(startVol); } catch (e) {} }
          state.sleepMin = 0;
          saveState();
          if (state.settingsTab === 'music') renderSettings('music');
        }
      }, 500);
    }, min * 60 * 1000);
  }

  // ---------------- 题干收藏 ----------------
  stemEl.addEventListener('click', function () {
    if (!round || round.feedback) return;
    const target = round.current;
    // 听力模式：点题干 = 重听
    if (state.mode === 'listen') { speakWord(target.w); return; }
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
    // v2.2：拼写模式 1/2/↑↓/a/b 不误触（只保留 F 收藏）
    if (state.mode === 'spell') {
      if (ev.key === 'f' || ev.key === 'F') { ev.preventDefault(); stemEl.click(); }
      return;
    }
    if (ev.key === 'ArrowUp' || ev.key === 'a' || ev.key === 'A' || ev.key === '1') {
      ev.preventDefault(); selectOption(0);
    } else if (ev.key === 'ArrowDown' || ev.key === 'b' || ev.key === 'B' || ev.key === '2') {
      ev.preventDefault(); selectOption(1);
    } else if (ev.key === 'f' || ev.key === 'F') {
      ev.preventDefault(); stemEl.click();
    } else if (ev.key === ' ' && state.mode === 'listen') {
      ev.preventDefault();
      if (round && round.current) speakWord(round.current.w);
    }
  });

  // ---------------- 初始化 ----------------
  loadState();
  loadSrs();
  loadStats();
  loadAchievements();
  renderCombo();
  renderDueBanner();
  if (dueBannerEl) {
    dueBannerEl.addEventListener('click', function () {
      const ws = dueWords();
      if (!ws.length) return;
      shell.scrollTo({ top: 0, behavior: 'smooth' });
      startRound(ws);
    });
  }
  applyTheme(state.theme);
  applyFont(state.font);
  applyStemSize(state.stemSize);
  applyFx();
  initMagnet();
  window.addEventListener('resize', function () { if (fxOn()) fxCanvas(); });
  initAutoTheme();
  applyAutoTheme();
  // 首次手势时解锁音频（雨声 / 音效需要用户交互后才能出声）
  document.addEventListener('pointerdown', function unlock() {
    const ctx = audioCtx();
    if (ctx && ctx.state === 'suspended') { try { ctx.resume(); } catch (e) {} }
    if (state.rain && !rainNode) rainSet(true);
    document.removeEventListener('pointerdown', unlock);
  }, { once: true });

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
    { id: 'look', label: '外观', icon: '<path d="M12 21a9 9 0 1 1 9-9c0 2-1.5 3-3.5 3H15a2.5 2.5 0 0 0-1.8 4.2c.4.6.2 1.8-1.2 1.8Z"/><circle cx="7.5" cy="10.5" r="1" fill="currentColor" stroke="none"/><circle cx="12" cy="7.5" r="1" fill="currentColor" stroke="none"/><circle cx="16.5" cy="10.5" r="1" fill="currentColor" stroke="none"/>' },
    { id: 'lists', label: '词表', icon: '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V4H6.5A2.5 2.5 0 0 0 4 6.5v13Z"/><path d="M4 19.5A2.5 2.5 0 0 0 6.5 22H20v-5"/>' },
    { id: 'music', label: '音乐', icon: '<path d="M4 10v4M8 7v10M12 5v14M16 8v8M20 11v2"/>' },
    { id: 'reading', label: '阅读', icon: '<path d="M2 4h6a4 4 0 0 1 4 4v12a3 3 0 0 0-3-3H2z"/><path d="M22 4h-6a4 4 0 0 0-4 4v12a3 3 0 0 1 3-3h7z"/>' },
    { id: 'learn', label: '学习', icon: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.6-6 8-6s8 2 8 6"/>' },
    { id: 'stats', label: '统计', icon: '<path d="M5 20v-6M12 20V6M19 20v-9"/>' },
    { id: 'home', label: '主页', icon: '<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/><path d="M9.5 21v-6h5v6"/>' }
  ];

  function renderIconBar() {
    const bar = $('#iconbar');
    if (!bar) return;
    bar.innerHTML = ICON_TABS.map((tb) =>
      '<button class="iconbtn' + (state.settingsTab === tb.id ? ' active' : '') + '" data-tab="' + tb.id + '" title="' + tb.label + '">' +
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' + tb.icon + '</svg>' +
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
    else if (tab === 'stats') main.innerHTML = renderStatsPanel();
    else main.innerHTML = renderLearnPanel();
    wireSettingsPanel(tab);
    if (tab === 'stats') animateStatsNumbers();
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
      '<div class="field">',
      '<label>题干字号：<span id="stem-size-val">' + state.stemSize + '</span>px</label>',
      '<input type="range" id="stem-size" min="32" max="52" step="1" value="' + state.stemSize + '">',
      '</div>',
      '<div class="field">',
      '<label class="row-toggle"><input type="checkbox" id="auto-theme"' + (state.autoTheme ? ' checked' : '') + '> 跟随系统深浅色（Dark+ / Light+）</label>',
      '</div>',
      // v2.3：特效开关 + 背景极光开关
      '<div class="field">',
      '<label class="row-toggle"><input type="checkbox" id="fx-toggle"' + (state.fx ? ' checked' : '') + '> 视觉特效（答对火花 / 连对流光 / 聚光灯 / 磁吸 / 噪点）</label>',
      '<label class="row-toggle"><input type="checkbox" id="aurora-toggle"' + (state.aurora ? ' checked' : '') + '> 背景极光（答题页顶部光带）</label>',
      '<p class="fx-hint">特效只是点缀，关掉后界面回到素净状态；系统开启「减少动画」时会自动全关。</p>',
      '</div>',
      '<p class="font-hint">更改后立即生效，刷新后保留。</p>'
    ].join('');
  }

  // ---------------- 统计页 ----------------
  function totalMastered() {
    let n = 0;
    Object.keys(state.mastered || {}).forEach((k) => { n += (state.mastered[k] || []).length; });
    return n;
  }
  function renderStatsPanel() {
    const today = stats.days[dayKey()] || { answered: 0, correct: 0 };
    let answered = 0, correct = 0;
    Object.values(stats.days).forEach((d) => { answered += d.answered || 0; correct += d.correct || 0; });
    const rate = today.answered ? Math.round(today.correct / today.answered * 100) : 0;

    // 近 14 天柱状图
    const days = [];
    const now = new Date();
    for (let i = 13; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
      const k = dayKey(d);
      const e = stats.days[k] || { answered: 0, correct: 0 };
      days.push({ k, correct: e.correct || 0, answered: e.answered || 0, label: (d.getMonth() + 1) + '/' + d.getDate() });
    }
    const maxV = Math.max(1, ...days.map((d) => d.correct));
    const bars = days.map((d) =>
      '<div class="bar-col" title="' + d.k + ' 对 ' + d.correct + ' / 答 ' + d.answered + '">' +
      '<div class="bar-val">' + (d.correct || '') + '</div>' +
      '<div class="bar" data-h="' + Math.round(d.correct / maxV * 100) + '%" style="height:' + Math.round(d.correct / maxV * 100) + '%"></div>' +
      '<div class="bar-label">' + d.label + '</div>' +
      '</div>'
    ).join('');

    // 各词表掌握进度
    let listBars = '';
    lists().forEach((li) => {
      const total = allWords().filter((w) => w.lists && w.lists.includes(li.id)).length;
      const m = (state.mastered[li.id] || []).length;
      const pct = total ? Math.round(m / total * 100) : 0;
      listBars += '<div class="stat-list-row">' +
        '<div class="stat-list-head"><span>' + esc(li.name) + '</span><span>' + m + '/' + total + ' (' + pct + '%)</span></div>' +
        '<div class="progress-bar"><div style="width:' + pct + '%;"></div></div>' +
        '</div>';
    });

    return [
      '<h3>学习统计</h3>',
      '<div class="stat-grid">',
      '<div class="stat-card"><div class="stat-num">' + today.answered + '</div><div class="stat-label">今日答题</div></div>',
      '<div class="stat-card"><div class="stat-num">' + today.correct + '</div><div class="stat-label">今日答对</div></div>',
      '<div class="stat-card"><div class="stat-num">' + rate + '%</div><div class="stat-label">今日正确率</div></div>',
      '<div class="stat-card"><div class="stat-num">' + answered + '</div><div class="stat-label">累计答题</div></div>',
      '<div class="stat-card"><div class="stat-num">' + streakDays() + '</div><div class="stat-label">连续学习天数</div></div>',
      '<div class="stat-card"><div class="stat-num">' + totalMastered() + '</div><div class="stat-label">已掌握总数</div></div>',
      '</div>',
      '<h3>近 14 天每日答对</h3>',
      '<div class="bars">' + bars + '</div>',
      '<h3>各词表掌握进度</h3>',
      '<div class="stat-lists">' + listBars + '</div>',
      '<h3>成就</h3>',
      '<div class="ach-grid">' + ACHIEVEMENTS.map((a) => {
        const d = achievements[a.id];
        let p = 0;
        try { p = a.progress() || 0; } catch (e) { p = 0; }
        p = Math.min(a.goal, p);
        return '<div class="ach-card' + (d ? ' done' : '') + '">' +
          '<div class="ach-icon">' + (d ? '🏆' : '🔒') + '</div>' +
          '<div class="ach-name">' + esc(a.name) + '</div>' +
          '<div class="ach-desc">' + esc(a.desc) + '</div>' +
          '<div class="ach-state">' + (d ? '达成 ' + esc(d) : p + '/' + a.goal) + '</div>' +
          '</div>';
      }).join('') + '</div>'
    ].join('');
  }

  // 题干字号 / 跟随系统主题
  function applyStemSize(px) {
    const v = Math.max(32, Math.min(52, +px || 44));
    state.stemSize = v;
    document.documentElement.style.setProperty('--stem-size', v + 'px');
    saveState();
  }
  var themeMedia = null;
  function systemThemeId() {
    const dark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    return dark ? 'dark-plus' : 'light-plus';
  }
  function applyAutoTheme() {
    if (!state.autoTheme) return;
    const want = systemThemeId();
    if (state.theme !== want) applyTheme(want);
  }
  function initAutoTheme() {
    if (!window.matchMedia) return;
    themeMedia = window.matchMedia('(prefers-color-scheme: dark)');
    const h = function () { applyAutoTheme(); };
    if (themeMedia.addEventListener) themeMedia.addEventListener('change', h);
    else if (themeMedia.addListener) themeMedia.addListener(h);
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
      '<div class="vol-box">',
      '<label class="row-toggle"><input type="checkbox" id="rain-toggle"' + (state.rain ? ' checked' : '') + '> 雨声（独立叠加层，覆盖曲目默认）</label>',
      '</div>',
      '<div class="vol-box">',
      '<label>睡眠定时：' + (state.sleepMin ? '<b>' + state.sleepMin + ' 分钟后淡出暂停</b>' : '未开启') + '</label>',
      '<div class="sleep-btns">' +
      [15, 30, 60].map((m) => '<button type="button" class="sleep-btn' + (state.sleepMin === m ? ' active' : '') + '" data-min="' + m + '">' + m + ' 分钟</button>').join('') +
      '<button type="button" class="sleep-btn' + (state.sleepMin === 0 ? ' active' : '') + '" data-min="0">关闭</button>' +
      '</div>',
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
    const weak = weakWords(20);
    const modeOpts = MODES.map((m) =>
      '<option value="' + m.id + '"' + (state.mode === m.id ? ' selected' : '') + '>' + m.name + '</option>'
    ).join('');
    return [
      // v2.2：查词（输入英文前缀实时过滤）
      '<div class="dict-box">',
      '<input type="text" id="dict-search" placeholder="🔍 查词：输入英文前缀（最多 20 条）" autocomplete="off" autocapitalize="off" spellcheck="false">',
      '<div id="dict-results"></div>',
      '</div>',
      '<div class="goal-box">',
      '<div class="field"><label>每日目标（3–30，左右键可调）</label></div>',
      '<div style="font-size:clamp(24px,6vw,34px);font-weight:800;color:var(--accent);" id="goal-val">' + state.dailyGoal + '</div>',
      '<input type="range" id="goal-slider" min="3" max="30" value="' + state.dailyGoal + '">',
      '<div class="mastery">已掌握 <b id="mastery-x">' + masteredCount + '</b>/<b id="mastery-y">' + words.length + '</b></div>',
      '<div class="progress-bar"><div style="width:' + pct + '%;"></div></div>',
      '</div>',
      '<div class="field">',
      '<label>答题模式</label>',
      '<select id="mode-select">' + modeOpts + '</select>',
      '</div>',
      '<div class="field">',
      '<label>朗读语速：<span id="tts-rate-val">' + state.ttsRate.toFixed(2) + '</span></label>',
      '<input type="range" id="tts-rate" min="0.7" max="1.2" step="0.05" value="' + state.ttsRate + '">',
      '<label style="margin-top:10px;">口音</label>',
      '<select id="tts-lang">' +
      '<option value="en-US"' + (state.ttsLang === 'en-US' ? ' selected' : '') + '>美音 en-US</option>' +
      '<option value="en-GB"' + (state.ttsLang === 'en-GB' ? ' selected' : '') + '>英音 en-GB</option>' +
      '</select>',
      '</div>',
      '<div class="field">',
      '<label class="row-toggle"><input type="checkbox" id="explain-toggle"' + (state.explain ? ' checked' : '') + '> 答后讲解卡（中文释义 + 例句 + 发音）</label>',
      '<label class="row-toggle"><input type="checkbox" id="sfx-toggle"' + (state.sfx ? ' checked' : '') + '> 对/错音效</label>',
      '<label class="row-toggle"><input type="checkbox" id="vibrate-toggle"' + (state.vibrate ? ' checked' : '') + '> 答错震动（60ms）</label>',
      '<label class="row-toggle"><input type="checkbox" id="tts-toggle"' + (state.tts ? ' checked' : '') + '> 自动朗读题干</label>',
      '</div>',
      '<button class="folder-btn" id="btn-folder"><span class="folder-icon"></span> 词库工具</button>',
      '<div class="learn-tools" id="learn-tools">',
      '<div class="tool-item" data-view="favorites">收藏的词 <span class="badge">(' + favCount + '个)</span></div>',
      '<div class="tool-item" data-view="weak">薄弱词 Top 20 <span class="badge">(' + weak.length + '个)</span></div>',
      '<div class="tool-item" data-view="list">查看完整词表 <span class="badge">(' + words.length + '个词)</span></div>',
      '<div class="tool-item" data-action="export-anki">导出收藏为 Anki CSV</div>',
      '<div class="tool-item" data-action="export-json">导出全部进度 JSON</div>',
      '<div class="tool-item" data-action="import-json">导入进度 JSON</div>',
      '<div class="tool-item danger" data-action="reset">重置本词表进度</div>',
      '<div class="tool-item danger" data-action="clear">清空本词表</div>',
      '</div>',
      '<input type="file" id="import-file" accept=".json,application/json" style="display:none;">',
      '<div class="learn-view" id="learn-view"></div>',
      '<p class="kbd-help">快捷键：↑/↓ 或 1/2 选答 ・ F 收藏 ・ 空格 重听（听力模式）</p>'
    ].join('');
  }

  // ---------------- v2.2 查词（纯前端过滤 WORD_DATA） ----------------
  function renderDictResults(q) {
    const box = $('#dict-results');
    if (!box) return;
    const pre = String(q || '').trim().toLowerCase();
    if (!pre) { box.innerHTML = ''; return; }
    const hits = allWords()
      .filter((w) => String(w.w || '').toLowerCase().startsWith(pre))
      .slice(0, 20);
    if (!hits.length) {
      box.innerHTML = '<p class="empty-msg">没有以「' + esc(pre) + '」开头的词</p>';
      return;
    }
    box.innerHTML = hits.map((w, i) =>
      '<div class="dict-item" data-i="' + i + '">' +
      '<div class="dict-row">' +
      '<span class="dict-w">' + esc(w.w) + '</span>' +
      '<span class="dict-ipa">' + esc(w.ipa || '') + '</span>' +
      '<span class="dict-zh">' + esc(w.zh || '') + '</span>' +
      '</div>' +
      '<div class="dict-detail"></div>' +
      '</div>'
    ).join('');
    $$('#dict-results .dict-item').forEach((it) => {
      const w = hits[+it.dataset.i];
      const row = it.querySelector('.dict-row');
      const det = it.querySelector('.dict-detail');
      row.addEventListener('click', function () {
        if (det.innerHTML) { det.innerHTML = ''; return; }
        const ex = exOf(w);
        det.innerHTML =
          '<div class="dd-def">' + esc(w.def || '') + '</div>' +
          (ex.ex ? '<div class="dd-ex">' + esc(ex.ex) + '</div>' : '') +
          (ex.ex_zh ? '<div class="dd-ex-zh">' + esc(ex.ex_zh) + '</div>' : '') +
          '<div class="dd-actions">' +
          '<button type="button" class="dd-speak">🔊 发音</button>' +
          '<button type="button" class="dd-star">' + (isFavorite(w) ? '★ 已收藏' : '☆ 收藏') + '</button>' +
          '</div>';
        const sp = det.querySelector('.dd-speak');
        if (sp) sp.onclick = function (ev) { ev.stopPropagation(); speakWord(w.w); };
        const st = det.querySelector('.dd-star');
        if (st) st.onclick = function (ev) {
          ev.stopPropagation();
          if (isFavorite(w)) state.favorites = state.favorites.filter((x) => x !== w.w);
          else state.favorites.push(w.w);
          saveState();
          this.textContent = isFavorite(w) ? '★ 已收藏' : '☆ 收藏';
        };
      });
    });
    applyStagger('#dict-results .dict-item');
  }

  function wireSettingsPanel(tab) {
    if (tab === 'look') {
      const ts = $('#theme-select'); if (ts) { ts.value = state.theme; ts.onchange = (e) => { state.autoTheme = false; const at = $('#auto-theme'); if (at) at.checked = false; applyTheme(e.target.value); }; }
      const fs = $('#font-select'); if (fs) { fs.value = state.font; fs.onchange = (e) => applyFont(e.target.value); }
      const ss = $('#stem-size');
      if (ss) {
        ss.oninput = (e) => {
          applyStemSize(e.target.value);
          const v = $('#stem-size-val'); if (v) v.textContent = state.stemSize;
        };
      }
      const at = $('#auto-theme');
      if (at) {
        at.onchange = (e) => {
          state.autoTheme = e.target.checked;
          saveState();
          if (state.autoTheme) { applyAutoTheme(); renderSettings('look'); }
        };
      }
      // v2.3：特效总开关 + 背景极光开关
      const fxt = $('#fx-toggle');
      if (fxt) {
        fxt.onchange = (e) => {
          state.fx = e.target.checked;
          saveState();
          applyFx();
        };
      }
      const aur = $('#aurora-toggle');
      if (aur) {
        aur.onchange = (e) => {
          state.aurora = e.target.checked;
          saveState();
          applyFx();
        };
      }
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

  // 数据主权：导出 / 导入
  function downloadFile(name, content, mime) {
    try {
      const blob = new Blob([content], { type: mime || 'text/plain;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = name;
      document.body.appendChild(a);
      a.click();
      setTimeout(() => { URL.revokeObjectURL(url); a.remove(); }, 500);
    } catch (e) { alert('导出失败：' + e.message); }
  }

  function exportAnkiCsv() {
    const rows = [['word', 'ipa', 'zh', 'def', 'example']];
    state.favorites.forEach((word) => {
      const o = allWords().find((x) => x.w === word);
      if (!o) return;
      rows.push([o.w, o.ipa || '', o.zh || '', o.def || '', exOf(o).ex || '']);
    });
    const csv = rows.map((r) => r.map((c) => '"' + String(c).replace(/"/g, '""') + '"').join(',')).join('\r\n');
    downloadFile('aorb-favorites.csv', '\ufeff' + csv, 'text/csv;charset=utf-8');
  }

  function exportProgressJson() {
    const dump = {};
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && k.indexOf(STORE) === 0) dump[k] = localStorage.getItem(k);
    }
    downloadFile('aorb-progress-' + dayKey() + '.json', JSON.stringify(dump, null, 2), 'application/json;charset=utf-8');
  }

  function importProgressJson(file) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = function () {
      try {
        const dump = JSON.parse(String(reader.result));
        const keys = Object.keys(dump).filter((k) => k.indexOf(STORE) === 0);
        if (!keys.length) { alert('文件里没有 aorb:* 数据'); return; }
        if (!confirm('确定导入 ' + keys.length + ' 项数据吗？将覆盖当前进度。')) return;
        keys.forEach((k) => {
          try { localStorage.setItem(k, typeof dump[k] === 'string' ? dump[k] : JSON.stringify(dump[k])); } catch (e) {}
        });
        alert('导入完成，页面将重新加载');
        location.reload();
      } catch (e) { alert('导入失败：' + e.message); }
    };
    reader.readAsText(file);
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
    const rainToggle = $('#rain-toggle');
    if (rainToggle) {
      rainToggle.onchange = function (e) { rainSet(e.target.checked); };
    }
    $$('.sleep-btn').forEach((b) => {
      b.onclick = function () {
        setSleepTimer(+this.dataset.min || 0);
        renderSettings('music');
      };
    });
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
    const dict = $('#dict-search');
    if (dict) dict.oninput = function () { renderDictResults(this.value); };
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
    const explainT = $('#explain-toggle');
    if (explainT) { explainT.checked = state.explain; explainT.onchange = (e) => { state.explain = e.target.checked; saveState(); }; }
    const sfxT = $('#sfx-toggle');
    if (sfxT) { sfxT.checked = state.sfx; sfxT.onchange = (e) => { state.sfx = e.target.checked; saveState(); if (state.sfx) playSfx(true); }; }
    const vibT = $('#vibrate-toggle');
    if (vibT) { vibT.checked = state.vibrate; vibT.onchange = (e) => { state.vibrate = e.target.checked; saveState(); }; }
    const modeSel = $('#mode-select');
    if (modeSel) {
      modeSel.value = state.mode;
      modeSel.onchange = (e) => {
        state.mode = e.target.value;
        saveState();
        if (round && !round.feedback) drawQuestion();
      };
    }
    const rateSlider = $('#tts-rate');
    if (rateSlider) {
      rateSlider.value = state.ttsRate;
      rateSlider.oninput = (e) => {
        state.ttsRate = +e.target.value;
        const v = $('#tts-rate-val'); if (v) v.textContent = state.ttsRate.toFixed(2);
        saveState();
      };
    }
    const langSel = $('#tts-lang');
    if (langSel) { langSel.value = state.ttsLang; langSel.onchange = (e) => { state.ttsLang = e.target.value; saveState(); }; }
    $('#btn-folder').onclick = function () {
      const tools = $('#learn-tools');
      tools.style.display = tools.style.display === 'none' ? '' : 'none';
    };
    $$('.tool-item').forEach((it) => {
      it.onclick = function () {
        const view = this.dataset.view;
        const action = this.dataset.action;
        if (view === 'favorites') renderLearnView('favorites');
        else if (view === 'weak') renderLearnView('weak');
        else if (view === 'list') renderLearnView('list');
        else if (action === 'export-anki') exportAnkiCsv();
        else if (action === 'export-json') exportProgressJson();
        else if (action === 'import-json') {
          const fi = $('#import-file');
          if (fi) { fi.value = ''; fi.click(); }
        }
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
    const fi = $('#import-file');
    if (fi) fi.onchange = function () { importProgressJson(this.files && this.files[0]); };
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
    applyStagger('#learn-view tbody tr');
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
    if (view === 'weak') {
      const ws = weakWords(20);
      let rows = '';
      ws.forEach((word, i) => {
        const o = allWords().find((x) => x.w === word) || { w: word, ipa: '', zh: '', def: '' };
        const r = srs[word] || {};
        rows += '<tr>' +
          '<td>' + (i + 1) + '</td>' +
          '<td><span class="word" style="color:var(--word);font-weight:700">' + esc(o.w) + '</span></td>' +
          '<td class="ipa">' + esc(o.ipa || '') + '</td>' +
          '<td class="zh" data-w="' + esc(o.w) + '">' + esc(o.zh || '') + '</td>' +
          '<td>错 ' + (r.wrong || 0) + ' / 答 ' + (r.seen || 0) + '</td>' +
          '</tr>';
      });
      return '<div class="learn-view">' +
        (ws.length ? '<button class="btn-primary" id="btn-weak-practice">开始薄弱词专项练（' + ws.length + ' 词一轮）</button>' : '') +
        '<table class="full"><thead><tr><th>#</th><th>单词</th><th>音标</th><th>中文释义</th><th>错/答</th></tr></thead><tbody>' +
        rows + '</tbody></table>' +
        (ws.length ? '' : '<p class="empty-msg">暂无薄弱词（答错过的词会出现在这里）</p>') + '</div>';
    }
    return '<p class="empty-msg">未知视图</p>';
  }

  function wireLearnView(view) {
    if (view === 'weak') {
      $$('#learn-view .zh').forEach((td) => { td.onclick = function () { td.classList.toggle('show'); }; });
      const btn = $('#btn-weak-practice');
      if (btn) {
        btn.onclick = function () {
          const ws = weakWords(20);
          if (!ws.length) return;
          shell.scrollTo({ top: 0, behavior: 'smooth' });
          startRound(ws);
        };
      }
      return;
    }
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
  window.__AORB = { state, startRound, drawQuestion, applyTheme, applyFont, music, srs: () => srs, stats: () => stats, weakWords, dueWords, clozeFor, pickDistractor, ACHIEVEMENTS, achievements: () => achievements, checkAchievements, makeScoreCard, renderDictResults, submitSpell, applyFx, spawnSparks, fx: () => ({ sparks: fxSparkCount, bursts: fxBursts.length, on: fxOn(), aurora: auroraOn() }) };

})();
