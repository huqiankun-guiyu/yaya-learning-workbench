/* 专注力小屋 · 扩展游戏（视觉辨别 / 搜寻 / 迷宫 / 序列 / 分类 / 连线 / 节奏） */
(function () {
  "use strict";
  const PRAISE = ["真棒！", "眼睛真尖！", "太厉害啦！", "答对咯！", "小脑袋转得快！"];
  const FOCUS_KEYS = ["圆形", "方形", "三角形", "星形", "爱心", "月亮"];
  const S = {};
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const shuffle = a => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
  const lvl = ctx => ctx.child().track === "girl" ? 0 : (ctx.child().age >= 5 ? 2 : 1);
  const winTag = ctx => ctx.child().track === "girl" ? "花园" : "探险";
  const STAR = '<svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor"><path d="m12 2 3.1 6.3 7 1-5 4.9 1.2 6.9L12 17.8 5.7 21.1l1.2-6.9-5-4.9 7-1L12 2Z"/></svg>';
  const FOOT = '<svg viewBox="0 0 24 24" width="26" height="26" fill="currentColor"><ellipse cx="9" cy="15" rx="4.5" ry="6.5" transform="rotate(-15 9 15)"/><circle cx="16" cy="7" r="2.6"/><circle cx="19" cy="10" r="2"/><circle cx="19" cy="14" r="1.7"/></svg>';
  const HAND = '<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 13V6a1.5 1.5 0 0 1 3 0v5M10 11V4a1.5 1.5 0 0 1 3 0v7M13 11V5.5a1.5 1.5 0 0 1 3 0V12M16 10a1.5 1.5 0 0 1 3 0v4c0 4-2.5 7-6.5 7H10c-3 0-5-2-5-5v-2a1.5 1.5 0 0 1 3 0"/></svg>';

  const ICONS = {
    memory: '<svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="2.4"><rect x="5" y="6" width="13" height="13" rx="3"/><rect x="22" y="6" width="13" height="13" rx="3"/><rect x="5" y="22" width="13" height="13" rx="3"/><rect x="22" y="22" width="13" height="13" rx="3"/></svg>',
    schulte: '<svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="2.2"><rect x="5" y="5" width="30" height="30" rx="5"/><path d="M15 5v30M25 5v30M5 15h30M5 25h30"/></svg>',
    odd: '<svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="2.4"><circle cx="12" cy="12" r="5"/><circle cx="28" cy="12" r="5"/><circle cx="12" cy="28" r="5"/><path d="M23 23h10v10H23z"/></svg>',
    find: '<svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="2.4"><circle cx="17" cy="17" r="10"/><path d="M25 25l10 10"/><path d="m14 17 2.5 2.5L21 14" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    maze: '<svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M5 5h20v10H15v10h20M5 35h10V15M25 25v10"/></svg>',
    seq: '<svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="2.4"><circle cx="10" cy="20" r="5"/><circle cx="20" cy="20" r="5"/><circle cx="30" cy="20" r="5"/><path d="M10 8v4M20 8v4M30 8v4" stroke-linecap="round"/></svg>',
    sort: '<svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"><path d="M5 12h30l-3 20H8L5 12Z"/><circle cx="15" cy="7" r="3"/><path d="M26 4h4v6h-4z"/></svg>',
    dot: '<svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M8 32V18L20 7l12 11v14H8Z"/><circle cx="8" cy="18" r="2.5" fill="currentColor"/><circle cx="20" cy="7" r="2.5" fill="currentColor"/><circle cx="32" cy="18" r="2.5" fill="currentColor"/></svg>',
    beat: '<svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M5 20h5l4-10 6 20 5-14 4 8h6"/></svg>',
    emotion: '<svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="2.4"><circle cx="20" cy="20" r="15"/><path d="M14 17h1M25 17h1M14 25c3 3 9 3 12 0" stroke-linecap="round"/></svg>',
    color: '<svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M20 5C11 16 8 22 8 27a12 12 0 0 0 24 0c0-5-3-11-12-22Z"/><path d="M14 28a6 6 0 0 0 6 6"/></svg>',
  };

  function state(id, ctx, init) {
    const key = ctx.child().id;
    if (!S[id] || S[id]._child !== key) S[id] = Object.assign({ _child: key }, init());
    return S[id];
  }
  function reset(id, ctx) { delete S[id]; return state(id, ctx, INITS[id]); }

  /* ---------- 1. 找不同 ---------- */
  function makeOdd(n, keys = FOCUS_KEYS) {
    const base = pick(keys), other = pick(keys.filter(k => k !== base));
    const ans = Math.floor(Math.random() * n * n);
    return { n, base, other, ans, cells: Array.from({ length: n * n }, (_, i) => i === ans ? other : base), hitIdx: -1, wrongIdx: -1, msg: "" };
  }
  const INITS = {
    odd: () => Object.assign({ round: 0, rounds: lvlPeek() >= 2 ? 4 : 3, done: false }, makeOdd(lvlPeek() >= 2 ? 5 : lvlPeek() >= 1 ? 4 : 3)),
    find: () => Object.assign({ done: false, found: [], msg: "" }, makeFind()),
    maze: () => Object.assign({ done: false, steps: 0, msg: "", path: [[0, 0]], pos: [0, 0] }, makeMaze()),
    seq: () => { const len = lvlPeek() >= 1 ? 3 : 2; return { len, seq: Array.from({ length: len }, () => Math.floor(Math.random() * 4)), input: 0, playing: false, round: 0, rounds: 3, done: false, msg: "仔细看彩色格子亮起的顺序", token: 0 }; },
    sort: () => Object.assign({ selected: null, placed: [], done: false, msg: "先点一个图形，再送它进对应的篮子" }, makeSort()),
    dot: () => ({ pi: Math.floor(Math.random() * DOT_PATTERNS.length), step: 1, done: false, msg: "按数字 1 开始，一个一个连起来" }),
    beat: () => { const len = lvlPeek() >= 1 ? 3 : 2; return { len, seq: Array.from({ length: len }, () => Math.floor(Math.random() * 2)), input: 0, playing: false, round: 0, rounds: 3, done: false, msg: "听一遍小手和小脚的节奏", token: 0 }; },
  };
  let _lvl = 0;
  const lvlPeek = () => _lvl;
  function initFor(ctx) { _lvl = lvl(ctx); }

  /* ---------- 2. 视觉搜寻 ---------- */
  function makeFind() {
    const n = _lvl >= 2 ? 5 : _lvl >= 1 ? 4 : 3, count = _lvl >= 2 ? 6 : _lvl >= 1 ? 5 : 3, keys = FOCUS_KEYS;
    const target = pick(keys), others = keys.filter(k => k !== target);
    const cells = shuffle([...Array(count).fill(target), ...Array.from({ length: n * n - count }, () => pick(others))]);
    return { n, count, target, cells };
  }

  /* ---------- 3. 小路迷宫 ---------- */
  function makeMaze() {
    const n = _lvl >= 1 ? 7 : 5;
    const walls = Array.from({ length: n * n }, () => ({ t: true, r: true, b: true, l: true }));
    const seen = new Array(n * n).fill(false), stack = [0]; seen[0] = true;
    while (stack.length) {
      const cur = stack[stack.length - 1], r = Math.floor(cur / n), c = cur % n;
      const nb = [];
      if (r > 0 && !seen[cur - n]) nb.push([cur - n, "t", "b"]);
      if (c < n - 1 && !seen[cur + 1]) nb.push([cur + 1, "r", "l"]);
      if (r < n - 1 && !seen[cur + n]) nb.push([cur + n, "b", "t"]);
      if (c > 0 && !seen[cur - 1]) nb.push([cur - 1, "l", "r"]);
      if (!nb.length) { stack.pop(); continue; }
      const [next, d1, d2] = pick(nb);
      walls[cur][d1] = false; walls[next][d2] = false;
      seen[next] = true; stack.push(next);
    }
    return { n, walls };
  }

  /* ---------- 4. 分类小管家 ---------- */
  function makeSort() {
    const pair = shuffle(FOCUS_KEYS).slice(0, 2);
    const each = _lvl >= 1 ? 4 : 3;
    const items = shuffle([...Array(each).fill(pair[0]), ...Array(each).fill(pair[1])]).map((k, i) => ({ id: i, key: k }));
    return { pair, items };
  }

  /* ---------- 6. 点点连线 ---------- */
  const DOT_PATTERNS = [
    { name: "小房子", fill: "#E9B87D", pts: [[60, 155], [60, 90], [150, 28], [240, 90], [240, 155], [60, 155]] },
    { name: "大气球", fill: "#DDA094", pts: [[150, 25], [210, 70], [210, 135], [150, 185], [90, 135], [90, 70]] },
    { name: "小星星", fill: "#F2DFA6", pts: [[150, 22], [178, 92], [250, 118], [178, 145], [150, 215], [122, 145], [50, 118], [122, 92]] },
    { name: "小鱼儿", fill: "#8EB7C4", pts: [[35, 120], [105, 60], [215, 60], [268, 120], [215, 180], [105, 180]] },
  ];

  /* ---------- 渲染 ---------- */
  function render(id, ctx) {
    initFor(ctx);
    const E = ctx.esc, SHAPES = ctx.SHAPES;
    if (id === "odd") {
      const s = state(id, ctx, INITS.odd);
      return `<div class="stage"><div class="stage-head"><span class="chip sage">找不同 · 第 ${s.round + 1}/${s.rounds} 关</span>
          <button class="btn sm" data-act="fg-reset" data-game="odd">重新开始</button></div>
        <p class="fg-tip">一堆图形里，只有一个和别的不一样，点出它来！</p>
        <div class="fg-grid" style="grid-template-columns:repeat(${s.n},minmax(0,1fr))">
          ${s.cells.map((k, i) => `<button class="fg-cell ${s.hitIdx === i ? "ok" : ""} ${s.wrongIdx === i ? "bad" : ""}" data-fg="odd" data-i="${i}" ${s.done ? "disabled" : ""}>${SHAPES[k]}</button>`).join("")}
        </div><div class="feedback" id="feedback">${E(s.msg)}</div></div>`;
    }
    if (id === "find") {
      const s = state(id, ctx, INITS.find);
      return `<div class="stage"><div class="stage-head"><span class="chip sage">视觉搜寻 · 找到 ${s.found.length}/${s.count} 个</span>
          <button class="btn sm" data-act="fg-reset" data-game="find">换一题</button></div>
        <div class="fg-target">${SHAPES[s.target]} <span>把这些找出来</span></div>
        <div class="fg-grid" style="grid-template-columns:repeat(${s.n},minmax(0,1fr))">
          ${s.cells.map((k, i) => `<button class="fg-cell ${s.found.includes(i) ? "ok" : ""}" data-fg="find" data-i="${i}" ${s.found.includes(i) || s.done ? "disabled" : ""}>${SHAPES[k]}${s.found.includes(i) ? '<span class="fg-check">✓</span>' : ""}</button>`).join("")}
        </div><div class="feedback" id="feedback">${E(s.msg)}</div></div>`;
    }
    if (id === "maze") {
      const s = state(id, ctx, INITS.maze), n = s.n, B = "#34453B", T = "transparent";
      return `<div class="stage"><div class="stage-head"><span class="chip sage">小路迷宫 · ${n}×${n} · 走了 ${s.steps} 步</span>
          <button class="btn sm" data-act="fg-reset" data-game="maze">换一座迷宫</button></div>
        <p class="fg-tip">点相邻的小格子，沿着没有墙的小路走到星星那里</p>
        <div class="fg-maze" style="grid-template-columns:repeat(${n},minmax(0,1fr))">
          ${s.walls.map((w, i) => {
            const r = Math.floor(i / n), c = i % n, isPos = s.pos[0] === r && s.pos[1] === c, isEnd = r === n - 1 && c === n - 1;
            const passed = s.path.some(([pr, pc]) => pr === r && pc === c);
            return `<button class="fg-maze-cell ${isPos ? "here" : ""} ${isEnd ? "end" : ""} ${passed && !isPos ? "passed" : ""}"
              data-fg="maze" data-r="${r}" data-c="${c}"
              style="border-top:3px solid ${w.t ? B : T};border-right:3px solid ${w.r ? B : T};border-bottom:3px solid ${w.b ? B : T};border-left:3px solid ${w.l ? B : T}">${isPos ? STAR : isEnd ? '<span class="fg-end-star">' + STAR + '</span>' : ""}</button>`;
          }).join("")}
        </div><div class="feedback" id="feedback">${E(s.msg)}</div></div>`;
    }
    if (id === "seq") {
      const s = state(id, ctx, INITS.seq);
      const toneColors = ["#E9B87D", "#8EB7C4", "#A8C4A4", "#DDA094"];
      const toneIcons = [SHAPES["圆形"], SHAPES["方形"], SHAPES["三角形"], SHAPES["星形"]];
      return `<div class="stage"><div class="stage-head"><span class="chip sage">记忆小序列 · 第 ${s.round + 1}/${s.rounds} 轮 · 亮 ${s.len} 格</span>
          <div class="btn-row"><button class="btn sm" data-act="fg-play" data-game="seq">再看一遍</button><button class="btn sm" data-act="fg-reset" data-game="seq">重新开始</button></div></div>
        <p class="fg-tip">${s.playing ? "仔细看，记住亮起的顺序……" : "按刚才亮起的顺序，一个一个点回来"}</p>
        <div class="fg-seq" id="fgSeq">${toneColors.map((c, i) =>
          `<button class="fg-seq-cell" data-fg="seq" data-seq-i="${i}" ${s.playing || s.done ? "disabled" : ""} style="--cell:${c}">${toneIcons[i]}</button>`).join("")}</div>
        <div class="feedback" id="feedback">${E(s.msg)}</div></div>`;
    }
    if (id === "sort") {
      const s = state(id, ctx, INITS.sort), remain = s.items.filter(x => !s.placed.includes(x.id));
      return `<div class="stage"><div class="stage-head"><span class="chip sage">分类小管家 · 已送 ${s.placed.length}/${s.items.length} 个</span>
          <button class="btn sm" data-act="fg-reset" data-game="sort">换一批</button></div>
        <p class="fg-tip">先点一个图形，再点下面对应的形状小篮子</p>
        <div class="fg-grid fg-sort-items" style="grid-template-columns:repeat(${_lvl ? 4 : 3},minmax(0,1fr))">
          ${remain.map(x => `<button class="fg-cell ${s.selected === x.id ? "sel" : ""}" data-fg="sort" data-i="${x.id}">${SHAPES[x.key]}</button>`).join("")}
        </div>
        <div class="fg-baskets">${s.pair.map(k => `<button class="fg-basket" data-fg="sort" data-k="${E(k)}">${SHAPES[k]}<span>${E(k)}家</span></button>`).join("")}</div>
        <div class="feedback" id="feedback">${E(s.msg)}</div></div>`;
    }
    if (id === "dot") {
      const s = state(id, ctx, INITS.dot), p = DOT_PATTERNS[s.pi], pts = p.pts, N = pts.length;
      const segs = [];
      for (let i = 1; i < s.step - 1; i++) segs.push([pts[i - 1], pts[i]]);
      if (s.step > N) segs.push([pts[N - 1], pts[0]]);
      return `<div class="stage"><div class="stage-head"><span class="chip sage">点点连线 · 连出「${p.name}」</span>
          <button class="btn sm" data-act="fg-reset" data-game="dot">换一幅图</button></div>
        <p class="fg-tip">从数字 1 开始按顺序点，看看会连出什么？</p>
        <div class="fg-dot-wrap"><svg viewBox="0 0 300 240" class="fg-dot-svg">
          ${s.done ? `<polygon points="${pts.map(q => q.join(",")).join(" ")}" fill="${p.fill}" opacity=".45"/>` : ""}
          ${segs.map(([a, b]) => `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="#7E9E82" stroke-width="5" stroke-linecap="round"/>`).join("")}
          ${pts.map((q, i) => `<g data-fg="dot" data-i="${i + 1}" class="fg-dot-node">${s.done ? "" : `<circle cx="${q[0]}" cy="${q[1]}" r="18" fill="${i + 1 === s.step ? "#E9B87D" : "#F6F2E7"}" stroke="#34453B" stroke-width="2"/><text x="${q[0]}" y="${q[1] + 6}" text-anchor="middle" font-size="16" font-weight="800" fill="#34453B">${i + 1}</text>`}</g>`).join("")}
        </svg>${s.done ? `<div class="fg-done-tag">${STAR} 连成了「${p.name}」！</div>` : ""}</div>
        <div class="feedback" id="feedback">${E(s.msg)}</div></div>`;
    }
    if (id === "beat") {
      const s = state(id, ctx, INITS.beat);
      return `<div class="stage"><div class="stage-head"><span class="chip sage">节奏拍拍 · 第 ${s.round + 1}/${s.rounds} 轮 · ${s.len} 拍</span>
          <div class="btn-row"><button class="btn sm" data-act="fg-play" data-game="beat">再听一遍</button><button class="btn sm" data-act="fg-reset" data-game="beat">重新开始</button></div></div>
        <p class="fg-tip">${s.playing ? "听一听，小手还是小脚……" : "按刚才的节奏，点小手或小脚拍出来"}</p>
        <div class="fg-beat-row" id="fgBeat">${s.seq.map((v, i) =>
          `<div class="fg-beat-dot" data-beat-i="${i}">${v === 0 ? HAND : FOOT}</div>`).join("")}</div>
        <div class="fg-baskets">${[[0, "小手拍拍", HAND], [1, "小脚跺跺", FOOT]].map(([v, label, ic]) =>
          `<button class="fg-basket ${s.playing ? "" : "tap"}" data-fg="beat" data-v="${v}" ${s.playing || s.done ? "disabled" : ""}>${ic}<span>${label}</span></button>`).join("")}</div>
        <div class="feedback" id="feedback">${E(s.msg)}</div></div>`;
    }
    return "";
  }

  /* ---------- 序列演示 ---------- */
  function playSequence(id, ctx) {
    const s = S[id];
    if (!s) return;
    const token = (s.token || 0) + 1; s.token = token; s.playing = true;
    if (id === "seq") {
      const step = i => {
        if (s.token !== token || !document.getElementById("fgSeq")) return;
        if (i >= s.seq.length) { s.playing = false; s.msg = "轮到你啦，按顺序点一遍！"; ctx.render(); return; }
        const b = document.querySelector(`#fgSeq [data-seq-i="${i === undefined ? 0 : s.seq[i]}"]`);
        if (b) { b.classList.add("lit"); ctx.tone([523.25, 659.25, 783.99, 987.77][s.seq[i]]); }
        setTimeout(() => { if (b) b.classList.remove("lit"); setTimeout(() => step(i + 1), 200); }, 500);
      };
      setTimeout(() => step(0), 300);
    } else if (id === "beat") {
      const step = i => {
        if (s.token !== token || !document.getElementById("fgBeat")) return;
        if (i >= s.seq.length) { s.playing = false; s.msg = "轮到你啦，照着拍一遍！"; ctx.render(); return; }
        const b = document.querySelector(`#fgBeat [data-beat-i="${i}"]`);
        if (b) { b.classList.add("lit"); ctx.tone(s.seq[i] === 0 ? 784 : 330); }
        setTimeout(() => { if (b) b.classList.remove("lit"); setTimeout(() => step(i + 1), 220); }, 480);
      };
      setTimeout(() => step(0), 300);
    }
  }

  /* ---------- 事件处理，返回 true 表示已消费 ---------- */
  function handle(t, act, ctx) {
    initFor(ctx);
    if (act === "fg-reset") { const id = t.dataset.game; reset(id, ctx); ctx.render(); if (id === "seq" || id === "beat") playSequence(id, ctx); return true; }
    if (act === "fg-play") { ctx.render(); playSequence(t.dataset.game, ctx); return true; }
    const kind = t.dataset.fg;
    if (!kind) return false;
    const i = t.dataset.i !== undefined ? +t.dataset.i : (t.dataset.seqI !== undefined ? +t.dataset.seqI : null);
    if (kind === "odd") {
      const s = state("odd", ctx, INITS.odd); if (s.done) return true;
      s.wrongIdx = -1; s.hitIdx = -1;
      if (i === s.ans) {
        s.round++; s.msg = pick(PRAISE); ctx.chime(true);
        if (s.round >= s.rounds) { s.done = true; ctx.award(2, winTag(ctx) + "找不同通关！", "专注"); ctx.bumpStat("focusOddWin"); }
        else Object.assign(s, makeOdd(s.n, ctx.SHAPE_KEYS));
      } else { s.wrongIdx = i; s.msg = "再看一看，找那个不一样的～"; ctx.chime(false); }
      ctx.render(); return true;
    }
    if (kind === "find") {
      const s = state("find", ctx, INITS.find); if (s.done || s.found.includes(i)) return true;
      if (s.cells[i] === s.target) {
        s.found.push(i); ctx.chime(true);
        if (s.found.length >= s.count) { s.done = true; s.msg = "全部找到啦，眼睛真亮！"; ctx.award(2, winTag(ctx) + "视觉搜寻通关！", "专注"); ctx.bumpStat("focusFindWin"); }
        else s.msg = "找到一个！继续找一找～";
      } else { s.msg = `这是${s.cells[i]}，我们要找${s.target}哦`; ctx.chime(false); }
      ctx.render(); return true;
    }
    if (kind === "maze") {
      const s = state("maze", ctx, INITS.maze); if (s.done) return true;
      const r = +t.dataset.r, c = +t.dataset.c, [pr, pc] = s.pos, n = s.n;
      if (Math.abs(r - pr) + Math.abs(c - pc) !== 1) { s.msg = "点旁边相邻的小格子哦"; ctx.chime(false); ctx.render(); return true; }
      const idx = pr * n + pc, w = s.walls[idx];
      const blocked = (r === pr - 1 && w.t) || (r === pr + 1 && w.b) || (c === pc - 1 && w.l) || (c === pc + 1 && w.r);
      if (blocked) { s.msg = "这面有墙，换条路试试～"; ctx.chime(false); ctx.render(); return true; }
      s.pos = [r, c]; s.path.push([r, c]); s.steps++; s.msg = ""; ctx.chime(true);
      if (r === n - 1 && c === n - 1) { s.done = true; s.msg = `走出去啦，一共 ${s.steps} 步！`; ctx.award(3, winTag(ctx) + "迷宫通关！", "专注"); ctx.bumpStat("focusMazeWin"); }
      ctx.render(); return true;
    }
    if (kind === "seq") {
      const s = state("seq", ctx, INITS.seq); if (s.playing || s.done) return true;
      if (i === s.seq[s.input]) {
        ctx.tone([523.25, 659.25, 783.99, 987.77][i]); s.input++;
        if (s.input >= s.seq.length) {
          s.round++; s.input = 0;
          if (s.round >= s.rounds) { s.done = true; s.msg = "全部记住啦，记忆力真棒！"; ctx.award(3, winTag(ctx) + "记忆序列通关！", "专注"); ctx.bumpStat("focusSeqWin"); ctx.render(); return true; }
          s.len = Math.min(6, s.len + 1); s.seq = Array.from({ length: s.len }, () => Math.floor(Math.random() * 4));
          s.msg = "变长啦，再看仔细一点！"; ctx.render(); playSequence("seq", ctx); return true;
        }
        s.msg = "对啦，继续！"; ctx.render(); return true;
      }
      s.input = 0; s.msg = "顺序不对，再看一遍吧～"; ctx.chime(false); ctx.render(); playSequence("seq", ctx); return true;
    }
    if (kind === "sort") {
      const s = state("sort", ctx, INITS.sort); if (s.done) return true;
      if (t.dataset.k) {
        if (s.selected === null) { s.msg = "先点上面一个图形哦"; ctx.render(); return true; }
        const item = s.items.find(x => x.id === s.selected);
        if (item && item.key === t.dataset.k) {
          s.placed.push(item.id); s.selected = null; ctx.chime(true); s.msg = pick(PRAISE);
          if (s.placed.length >= s.items.length) { s.done = true; s.msg = "全部分好类啦！"; ctx.award(2, winTag(ctx) + "分类通关！", "专注"); ctx.bumpStat("focusSortWin"); }
        } else { s.msg = "再看看它是什么形状，送错篮子啦～"; ctx.chime(false); }
        ctx.render(); return true;
      }
      s.selected = s.selected === i ? null : i; s.msg = s.selected === null ? "先点一个图形，再送进篮子" : "现在点下面对应的篮子吧！";
      ctx.chime(true); ctx.render(); return true;
    }
    if (kind === "dot") {
      const s = state("dot", ctx, INITS.dot); if (s.done) return true;
      if (i === s.step) {
        const N = DOT_PATTERNS[s.pi].pts.length;
        s.step++; ctx.chime(true);
        if (s.step > N) { s.done = true; s.msg = `连成「${DOT_PATTERNS[s.pi].name}」啦！`; ctx.award(2, winTag(ctx) + "连线通关！", "专注"); ctx.bumpStat("focusDotWin"); }
        else s.msg = `接下来点数字 ${s.step}`;
      } else s.msg = `先找数字 ${s.step} 哦`;
      ctx.render(); return true;
    }
    if (kind === "beat") {
      const s = state("beat", ctx, INITS.beat); if (s.playing || s.done) return true;
      const v = +t.dataset.v; ctx.tone(v === 0 ? 784 : 330);
      if (v === s.seq[s.input]) {
        s.input++;
        if (s.input >= s.seq.length) {
          s.round++; s.input = 0;
          if (s.round >= s.rounds) { s.done = true; s.msg = "节奏全记住啦，小小音乐家！"; ctx.award(2, winTag(ctx) + "节奏通关！", "专注"); ctx.bumpStat("focusBeatWin"); ctx.render(); return true; }
          s.len = Math.min(5, s.len + 1); s.seq = Array.from({ length: s.len }, () => Math.floor(Math.random() * 2));
          s.msg = "多了一拍，再听一遍！"; ctx.render(); playSequence("beat", ctx); return true;
        }
        s.msg = "拍对啦，继续！"; ctx.render(); return true;
      }
      s.input = 0; s.msg = "节奏不太对，再听一遍吧～"; ctx.chime(false); ctx.render(); playSequence("beat", ctx); return true;
    }
    return false;
  }

  function autoPlay(id, ctx) {
    const s = S[id];
    if (s && !s.playing && !s.done && !s.started) { s.started = true; playSequence(id, ctx); }
  }
  window.FocusGames = { ICONS, icon: id => ICONS[id] || "", render, handle, playSequence, reset, autoPlay,
    newIds: ["odd", "find", "maze", "seq", "sort", "dot", "beat"] };
})();
