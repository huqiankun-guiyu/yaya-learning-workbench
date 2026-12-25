/* 芽芽学习工作台 · 交互逻辑（纯静态运行；哥哥 / 妹妹各自独立的 localStorage 工作台，可分别导出备份） */
(function () {
  "use strict";
  const D = window.WORKBENCH_DATA || {};
  const LEGACY_KEY = "kid_workbench_state_v1";
  const WORKSPACE_PREFIX = "kid_workbench_workspace_v1:";
  const CHILD_IDS = ["c1", "c2"];
  const routeChildId = () => {
    try {
      const id = new URLSearchParams(location.search).get("child");
      return CHILD_IDS.includes(id) ? id : null;
    } catch (e) { return null; }
  };
  const ROUTE_CHILD = routeChildId();
  if (ROUTE_CHILD) document.body.classList.remove("choosing", "gate-intro");
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const shuffle = a => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
  const dayKey = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  const dayOffset = n => { const d = new Date(); d.setDate(d.getDate() + n); return dayKey(d); };
  /* 仅 file:// 本机打开时允许访问工作区相对文件；云端版一律不拼 ../ 越界链接 */
  const LOCAL_FILE = location.protocol === "file:";
  const localHref = rel => {
    if (!LOCAL_FILE) return null;
    const clean = String(rel || "").replace(/\\/g, "/").replace(/^\/+/, "");
    if (!/^(数据|README\.md|平板使用说明\.md)(\/|$)/.test(clean) || clean.includes("..")) return null;
    return "../" + clean.split("/").map(encodeURIComponent).join("/");
  };

  const ICON = {
    home: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/></svg>',
    chars: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="3"/><path d="M8 8h8M12 8v9M8.5 17h7"/></svg>',
    math: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 7h6M7 4v6M14 6h6M15 16h6M18 13v6M4 15h5l-5 5h5"/></svg>',
    english: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 18 9 5l6 13M5.2 14h7.6"/><path d="M15 18l3-8 3 8M16 15.5h4"/></svg>',
    focus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2"/></svg>',
    books: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v17H6.5A2.5 2.5 0 0 0 4 22z"/><path d="M4 18.5A2.5 2.5 0 0 1 6.5 16H20"/></svg>',
    parent: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 20h18M6 20V10M11 20V5M16 20v-7M21 20v-4"/></svg>',
    star: '<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><path d="m12 2 3.1 6.3 7 1-5 4.9 1.2 6.9L12 17.8 5.7 21.1l1.2-6.9-5-4.9 7-1L12 2Z"/></svg>',
    sound: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 5 6 9H3v6h3l5 4zM15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/></svg>',
    mute: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 5 6 9H3v6h3l5 4zM16 9l5 6M21 9l-5 6"/></svg>',
    voice: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="9" y="3" width="6" height="12" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>',
    noviceice: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="9" y="3" width="6" height="12" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3M4 4l16 16"/></svg>',
    full: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>',
    close: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M5 5l14 14M19 5 5 19"/></svg>',
    speaker: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 5 6 9H3v6h3l5 4zM15.5 8.5a5 5 0 0 1 0 7"/></svg>',
    tree: '<svg viewBox="0 0 32 32"><circle cx="16" cy="12" r="9" fill="#7E9E82"/><circle cx="11" cy="15" r="6" fill="#A8C4A4"/><path d="M16 21v8" stroke="#4F6E57" stroke-width="3" stroke-linecap="round"/></svg>',
    flower: '<svg viewBox="0 0 32 32"><circle cx="16" cy="10" r="5" fill="#DDA094"/><circle cx="22" cy="15" r="5" fill="#E9B87D"/><circle cx="19" cy="22" r="5" fill="#DDA094"/><circle cx="12" cy="22" r="5" fill="#E9B87D"/><circle cx="9" cy="15" r="5" fill="#DDA094"/><circle cx="16" cy="16" r="4.5" fill="#F2DFA6"/></svg>',
    dino: '<svg viewBox="0 0 40 40" role="img" aria-label="蓝色小恐龙"><path d="M9 33c-5-3-6-10-1-15l6 6 1-10 6 8 6-10 2 11 6-3c4 10-2 17-11 17-6 0-11-1-15-4Z" fill="#6DB9EF" stroke="#2F74AE" stroke-width="2.2" stroke-linejoin="round"/><ellipse cx="21" cy="30" rx="9" ry="6" fill="#D7F0FF"/><circle cx="16" cy="23" r="2.6" fill="#fff"/><circle cx="16.7" cy="23.5" r="1.5" fill="#204B70"/><circle cx="27" cy="24" r="2.6" fill="#fff"/><circle cx="27.3" cy="24.4" r="1.5" fill="#204B70"/><path d="M19 29q3 2.5 6 0" fill="none" stroke="#245B82" stroke-width="1.8" stroke-linecap="round"/></svg>',
    bunny: '<svg viewBox="0 0 40 40" role="img" aria-label="粉色小兔子"><ellipse cx="13" cy="11" rx="4.3" ry="10" transform="rotate(-10 13 11)" fill="#F7A8C8" stroke="#C15788" stroke-width="2"/><ellipse cx="13.5" cy="11" rx="1.8" ry="6" transform="rotate(-10 13.5 11)" fill="#FFE0EC"/><ellipse cx="27" cy="11" rx="4.3" ry="10" transform="rotate(10 27 11)" fill="#F7A8C8" stroke="#C15788" stroke-width="2"/><ellipse cx="26.5" cy="11" rx="1.8" ry="6" transform="rotate(10 26.5 11)" fill="#FFE0EC"/><ellipse cx="20" cy="26" rx="12.5" ry="11" fill="#FFBBD5" stroke="#C15788" stroke-width="2.2"/><circle cx="21" cy="34" r="4.5" fill="#FFF2F7" stroke="#D57AA0" stroke-width="1.5"/><circle cx="14.5" cy="25" r="2" fill="#593148"/><circle cx="25.5" cy="25" r="2" fill="#593148"/><ellipse cx="10.5" cy="29" rx="2.7" ry="1.7" fill="#FF6D9F" opacity=".6"/><ellipse cx="29.5" cy="29" rx="2.7" ry="1.7" fill="#FF6D9F" opacity=".6"/><path d="M18.5 28.5q1.5 1.4 3 0" fill="none" stroke="#A83B69" stroke-width="1.5" stroke-linecap="round"/></svg>',
  };
  const SHAPES = {
    "圆形": '<svg class="obj" viewBox="0 0 60 60"><circle cx="30" cy="30" r="22" fill="#E9B87D" stroke="#C99655" stroke-width="2"/></svg>',
    "方形": '<svg class="obj" viewBox="0 0 60 60"><rect x="9" y="9" width="42" height="42" rx="6" fill="#8EB7C4" stroke="#5D8B99" stroke-width="2"/></svg>',
    "三角形": '<svg class="obj" viewBox="0 0 60 60"><path d="M30 8 54 50H6Z" fill="#A8C4A4" stroke="#5D8461" stroke-width="2" stroke-linejoin="round"/></svg>',
    "星形": '<svg class="obj" viewBox="0 0 60 60"><path d="m30 6 7 15 16 2-12 11 3 16-14-8-14 8 3-16L7 23l16-2Z" fill="#DDA094" stroke="#B87B6E" stroke-width="2" stroke-linejoin="round"/></svg>',
    "爱心": '<svg class="obj" viewBox="0 0 60 60"><path d="M30 51S8 37 8 22a11 11 0 0 1 22-4 11 11 0 0 1 22 4c0 15-22 29-22 29Z" fill="#E2A9A0" stroke="#B87B6E" stroke-width="2"/></svg>',
    "月亮": '<svg class="obj" viewBox="0 0 60 60"><path d="M40 10a22 22 0 1 0 10 36A18 18 0 0 1 40 10Z" fill="#F2DFA6" stroke="#C7AC68" stroke-width="2"/></svg>',
  };
  const SHAPE_KEYS = Object.keys(SHAPES);
  const FRUITS = [
    '<svg class="obj" viewBox="0 0 60 60"><circle cx="30" cy="34" r="17" fill="#E2907E" stroke="#B86D5C" stroke-width="2"/><path d="M30 17c0-5 4-9 8-9" stroke="#4F6E57" stroke-width="3" stroke-linecap="round"/><ellipse cx="38" cy="13" rx="6" ry="3" fill="#7E9E82" transform="rotate(-25 38 13)"/></svg>',
    '<svg class="obj" viewBox="0 0 60 60"><circle cx="30" cy="32" r="18" fill="#F2DFA6" stroke="#C7AC68" stroke-width="2"/><path d="M30 14c0-5 3-8 7-9" stroke="#4F6E57" stroke-width="3" stroke-linecap="round"/></svg>',
    '<svg class="obj" viewBox="0 0 60 60"><path d="M20 48c-7-6-8-18 0-25 6-5 14-5 20 0 8 7 7 19 0 25-6 5-14 5-20 0Z" fill="#A8C4A4" stroke="#5D8461" stroke-width="2"/><path d="M30 23V12" stroke="#4F6E57" stroke-width="3" stroke-linecap="round"/></svg>',
  ];
  const NAV = [
    ["home", "今日任务", ICON.home], ["chars", "识字乐园", ICON.chars],
    ["math", "数学游戏", ICON.math], ["english", "英语启蒙", ICON.english],
    ["focus", "专注力小屋", ICON.focus], ["books", "绘本与故事", ICON.books],
    ["quest", "积分乐园", ICON.star], ["parent", "家长中心", ICON.parent],
  ];
  const MODULE_COLORS = {
    "识字": ["var(--sage-soft)", "var(--sage-dark)"], "数学": ["var(--sky-soft)", "#3D6573"],
    "英语": ["var(--apricot-soft)", "#8A5F26"], "专注": ["var(--clay-soft)", "#9E5E50"],
    "阅读": ["var(--butter-soft)", "#8A6F2E"], "习惯": ["var(--sage-soft)", "var(--sage-dark)"],
    "游戏": ["var(--sky-soft)", "#3D6573"],
  };
  const PRAISE = ["真棒！", "太厉害啦！", "答对咯！", "小脑袋转得快！", "给你点个赞！", "继续加油！"];

  /* ---------- 状态 ---------- */
  function profileFor(id) {
    return id === "c2"
      ? { id: "c2", name: "妹妹", age: 3, avatar: "bunny", color: "var(--clay-soft)",
          track: "girl", title: "小花园主", className: "小花兔童话花园", dailyGoal: 18 }
      : { id: "c1", name: "哥哥", age: 5, avatar: "dino", color: "var(--sky-soft)",
          track: "boy", title: "小探险家", className: "恐龙太空探险队", dailyGoal: 33 };
  }
  function defaultState(id = "c1") {
    const c = profileFor(id === "c2" ? "c2" : "c1");
    return {
      version: 4, activeChildId: c.id, children: [c],
      progress: { [c.id]: emptyProgress() },
      settings: { sound: true, voice: true, eyeMinutes: 15, dailyGoal: 30 },
    };
  }
  function emptyProgress() {
    return { stars: 0, days: {}, streak: 0, lastDate: "", learnedChars: [], learnedWords: [],
      stats: {}, badges: [], abilityStars: {}, redeemed: [], blindboxDone: [] };
  }
  /* 每个孩子只携带自己的档案、进度、设置与护眼计时；另一方的数据不会进入当前工作台 */
  function normalizeWorkspace(source, id) {
    const base = profileFor(id), src = source && typeof source === "object" ? source : {};
    const rawProfile = (src.children || []).find(c => c && c.id === id) || {};
    const profile = { ...base, ...rawProfile, id, avatar: base.avatar, track: base.track, color: base.color };
    const rawProgress = src.progress && src.progress[id] && typeof src.progress[id] === "object" ? src.progress[id] : {};
    const progress = { ...emptyProgress(), ...rawProgress };
    const settings = { ...defaultState(id).settings, ...(src.settings || {}) };
    const out = { version: 4, activeChildId: id, children: [profile], progress: { [id]: progress }, settings };
    if (src.eye && typeof src.eye === "object") out.eye = { ...src.eye };
    return out;
  }
  function loadWorkspace(id) {
    let source = null, fromLegacy = false;
    try {
      const ownRaw = localStorage.getItem(WORKSPACE_PREFIX + id);
      if (ownRaw) {
        const own = JSON.parse(ownRaw);
        if (own && own.progress && own.progress[id] && own.children && own.children.some(c => c.id === id)) source = own;
      } else {
        /* 旧版所有孩子共用一个 key，只在这里做一次性拆分迁移，旧数据保留不删 */
        const legacyRaw = localStorage.getItem(LEGACY_KEY);
        if (legacyRaw) {
          const old = JSON.parse(legacyRaw);
          if (old && Array.isArray(old.children) && old.children.some(c => c && c.id === id)) {
            const rawChild = old.children.find(c => c.id === id);
            if ((old.version || 1) < 2) {
              if (id === "c1" && rawChild.age === 6) rawChild.age = 5;
              if (id === "c2" && rawChild.age === 4) rawChild.age = 3;
            }
            source = { version: old.version, children: [rawChild], progress: { [id]: old.progress && old.progress[id] },
              settings: old.settings || {} };
            /* 旧护眼计时是全局一份，只归当时选中的孩子，不复制给另一个 */
            if (old.eye && old.activeChildId === id) source.eye = old.eye;
            fromLegacy = true;
          }
        }
      }
    } catch (e) { console.warn("读取本地进度失败", e); source = null; }
    if (!source) return defaultState(id);
    const normalized = normalizeWorkspace(source, id);
    if (fromLegacy) {
      try { localStorage.setItem(WORKSPACE_PREFIX + id, JSON.stringify(normalized)); } catch (e) { console.warn(e); }
    }
    return normalized;
  }
  let state = ROUTE_CHILD ? loadWorkspace(ROUTE_CHILD) : null;
  let view = "home", tab = {};
  /* 护眼：墙钟锚点自动计时，单次上限 15 分钟、每日累计上限 30 分钟（卫健委口径） */
  const EYE_SESSION_MAX = () => Math.min(15, Math.max(5, +state.settings.eyeMinutes || 15)) * 60;
  const EYE_DAILY_MAX = () => Math.min(30, Math.max(5, +state.settings.dailyGoal || 30)) * 60;
  const savedEye = state && state.eye && state.eye.date === dayKey() ? state.eye : { date: dayKey(), activeSec: 0, sessionSec: 0 };
  let eye = { date: savedEye.date, activeSec: +savedEye.activeSec || 0, sessionSec: +savedEye.sessionSec || 0,
    anchor: 0, hintShown: false, restActive: false, restTimer: null };
  let audioCtx = null;

  const child = () => state.children.find(c => c.id === state.activeChildId) || state.children[0];
  const prog = () => { const id = child().id; if (!state.progress[id]) state.progress[id] = emptyProgress(); return state.progress[id]; };
  const today = () => {
    const p = prog(), k = dayKey();
    if (!p.days[k]) p.days[k] = { tasks: {}, stars: 0, chars: [], words: [] };
    return p.days[k];
  };
  const save = () => {
    if (!state || !CHILD_IDS.includes(state.activeChildId)) return;
    try { localStorage.setItem(WORKSPACE_PREFIX + state.activeChildId, JSON.stringify(state)); } catch (e) { console.warn(e); }
  };
  const activeTasks = () => (child().track === "girl" ? (D.tasksGirl || []) : (D.tasksBoy || []));
  const allTasks = () => [...(D.tasksBoy || []), ...(D.tasksGirl || [])];

  /* ---------- 反馈与声音 ---------- */
  function chime(ok = true) {
    if (!state.settings.sound) return;
    try {
      audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
      if (audioCtx.state === "suspended") audioCtx.resume();
      const notes = ok ? [523.25, 659.25, 783.99] : [392, 349.23];
      notes.forEach((f, i) => {
        const o = audioCtx.createOscillator(), g = audioCtx.createGain();
        o.type = "sine"; o.frequency.value = f;
        g.gain.setValueAtTime(0.0001, audioCtx.currentTime + i * 0.09);
        g.gain.exponentialRampToValueAtTime(0.08, audioCtx.currentTime + i * 0.09 + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + i * 0.09 + 0.32);
        o.connect(g); g.connect(audioCtx.destination);
        o.start(audioCtx.currentTime + i * 0.09); o.stop(audioCtx.currentTime + i * 0.09 + 0.34);
      });
    } catch (e) { /* 浏览器不支持时静默 */ }
  }
  function tone(freq) {
    if (!state.settings.sound) return;
    try {
      audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
      if (audioCtx.state === "suspended") audioCtx.resume();
      const o = audioCtx.createOscillator(), g = audioCtx.createGain();
      o.type = "sine"; o.frequency.value = freq;
      g.gain.setValueAtTime(0.0001, audioCtx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.09, audioCtx.currentTime + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 0.3);
      o.connect(g); g.connect(audioCtx.destination);
      o.start(audioCtx.currentTime); o.stop(audioCtx.currentTime + 0.32);
    } catch (e) { /* 静默 */ }
  }
  function speak(text, lang = "zh-CN") {
    if (!state.settings.voice) return;
    if (!("speechSynthesis" in window)) { toast("当前浏览器不支持朗读"); return; }
    try {
      speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(String(text));
      u.lang = lang; u.rate = lang === "en-US" ? 0.82 : 0.88; u.pitch = 1.08;
      speechSynthesis.speak(u);
    } catch (e) { /* 忽略 */ }
  }
  let toastTimer;
  function toast(msg) {
    const el = $("#toast"); el.textContent = msg; el.classList.add("show");
    clearTimeout(toastTimer); toastTimer = setTimeout(() => el.classList.remove("show"), 2200);
  }
  function flyStars(n = 3) {
    const box = $("#starBurst");
    for (let i = 0; i < n; i++) {
      const s = document.createElement("span");
      s.className = "fly-star"; s.textContent = "★";
      s.style.left = (window.innerWidth / 2 + (Math.random() - 0.5) * 160) + "px";
      s.style.top = (window.innerHeight * 0.58 + (Math.random() - 0.5) * 40) + "px";
      s.style.animationDelay = (i * 0.07) + "s";
      box.appendChild(s); setTimeout(() => s.remove(), 1400);
    }
  }
  function award(stars, msg, module) {
    const p = prog(), k = dayKey(), d = p.days[k] || (p.days[k] = { tasks: {}, stars: 0, chars: [], words: [] });
    p.stars += stars; d.stars = (d.stars || 0) + stars;
    if (module) {
      const ab = (D.abilities || []).find(a => a.modules.includes(module));
      if (ab) { p.abilityStars = p.abilityStars || {}; p.abilityStars[ab.id] = (p.abilityStars[ab.id] || 0) + stars; }
    }
    if (p.lastDate !== k) {
      p.streak = p.lastDate === dayOffset(-1) ? p.streak + 1 : 1;
      p.lastDate = k;
    }
    checkBadges(); save(); refreshChrome();
    if (stars > 0) { chime(true); flyStars(Math.min(stars, 5)); if (msg) toast(msg + `  +${stars}★`); }
  }
  function recordTask(id, stars) {
    const p = prog(), k = dayKey(), d = p.days[k] || (p.days[k] = { tasks: {}, stars: 0, chars: [], words: [] });
    if (d.tasks[id]) return false;
    d.tasks[id] = true;
    const tk = allTasks().find(t => t["任务ID"] === id);
    award(stars, "任务完成！", tk?.["模块"]);
    return true;
  }
  function bumpStat(key, n = 1) {
    const p = prog(); p.stats[key] = (p.stats[key] || 0) + n; checkBadges(); save();
  }
  function checkBadges() {
    const p = prog(), has = new Set(p.badges || []);
    const add = id => { if (!has.has(id)) { has.add(id); p.badges.push(id); } };
    const days = Object.keys(p.days).length;
    if (days >= 1) add("B01");
    if (p.streak >= 3) add("B02");
    if (p.streak >= 7) add("B03");
    if ((p.stats.chars || 0) + (p.stats.charQuizOk || 0) >= 30) add("B04");
    if ((p.stats.mathOk || 0) >= 20) add("B05");
    if ((p.stats.enOk || 0) >= 15) add("B06");
    if ((p.stats.memWin || 0) >= 3) add("B07");
    if ((p.stats.schulteWin || 0) >= 3) add("B08");
    if ((p.stats.read || 0) >= 5) add("B09");
    if (p.stars >= 100) add("B10");
  }

  /* ---------- 外框 ---------- */
  function refreshChrome() {
    if (!state) return;
    const c = child(), p = prog(), t = today(), h = new Date().getHours();
    document.body.classList.toggle("track-boy", c.track !== "girl");
    document.body.classList.toggle("track-girl", c.track === "girl");
    const doneN = activeTasks().filter(tk => (t.tasks || {})[tk["任务ID"]]).length;
    $("#greeting").innerHTML = `${esc(c.name)}，${h < 11 ? "早上好" : h < 14 ? "中午好" : h < 18 ? "下午好" : "晚上好"}！<small>今天已完成 ${doneN} / ${activeTasks().length} 个小任务</small>`;
    $("#starCount").textContent = p.stars;
    $("#kidSwitch").innerHTML = `
      <div class="kid-card active kid-current">
        <span class="kid-avatar" style="background:${c.color}">${ICON[c.avatar] || ICON.dino}</span>
        <span><span class="kid-name">${esc(c.name)}</span><span class="kid-meta">${c.age} 岁 · ${c.track === "girl" ? "小花园主" : "小探险家"} · 独立学习台</span></span>
      </div>
      <button type="button" class="kid-home-btn" data-act="go-home" title="返回首页，重新选择哥哥或妹妹" aria-label="返回首页，重新选择哥哥或妹妹">${ICON.home}<span>返回首页 · 换小朋友</span></button>`;
    const navHtml = NAV.map(([id, label, icon]) =>
      `<button class="nav-item ${view === id ? "active" : ""}" data-view="${id}">${icon}<span>${label}</span></button>`).join("");
    $("#nav").innerHTML = navHtml;
    const short = { "今日任务": "主城", "识字乐园": "识字", "数学游戏": "数学", "英语启蒙": "英语",
      "专注力小屋": "专注", "绘本与故事": "绘本", "积分乐园": "积分", "家长中心": "家长" };
    $("#bottomNav").innerHTML = NAV.map(([id, label, icon]) =>
      `<button class="${view === id ? "active" : ""}" data-view="${id}">${icon}<span>${short[label] || label}</span></button>`).join("");
    const s = state.settings;
    $("#soundBtn").innerHTML = s.sound ? ICON.sound : ICON.mute;
    $("#soundBtn").classList.toggle("off", !s.sound);
    $("#voiceBtn").innerHTML = s.voice ? ICON.voice : ICON.novoice;
    $("#voiceBtn").classList.toggle("off", !s.voice);
    $("#eyeTimerText").textContent = fmtTime(Math.max(0, EYE_SESSION_MAX() - eye.sessionSec));
    $("#eyeTimerBtn").classList.toggle("running", !eye.restActive);
    $("#eyeTimerBtn").title = `护眼计时自动运行中：单次 ${Math.round(EYE_SESSION_MAX() / 60)} 分钟，今日已用 ${Math.floor(eye.activeSec / 60)} 分钟 / 上限 ${Math.round(EYE_DAILY_MAX() / 60)} 分钟`;
  }
  function fmtTime(s) { return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`; }
  function setView(v) { view = v; $("#sidebar").classList.remove("open"); render(); window.scrollTo({ top: 0, behavior: "smooth" }); }
  function head(eyebrow, title, desc, right = "") {
    return `<div class="view-head"><div><div class="eyebrow">${eyebrow}</div><h1 class="view-title">${title}</h1><p class="view-desc">${desc}</p></div>${right}</div>`;
  }
  function tabsHtml(items, key) {
    return `<div class="tabs">${items.map(([id, label]) =>
      `<button class="tab ${(tab[key] || items[0][0]) === id ? "active" : ""}" data-tab="${key}" data-val="${id}">${label}</button>`).join("")}</div>`;
  }

  const EXPLORE_ICONS = {
    dino: '<svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 30c3-10 10-16 20-14 4 1 7 4 8 8l-6 2-4-4-5 8Z"/><path d="M20 17 24 9l4 6"/><circle cx="26" cy="20" r="1.5" fill="currentColor"/></svg>',
    rocket: '<svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 4c6 5 8 12 8 19l-8 6-8-6c0-7 2-14 8-19Z"/><circle cx="20" cy="17" r="3"/><path d="M12 24 7 30l6-1M28 24l5 6-6-1M17 32l3 5 3-5"/></svg>',
    robot: '<svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="8" y="13" width="24" height="18" rx="4"/><path d="M20 13V7M16 7h8"/><circle cx="15" cy="21" r="2"/><circle cx="25" cy="21" r="2"/><path d="M15 27h10"/></svg>',
    maze: ICON.focus,
    build: '<svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"><rect x="5" y="24" width="12" height="9" rx="1"/><rect x="18" y="16" width="11" height="17" rx="1"/><path d="M30 10 35 15 30 20 25 15Z"/></svg>',
    star: ICON.star,
    dad: '<svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="14" cy="12" r="5"/><path d="M5 32c0-6 4-10 9-10s9 4 9 10"/><circle cx="28" cy="16" r="3.5"/><path d="M24 32c0-4 2-7 5-7s5 3 5 7"/></svg>',
    voice: '<svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><rect x="16" y="5" width="8" height="16" rx="4"/><path d="M10 18a10 10 0 0 0 20 0M20 28v7M15 35h10"/></svg>',
    rabbit: '<svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M14 17c-2-6-2-12 1-12s4 6 4 10M26 17c2-6 2-12-1-12s-4 6-4 10"/><circle cx="20" cy="24" r="10"/><circle cx="16" cy="23" r="1.3" fill="currentColor"/><circle cx="24" cy="23" r="1.3" fill="currentColor"/><path d="M18 27h4"/></svg>',
    flower: ICON.flower,
    cat: '<svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 16 10 7l7 5h6l7-5 2 9"/><circle cx="20" cy="23" r="11"/><circle cx="16" cy="22" r="1.3" fill="currentColor"/><circle cx="24" cy="22" r="1.3" fill="currentColor"/><path d="M18 26h4M6 22h7M27 22h7"/></svg>',
    butterfly: '<svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"><path d="M20 18C12 7 4 9 5 17c1 5 7 6 15 2Zm0 0c8-11 16-9 15-1-1 5-7 6-15 2ZM20 20c-6 4-9 10-4 13 3 2 5-3 4-8m0-5c6 4 9 10 4 13-3 2-5-3-4-8"/><path d="M20 12v16"/></svg>',
    palette: '<svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M20 5C11 16 8 22 8 27a12 12 0 0 0 24 0c0-5-3-11-12-22Z"/><circle cx="15" cy="25" r="2" fill="currentColor"/><circle cx="22" cy="22" r="2" fill="currentColor"/><circle cx="26" cy="29" r="2" fill="currentColor"/></svg>',
    story: ICON.books,
    home: ICON.home,
    music: '<svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 28V9l16-3v19"/><circle cx="12" cy="29" r="4"/><circle cx="28" cy="26" r="4"/><path d="M16 14l16-3"/></svg>',
  };
  const TRACK_DECO = {
    boy: '<svg viewBox="0 0 180 130" width="170" height="120"><circle cx="140" cy="34" r="20" fill="#F2DFA6"/><circle cx="34" cy="30" r="4" fill="#E9B87D"/><circle cx="64" cy="20" r="3" fill="#8EB7C4"/><path d="M96 22c12 8 16 20 16 33l-16 12-16-12c0-13 4-25 16-33Z" fill="#8EB7C4" stroke="#5D8B99" stroke-width="2"/><circle cx="96" cy="46" r="6" fill="#F6F2E7" stroke="#5D8B99" stroke-width="2"/><path d="M80 55 68 66l14-2M112 55l12 11-14-2M90 70l6 10 6-10" fill="#E9B87D"/><path d="M8 112c22-30 52-42 84-34 24 6 44 20 60 34Z" fill="#D6E4D2"/></svg>',
    girl: '<svg viewBox="0 0 180 130" width="170" height="120"><circle cx="138" cy="34" r="20" fill="#F2DFA6"/><path d="M20 112c18-28 48-40 80-32 22 6 42 18 58 32Z" fill="#D6E4D2"/><g transform="translate(92 48)"><circle cx="20" cy="10" r="9" fill="#DDA094"/><circle cx="30" cy="20" r="9" fill="#E9B87D"/><circle cx="20" cy="30" r="9" fill="#DDA094"/><circle cx="10" cy="20" r="9" fill="#E9B87D"/><circle cx="20" cy="20" r="7" fill="#F2DFA6"/></g><path d="M58 46c-8-10-18-6-14 3 3 6 10 4 14 1Zm0 0c8-10 18-6 14 3-3 6-10 4-14 1Z" fill="#C7B3D4" stroke="#9C86AB" stroke-width="1.5"/></svg>',
  };
  const BOOK_ORDER = {
    boy: ["rocket","zh_crow","zh_horse","zh_pigs","tortoise","zh_seed","zh_tortoise","zh_turnip","zh_bear","zh_duck","lulu","roots"],
    girl: ["lulu","zh_duck","zh_bear","roots","zh_seed","zh_turnip","zh_tortoise","tortoise","zh_pigs","zh_horse","zh_crow","rocket"],
  };
  /* ---------- 首页 ---------- */
  const PALETTE = ["#7E9E82", "#E9B87D", "#8EB7C4", "#DDA094", "#F2DFA6", "#A8C4A4", "#C7B3D4"];
  const charts = {};
  function drawChart(id, option) {
    const el = document.getElementById(id); if (!el || !window.echarts) return;
    try {
      if (charts[id]) charts[id].dispose();
      const c = echarts.init(el, null, { renderer: "canvas" });
      c.setOption({ animationDuration: 900, animationEasing: "cubicOut",
        textStyle: { fontFamily: '"PingFang SC","Microsoft YaHei UI",sans-serif', color: "#34453B" }, ...option });
      charts[id] = c;
    } catch (e) { console.warn("chart", id, e); }
  }
  window.addEventListener("resize", () => Object.values(charts).forEach(c => c.resize()));
  const REWARD_ICON = {
    L01: '<svg viewBox="0 0 40 40" width="30" height="30"><path d="m20 4 5 10 11 1-8 8 2 11-10-5-10 5 2-11-8-8 11-1Z" fill="#F2DFA6" stroke="#C7AC68" stroke-width="1.5"/></svg>',
    L02: '<svg viewBox="0 0 40 40" width="30" height="30"><path d="M6 8h12v24H6zM20 8h14v24H20z" fill="#E4EDE2" stroke="#4F6E57" stroke-width="2" stroke-linejoin="round"/><path d="M27 12v16" stroke="#4F6E57" stroke-width="1.5"/></svg>',
    L03: '<svg viewBox="0 0 40 40" width="30" height="30"><rect x="6" y="18" width="12" height="12" rx="2" fill="#8EB7C4" stroke="#5D8B99" stroke-width="1.5"/><circle cx="28" cy="24" r="6" fill="#E9B87D" stroke="#C99655" stroke-width="1.5"/><rect x="16" y="8" width="8" height="8" rx="2" fill="#DDA094"/></svg>',
    L04: '<svg viewBox="0 0 40 40" width="30" height="30"><circle cx="20" cy="12" r="6" fill="#E9B87D"/><path d="M10 34c0-7 4-12 10-12s10 5 10 12Z" fill="#7E9E82"/><circle cx="31" cy="14" r="4" fill="#DDA094"/></svg>',
    L05: '<svg viewBox="0 0 40 40" width="30" height="30"><circle cx="30" cy="10" r="5" fill="#F2DFA6"/><path d="M4 32c6-12 16-16 26-12 4 1 7 5 8 12Z" fill="#A8C4A4"/><path d="M18 16V8" stroke="#4F6E57" stroke-width="2.5"/><circle cx="18" cy="8" r="5" fill="#7E9E82"/></svg>',
    L06: '<svg viewBox="0 0 40 40" width="30" height="30"><rect x="6" y="10" width="28" height="22" rx="4" fill="#FAEAD4" stroke="#C99655" stroke-width="2"/><path d="M20 10v22M6 21h28" stroke="#C99655" stroke-width="1.5"/><path d="m20 13 2 5 5 .5-3.8 3.4 1 5-4.2-2.5-4.2 2.5 1-5-3.8-3.4 5-.5Z" fill="#E9B87D"/></svg>',
    L07: '<svg viewBox="0 0 40 40" width="30" height="30"><path d="M6 26h28l-3 8H9Z" fill="#8EB7C4" stroke="#5D8B99" stroke-width="1.5"/><path d="M12 26V16h16v10M16 16V10h8v6" fill="#F2DFA6" stroke="#C7AC68" stroke-width="1.5"/><circle cx="20" cy="21" r="2" fill="#34453B"/></svg>',
  };
  function starJourneyHtml(compact) {
    const stars = prog().stars, all = D.levels || [], n = all.length;
    const pts = all.map((_, i) => ({ x: 7 + i * (86 / (n - 1)), y: 76 - i * (60 / (n - 1)) }));
    const dPath = pts.map((p, i) => (i ? "L" : "M") + (p.x * 10) + " " + (p.y * 2.4)).join(" ");
    const unlockedCount = all.filter(l => stars >= +l["所需星星"]).length;
    const cur = pts[Math.max(0, Math.min(n - 1, unlockedCount))];
    return `<div class="journey-scroll"><div class="journey" style="height:${compact ? 210 : 250}px">
      <svg class="journey-path" viewBox="0 0 1000 240" preserveAspectRatio="none" aria-hidden="true">
        <path d="${dPath}" fill="none" stroke="#DDD5C2" stroke-width="14" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="10 12"/>
        <path d="${dPath}" fill="none" stroke="#9BB99C" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"
          stroke-dasharray="${Math.max(0, unlockedCount / (n - 1) * 1800)} 1800"/>
      </svg>
      ${all.map((l, i) => {
        const need = parseInt(l["所需星星"], 10), ok = stars >= need, p = pts[i];
        return `<button class="island ${ok ? "unlocked" : ""}" style="left:${p.x}%;top:${p.y}%" data-redeem="${l["奖励ID"]}" title="${esc(l["奖励名称"])}">
          <span class="island-bubble">${REWARD_ICON[l["奖励ID"]] || ICON.star}</span>
          <span class="island-name">${esc(l["奖励名称"])}</span>
          <span class="island-star">${ok ? "★ 可解锁" : "★ " + need}</span>
        </button>`;
      }).join("")}
      <div class="journey-hero" style="left:${cur.x}%;top:${cur.y}%" aria-hidden="true"><svg viewBox="0 0 32 32" width="30" height="30"><path d="M16 3c5 4 7 10 7 16l-7 5-7-5c0-6 2-12 7-16Z" fill="#E9B87D" stroke="#C99655" stroke-width="1.5"/><circle cx="16" cy="14" r="3" fill="#8EB7C4"/><path d="M9 19 5 24l5-1M23 19l4 5-5-1" fill="#DDA094"/></svg></div>
    </div></div>`;
  }
  function levelInfo(stars) {
    const tiers = [[0, "小芽星手"], [30, "小树探险家"], [80, "星光伙伴"], [150, "星岛守护者"]];
    let i = 0; for (let k = 0; k < tiers.length; k++) if (stars >= tiers[k][0]) i = k;
    const next = tiers[i + 1];
    return { name: tiers[i][1], cur: tiers[i][0], next: next ? next[0] : null,
      nextName: next ? next[1] : "已到最高等级", pct: next ? Math.min(100, (stars - tiers[i][0]) / (next[0] - tiers[i][0]) * 100) : 100 };
  }
  function ladderHtml(limit) {
    const stars = prog().stars, all = D.levels || [];
    return (limit ? all.slice(0, limit) : all).map(l => {
      const need = parseInt(l["所需星星"], 10);
      const ok = stars >= need, pct = Math.min(100, stars / need * 100);
      return `<div class="card ladder-step ${ok ? "unlocked" : ""}">
        <div class="ladder-top"><span class="chip star">★ ${need}</span><span class="tag ${ok ? "sage" : ""}">${ok ? "可解锁" : "还差 " + (need - stars) + "★"}</span></div>
        <div class="ladder-name">${esc(l["奖励名称"])}</div>
        <div class="ladder-desc">${esc(l["说明"])}</div>
        <div class="progress-track"><div class="progress-fill" style="width:${pct}%"></div></div>
        <div class="task-foot"><span class="chip">${esc(l["类别"])}</span>
          ${ok ? `<button class="btn warm sm" data-redeem="${l["奖励ID"]}">记录达成</button>` : `<span class="chip">${pct.toFixed(0)}%</span>`}</div>
      </div>`;
    }).join("");
  }
  function abilitiesHtml() {
    const as = prog().abilityStars || {};
    return (D.abilities || []).map(a => {
      const n = as[a.id] || 0, pct = Math.min(100, n / 30 * 100);
      return `<div class="ability-card" style="background:${a.color};color:${a.fg}">
        <div style="font-size:17px;font-weight:900">${esc(a.name)} <span style="font-size:12px">${n}★</span></div>
        <div style="font-size:12px;opacity:.9;margin:4px 0 8px">${esc(a.desc)}</div>
        <div class="progress-track" style="background:rgba(255,255,255,.6)"><div class="progress-fill" style="width:${pct}%;background:${a.fg}"></div></div>
      </div>`;
    }).join("");
  }
  function renderHome() {
    const c = child(), p = prog(), t = today(), tasks = activeTasks(), total = tasks.length,
      done = tasks.filter(tk => (t.tasks || {})[tk["任务ID"]]).length;
    const isGirl = c.track === "girl";
    const explore = (D.explore || []).filter(x => x["孩子轨道"] === c.track);
    const booksForKid = (D.books || []).slice().sort((a, b) => {
      const order = BOOK_ORDER[c.track] || [];
      return (order.indexOf(a.id) + 99) - (order.indexOf(b.id) + 99);
    });
    const lv = levelInfo(p.stars);
    const week = Array.from({ length: 7 }, (_, i) => {
      const k = dayOffset(i - 6), d = p.days[k];
      const has = d && ((d.stars || 0) > 0 || Object.keys(d.tasks || {}).length > 0);
      const dt = new Date(k + "T00:00:00"), wd = "日一二三四五六"[dt.getDay()];
      return `<div class="day-pill ${has ? "done" : ""}"><div class="d">周${wd} ${dt.getMonth() + 1}/${dt.getDate()}</div><div class="s">${has ? "★" : "·"}</div><div class="d">${has ? (d.stars || 0) + "星" : "未打卡"}</div></div>`;
    }).join("");
    const tip = pick((D.eyeSafety || []).filter(x => x["类别"] === "护眼") || []);
    return `
      <div class="hero">
        <div class="hero-main">
          <div class="eyebrow">★ ${esc(lv.name)} · ${c.age} 岁 · ${esc(c.title || "小探险家")} · ${esc(c.className || "")}</div>
          <h2>${esc(c.name)}，${isGirl ? "小花兔花园开门啦！" : "恐龙太空探险开始啦！"}</h2>
          <p>${isGirl ? "今天先和小兔、小花一起认字涂色，慢慢攒星星，讲一个暖暖的故事。只加星不扣分，不想做就换一个玩。" : "今天带机器人闯迷宫、给火箭算燃料、认恐龙名字，攒星星解锁探险装备。只加星不扣分，答错也能再来一次。"}每 15 分钟记得远眺休息。</p>
          <div class="level-row"><span>当前 ${p.stars}★</span><div class="progress-track" style="flex:1"><div class="progress-fill" style="width:${lv.pct}%"></div></div><span>${lv.next ? "距「" + esc(lv.nextName) + "」还差 " + (lv.next - p.stars) + "★" : "已满级"}</span></div>
          <div class="btn-row" style="margin-top:16px">
            <button class="btn primary lg" data-act="quick-start">开始今日第一项 ${ICON.home}</button>
            <button class="btn soft lg" data-view="quest">积分乐园 · 抽盲盒</button>
          </div>
          <div class="hero-deco" aria-hidden="true">${TRACK_DECO[c.track] || TRACK_DECO.boy}</div>
        </div>
        <div class="hero-side">
          <div class="stat-card"><div><div class="stat-num">${done}/${total}</div><div class="stat-label">今日任务完成</div></div><div class="stat-icon" style="background:var(--sage-soft);color:var(--sage-dark)">${ICON.home}</div></div>
          <div class="stat-card"><div><div class="stat-num">${p.streak || 0} 天</div><div class="stat-label">连续打卡 · 共 ${p.stars} ★</div></div><div class="stat-icon" style="background:var(--apricot-soft);color:#A7742E">${ICON.star}</div></div>
        </div>
      </div>

      <div class="section-title">★ 星岛成长路线 <small>沿着弯弯的小路攒星星，点小岛记录解锁的亲子约定</small></div>
      ${starJourneyHtml(true)}

      <div class="section-title">${esc(c.name)}的定制学习曲线 <small>${esc(c.className)} · 只属于${esc(c.name)}的 12 周专属路线</small></div>
      <div class="card chart-box"><div class="chart-title">${isGirl ? "小花园缓坡路线" : "探险队加速路线"} <span class="chip ${isGirl ? "clay" : "sky"}">${esc((D.curve || [])[0]?.[isGirl ? "妹妹主题" : "哥哥主题"] || "")} → ${esc((D.curve || []).slice(-1)[0]?.[isGirl ? "妹妹主题" : "哥哥主题"] || "")}</span></div><div id="chartCurve" class="chart-canvas" style="height:230px"></div></div>

      <div class="section-title">我们的成长曲线 <small>看趋势不盯数字，每一颗星都是一起玩的痕迹</small></div>
      <div class="grid grid-3">
        <div class="card chart-box"><div class="chart-title">近 7 天星星小路</div><div id="chartLine" class="chart-canvas"></div></div>
        <div class="card chart-box"><div class="chart-title">四大能力星球</div><div id="chartRadar" class="chart-canvas"></div></div>
        <div class="card chart-box"><div class="chart-title">今日冒险进度</div><div id="chartRing" class="chart-canvas"></div></div>
      </div>

      <div class="section-title">${esc(c.name)}的专属探索卡 <small>${esc(c.className)} · 只给${esc(c.name)}准备的内容</small></div>
      <div class="grid grid-4">${explore.map(x => `
        <button class="card explore-card" data-view="${esc(x["跳转模块"])}">
          <span class="explore-ic">${EXPLORE_ICONS[x["图标"]] || ICON.star}</span>
          <span class="explore-tt">${esc(x["标题"])}</span>
          <span class="explore-sub">${esc(x["一句话"])}</span>
          <span class="chip ${isGirl ? "clay" : "sky"}">${esc(x["能力标签"])} · 去玩</span>
        </button>`).join("")}</div>

      <div class="section-title">今日冒险任务 <small>${esc(c.className)} · 今天只给${esc(c.name)}准备的 ${tasks.length} 个小任务</small></div>
      <div class="grid grid-4">${tasks.map(tk => {
        const [bg, fg] = MODULE_COLORS[tk["模块"]] || ["var(--paper-3)", "var(--ink)"];
        const isDone = !!(t.tasks || {})[tk["任务ID"]];
        return `<div class="card task-card">
          <div class="task-top"><div class="task-icon" style="background:${bg};color:${fg}">${ICON[taskIcon(tk["模块"])]}</div>
            <div><div class="task-title">${esc(tk["标题"])}</div><div class="chip" style="margin-top:4px">${esc(tk["模块"])}</div></div></div>
          <div class="task-sub">${esc(tk["说明"])}</div>
          <div class="task-foot"><span class="chip star">★ ${tk["星星"]} · ${tk["时长分钟"]}分钟</span>
            ${isDone ? `<span class="chip done">✓ 已完成</span>` : `<button class="btn primary sm" data-open-task="${tk["模块"]}">去玩</button>`}</div>
        </div>`;
      }).join("")}</div>

      <div class="section-title">最近 7 天打卡 <small>每天一点点，就是大进步</small></div>
      <div class="week-strip">${week}</div>

      <div class="section-title">星星徽章墙 <small>已解锁 ${(p.badges || []).length} / ${(D.badges || []).length}</small></div>
      <div class="badge-grid">${(D.badges || []).map(b => {
        const on = (p.badges || []).includes(b["徽章ID"]);
        return `<div class="badge ${on ? "on" : ""}"><span style="color:${on ? "#C99655" : "#A8A69E"}">${ICON.star}</span>
          <div class="bn">${esc(b["名称"])}</div><div class="bd">${esc(b["含义"])}</div></div>`;
      }).join("")}</div>

      <div class="section-title">今天读哪本 <small>点封面直接翻页，支持左右滑动</small></div>
      <div class="grid grid-4">${booksForKid.slice(0, 4).map(b => `
        <div class="card shelf-card" data-open-book="${b.id}"><img class="shelf-cover" src="${b.pages[0].img}" alt="${esc(b.title)}" loading="lazy">
          <div style="font-size:14px;font-weight:900">${esc(b.title)}</div>
          <div class="chip" style="margin-top:auto">${b.pages.length} 页 · 点开就读</div></div>`).join("")}</div>

      <div class="section-title">今天的护眼小贴士</div>
      <div class="card" style="display:flex;gap:14px;align-items:center;flex-wrap:wrap">
        <div class="task-icon" style="background:var(--sky-soft);color:#3D6573">${ICON.focus}</div>
        <div class="grow" style="flex:1;min-width:220px"><div class="t" style="font-weight:900">${esc(tip?.["条目"] || "远眺 20 秒")}</div><div class="d" style="font-size:12px;color:var(--ink-2);margin-top:4px">${esc(tip?.["要点"] || "")} · 来源：${esc(tip?.["来源"] || "")}</div></div>
      </div>`;
  }
  function taskIcon(m) { return ({ "识字": "chars", "数学": "math", "英语": "english", "专注": "focus", "阅读": "books", "习惯": "home", "游戏": "focus" })[m] || "star"; }

  /* ---------- 识字乐园 ---------- */
  const charPool = () => (D.chars || []).filter(x => parseInt(x["起始年龄"], 10) <= child().age);
  let charIdx = 0, quizChars = null, quizOk = 0, quizTotal = 0;
  let pairCards = [], pairOpen = [], pairMatched = [], pairMoves = 0, pairLock = false;

  function renderChars() {
    const t = tab.chars || "card", pool = charPool();
    let inner = "";
    if (t === "card") {
      const item = pool[charIdx % pool.length], c = item["汉字"], learned = (today().chars || []).includes(c);
      inner = `<div class="stage">
        <div class="stage-head"><span class="chip sage">${esc(item["类别"])} · 第 ${charIdx % pool.length + 1}/${pool.length} 张</span>
          <button class="btn sky sm" data-act="speak" data-text="${esc(c)}" data-lang="zh-CN">${ICON.speaker} 听读音</button></div>
        <div class="pinyin">${esc(item["拼音"])}</div><div class="hanzi">${esc(c)}</div>
        <div class="word-line">组词：${esc(item["组词"])}</div>
        <div class="btn-row" style="justify-content:center;margin-top:18px">
          <button class="btn" data-act="char-prev">← 上一个</button>
          <button class="btn ${learned ? "soft" : "warm"}" data-act="char-learn" data-char="${esc(c)}">${learned ? "✓ 今天认识过了" : "我认识了 +1★"}</button>
          <button class="btn primary" data-act="char-next">下一个 →</button>
        </div>
      </div>`;
    } else if (t === "quiz") {
      if (!quizChars) newCharQuiz();
      const q = quizChars, target = q.target, opts = q.opts;
      inner = `<div class="stage">
        <div class="stage-head"><span class="chip sage">听音选字 · 已答对 ${quizOk} / ${quizTotal}</span>
          <button class="btn primary sm" data-act="char-quiz-say">${ICON.speaker} 再听一遍</button></div>
        <p style="font-size:15px;color:var(--ink-2)">听一听，点出正确的汉字（也可以看拼音提示）</p>
        <div class="pinyin" style="font-size:22px;margin:8px 0">${esc(target["拼音"])}</div>
        <div class="options">${opts.map(o => `<button class="opt" data-char-ans="${esc(o["汉字"])}" data-target="${esc(target["汉字"])}">${esc(o["汉字"])}</button>`).join("")}</div>
        <div class="feedback" id="feedback"></div>
      </div>`;
    } else if (t === "pinyin") {
      const groups = D.pinyin || {}, g = tab.pinyinGroup || "声母";
      inner = `<div class="stage">
        <div class="stage-head"><span class="chip sage">拼音屋 · 点一下听发音</span>
          <span class="chip">${Object.keys(groups).length} 组</span></div>
        <div class="tabs" style="justify-content:center">${Object.keys(groups).map(k =>
          `<button class="tab ${g === k ? "active" : ""}" data-pinyin-group="${k}">${k} ${groups[k].length}个</button>`).join("")}</div>
        <div style="display:flex;flex-wrap:wrap;gap:10px;justify-content:center;max-width:680px;margin:18px auto">
          ${(groups[g] || []).map(x => `<button class="btn lg" style="min-width:86px;font-size:22px" data-act="speak" data-text="${esc(x["读音提示"])}" data-lang="zh-CN">${esc(x["字母"])}</button>`).join("")}
        </div>
        <p style="font-size:12px;color:var(--ink-2);margin-top:12px">点拼音字母听对应汉字读音，先听后认，不急着拼读</p></div>`;
    } else {
      if (!pairCards.length) newCharPairs();
      inner = `<div class="stage">
        <div class="stage-head"><span class="chip sage">翻卡配对 · 已翻 ${pairMoves} 次</span>
          <button class="btn sm" data-act="pair-reset">重新洗牌</button></div>
        <p style="font-size:14px;color:var(--ink-2)">把汉字和它的组词配成一对</p>
        <div class="memory-grid" style="grid-template-columns:repeat(3,minmax(0,1fr))">${pairCards.map((p, i) => {
          const open = pairOpen.includes(i) || pairMatched.includes(p.pair);
          return `<button class="mem-card ${open ? "open" : ""} ${open && pairMatched.includes(p.pair) ? "matched" : ""}" data-pair="${i}" style="${open ? "font-size:26px" : ""}">${open ? esc(p.text) : "?"}</button>`;
        }).join("")}</div>
        <div class="feedback" id="feedback">${pairMatched.length >= 3 ? "全部配对成功，太棒啦！" : ""}</div>
      </div>`;
    }
    return head("识字乐园", "汉字宝宝来啦", "从开源高频字表挑选适合 3–6 岁的生活常用字，点喇叭听标准读音") +
      tabsHtml([["card", "学字卡"], ["quiz", "听音选字"], ["pair", "翻卡配对"], ["pinyin", "拼音屋"]], "chars") + inner;
  }
  function newCharQuiz() {
    const pool = charPool(), target = pick(pool), others = shuffle(pool.filter(x => x["汉字"] !== target["汉字"])).slice(0, 2);
    quizChars = { target, opts: shuffle([target, ...others]) }; quizTotal++;
  }
  function newCharPairs() {
    const items = shuffle(charPool()).slice(0, 3);
    pairCards = shuffle([...items.map((x, i) => ({ pair: i, text: x["汉字"] })), ...items.map((x, i) => ({ pair: i, text: x["组词"] }))]);
    pairOpen = []; pairMatched = []; pairMoves = 0; pairLock = false;
  }

  /* ---------- 数学游戏 ---------- */
  let mathMode = "count", mathQ = null, mathCorrect = 0, mathRound = 0;
  const maxN = () => child().age >= 5 ? 10 : child().age >= 4 ? 5 : 3;
  const schulteSize = () => child().age >= 5 ? 4 : child().age >= 4 ? 3 : 2;
  const memTarget = () => child().age >= 4 ? 4 : 3;
  function newMathQ(mode = mathMode) {
    mathMode = mode; mathRound++;
    const N = maxN();
    if (mode === "count") {
      const n = 1 + Math.floor(Math.random() * N);
      const opts = shuffle([n, Math.max(1, n - 1), Math.min(N + 2, n + 1)].filter((v, i, a) => a.indexOf(v) === i));
      while (opts.length < 3) { const v = 1 + Math.floor(Math.random() * (N + 2)); if (!opts.includes(v)) opts.push(v); }
      return { type: "count", n, opts, fruit: pick(FRUITS) };
    }
    if (mode === "compare") {
      let a, b;
      if (child().age < 5) { a = 1 + Math.floor(Math.random() * 5); b = 1 + Math.floor(Math.random() * 5); }
      else { a = 1 + Math.floor(Math.random() * N); b = 1 + Math.floor(Math.random() * N); }
      return { type: "compare", a, b, sign: a > b ? ">" : a < b ? "<" : "=", fruit: pick(FRUITS) };
    }
    if (mode === "calc") {
      const add = Math.random() > .45, limit = child().age >= 5 ? 10 : 5;
      let a, b, ans;
      if (add) { a = Math.floor(Math.random() * limit) + 1; b = Math.floor(Math.random() * (limit - a)) + 1; ans = a + b; }
      else { a = Math.floor(Math.random() * limit) + 2; b = Math.floor(Math.random() * (a - 1)) + 1; ans = a - b; }
      const set = new Set([ans]); while (set.size < 3) set.add(Math.max(0, ans + Math.floor(Math.random() * 5) - 2));
      return { type: "calc", a, b, add, ans, opts: shuffle([...set]) };
    }
    if (mode === "shape") {
      const target = pick(SHAPE_KEYS), others = shuffle(SHAPE_KEYS.filter(s => s !== target)).slice(0, 2);
      return { type: "shape", target, opts: shuffle([target, ...others]) };
    }
    if (mode === "clock") {
      const h = 1 + Math.floor(Math.random() * 12), half = child().age >= 5 && Math.random() > .5;
      const ans = `${h}点${half ? "半" : ""}`, set = new Set([ans]);
      while (set.size < 3) { const hh = 1 + Math.floor(Math.random() * 12); set.add(`${hh}点${Math.random() > .5 ? "半" : ""}`); }
      return { type: "clock", h, half, ans, opts: shuffle([...set]) };
    }
    if (mode === "money") {
      const n = 1 + Math.floor(Math.random() * (child().age >= 5 ? 6 : 3)), set = new Set([String(n)]);
      while (set.size < 3) set.add(String(Math.max(1, n + Math.floor(Math.random() * 5) - 2)));
      return { type: "money", n, ans: String(n), opts: shuffle([...set]) };
    }
    const c1 = pick(SHAPE_KEYS), c2 = pick(SHAPE_KEYS.filter(s => s !== c1));
    const seq = child().age >= 5 ? [c1, c1, c2, c1, c1, c2] : [c1, c2, c1, c2, c1, c2];
    return { type: "pattern", pattern: seq.slice(0, 5), ans: seq[5], opts: shuffle([c1, c2]) };
  }
  function renderMath() {
    const mode = tab.math || "count";
    if (!mathQ || mathQ.type !== mode) mathQ = newMathQ(mode);
    const q = mathQ;
    let body = "";
    if (q.type === "count") {
      body = `<p style="color:var(--ink-2)">数一数，有几个？</p><div class="objects-row">${Array.from({ length: q.n }, () => q.fruit).join("")}</div>
        <div class="count-input">${q.opts.map(o => `<button class="btn lg" style="min-width:76px" data-math-ans="${o}">${o}</button>`).join("")}</div>`;
    } else if (q.type === "compare") {
      body = `<p style="color:var(--ink-2)">哪边多？点一点正确的符号</p>
        <div class="objects-row" style="gap:40px">
          <div><div style="display:flex;gap:4px;flex-wrap:wrap;justify-content:center;width:160px">${Array.from({ length: q.a }, () => q.fruit).join("")}</div><div style="font-weight:900;font-size:24px">${q.a}</div></div>
          <span style="font-size:38px;font-weight:900;color:var(--sage-dark)">?</span>
          <div><div style="display:flex;gap:4px;flex-wrap:wrap;justify-content:center;width:160px">${Array.from({ length: q.b }, () => q.fruit).join("")}</div><div style="font-weight:900;font-size:24px">${q.b}</div></div>
        </div>
        <div class="btn-row" style="justify-content:center">${["<", "=", ">"].map(s => `<button class="btn lg" style="min-width:74px;font-size:28px" data-math-ans="${s}">${s}</button>`).join("")}</div>`;
    } else if (q.type === "calc") {
      body = `<p style="color:var(--ink-2)">算一算，答案是几？</p>
        <div class="math-large" style="margin:22px 0">${q.a} ${q.add ? "+" : "−"} ${q.b} = ?</div>
        <div class="count-input">${q.opts.map(o => `<button class="btn lg" style="min-width:76px" data-math-ans="${o}">${o}</button>`).join("")}</div>`;
    } else if (q.type === "shape") {
      body = `<p style="color:var(--ink-2)">找出「${q.target}」</p>
        <div class="options">${q.opts.map(s => `<button class="opt" data-math-ans="${s}">${SHAPES[s]}</button>`).join("")}</div>`;
    } else if (q.type === "clock") {
      const ha = (q.h % 12) * 30 + (q.half ? 15 : 0), ma = q.half ? 180 : 0;
      const ticks = Array.from({ length: 12 }, (_, i) => {
        const a = i * 30 * Math.PI / 180, x1 = 120 + Math.sin(a) * 84, y1 = 120 - Math.cos(a) * 84,
              x2 = 120 + Math.sin(a) * 96, y2 = 120 - Math.cos(a) * 96;
        return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#6C7B6F" stroke-width="3" stroke-linecap="round"/>`;
      }).join("");
      body = `<p style="color:var(--ink-2)">钟表上是几点？</p>
        <svg viewBox="0 0 240 240" width="200" height="200" style="margin:6px auto;display:block">
          <circle cx="120" cy="120" r="104" fill="#FBF8F0" stroke="#7E9E82" stroke-width="6"/>${ticks}
          <line x1="120" y1="120" x2="${120 + Math.sin(ha * Math.PI / 180) * 52}" y2="${120 - Math.cos(ha * Math.PI / 180) * 52}" stroke="#34453B" stroke-width="8" stroke-linecap="round"/>
          <line x1="120" y1="120" x2="${120 + Math.sin(ma * Math.PI / 180) * 78}" y2="${120 - Math.cos(ma * Math.PI / 180) * 78}" stroke="#DDA094" stroke-width="5" stroke-linecap="round"/>
          <circle cx="120" cy="120" r="7" fill="#E9B87D"/></svg>
        <div class="count-input">${q.opts.map(o => `<button class="btn lg" data-math-ans="${o}">${o}</button>`).join("")}</div>`;
    } else if (q.type === "money") {
      const coin = `<svg class="obj" viewBox="0 0 60 60"><circle cx="30" cy="30" r="24" fill="#F2DFA6" stroke="#C7AC68" stroke-width="3"/><circle cx="30" cy="30" r="18" fill="none" stroke="#C7AC68" stroke-width="1.5"/><text x="30" y="37" text-anchor="middle" font-size="20" font-weight="800" fill="#8A6F2E">1</text></svg>`;
      body = `<p style="color:var(--ink-2)">数一数，一共有几元？</p>
        <div class="objects-row">${Array.from({ length: q.n }, () => coin).join("")}</div>
        <div class="count-input">${q.opts.map(o => `<button class="btn lg" style="min-width:76px" data-math-ans="${o}">${o} 元</button>`).join("")}</div>`;
    } else {
      body = `<p style="color:var(--ink-2)">看规律，下一个是什么形状？</p>
        <div class="objects-row">${q.pattern.map(s => SHAPES[s]).join("")}<span style="font-size:42px;font-weight:900;color:var(--sage-dark)">?</span></div>
        <div class="count-input">${q.opts.map(s => `<button class="btn lg" data-math-ans="${s}">${SHAPES[s]} <span style="font-size:13px">${s}</span></button>`).join("")}</div>`;
    }
    return head("数学游戏", "数字和图形真好玩", `${child().name} 当前难度：${child().age >= 5 ? "10 以内" : "5 以内"}，答对自动升级星星`) +
      tabsHtml([["count", "数一数"], ["compare", "比大小"], ["calc", "算一算"], ["shape", "图形屋"], ["pattern", "找规律"], ["clock", "认钟表"], ["money", "认钱币"]], "math") +
      `<div class="stage"><div class="stage-head"><span class="chip sage">本轮答对 ${mathCorrect} 题</span>
        <span class="chip">第 ${mathRound} 题</span></div>${body}<div class="feedback" id="feedback"></div></div>`;
  }

  /* ---------- 英语启蒙 ---------- */
  const enPool = () => (D.english || []).filter(x => parseInt(x["起始年龄"], 10) <= child().age);
  let enIdx = 0, enQuiz = null, enOk = 0, enTotal = 0, letterSel = null;
  function newEnQuiz() {
    const pool = enPool(), target = pick(pool), others = shuffle(pool.filter(x => x["单词"] !== target["单词"])).slice(0, 2);
    enQuiz = { target, opts: shuffle([target, ...others]) }; enTotal++;
  }
  function renderEnglish() {
    const t = tab.english || "card";
    let inner = "";
    if (t === "card") {
      const item = enPool()[enIdx % enPool().length], w = item["单词"], learned = (today().words || []).includes(w);
      inner = `<div class="stage">
        <div class="stage-head"><span class="chip sage">${esc(item["类别"])} · 第 ${enIdx % enPool().length + 1}/${enPool().length} 张</span>
          <button class="btn sky sm" data-act="speak" data-text="${esc(w)}" data-lang="en-US">${ICON.speaker} 听发音</button></div>
        <div class="english-word">${esc(w)}</div><div class="english-zh">${esc(item["中文"])}</div>
        <div class="btn-row" style="justify-content:center;margin-top:20px">
          <button class="btn" data-act="en-prev">← 上一个</button>
          <button class="btn ${learned ? "soft" : "warm"}" data-act="en-learn" data-word="${esc(w)}">${learned ? "✓ 今天跟读过了" : "我会跟读啦 +1★"}</button>
          <button class="btn primary" data-act="en-next">下一个 →</button>
        </div></div>`;
    } else if (t === "quiz") {
      if (!enQuiz) newEnQuiz();
      const q = enQuiz;
      inner = `<div class="stage">
        <div class="stage-head"><span class="chip sage">听音选词 · 已答对 ${enOk} / ${enTotal}</span>
          <button class="btn primary sm" data-act="en-quiz-say">${ICON.speaker} 再听一遍</button></div>
        <p style="color:var(--ink-2)">听英文单词，选出对应的中文意思</p>
        <div class="pinyin" style="font-size:22px;margin:14px 0">点「再听一遍」，听听是哪个单词</div>
        <div class="options">${q.opts.map(o => `<button class="opt small" data-en-ans="${esc(o["单词"])}" data-target="${esc(q.target["单词"])}">${esc(o["中文"])}</button>`).join("")}</div>
        <div class="feedback" id="feedback"></div></div>`;
    } else if (t === "blend") {
      const w = tab.cvcIdx !== undefined ? (D.cvc || [])[tab.cvcIdx % (D.cvc || []).length] : pick(D.cvc || []);
      if (!w) { inner = `<div class="stage"><p>暂无拼读词</p></div>`; }
      else inner = `<div class="stage">
        <div class="stage-head"><span class="chip sage">自然拼读 · 先听音，再拼起来</span>
          <button class="btn sky sm" data-act="speak" data-text="${esc(w["单词"])}" data-lang="en-US">${ICON.speaker} 读单词</button></div>
        <div class="english-word">${esc(w["单词"])}</div>
        <div class="pinyin" style="font-size:26px;color:var(--apricot);margin-top:8px">${esc(w["拆音"].split("-").join(" · "))}</div>
        <div class="english-zh">${esc(w["中文"])}</div>
        <div class="btn-row" style="justify-content:center;margin-top:20px">
          <button class="btn" data-act="cvc-prev">← 换一个</button>
          <button class="btn warm" data-act="cvc-say">${ICON.speaker} 慢慢拼读</button>
          <button class="btn primary" data-act="cvc-next">下一个 →</button></div></div>`;
    } else {
      const L = letterSel || (D.letters || [])[0];
      inner = `<div class="stage">
        <div class="stage-head"><span class="chip sage">26 个字母 · 字母音 + 例词</span>
          <button class="btn sky sm" data-act="speak" data-text="${esc(L["字母"])}. ${esc(L["例词"].split(" ")[0])}" data-lang="en-US">${ICON.speaker} 听一听</button></div>
        <div class="english-word">${esc(L["字母"])} <span style="color:var(--sage-dark);font-size:32px">${esc(L["字母音"])}</span></div>
        <div class="english-zh">${esc(L["例词"])}</div>
        <div style="display:flex;flex-wrap:wrap;gap:7px;justify-content:center;margin-top:20px;max-width:620px;margin-left:auto;margin-right:auto">
          ${(D.letters || []).map(x => `<button class="btn sm ${L["字母"] === x["字母"] ? "primary" : ""}" data-letter="${x["字母"]}" style="min-width:40px;padding:7px 10px">${x["字母"]}</button>`).join("")}
        </div></div>`;
    }
    return head("英语启蒙", "磨耳朵，大声跟读", "先听声音再看词，4–6 岁以儿歌、绘本和自然拼读字母音为主，不赶进度") +
      tabsHtml([["card", "单词卡"], ["quiz", "听音选词"], ["letters", "字母屋"], ["blend", "拼一拼"]], "english") + inner;
  }

  /* ---------- 专注力小屋 ---------- */
  const focusCtx = () => ({ child, award, bumpStat, chime, tone, toast, render, esc, SHAPES, SHAPE_KEYS, PRAISE });
  const FOCUS_ORDER = {
    boy: ["maze", "schulte", "odd", "dot", "seq", "find", "beat", "sort", "memory", "emotion", "color"],
    girl: ["color", "sort", "beat", "find", "odd", "seq", "dot", "memory", "emotion", "maze", "schulte"],
  };
  function focusWallHtml(t) {
    const order = FOCUS_ORDER[child().track] || FOCUS_ORDER.boy;
    const list = (D.focusGames || []).slice().sort((a, b) => order.indexOf(a["游戏ID"]) - order.indexOf(b["游戏ID"]));
    const isGirl = child().track === "girl";
    return `<div class="focus-wall">${list.map((g, i) => {
      const id = g["游戏ID"], active = (t || "memory") === id;
      return `<button class="focus-card ${active ? "active" : ""} ${i < 4 ? "rec" : ""}" data-tab="focus" data-val="${esc(id)}">
        ${i < 4 ? `<span class="focus-rec">${isGirl ? "妹妹推荐" : "哥哥推荐"}</span>` : ""}
        <span class="focus-ic">${window.FocusGames ? FocusGames.icon(id) : ""}</span>
        <span class="focus-tt">${esc(g["名称"])}</span>
        <span class="focus-sub">${esc(g["训练能力"])}</span></button>`;
    }).join("")}</div>`;
  }
  let memCards = [], memOpen = [], memMatched = [], memMoves = 0, memLock = false;
  let schulteN = 3, schulteGrid = [], schulteNext = 1, schulteStart = 0;
  let emotionSel = null;
  function newMemory() {
    const keys = shuffle(SHAPE_KEYS).slice(0, memTarget());
    memCards = shuffle([...keys, ...keys].map((k, i) => ({ id: i, key: k })));
    memOpen = []; memMatched = []; memMoves = 0; memLock = false;
  }
  function newSchulte() {
    schulteN = schulteSize();
    schulteGrid = shuffle(Array.from({ length: schulteN * schulteN }, (_, i) => i + 1));
    schulteNext = 1; schulteStart = Date.now();
  }
  function renderFocus() {
    const t = tab.focus || "memory";
    if (window.FocusGames && !["memory", "schulte", "emotion", "color"].includes(t)) {
      const fg = FocusGames.render(t, focusCtx());
      if (fg) return head("专注力小屋", "安静下来，玩出专注力", "11 个图文小游戏，每天几分钟，练眼力、记性和自控力") +
        focusWallHtml(t) + fg;
    }
    let inner = "";
    if (t === "memory") {
      if (!memCards.length || memMatched.length === 0 && memCards.length / 2 !== memTarget()) newMemory();
      inner = `<div class="stage"><div class="stage-head"><span class="chip sage">记忆翻牌 · 翻了 ${memMoves} 次</span>
          <button class="btn sm" data-act="mem-reset">重新开始</button></div>
        <p style="color:var(--ink-2)">翻开两张一样的图形，把它们配成一对</p>
        <div class="memory-grid" style="grid-template-columns:repeat(${memTarget()},minmax(0,1fr))">${memCards.map((c, i) => {
          const show = memOpen.includes(i) || memMatched.includes(c.key);
          return `<button class="mem-card ${show ? "open" : ""} ${memMatched.includes(c.key) ? "matched" : ""}" data-mem="${i}">${show ? SHAPES[c.key] : "?"}</button>`;
        }).join("")}</div>
        <div class="feedback" id="feedback">${memMatched.length >= memTarget() ? "全部找到啦，记忆力真棒！" : ""}</div></div>`;
    } else if (t === "schulte") {
      if (!schulteGrid.length || schulteN !== schulteSize()) newSchulte();
      inner = `<div class="stage"><div class="stage-head"><span class="chip sage">舒尔特方格 ${schulteN}×${schulteN}</span>
          <button class="btn sm" data-act="schulte-reset">重新开始</button></div>
        <p style="color:var(--ink-2)">按 1 → ${schulteN * schulteN} 的顺序快速点数字，眼睛不要乱跑哦</p>
        <div class="schulte" style="grid-template-columns:repeat(${schulteN},minmax(0,1fr))">
          ${schulteGrid.map(n => `<button class="${n < schulteNext ? "hit" : ""}" data-schulte="${n}" ${n < schulteNext ? "disabled" : ""}>${n}</button>`).join("")}
        </div>
        <div class="feedback" id="feedback">${schulteNext > schulteN * schulteN ? "全部点完！用了 " + ((Date.now() - schulteStart) / 1000).toFixed(1) + " 秒" : ""}</div></div>`;
    } else if (t === "color") {
      const colors = ["#DDA094", "#E9B87D", "#F2DFA6", "#7E9E82", "#8EB7C4", "#C7B3D4", "#A8765B", "#34453B"];
      inner = `<div class="stage">
        <div class="stage-head"><span class="chip sage">涂色画板 · 手指或鼠标都能画</span>
          <div class="btn-row"><button class="btn sm" data-act="color-clear">清空</button><button class="btn sky sm" data-act="color-save">保存作品</button></div></div>
        <div class="color-tools">${colors.map((c, i) => `<button class="swatch ${i === 0 ? "on" : ""}" data-color="${c}" style="background:${c}" aria-label="颜色 ${c}"></button>`).join("")}
          <span class="chip">画笔 <input type="range" id="brushSize" min="6" max="36" value="18" style="vertical-align:middle;width:90px"></span></div>
        <div class="canvas-wrap"><canvas id="colorCanvas" width="720" height="540"></canvas></div>
        <p style="font-size:12px;color:var(--ink-2);margin-top:10px">底图是一张绘本线稿，试着给它涂上暖暖的颜色吧</p></div>`;
    } else {
      const em = emotionSel || (D.emotions || [])[0];
      inner = `<div class="stage">
        <div class="stage-head"><span class="chip sage">情绪小站 · 认识自己的心情</span>
          <button class="btn sky sm" data-act="breath">${ICON.focus} 一起深呼吸</button></div>
        <p style="color:var(--ink-2)">今天心里是什么天气？点一张卡片说说看</p>
        <div class="btn-row" style="justify-content:center;margin:16px 0">${(D.emotions || []).filter(x => x["类型"] === "情绪").map(x =>
          `<button class="btn ${em["名称"] === x["名称"] ? "primary" : ""} sm" data-emotion="${esc(x["名称"])}">${esc(x["名称"])}</button>`).join("")}</div>
        <div class="card" style="max-width:520px;margin:0 auto;text-align:left;background:var(--paper)">
          <div style="font-size:18px;font-weight:900">${esc(em["名称"])}</div>
          <div style="font-size:13px;color:var(--ink-2);margin:6px 0 10px">${esc(em["说明"])}</div>
          <div style="font-size:14px;font-weight:700;color:var(--sage-dark)">可以这样做：${esc(em["应对方法"])}</div>
        </div></div>`;
    }
    return head("专注力小屋", "安静下来，玩出专注力", "11 个图文小游戏，每天几分钟，练眼力、记性和自控力") +
      focusWallHtml(t) + inner;
  }

  /* ---------- 绘本与故事 ---------- */
  function renderBooks() {
    const t = tab.books || "shelf";
    let inner = "";
    if (t === "shelf") {
      const books = D.books || [];
      inner = `<div class="grid grid-4">${books.map(b => `
        <div class="card shelf-card" data-open-book="${b.id}">
          <img class="shelf-cover" src="${b.pages[0].img}" alt="${esc(b.title)}" loading="lazy">
          <div style="font-size:16px;font-weight:900">${esc(b.title)}</div>
          <div style="font-size:11px;color:var(--ink-2)">${esc(b.subtitle)}</div>
          <div class="shelf-badges"><span class="tag sage">${esc(b.kind)}</span><span class="tag">${b.pages.length} 页</span>
            ${b.colorable ? `<span class="tag clay">可涂色</span>` : ""}<span class="tag sky">云端可用</span></div>
          <div class="task-foot"><span class="chip star">★ 5 共读</span><button class="btn primary sm" data-open-book="${b.id}">开始阅读</button></div>
        </div>`).join("")}</div>`;
    } else if (t === "gallery") {
      inner = `<div class="grid grid-4">${(D.gallery || []).map(g => `
        <div class="card shelf-card" data-gallery="${g["编号"]}">
          <img class="shelf-cover" src="${g["图片"]}" alt="${esc(g["名称"])}" loading="lazy" style="aspect-ratio:1/1">
          <div style="display:flex;justify-content:space-between;align-items:center"><b style="font-size:16px">${esc(g["汉字"])}</b><span class="pinyin" style="font-size:14px;margin:0">${esc(g["拼音"])}</span></div>
          <div style="font-size:12px;color:var(--ink-2)">${esc(g["名称"])} · 点开看图说话</div>
        </div>`).join("")}</div>`;
    } else {
      const list = (D.poems || []).filter(x => parseInt(x["建议年龄"], 10) <= child().age + 1);
      inner = `<div class="grid grid-2">${list.map(x => `
        <div class="card">${x["配图"] ? `<img class="poem-card-img" src="${x["配图"]}" alt="${esc(x["标题"])}配图" loading="lazy">` : ""}
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px">
            <div style="font-size:17px;font-weight:900">${esc(x["标题"])} <span class="tag ${x["类型"] === "古诗" ? "sage" : "sky"}">${esc(x["类型"])}</span></div>
            <span class="chip">${esc(x["建议年龄"])}</span></div>
          ${x["内容"] ? `<div class="poem-lines">${poemLines(x["内容"]).map(l => `<div>${esc(l)}</div>`).join("")}</div>` : ""}
          <div style="font-size:13px;color:var(--ink-2);line-height:1.6">亲子玩法：${esc(x["亲子玩法"])}</div>
          <div class="btn-row" style="margin-top:12px">
            ${x["配图"] ? `<button class="btn primary sm" data-poem-show="${esc(x["标题"])}">${ICON.books} 看图听诗</button>` : ""}
            ${x["内容"] ? `<button class="btn sky sm" data-act="speak" data-text="${esc(x["内容"])}" data-lang="zh-CN">${ICON.speaker} 朗读</button>` : ""}
          </div>
        </div>`).join("")}</div>`;
    }
    return head("绘本与故事", `${(D.books || []).length} 本绘本，点开就能读`, "绘本与中文插画故事已内嵌到云端版本，平板/手机无需 PDF 阅读器；古诗配意境图，可逐句动画朗读") +
      tabsHtml([["shelf", "绘本书架"], ["poems", "古诗动画与儿歌"], ["gallery", "看图说话·素材库"]], "books") +
      `<div class="btn-row" style="margin-bottom:16px"><button class="btn warm" data-act="read-check">✓ 今天亲子共读完成 +5★</button>
        <button class="btn sky" data-act="show-guide">共读三步法</button></div>` + inner;
  }

  let brushColor = "#DDA094", drawing = false, lineImg = null;
  function initColorCanvas() {
    const cv = $("#colorCanvas"); if (!cv) return;
    const ctx = cv.getContext("2d");
    ctx.fillStyle = "#FBF8F0"; ctx.fillRect(0, 0, cv.width, cv.height);
    const src = colorSrc || (D.books || []).find(b => b.id === "lulu")?.pages[1]?.img;
    if (src) {
      const im = new Image(); im.onload = () => {
        ctx.save(); ctx.globalAlpha = colorSrc ? .45 : .8;
        const r = Math.min(cv.width / im.width, cv.height / im.height);
        const w = im.width * r, h = im.height * r;
        ctx.drawImage(im, (cv.width - w) / 2, (cv.height - h) / 2, w, h);
        ctx.restore(); lineImg = im;
      }; im.src = src;
    }
    const pos = e => {
      const rect = cv.getBoundingClientRect(), p = e.touches ? e.touches[0] : e;
      return { x: (p.clientX - rect.left) * cv.width / rect.width, y: (p.clientY - rect.top) * cv.height / rect.height };
    };
    const start = e => { e.preventDefault(); drawing = true; const { x, y } = pos(e);
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineCap = "round"; ctx.lineJoin = "round";
      ctx.strokeStyle = brushColor; ctx.lineWidth = +($("#brushSize")?.value || 18); ctx.lineTo(x + .1, y + .1); ctx.stroke(); };
    const move = e => { if (!drawing) return; e.preventDefault(); const { x, y } = pos(e); ctx.lineTo(x, y); ctx.stroke(); };
    const end = () => { drawing = false; };
    cv.addEventListener("mousedown", start); cv.addEventListener("mousemove", move);
    window.addEventListener("mouseup", end);
    cv.addEventListener("touchstart", start, { passive: false });
    cv.addEventListener("touchmove", move, { passive: false });
    cv.addEventListener("touchend", end);
  }
  function redrawColorBase() {
    const cv = $("#colorCanvas"); if (!cv) return; const ctx = cv.getContext("2d");
    ctx.fillStyle = "#FBF8F0"; ctx.fillRect(0, 0, cv.width, cv.height);
    if (lineImg) {
      ctx.save(); ctx.globalAlpha = colorSrc ? .45 : .8;
      const r = Math.min(cv.width / lineImg.width, cv.height / lineImg.height);
      ctx.drawImage(lineImg, (cv.width - lineImg.width * r) / 2, (cv.height - lineImg.height * r) / 2, lineImg.width * r, lineImg.height * r);
      ctx.restore();
    }
  }

  /* ---------- 积分乐园（盲盒 + 角色扮演 + 能力星球 + 兑换记录） ---------- */
  let boxResult = null, roleSel = null, gameCat = "全部";
  function drawBlindBox() {
    const pool = D.gameLibrary || D.blindbox || [];
    const done = new Set((prog().blindboxDone || []).map(x => x.name));
    const fresh = pool.filter(x => !done.has(x["名称"]));
    boxResult = pick(fresh.length ? fresh : pool);
    chime(true); render();
  }
  function stageProgress() {
    const p = prog(), st = p.stats || {};
    return {
      "识字": Math.floor(((st.chars || 0) + (st.charQuizOk || 0)) / 5),
      "数学": Math.floor((st.mathOk || 0) / 3),
      "英语": Math.floor((st.enOk || 0) / 3),
      "专注": (st.memWin || 0) + (st.schulteWin || 0),
      "绘本": st.read || 0,
      "古诗": st.poemRead || 0,
    };
  }
  function stageMapHtml() {
    const done = stageProgress(), groups = {};
    (D.stages || []).forEach(s => (groups[s["模块"]] = groups[s["模块"]] || []).push(s));
    const modView = { "识字": "chars", "数学": "math", "英语": "english", "专注": "focus", "绘本": "books", "古诗": "books" };
    return Object.keys(groups).map(mod => `<div class="card stage-group">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px">
        <div style="font-weight:900;font-size:16px">${esc(mod)}闯关</div>
        <span class="chip star">${Math.min(done[mod] || 0, groups[mod].length)} / ${groups[mod].length} 关</span></div>
      <div class="stage-track">${groups[mod].map((s, i) => {
        const pass = i < (done[mod] || 0), cur = i === (done[mod] || 0);
        return `<button class="stage-node ${pass ? "pass" : cur ? "cur" : ""}" data-stage-go="${modView[mod]}" title="${esc(s["名称"])}">
          <span class="stage-dot">${pass ? "★" : (i + 1)}</span><span class="stage-lb">${esc(s["名称"])}</span></button>`;
      }).join("")}</div></div>`).join("");
  }
  function renderQuest() {
    const p = prog(), lv = levelInfo(p.stars), b = boxResult, role = roleSel || (D.roleplay || [])[0], t = tab.quest || "map";
    const history = (p.redeemed || []).slice().reverse().slice(0, 8).map(r =>
      `<div class="list-row"><span class="tag sage">${esc(r.at)}</span><div class="grow"><div class="t">${esc(r.name)}</div></div><span class="chip star">已兑换</span></div>`).join("") || `<p style="color:var(--ink-2);font-size:13px">还没有兑换记录，攒够星星就可以换啦</p>`;
    const cats = ["全部", ...new Set((D.gameLibrary || []).map(g => g["类别"]))];
    const games = (D.gameLibrary || []).filter(g => gameCat === "全部" || g["类别"] === gameCat);
    let inner = "";
    if (t === "map") {
      inner = `<div class="card" style="margin-bottom:20px;display:flex;align-items:center;gap:14px;flex-wrap:wrap;background:linear-gradient(135deg,var(--sage-soft),var(--butter-soft))">
        <div class="stat-num">${p.stars} ★</div><div style="flex:1;min-width:180px"><div style="font-weight:900">${esc(lv.name)} · 连续 ${p.streak || 0} 天</div>
          <div class="level-row" style="margin-top:8px"><div class="progress-track" style="flex:1"><div class="progress-fill" style="width:${lv.pct}%"></div></div><span style="font-size:12px">${lv.next ? "距 " + esc(lv.nextName) + " 差 " + (lv.next - p.stars) + "★" : "已满级"}</span></div></div>
        <button class="btn primary lg" data-act="box-draw">${ICON.star} 抽一个亲子挑战</button></div>
        ${b ? `<div class="card blind-box" style="margin-bottom:20px;max-width:640px;margin-left:auto;margin-right:auto">
          <div class="eyebrow">今日亲子挑战 · 来自 ${esc(b["来源"] || "亲子游戏库")}</div>
          <div style="font-size:28px;font-weight:900">${esc(b["名称"])}</div>
          <div class="btn-row" style="justify-content:center;margin:10px 0"><span class="tag sage">${esc(b["类别"])}</span><span class="tag">${esc(b["时长"])}</span><span class="tag">${esc(b["道具"])}</span><span class="chip star">★ ${b["星星"]}</span></div>
          <p style="font-size:15px;line-height:1.7;color:var(--ink-2)">${esc(b["玩法"] || b["任务说明"])}</p>
          <button class="btn warm" data-act="box-done">✓ 完成啦，领取 ${b["星星"]}★</button></div>` : ""}
        <div class="section-title">星岛闯关地图 <small>62 关，识字 / 数学 / 英语 / 专注 / 绘本 / 古诗，点亮一颗再走下一颗</small></div>
        <div class="grid grid-2">${stageMapHtml()}</div>`;
    } else if (t === "games") {
      const doneGames = today().games || [];
      inner = `<div class="tabs" style="margin-bottom:14px">${cats.map(c =>
        `<button class="tab ${gameCat === c ? "active" : ""}" data-game-cat="${esc(c)}">${esc(c)}</button>`).join("")}</div>
        <div class="grid grid-4">${games.map(g => {
          const done = doneGames.includes(g["编号"]);
          return `<div class="card task-card"><div class="task-top"><span class="task-icon" style="background:var(--sage-soft);color:var(--sage-dark)">${ICON.star}</span>
            <div><div class="task-title" style="font-size:15px">${esc(g["名称"])}</div><div class="chip" style="margin-top:4px">${esc(g["类别"])} · ${esc(g["时长"])}</div></div></div>
            <div class="task-sub">${esc(g["玩法"])}<br><span style="color:var(--ink-2)">道具：${esc(g["道具"])} · ${esc(g["能力"])}</span></div>
            <div class="task-foot"><span class="chip star">★ ${g["星星"]}</span>
              ${done ? `<span class="chip done">✓ 今天玩过</span>` : `<button class="btn primary sm" data-game-done="${g["编号"]}">玩这个</button>`}</div></div>`;
        }).join("")}</div>`;
    } else if (t === "role") {
      inner = `<div class="section-title">角色扮演 · 幼儿园小课堂 <small>来自本机育儿记录：用角色扮演帮孩子熟悉入园情景</small></div>
        <div class="grid grid-2">${(D.roleplay || []).map(r => `<div class="card ${role["情景ID"] === r["情景ID"] ? "role-active" : ""}" data-role="${r["情景ID"]}" style="cursor:pointer">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px"><div style="font-weight:900">${esc(r["名称"])}</div><span class="chip star">★ ${r["星星"]}</span></div>
          <div style="font-size:12px;color:var(--ink-2);margin-top:6px">${esc(r["适合年龄"])} · ${esc(r["角色"])}</div>
          ${role["情景ID"] === r["情景ID"] ? `<div style="margin-top:10px;padding-top:10px;border-top:1px solid var(--line);font-size:13px;line-height:1.7">
            <div><b>孩子可以说：</b>${esc(r["台词引导"])}</div>
            <div style="margin-top:6px"><b>家长怎么做：</b>${esc(r["家长做法"])}</div>
            <button class="btn primary sm" style="margin-top:10px" data-role-done="${r["情景ID"]}">演完啦 +${r["星星"]}★</button></div>` : ""}
        </div>`).join("")}</div>`;
    } else {
      inner = `<div class="section-title">★ 星岛兑换路线图 <small>点小岛兑换亲子陪伴与体验</small></div>${starJourneyHtml()}
        <div class="section-title">兑换记录</div><div class="card">${history}</div>`;
    }
    return head("积分乐园", "130 个亲子玩法 · 62 关闯关地图", "只用加星不扣星；奖励以亲子陪伴、选择权和户外体验为主，不奖励额外屏幕时间") +
      tabsHtml([["map", "闯关与盲盒"], ["games", "130 个游戏库"], ["role", "幼儿园角色扮演"], ["shop", "兑换路线"]], "quest") + inner;
  }

  /* ---------- 家长中心 ---------- */
  let resFilter = "", resDir = "全部";
  function renderParent() {
    const s = state.settings;
    const c = child(), p = prog(), t = today();
    const stats = `<div class="card"><div class="task-top"><div class="kid-avatar" style="background:${c.color};width:44px;height:44px">${ICON[c.avatar] || ICON.dino}</div>
        <div><div class="task-title">${esc(c.name)} · ${c.age} 岁 · ${esc(c.title)}</div><div class="chip" style="margin-top:4px">${p.stars} ★ · 连续 ${p.streak || 0} 天</div></div></div>
        <div class="list-row" style="margin-top:10px"><div class="grow"><div class="t">今日完成 ${Object.keys(t.tasks || {}).length} 项</div><div class="d">识字 ${p.stats?.chars || 0} · 数学答对 ${p.stats?.mathOk || 0} · 英文答对 ${p.stats?.enOk || 0} · 共读 ${p.stats?.read || 0} 次</div></div></div>
        <div class="chip sage">徽章 ${(p.badges || []).length} / ${(D.badges || []).length} · 独立档案仅本浏览器保存</div></div>`;
    const dirs = ["全部", ...new Set((D.resources || []).map(r => r["目录"]))];
    const resources = (D.resources || []).filter(r =>
      (resDir === "全部" || r["目录"] === resDir) &&
      (!resFilter || (r["名称"] + r["路径"] + r["来源"]).toLowerCase().includes(resFilter.toLowerCase())));
    const plan = (D.games || []).slice(0, 7).map((g, i) => {
      const wk = "一二三四五六日"[i], ageCol = child().age >= 5 ? "5-6岁玩法" : child().age >= 4 ? "4-5岁玩法" : "3-4岁玩法";
      return `<div class="list-row"><span class="tag sage">周${wk}</span><div class="grow"><div class="t">${esc(g["名称"])} · ${esc(g["能力"])}</div>
        <div class="d">${esc(g[ageCol])}</div></div><span class="tag">${esc(g["时长"])}</span></div>`;
    }).join("");
    const curve = D.curve || [];
    const isGirl = c.track === "girl";
    const targetKey = isGirl ? "妹妹累计目标星" : "哥哥累计目标星";
    const themeKey = isGirl ? "妹妹主题" : "哥哥主题";
    const trackChart = `<div class="card chart-box"><div class="chart-title">${esc(c.name)}的 12 周专属成长曲线 <small>${isGirl ? "妹妹 · 小花园稳步路线" : "哥哥 · 探险队加速路线"}（不含另一个孩子的数据）</small></div>
        <div id="chartTrackCompare" class="chart-canvas" style="height:270px"></div></div>
      <div class="card" style="margin-top:12px"><div class="chart-title">${esc(c.name)}的每周主题与目标 <small>${esc(c.className)} · 另一方的主题不在这个学习台展示</small></div>
        <div style="overflow-x:auto"><table class="curve-table"><thead><tr><th>周次</th><th>${esc(c.name)}的每周主题</th><th>累计目标星</th></tr></thead>
        <tbody>${curve.map(r => `<tr><td>第 ${r["周次"]} 周</td><td>${esc(r[themeKey])}</td><td>${r[targetKey]}★</td></tr>`).join("")}</tbody></table></div></div>`;
    const chart = `<div class="card chart-box"><div class="chart-title">${esc(c.name)} 近 7 天星星曲线</div><div id="chartParentLine" class="chart-canvas"></div></div>
      <div class="card chart-box"><div class="chart-title">${esc(c.name)}的各模块互动占比</div><div id="chartParentPie" class="chart-canvas"></div></div>`;
    const rewards = `<div class="card"><div style="font-size:14px;font-weight:900;margin-bottom:8px">星星兑换奖励 <small style="color:var(--ink-2);font-weight:500">（当前 ${prog().stars} ★）</small></div>
      ${(D.levels || []).map(r => {
        const need = parseInt(r["所需星星"], 10);
        return `<div class="list-row reward-card"><div class="grow"><div class="t">${esc(r["奖励名称"])} <span class="chip star">★ ${need}</span></div><div class="d">${esc(r["说明"])} · ${esc(r["依据"])}</div></div>
          <button class="btn ${prog().stars >= need ? "warm" : ""} sm" data-redeem="${r["奖励ID"]}" ${prog().stars < need ? "disabled" : ""}>${prog().stars >= need ? "记录达成" : "还差 " + (need - prog().stars) + "★"}</button></div>`;
      }).join("")}
      <div style="margin-top:12px;padding-top:12px;border-top:1px solid var(--line);font-size:12px;color:var(--ink-2)">
        <b>星星只累计、不扣减</b>：记录达成不会减少星星；户外 1 小时、自由玩耍不被打断、帮家人做事、情绪说出来，都可按次加分。
        <div class="btn-row" style="margin-top:10px">
          <button class="btn sky sm" data-act="bonus" data-bonus="outdoor" data-label="户外运动" data-star="5">☀ 户外打卡 +5★</button>
          <button class="btn soft sm" data-act="bonus" data-bonus="play" data-label="自由玩耍" data-star="3">🧩 自由玩耍 +3★</button>
          <button class="btn warm sm" data-act="bonus" data-bonus="dad" data-label="爸爸陪伴" data-star="5">👨 爸爸陪伴 +5★</button>
        </div></div></div>`;
    return head("家长中心", `${esc(c.name)}的独立学习账与家长设置`, LOCAL_FILE
      ? "本页只显示当前孩子的进度与设置；本机打开时可直接读写本地数据层"
      : "本页只显示当前孩子的进度与设置；数据只保存在当前设备的浏览器里") +
      `<div class="section-title">${esc(c.name)}的学习账 <small>与另一个孩子完全分开，各存各的星星、徽章和成长记录</small></div><div class="grid grid-2">${stats}</div>
      <div class="section-title">${esc(c.name)}的定制学习曲线 <small>只跟随${esc(c.name)}自己的路线与进度，不在兄妹之间互相比星数</small></div>
      ${trackChart}
      <div class="section-title">成长周报与奖励</div><div class="grid grid-2">${chart}${rewards}</div>
      <div class="section-title">本周亲子游戏计划 <small>按当前孩子年龄自动显示对应难度</small></div><div class="card">${plan}</div>
      <div class="section-title">${esc(c.name)}的护眼与互动设置 <small>这些开关只作用于当前学习台，不影响另一个孩子</small></div>
      <div class="settings-grid">
        <div class="setting"><div><div class="t">单次用眼提醒</div><div class="d">建议 3–6 岁单次不超过 15 分钟</div></div>
          <select class="input" data-setting="eyeMinutes">${[10, 15].map(m => `<option value="${m}" ${Math.min(15, s.eyeMinutes) === m ? "selected" : ""}>${m} 分钟</option>`).join("")}</select></div>
        <div class="setting"><div><div class="t">每日屏幕目标</div><div class="d">卫健委科普：3–6 岁每日累计建议 ≤30 分钟</div></div>
          <select class="input" data-setting="dailyGoal">${[15, 20, 30].map(m => `<option value="${m}" ${Math.min(30, s.dailyGoal) === m ? "selected" : ""}>${m} 分钟</option>`).join("")}</select></div>
        <div class="setting"><div><div class="t">柔和提示音</div><div class="d">答对时的轻木琴音</div></div>
          <button class="btn ${s.sound ? "primary" : ""} sm" data-toggle="sound">${s.sound ? "已开启" : "已关闭"}</button></div>
        <div class="setting"><div><div class="t">语音朗读</div><div class="d">汉字、拼音、英文单词发音</div></div>
          <button class="btn ${s.voice ? "primary" : ""} sm" data-toggle="voice">${s.voice ? "已开启" : "已关闭"}</button></div>
      </div>
      <div class="section-title">家长育儿锦囊 <small>来自本机百度网盘同步育儿书与 /parenting-expert，云端可用</small></div>
      <div class="card">${(D.parentTips || []).map((x, i) => `<div class="list-row"><span class="tag sage">${i + 1}</span><div class="grow"><div class="d" style="font-size:13px;color:var(--ink)">${esc(x)}</div></div></div>`).join("")}
        <div style="font-size:12px;color:var(--ink-2);margin-top:10px">本机完整 4 本育儿书见 06_家长育儿书架\\（${LOCAL_FILE ? "可在下方资源库打开" : "需在本机打开工作台查看，云端仅放要点"}）</div></div>

      ${LOCAL_FILE ? `<div class="section-title">本地资源库 <small>共 ${(D.resources || []).length} 个文件，带来源与 SHA256 校验</small></div>
      <div class="card">
        <div class="resource-bar">
          <input class="input" id="resSearch" placeholder="搜文件名、来源…" value="${esc(resFilter)}" style="flex:1;min-width:180px">
          <select class="input" id="resDir">${dirs.map(d => `<option ${d === resDir ? "selected" : ""}>${esc(d)}</option>`).join("")}</select>
          <a class="btn sky sm" href="${localHref("README.md")}" target="_blank" rel="noopener">查看工作区说明</a>
        </div>
        ${resources.map(r => {
          const href = localHref(r["路径"]);
          return `<div class="resource-item"><div style="flex:1;min-width:220px">
            <div class="rn">${esc(r["名称"])}</div><div class="rm">${esc(r["路径"])} · ${r["大小KB"]} KB · ${esc(r["来源"])} · SHA256 ${(r["sha256"] || "").slice(0, 10)}…</div></div>
            ${href ? `<a class="btn sm" href="${href}" target="_blank" rel="noopener">打开</a>` : `<span class="chip">仅本机</span>`}</div>`;
        }).join("") || `<p style="color:var(--ink-2)">没有匹配文件</p>`}
      </div>` : `<div class="card" style="font-size:13px;color:var(--ink-2)">云端版不提供本机文件访问；资源索引与 SHA256 明细仅在本机打开 工作台\\index.html 时显示。</div>`}
      <div class="section-title">平板使用说明 <small>电脑桌面一键入口 · 同一 Wi-Fi 连本机 · 进度备份</small></div>
      <div class="card">
        <div class="list-row"><div class="grow"><div class="t">平板 / 手机上怎么用这个工作台</div><div class="d">双击桌面「芽芽学习工作台」即可打开；平板连同一 Wi-Fi 访问本机只读入口，进度保存在各设备浏览器本地，可导出 / 导入备份</div></div>
          ${localHref("平板使用说明.md") ? `<a class="btn sky sm" href="${localHref("平板使用说明.md")}" target="_blank" rel="noopener">打开使用说明</a>` : `<span class="chip">见 平板使用说明.md</span>`}</div>
        <div class="list-row"><div class="grow"><div class="t">家长手机 / 平板一键入口（局域网）</div><div class="d">在电脑双击工作区根目录的「启动平板服务.bat」，按窗口打印的地址在同一 Wi-Fi 下的平板浏览器打开</div></div>
          <span class="chip">启动平板服务.bat</span></div>
      </div>
      <div class="section-title">数据同步（给其他软件接入）</div>
      <div class="card">
        <div class="list-row"><div class="grow"><div class="t">导出${esc(c.name)}自己的进度到 JSON</div><div class="d">只导出当前学习台，文件名以 progress_${c.id}_${esc(c.name)}_ 开头，另一方数据不会混进来</div></div>
          <button class="btn primary sm" data-act="export">导出进度</button></div>
        <div class="list-row"><div class="grow"><div class="t">导入${esc(c.name)}的专属备份</div><div class="d">只接受与当前学习台匹配的备份；导入会覆盖${esc(c.name)}在本浏览器的记录，不影响另一个孩子</div></div>
          <button class="btn sm" data-act="import">导入进度</button></div>
        <div class="list-row"><div class="grow"><div class="t">修改内容后刷新工作台</div><div class="d">编辑 数据\\*.csv 后运行 python 工具\\build_data.py，自动生成 工作台\\data.js 与资源索引（脚本不会覆盖每个孩子的浏览器进度）</div></div>
          ${localHref("README.md") ? `<a class="btn sm" href="${localHref("README.md")}" target="_blank" rel="noopener">查看说明</a>` : `<span class="chip">仅本机</span>`}</div>
      </div>`;
  }

  function weekSeries() {
    const p = prog();
    return Array.from({ length: 7 }, (_, i) => {
      const k = dayOffset(i - 6), d = p.days[k] || {};
      return { date: k, label: "周" + "日一二三四五六"[new Date(k + "T00:00:00").getDay()], stars: d.stars || 0 };
    });
  }
  function renderHomeCharts() {
    const p = prog(), ws = weekSeries(), as = p.abilityStars || {};
    const curve = D.curve || [], isGirl = child().track === "girl";
    const colKey = isGirl ? "妹妹累计目标星" : "哥哥累计目标星";
    const themeKey = isGirl ? "妹妹主题" : "哥哥主题";
    const target = curve.map(r => +r[colKey]);
    const nowWeek = Math.max(0, Math.min(curve.length - 1, Math.max(0, Object.keys(p.days || {}).length - 1)));
    drawChart("chartCurve", {
      grid: { left: 42, right: 22, top: 26, bottom: 30 },
      tooltip: { trigger: "axis", formatter: ps => {
        const i = ps[0].dataIndex, r = curve[i]; if (!r) return "";
        return `第 ${r["周次"]} 周<br/>${r[themeKey]}<br/>定制目标 ${r[colKey]} ★`;
      } },
      xAxis: { type: "category", boundaryGap: false, data: curve.map(r => "第" + r["周次"] + "周"),
        axisLine: { lineStyle: { color: "#DDD5C2" } }, axisLabel: { color: "#6C7B6F", fontSize: 11 }, axisTick: { show: false } },
      yAxis: { type: "value", min: 0, splitLine: { lineStyle: { color: "#EDE7D8", type: "dashed" } }, axisLabel: { color: "#6C7B6F", fontSize: 11 } },
      series: [
        { name: "定制目标", type: "line", smooth: true, symbol: "circle", symbolSize: 7, data: target,
          lineStyle: { color: isGirl ? "#DDA094" : "#8EB7C4", width: 4 },
          itemStyle: { color: isGirl ? "#DDA094" : "#8EB7C4" },
          areaStyle: { color: { type: "linear", x: 0, y: 0, x2: 0, y2: 1,
            colorStops: [{ offset: 0, color: isGirl ? "rgba(221,160,148,.30)" : "rgba(142,183,196,.30)" }, { offset: 1, color: "rgba(246,242,231,.02)" }] } } },
        { name: "我的实际", type: "scatter", symbolSize: 18, data: [[nowWeek, p.stars]],
          itemStyle: { color: "#E9B87D", borderColor: "#C99655", borderWidth: 3 } },
      ],
    });
    const total = ws.reduce((a, x) => a + x.stars, 0);
    const cum = []; let acc = Math.max(0, p.stars - total);
    ws.forEach(x => { acc += x.stars; cum.push(acc); });
    drawChart("chartLine", {
      grid: { left: 28, right: 16, top: 24, bottom: 26 },
      tooltip: { trigger: "axis" },
      xAxis: { type: "category", data: ws.map(x => x.label), axisLine: { lineStyle: { color: "#DDD5C2" } }, axisLabel: { color: "#6C7B6F", fontSize: 12 }, axisTick: { show: false } },
      yAxis: { type: "value", min: 0, splitLine: { lineStyle: { color: "#EDE7D8", type: "dashed" } }, axisLabel: { color: "#6C7B6F", fontSize: 11 } },
      series: [{
        type: "line", smooth: true, symbol: "circle", symbolSize: 11, data: cum,
        lineStyle: { color: "#7E9E82", width: 4 }, itemStyle: { color: "#E9B87D", borderColor: "#C99655", borderWidth: 2 },
        areaStyle: { color: { type: "linear", x: 0, y: 0, x2: 0, y2: 1, colorStops: [{ offset: 0, color: "rgba(126,158,130,.35)" }, { offset: 1, color: "rgba(126,158,130,.02)" }] } },
      }],
    });
    drawChart("chartRadar", {
      tooltip: {},
      radar: { indicator: (D.abilities || []).map(a => ({ name: a.name, max: 30 })), radius: "62%", center: ["50%", "54%"],
        axisName: { color: "#34453B", fontSize: 12, fontWeight: 700 },
        splitArea: { areaStyle: { color: ["#FBF8F0", "#F3EFE3"] } }, splitLine: { lineStyle: { color: "#E2DBCA" } }, axisLine: { lineStyle: { color: "#E2DBCA" } } },
      series: [{ type: "radar", data: [{ value: (D.abilities || []).map(a => as[a.id] || 0),
        areaStyle: { color: "rgba(126,158,130,.35)" }, lineStyle: { color: "#7E9E82", width: 3 },
        itemStyle: { color: "#E9B87D" } }] }],
    });
    const tasks = activeTasks(), done = tasks.filter(tk => (today().tasks || {})[tk["任务ID"]]).length;
    drawChart("chartRing", {
      tooltip: { formatter: "{b}: {c}" },
      series: [{ type: "pie", radius: ["62%", "82%"], center: ["50%", "52%"], silent: true, startAngle: 90,
        label: { show: true, position: "center", formatter: `${done}\n/{a|项完成}`, rich: { a: { fontSize: 12, color: "#6C7B6F" } }, fontSize: 30, fontWeight: 900, color: "#34453B" },
        labelLine: { show: false },
        data: [{ value: Math.max(done, .01), name: "完成", itemStyle: { color: "#7E9E82" } },
               { value: Math.max(tasks.length - done, .01), name: "待完成", itemStyle: { color: "#E7E0D0" } }] }],
    });
  }
  function renderParentCharts() {
    const p = prog(), ws = weekSeries(), curve = D.curve || [], c = child(), isGirl = c.track === "girl";
    const targetKey = isGirl ? "妹妹累计目标星" : "哥哥累计目标星";
    const main = isGirl ? "#DDA094" : "#8EB7C4";
    const weekIdx = Math.max(0, Math.min(curve.length - 1, Object.keys(p.days || {}).length - 1));
    drawChart("chartTrackCompare", {
      grid: { left: 44, right: 26, top: 36, bottom: 30 },
      tooltip: { trigger: "axis" },
      legend: { top: 0, textStyle: { color: "#6C7B6F", fontSize: 12 } },
      xAxis: { type: "category", boundaryGap: false, data: curve.map(r => "第" + r["周次"] + "周"),
        axisLine: { lineStyle: { color: "#DDD5C2" } }, axisLabel: { color: "#6C7B6F", fontSize: 11 }, axisTick: { show: false } },
      yAxis: { type: "value", min: 0, splitLine: { lineStyle: { color: "#EDE7D8", type: "dashed" } }, axisLabel: { color: "#6C7B6F", fontSize: 11 } },
      series: [
        { name: `${c.name}·${isGirl ? "小花园" : "探险队"}目标`, type: "line", smooth: true, symbolSize: 7, data: curve.map(r => +r[targetKey]),
          lineStyle: { color: main, width: 4 }, itemStyle: { color: main } },
        { name: `${c.name}的实际进度`, type: "scatter", symbolSize: 16,
          data: [["第" + (weekIdx + 1) + "周", p.stars]],
          itemStyle: { color: "#E9B87D", borderColor: "#C99655", borderWidth: 3 } },
      ],
    });
    drawChart("chartParentLine", {
      grid: { left: 30, right: 18, top: 30, bottom: 28 },
      tooltip: { trigger: "axis" },
      xAxis: { type: "category", data: ws.map(x => x.label), axisLine: { lineStyle: { color: "#DDD5C2" } }, axisLabel: { color: "#6C7B6F", fontSize: 12 }, axisTick: { show: false } },
      yAxis: { type: "value", min: 0, splitLine: { lineStyle: { color: "#EDE7D8", type: "dashed" } }, axisLabel: { color: "#6C7B6F", fontSize: 11 } },
      series: [{ type: "line", smooth: true, symbolSize: 10, data: ws.map(x => x.stars),
        lineStyle: { color: main, width: 4 }, itemStyle: { color: "#E9B87D", borderColor: "#C99655", borderWidth: 2 },
        areaStyle: { color: { type: "linear", x: 0, y: 0, x2: 0, y2: 1, colorStops: [
          { offset: 0, color: isGirl ? "rgba(221,160,148,.35)" : "rgba(142,183,196,.35)" },
          { offset: 1, color: isGirl ? "rgba(221,160,148,.02)" : "rgba(142,183,196,.02)" }] } } }],
    });
    const st = p.stats || {}, parts = [
      ["识字", (st.chars || 0) + (st.charQuizOk || 0)], ["数学", st.mathOk || 0], ["英语", st.enOk || 0],
      ["游戏", (st.memWin || 0) + (st.roleplay || 0) + (st.bonus || 0)], ["共读", st.read || 0],
    ];
    drawChart("chartParentPie", {
      tooltip: { trigger: "item" }, legend: { bottom: 0, textStyle: { color: "#6C7B6F", fontSize: 11 } },
      series: [{ type: "pie", radius: ["42%", "68%"], center: ["50%", "44%"], avoidLabelOverlap: true,
        label: { show: false }, data: parts.map((x, i) => ({ value: Math.max(x[1], 1), name: x[0], itemStyle: { color: PALETTE[i] } })) }],
    });
  }

  /* ---------- 渲染入口 ---------- */
  function render() {
    refreshChrome();
    const v = $("#view");
    v.innerHTML = ({ home: renderHome, chars: renderChars, math: renderMath, english: renderEnglish,
      focus: renderFocus, books: renderBooks, quest: renderQuest, parent: renderParent })[view]();
    if (view === "home") renderHomeCharts();
    if (view === "parent") renderParentCharts();
    if (view === "focus" && tab.focus === "color") initColorCanvas();
    if (view === "focus" && window.FocusGames && ["seq", "beat"].includes(tab.focus)) FocusGames.autoPlay(tab.focus, focusCtx());
  }

  function toggleFull() {
    try {
      if (!document.fullscreenElement) document.documentElement.requestFullscreen?.();
      else document.exitFullscreen?.();
    } catch (e) { toast("当前浏览器不支持全屏"); }
  }

  /* ---------- 绘本阅读器（内嵌 WebP 页，平板/手机可直接翻页） ---------- */
  let readerBook = null, readerPage = 0, readerTouchX = null;
  function openReader(id) {
    readerBook = (D.books || []).find(b => b.id === id); if (!readerBook) return;
    readerPage = 0; renderReader(); document.body.style.overflow = "hidden";
    if ("speechSynthesis" in window) speechSynthesis.cancel();
  }
  function renderReader() {
    const b = readerBook, p = b.pages[readerPage], total = b.pages.length;
    const el = $("#reader"); el.hidden = false;
    el.innerHTML = `<div class="reader-head">
        <button class="btn sm" data-act="reader-close">← 返回书架</button>
        <div class="reader-title">${esc(b.title)} · ${readerPage + 1}/${total}</div>
        <div class="btn-row"><button class="btn sky sm" data-act="reader-say">${ICON.speaker} 朗读</button>
          <button class="icon-btn" data-act="reader-close" aria-label="关闭">${ICON.close}</button></div>
      </div>
      <div class="reader-body">
        <div class="reader-page" id="readerPage"><img src="${p.img}" alt="${esc(b.title)} 第${readerPage+1}页"></div>
        <div class="reader-caption">${esc(p.caption || "")}</div>
      </div>
      <div class="reader-foot">
        <button class="btn" data-act="reader-prev" ${readerPage === 0 ? "disabled" : ""}>← 上一页</button>
        <div class="reader-dots">${b.pages.map((_, i) => `<i class="${i === readerPage ? "on" : ""}"></i>`).join("")}</div>
        <button class="btn primary" data-act="reader-next" ${readerPage === total - 1 ? "disabled" : ""}>下一页 →</button>
        ${b.colorable ? `<button class="btn warm" data-act="open-color" data-src="${p.img}">涂一涂</button>` : ""}
        <button class="btn soft" data-act="read-check">✓ 共读打卡 +5★</button>
      </div>`;
    const pageEl = $("#readerPage");
    pageEl.addEventListener("touchstart", e => { readerTouchX = e.changedTouches[0].clientX; }, { passive: true });
    pageEl.addEventListener("touchend", e => {
      if (readerTouchX === null) return;
      const dx = e.changedTouches[0].clientX - readerTouchX; readerTouchX = null;
      if (dx < -45) readerGo(1); else if (dx > 45) readerGo(-1);
    }, { passive: true });
  }
  function readerGo(d) {
    if (!readerBook) return;
    const n = readerPage + d;
    if (n < 0 || n >= readerBook.pages.length) return;
    readerPage = n; renderReader();
    if (state.settings.voice && readerBook.pages[n].caption) speak(readerBook.pages[n].caption, "zh-CN");
  }
  function closeReader() { $("#reader").hidden = true; $("#reader").innerHTML = ""; readerBook = null; document.body.style.overflow = "";
    if ("speechSynthesis" in window) speechSynthesis.cancel(); }
  document.addEventListener("keydown", e => {
    if (!$("#poemOverlay").hidden) { if (e.key === "Escape") closePoem(); return; }
    if ($("#reader").hidden) return;
    if (e.key === "ArrowRight") readerGo(1);
    if (e.key === "ArrowLeft") readerGo(-1);
    if (e.key === "Escape") closeReader();
  });

  let colorSrc = null;
  function showGallery(id) {
    const g = (D.gallery || []).find(x => x["编号"] === id); if (!g) return;
    const el = $("#poemOverlay"); el.hidden = false; document.body.style.overflow = "hidden";
    el.innerHTML = `<div class="reader-head">
        <button class="btn sm" data-act="poem-close">← 返回素材库</button>
        <div class="reader-title">看图说话 · ${esc(g["名称"])}</div>
        <button class="icon-btn" data-act="poem-close" aria-label="关闭">${ICON.close}</button></div>
      <div class="poem-body">
        <div class="poem-visual" style="max-width:520px"><img src="${g["图片"]}" alt="${esc(g["名称"])}"></div>
        <div class="card" style="max-width:640px;width:100%;text-align:center">
          <div style="font-size:34px;font-weight:900">${esc(g["汉字"])} <span style="font-size:18px;color:var(--sage-dark)">${esc(g["拼音"])}</span></div>
          <div style="font-size:14px;line-height:1.9;color:var(--ink-2);margin:10px 0">
            <div>① ${esc(g["提问1"])}</div><div>② ${esc(g["提问2"])}</div></div>
          <div class="btn-row" style="justify-content:center">
            <button class="btn sky" data-act="speak" data-text="${esc(g["汉字"])}，${esc(g["名称"])}" data-lang="zh-CN">${ICON.speaker} 听读音</button>
            <button class="btn warm" data-act="gallery-done" data-gid="${g["编号"]}">✓ 说对了 +2★</button>
            <button class="btn soft" data-act="gallery-color" data-src="${g["图片"]}">给这张图涂色</button>
          </div></div></div>`;
  }
  function poemLines(text) {
    return String(text || "").split(/(?<=。|！|？)/).map(s => s.trim()).filter(Boolean);
  }
  let poemTimer = null;
  function showPoem(title) {
    const p = (D.poems || []).find(x => x["标题"] === title); if (!p) return;
    const lines = poemLines(p["内容"]);
    const el = $("#poemOverlay"); el.hidden = false; document.body.style.overflow = "hidden";
    el.innerHTML = `<div class="reader-head">
        <button class="btn sm" data-act="poem-close">← 返回</button>
        <div class="reader-title">${esc(p["标题"])} · ${esc(p["作者"] || "")}</div>
        <button class="icon-btn" data-act="poem-close" aria-label="关闭">${ICON.close}</button></div>
      <div class="poem-body">
        <div class="poem-visual">${p["配图"] ? `<img src="${p["配图"]}" alt="${esc(p["标题"])}意境图">` : ""}
          <div class="float-deco"><span style="left:12%;top:18%;animation-delay:0s">✿</span>
            <span style="left:78%;top:26%;animation-delay:1.2s">✦</span>
            <span style="left:60%;top:72%;animation-delay:2.4s">❀</span></div></div>
        <div class="card" style="max-width:720px;width:100%;text-align:center">
          <div class="poem-lines" id="poemLines">${lines.map((l, i) => `<div class="pl ${i === 0 ? "on" : ""}" data-pl="${i}">${esc(l)}</div>`).join("")}</div>
          <div style="font-size:13px;color:var(--ink-2);line-height:1.6;margin-top:6px">亲子玩法：${esc(p["亲子玩法"])}</div>
          <div class="btn-row" style="justify-content:center;margin-top:14px">
            <button class="btn primary" data-act="poem-play">${ICON.speaker} 逐句朗读</button>
            <button class="btn warm" data-act="read-check">✓ 今日共读打卡 +5★</button>
          </div></div></div>`;
    clearInterval(poemTimer);
  }
  function playPoem() {
    const els = $$("#poemLines .pl"), lines = els.map(e => e.textContent); clearInterval(poemTimer);
    if (!lines.length) return;
    let i = 0;
    const step = () => {
      els.forEach((e, k) => e.classList.toggle("on", k === i));
      if (state.settings.voice && "speechSynthesis" in window) speak(lines[i], "zh-CN");
      i++;
      if (i >= lines.length) { clearInterval(poemTimer); setTimeout(() => els.forEach(e => e.classList.remove("on")), 1400); }
    };
    step(); if (lines.length > 1) poemTimer = setInterval(step, 2200);
  }
  function closePoem() { clearInterval(poemTimer); $("#poemOverlay").hidden = true; $("#poemOverlay").innerHTML = "";
    document.body.style.overflow = ""; if ("speechSynthesis" in window) speechSynthesis.cancel(); }

  /* ---------- 护眼计时（墙钟锚点 + 自动执行，单次 15 分钟 / 每日 30 分钟上限） ---------- */
  function persistEye() {
    state.eye = { date: eye.date, activeSec: eye.activeSec, sessionSec: eye.sessionSec };
    save();
  }
  function eyeFlush() {
    if (!eye.anchor) return;
    const delta = Math.max(0, Math.min(300, Math.floor((Date.now() - eye.anchor) / 1000)));
    eye.anchor = 0;
    if (delta > 0) { eye.activeSec += delta; eye.sessionSec += delta; persistEye(); }
  }
  function eyeSync() {
    if (!state) return;
    if (eye.date !== dayKey()) {
      eye.date = dayKey(); eye.activeSec = 0; eye.sessionSec = 0; eye.hintShown = false;
      clearInterval(eye.restTimer); eye.restTimer = null; closeEyeRest();
      eye.anchor = document.hidden ? 0 : Date.now();
      persistEye(); updateEyeChrome(); return;
    }
    if (!document.hidden) { eyeFlush(); if (!eye.restActive) eye.anchor = Date.now(); }
    else eyeFlush();
    updateEyeChrome();
    checkEyeThresholds();
  }
  function updateEyeChrome() {
    if (!state) return;
    const el = $("#eyeTimerText"); if (el) el.textContent = fmtTime(Math.max(0, EYE_SESSION_MAX() - eye.sessionSec));
    const btn = $("#eyeTimerBtn"); if (btn) {
      btn.classList.toggle("running", !eye.restActive);
      btn.title = `护眼计时自动运行中：单次 ${Math.round(EYE_SESSION_MAX() / 60)} 分钟，今日已用 ${Math.floor(eye.activeSec / 60)} 分钟 / 上限 ${Math.round(EYE_DAILY_MAX() / 60)} 分钟`;
    }
  }
  function checkEyeThresholds() {
    if (eye.restActive) return;
    const left = EYE_SESSION_MAX() - eye.sessionSec;
    if (left <= 120 && left > 0 && !eye.hintShown) { eye.hintShown = true; showEyeHint(); }
    if (eye.sessionSec >= EYE_SESSION_MAX() || eye.activeSec >= EYE_DAILY_MAX()) {
      showEyeRest(eye.activeSec >= EYE_DAILY_MAX());
    }
  }
  function showEyeHint() {
    let bar = $("#eyeHint");
    if (!bar) { bar = document.createElement("div"); bar.id = "eyeHint"; bar.className = "eye-hint"; bar.setAttribute("aria-live", "polite"); document.body.appendChild(bar); }
    bar.textContent = "再玩一会儿，就要让眼睛休息啦～ 看看窗外的远处吧";
    bar.classList.add("show");
    clearTimeout(eye.hintTimer);
    eye.hintTimer = setTimeout(() => bar.classList.remove("show"), 5000);
  }
  function showEyeRest(dailyReached) {
    eye.restActive = true; eye.anchor = 0;
    clearInterval(eye.restTimer);
    document.body.classList.add("eye-resting");
    const box = $("#eyeRest"); box.hidden = false;
    const renderRest = n => {
      box.innerHTML = `<div class="eye-rest-body">
        <div class="eyebrow">护眼小卫士 · ${dailyReached ? "今日用眼已满" : "远眺休息"}</div>
        <h3>${dailyReached ? "今天的屏幕时间用满啦，和爸爸妈妈去玩吧" : "看看 6 米以外的远处，眨眨眼"}</h3>
        <p>${dailyReached ? "接下来的时间留给户外、绘本和亲子游戏～" : "让眼睛安静休息 20 秒，伸个小懒腰"}</p>
        <div class="count-big" id="restCount">${n}</div>
        <div class="btn-row" style="justify-content:center">
          ${dailyReached
            ? `<button class="btn primary" data-act="eye-rest-games">去玩亲子游戏</button>
               <button class="btn" data-act="eye-reset">家长重置今日计时</button>`
            : `<button class="btn primary" data-act="eye-rest-continue" ${n > 0 ? "disabled" : ""}>我休息好了，继续玩</button>`}
        </div></div>`;
    };
    let n = 20; renderRest(n);
    eye.restTimer = setInterval(() => {
      n--;
      if (n <= 0) { clearInterval(eye.restTimer); eye.restTimer = null; renderRest(0); return; }
      const el = $("#restCount"); if (el) el.textContent = n;
      if (n === 0) renderRest(0);
    }, 1000);
  }
  function closeEyeRest() {
    const box = $("#eyeRest"); if (box) { box.hidden = true; box.innerHTML = ""; }
    document.body.classList.remove("eye-resting");
  }
  function eyeContinue() {
    clearInterval(eye.restTimer); eye.restTimer = null;
    closeEyeRest(); eye.restActive = false; eye.sessionSec = 0; eye.hintShown = false;
    eye.anchor = document.hidden ? 0 : Date.now();
    persistEye(); updateEyeChrome();
  }
  function eyeReset() {
    if (!window.confirm("确定要重置今日护眼计时吗？请由家长操作。")) return;
    clearInterval(eye.restTimer); eye.restTimer = null;
    closeEyeRest(); eye.restActive = false; eye.activeSec = 0; eye.sessionSec = 0; eye.hintShown = false;
    eye.anchor = document.hidden ? 0 : Date.now();
    persistEye(); updateEyeChrome(); toast("今日护眼计时已重置");
  }
  document.addEventListener("visibilitychange", () => {
    if (!state) return;
    if (document.hidden) eyeFlush();
    else if (!eye.restActive) eye.anchor = Date.now();
  });
  window.addEventListener("blur", () => { if (state) eyeFlush(); });
  window.addEventListener("focus", () => { if (state && !eye.restActive && !document.hidden) eye.anchor = Date.now(); });
  eye.anchor = state && !document.hidden ? Date.now() : 0;
  if (state) setInterval(eyeSync, 1000);

  function openModal(html) {
    $("#overlay").innerHTML = `<div class="modal">${html}</div>`; $("#overlay").hidden = false;
  }
  function closeModal() { $("#overlay").hidden = true; $("#overlay").innerHTML = ""; }

  /* ---------- 事件 ---------- */
  document.addEventListener("click", e => {
    if (!state) return;
    const t = e.target.closest("button, a[data-act], [data-open-book], [data-gallery], [data-fg]");
    if (!t) return;
    if (t.dataset.view) { setView(t.dataset.view); return; }
    if (t.dataset.tab) { tab[t.dataset.tab] = t.dataset.val; render();
      if (t.dataset.tab === "chars" && t.dataset.val === "quiz") speak(`${quizChars.target["汉字"]}，${quizChars.target["组词"]}`, "zh-CN");
      if (t.dataset.tab === "english" && t.dataset.val === "quiz") speak(enQuiz.target["单词"], "en-US");
      return; }
    if (t.id === "mobileMenu") { $("#sidebar").classList.toggle("open"); return; }
    if (t.id === "eyeTimerBtn") {
      toast(`护眼自动计时中：本次还剩 ${Math.max(0, Math.ceil((EYE_SESSION_MAX() - eye.sessionSec) / 60))} 分钟，今日已用 ${Math.floor(eye.activeSec / 60)} / ${Math.round(EYE_DAILY_MAX() / 60)} 分钟`);
      return;
    }
    if (t.id === "soundBtn") { state.settings.sound = !state.settings.sound; save(); refreshChrome(); if (state.settings.sound) chime(); return; }
    if (t.id === "voiceBtn") { state.settings.voice = !state.settings.voice; save(); refreshChrome(); if (!state.settings.voice && "speechSynthesis" in window) speechSynthesis.cancel(); return; }
    if (t.id === "fullBtn") { toggleFull(); return; }
    handleAction(t);
  });

  function handleAction(t) {
    const a = t.dataset.act;
    if (a === "go-home") { goHome(); return; }
    if (a === "speak") { speak(t.dataset.text, t.dataset.lang || "zh-CN"); return; }
    if (a === "quick-start") { setView("chars"); return; }
    if (t.dataset.openBook) { openReader(t.dataset.openBook); return; }
    if (t.dataset.gallery) { showGallery(t.dataset.gallery); return; }
    if (a === "gallery-done") { closePoem(); award(2, "说得真清楚！", "识字"); return; }
    if (a === "gallery-color") { colorSrc = t.dataset.src; closePoem(); setView("focus"); tab.focus = "color"; render(); return; }
    if (t.dataset.poemShow) { bumpStat("poemRead"); showPoem(t.dataset.poemShow); return; }
    if (a === "poem-close") { closePoem(); return; }
    if (a === "poem-play") { playPoem(); return; }
    if (a === "reader-close") { closeReader(); return; }
    if (a === "reader-prev") { readerGo(-1); return; }
    if (a === "reader-next") { readerGo(1); return; }
    if (a === "reader-say") { if (readerBook) speak(readerBook.pages[readerPage].caption || readerBook.title, "zh-CN"); return; }
    if (a === "show-guide") { openModal(`<div class="eyebrow">共读三步法</div><h3>陪孩子读绘本</h3>
      <p><b>1 先看图</b>：不急着念字，问「你看到了什么」。<br><b>2 再念故事</b>：慢读，遇到重复句等孩子接话。<br><b>3 聊一句</b>：读完只问「最喜欢哪一页？」</p>
      <button class="btn primary" data-act="close-modal">知道啦</button>`); return; }
    if (t.dataset.pinyinGroup) { tab.pinyinGroup = t.dataset.pinyinGroup; render(); return; }
    if (t.dataset.color) { brushColor = t.dataset.color; $$(".swatch").forEach(s => s.classList.toggle("on", s === t)); return; }
    if (a === "color-clear") { redrawColorBase(); toast("画板已清空"); return; }
    if (a === "color-save") {
      const cv = $("#colorCanvas"); if (!cv) return;
      const link = document.createElement("a"); link.download = `芽芽涂色_${dayKey()}.png`; link.href = cv.toDataURL("image/png"); link.click();
      award(2, "作品保存啦！"); return;
    }
    if (a === "open-color") { setView("focus"); tab.focus = "color"; render(); return; }
    if (t.dataset.openTask) {
      const map = { "识字": "chars", "数学": "math", "英语": "english", "专注": "focus", "阅读": "books", "习惯": "home", "游戏": "quest" };
      setView(map[t.dataset.openTask] || "home"); return;
    }
    /* 识字 */
    if (a === "char-prev") { charIdx = (charIdx - 1 + charPool().length) % charPool().length; render(); return; }
    if (a === "char-next") { charIdx = (charIdx + 1) % charPool().length; render(); return; }
    if (a === "char-learn") {
      const c = t.dataset.char, d = today();
      if ((d.chars || []).includes(c)) { toast("这个字今天已经认过啦"); return; }
      d.chars = d.chars || []; d.chars.push(c);
      const p = prog(); p.learnedChars = p.learnedChars || []; if (!p.learnedChars.includes(c)) p.learnedChars.push(c);
      bumpStat("chars"); award(1, "又认识一个新字！", "识字"); render(); return;
    }
    if (a === "char-quiz-say") { speak(`${quizChars.target["汉字"]}，${quizChars.target["组词"]}`, "zh-CN"); return; }
    if (t.dataset.charAns) {
      const ok = t.dataset.charAns === t.dataset.target, f = $("#feedback");
      if (ok) { t.classList.add("ok"); f.textContent = `${pick(PRAISE)} 「${t.dataset.charAns}」`; bumpStat("charQuizOk"); award(1, "", "识字"); }
      else { t.classList.add("bad"); f.className = "feedback bad"; f.textContent = `再听一次试试～ 答案是「${t.dataset.target}」`; chime(false); }
      setTimeout(() => { newCharQuiz(); render(); }, ok ? 900 : 1700); return;
    }
    if (a === "pair-reset") { newCharPairs(); render(); return; }
    if (t.dataset.pair !== undefined) handleCharPair(+t.dataset.pair);
    /* 数学 */
    if (t.dataset.mathAns) {
      const q = mathQ, val = t.dataset.mathAns;
      const ok = ["clock", "money", "shape", "pattern"].includes(q.type) ? val === q.ans
        : q.type === "count" ? +val === q.n : q.type === "compare" ? val === q.sign : +val === q.ans;
      const f = $("#feedback");
      if (ok) { t.classList.add("ok"); f.textContent = pick(PRAISE); mathCorrect++; bumpStat("mathOk");
        if (mathCorrect % 3 === 0) award(2, "连续答对 3 题！", "数学");
        else { chime(true); save(); }
        setTimeout(() => { mathQ = newMathQ(mathMode); render(); }, 850);
      } else { t.classList.add("bad"); f.className = "feedback bad"; f.textContent = "差一点点，再试一次～"; chime(false);
        setTimeout(() => { mathQ = newMathQ(mathMode); render(); }, 1400); }
      return;
    }
    /* 英语 */
    if (a === "en-prev") { enIdx = (enIdx - 1 + enPool().length) % enPool().length; render(); return; }
    if (a === "en-next") { enIdx = (enIdx + 1) % enPool().length; render(); return; }
    if (a === "en-learn") {
      const w = t.dataset.word, d = today();
      if ((d.words || []).includes(w)) { toast("这个词今天已经读过啦"); return; }
      d.words = d.words || []; d.words.push(w);
      const p = prog(); p.learnedWords = p.learnedWords || []; if (!p.learnedWords.includes(w)) p.learnedWords.push(w);
      speak(w, "en-US"); award(1, "跟读真棒！", "英语"); render(); return;
    }
    if (a === "en-quiz-say") { speak(enQuiz.target["单词"], "en-US"); return; }
    if (t.dataset.enAns) {
      const ok = t.dataset.enAns === t.dataset.target, f = $("#feedback");
      if (ok) { t.classList.add("ok"); f.textContent = `${pick(PRAISE)} ${enQuiz.target["单词"]} = ${enQuiz.target["中文"]}`;
        speak(enQuiz.target["单词"], "en-US"); enOk++; bumpStat("enOk"); award(1, "", "英语");
        setTimeout(() => { newEnQuiz(); render(); }, 1100);
      } else { t.classList.add("bad"); f.className = "feedback bad"; f.textContent = "再听一遍，慢慢选～"; chime(false);
        setTimeout(() => { newEnQuiz(); render(); }, 1600); }
      return;
    }
    if (t.dataset.letter) { letterSel = (D.letters || []).find(x => x["字母"] === t.dataset.letter); speak(`${letterSel["字母"]}, ${letterSel["例词"].split(" ")[0]}`, "en-US"); render(); return; }
    if (a === "cvc-prev" || a === "cvc-next") { tab.cvcIdx = ((tab.cvcIdx || 0) + (a === "cvc-next" ? 1 : -1) + (D.cvc || []).length) % (D.cvc || []).length; render(); return; }
    if (a === "cvc-say") { const w = (D.cvc || [])[tab.cvcIdx || 0]; if (w) speak(w["拆音"].split("-").join(", ") + ", " + w["单词"], "en-US"); return; }
    /* 专注 */
    if (window.FocusGames && FocusGames.handle(t, a, focusCtx())) return;
    if (a === "mem-reset") { newMemory(); render(); return; }
    if (t.dataset.mem !== undefined) handleMemoryFlip(+t.dataset.mem);
    if (a === "schulte-reset") { newSchulte(); render(); return; }
    if (t.dataset.schulte) {
      const n = +t.dataset.schulte;
      if (n !== schulteNext) { toast(`请按顺序点 ${schulteNext}`); chime(false); return; }
      schulteNext++; chime(true);
      if (schulteNext > schulteN * schulteN) { bumpStat("schulteWin"); recordTask("T05", 4); }
      render(); return;
    }
    if (t.dataset.emotion) { emotionSel = (D.emotions || []).find(x => x["名称"] === t.dataset.emotion); render(); return; }
    if (a === "breath") { showBreath(); return; }
    /* 阅读 */
    if (a === "read-check") { bumpStat("read"); recordTask("T06", 5); award(0, "", "阅读"); return; }
    /* 家长 */
    if (t.dataset.setting) {
      state.settings[t.dataset.setting] = +t.value;
      if (t.dataset.setting === "eyeMinutes") state.settings.eyeMinutes = Math.min(15, state.settings.eyeMinutes);
      if (t.dataset.setting === "dailyGoal") state.settings.dailyGoal = Math.min(30, state.settings.dailyGoal);
      save(); refreshChrome(); updateEyeChrome(); checkEyeThresholds(); toast("设置已保存"); return;
    }
    if (t.dataset.toggle) { state.settings[t.dataset.toggle] = !state.settings[t.dataset.toggle]; save(); refreshChrome(); return; }
    if (t.dataset.redeem) {
      const r = (D.levels || []).find(x => x["奖励ID"] === t.dataset.redeem) || (D.rewards || []).find(x => x["奖励ID"] === t.dataset.redeem);
      if (!r) return;
      const need = parseInt(r?.["所需星星"], 10) || 0, name = r?.["奖励名称"] || r?.["名称"];
      const p = prog(); if (p.stars < need) { toast("星星还不够哦"); return; }
      /* P0：星星只累计不扣减，记录一次「已解锁/达成」而不消费星星 */
      p.redeemed = p.redeemed || []; p.redeemed.push({ id: r["奖励ID"], name, at: dayKey(), starsAt: p.stars });
      save(); refreshChrome(); render(); chime(true); toast(`已记录达成「${name}」，星星不会减少`); return;
    }
    if (a === "bonus") {
      const d = today(), key = "bonus_" + t.dataset.bonus;
      if ((d.tasks || {})[key]) { toast("今天这项已经打过卡啦"); return; }
      d.tasks[key] = true; bumpStat("bonus"); award(+t.dataset.star || 3, `${t.dataset.label}打卡！`, "习惯"); render(); return;
    }
    if (a === "box-draw") { drawBlindBox(); return; }
    if (a === "box-done") {
      if (!boxResult) return;
      const p = prog(); p.blindboxDone = p.blindboxDone || [];
      p.blindboxDone.push({ name: boxResult["名称"], at: dayKey() });
      award(+boxResult["星星"] || 3, "亲子挑战完成！", "游戏");
      boxResult = null; render(); return;
    }
    if (t.dataset.gameCat) { gameCat = t.dataset.gameCat; render(); return; }
    if (t.dataset.gameDone) {
      const g = (D.gameLibrary || []).find(x => x["编号"] === t.dataset.gameDone);
      const d = today(); d.games = d.games || [];
      if (d.games.includes(g["编号"])) { toast("今天已经玩过这个啦"); return; }
      d.games.push(g["编号"]); bumpStat("gameLib"); award(+g["星星"] || 3, `${g["名称"]}完成！`, "游戏"); render(); return;
    }
    if (t.dataset.stageGo) { setView(t.dataset.stageGo); return; }
    if (t.dataset.role) { roleSel = (D.roleplay || []).find(x => x["情景ID"] === t.dataset.role); render(); return; }
    if (t.dataset.roleDone) {
      const r = (D.roleplay || []).find(x => x["情景ID"] === t.dataset.roleDone);
      bumpStat("roleplay"); award(+r["星星"] || 3, "角色扮演完成！", "游戏"); return;
    }
    if (a === "export") { exportProgress(); return; }
    if (a === "import") { $("#importFile").click(); return; }
    if (a === "eye-rest-continue") { eyeContinue(); refreshChrome(); return; }
    if (a === "eye-rest-games") { eyeReset(); if (!eye.restActive) setView("quest"); return; }
    if (a === "eye-reset") { eyeReset(); refreshChrome(); return; }
    if (a === "close-modal") { closeModal(); return; }
    if (a === "breath-toggle") {
      const orb = $("#breathOrb"), lab = $("#breathLabel");
      if (orb.classList.contains("in")) { orb.classList.remove("in"); orb.classList.add("out"); lab.textContent = "慢慢呼气"; }
      else { orb.classList.remove("out"); orb.classList.add("in"); lab.textContent = "慢慢吸气"; }
      return;
    }
  }

  function handleCharPair(i) {
    if (pairLock || pairMatched.includes(pairCards[i].pair) || pairOpen.includes(i)) return;
    pairOpen.push(i); chime(true);
    if (pairOpen.length === 2) {
      pairMoves++;
      const [a, b] = pairOpen;
      if (pairCards[a].pair === pairCards[b].pair) {
        pairMatched.push(pairCards[a].pair); pairOpen = [];
        if (pairMatched.length >= 3) { bumpStat("charPairWin"); award(4, "配对全部完成！"); }
        render(); return;
      }
      pairLock = true; render();
      setTimeout(() => { pairOpen = []; pairLock = false; render(); }, 750); return;
    }
    render();
  }
  function handleMemoryFlip(i) {
    if (memLock || memMatched.includes(memCards[i].key) || memOpen.includes(i)) return;
    memOpen.push(i); chime(true);
    if (memOpen.length === 2) {
      memMoves++;
      const [a, b] = memOpen;
      if (memCards[a].key === memCards[b].key) {
        memMatched.push(memCards[a].key); memOpen = [];
        if (memMatched.length >= memTarget()) { bumpStat("memWin"); recordTask("T04", 4); }
        render(); return;
      }
      memLock = true; render();
      setTimeout(() => { memOpen = []; memLock = false; render(); }, 800); return;
    }
    render();
  }
  function showBreath() {
    openModal(`<div class="eyebrow">情绪小站</div><h3>吹泡泡深呼吸</h3>
      <p>跟着圆圈：吸气 4 秒、呼气 4 秒，做 3 轮心情就慢慢平复啦</p>
      <div class="breath-orb in" id="breathOrb"><span id="breathLabel">慢慢吸气</span></div>
      <div class="btn-row" style="justify-content:center"><button class="btn primary" data-act="breath-toggle">吸气 / 呼气</button>
        <button class="btn" data-act="close-modal">完成</button></div>`);
    let phase = false;
    clearInterval(window.__breathIv);
    window.__breathIv = setInterval(() => { if ($("#overlay").hidden) { clearInterval(window.__breathIv); return; }
      phase = !phase; const orb = $("#breathOrb"); if (!orb) return;
      orb.classList.toggle("in", phase); orb.classList.toggle("out", !phase);
      $("#breathLabel").textContent = phase ? "慢慢吸气" : "慢慢呼气";
    }, 4000);
  }
  /* ---------- 首页选择与路由 ---------- */
  function enterChild(id) {
    if (!CHILD_IDS.includes(id)) return;
    try { sessionStorage.setItem("kid_workbench_last_pick", id); } catch (e) { /* 忽略隐私模式存储限制 */ }
    const u = new URL(location.href);
    u.search = "?child=" + id; u.hash = "";
    location.assign(u.href);
  }
  function goHome() {
    try { save(); } catch (e) { /* 已尽力保存 */ }
    const u = new URL(location.href);
    u.search = ""; u.hash = "";
    location.assign(u.href);
  }
  function initLauncher() {
    const gate = $("#launchGate");
    document.body.classList.remove("gate-intro");
    if (!gate) { document.body.classList.remove("choosing"); return; }
    document.body.classList.add("choosing");
    gate.hidden = false;
    const choices = $("#gateChoices");
    const picks = Array.from(gate.querySelectorAll("[data-pick-child]"));
    const reduce = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    let timer = null;
    const reveal = () => {
      clearTimeout(timer); timer = null;
      gate.classList.add("ready");
      if (choices) choices.removeAttribute("inert");
      picks.forEach(b => { b.disabled = false; });
      const skip = $("#gateSkip"); if (skip) skip.hidden = true;
      if (!reduce && picks[0]) { try { picks[0].focus({ preventScroll: true }); } catch (e) { picks[0].focus(); } }
    };
    requestAnimationFrame(() => requestAnimationFrame(() => gate.classList.add("show")));
    if (reduce) reveal(); else timer = setTimeout(reveal, 3000);
    gate.addEventListener("click", e => {
      if (e.target.closest("#gateSkip")) { e.preventDefault(); reveal(); return; }
      const pick = e.target.closest("[data-pick-child]");
      if (!pick || !gate.classList.contains("ready")) return;
      enterChild(pick.dataset.pickChild);
    });
  }
  function registerOffline() {
    if (!("serviceWorker" in navigator) || !/^https?:$/.test(location.protocol)) return;
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("./sw.js").catch(err => console.warn("离线缓存暂不可用，不影响在线使用", err));
    });
  }

  function exportProgress() {
    if (!state) return;
    const c = child();
    const payload = { schema: "kid-workbench-progress/1.0", scope: "single-child", exported: new Date().toISOString(), childId: c.id, childName: c.name, state: JSON.parse(JSON.stringify(state)) };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob);
    a.download = `progress_${c.id}_${c.name}_${dayKey()}.json`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    toast(`已导出${c.name}自己的进度，可放到 数据\\ 备份`);
  }

  /* 搜索与导入的事件委托 */
  document.addEventListener("input", e => {
    if (!state) return;
    if (e.target.id === "resSearch") { resFilter = e.target.value; const pos = e.target.selectionStart; render(); const el = $("#resSearch"); if (el) { el.focus(); el.setSelectionRange(pos, pos); } }
  });
  document.addEventListener("change", e => {
    if (!state) return;
    if (e.target.id === "resDir") { resDir = e.target.value; render(); return; }
    if (e.target.id === "importFile" && e.target.files[0]) {
      const f = e.target.files[0], r = new FileReader();
      r.onload = () => {
        try {
          const j = JSON.parse(r.result), s = j && j.state ? j.state : j;
          const cid = state.activeChildId, me = child();
          if (!s || !Array.isArray(s.children) || !s.progress || typeof s.progress !== "object") throw new Error("format");
          if (j && j.childId && j.childId !== cid) throw new Error("sibling");
          const importedProfile = s.children.find(c => c && c.id === cid), importedProg = s.progress[cid];
          if (!importedProfile || !importedProg || typeof importedProg !== "object") throw new Error(j && j.childId ? "incomplete" : "sibling");
          const next = normalizeWorkspace({ version: s.version || 3, children: [importedProfile], progress: { [cid]: importedProg }, settings: s.settings || {} }, cid);
          if (j && j.scope === "single-child" && s.eye && typeof s.eye === "object") next.eye = { ...s.eye };
          state = next; save(); render(); toast(`已导入${me.name}自己的进度`);
        } catch (err) {
          console.warn("导入失败", err);
          toast("导入失败：" + (err.message === "sibling" ? "这是另一个小朋友的备份，请先返回首页切到对应学习台" : err.message === "incomplete" ? "这份备份缺少当前小朋友的进度记录" : "文件格式不对，不是有效的进度备份"));
        } finally { e.target.value = ""; }
      }; r.readAsText(f, "utf-8");
    }
  });
  const fileInput = document.createElement("input");
  fileInput.type = "file"; fileInput.id = "importFile"; fileInput.accept = "application/json"; fileInput.hidden = true;
  document.body.appendChild(fileInput);

  registerOffline();
  if (ROUTE_CHILD && state) render();
  else initLauncher();
})();
