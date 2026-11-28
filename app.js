/* =========================================================
   ねこ2048 — UI / 描画 / 保存 / 操作
   ========================================================= */
(function () {
  'use strict';

  var Core = window.Cat2048Core;
  var Cats = window.Cat2048Cats;
  var KEY = 'cat2048.v1';
  var ARMED_MS = 2600;

  var el = {};
  var game = null;
  var best = 0;
  var discovered = {};
  var history = [];
  var armedTimer = null;

  /* ---------------- 初期化 ---------------- */

  function $(id) { return document.getElementById(id); }

  function init() {
    el.app = $('app');
    el.boardWrap = $('boardWrap');
    el.board = $('board');
    el.cells = $('cells');
    el.tiles = $('tiles');
    el.score = $('score');
    el.best = $('best');
    el.buddyArt = $('buddyArt');
    el.buddyName = $('buddyName');
    el.buddyDesc = $('buddyDesc');
    el.buddyBar = $('buddyBar');
    el.buddyNext = $('buddyNext');
    el.dexCount = $('dexCount');
    el.undoBtn = $('undoBtn');
    el.resetBtn = $('resetBtn');
    el.resetLabel = $('resetLabel');
    el.dexBtn = $('dexBtn');
    el.overOverlay = $('overOverlay');
    el.winOverlay = $('winOverlay');
    el.dexOverlay = $('dexOverlay');
    el.overArt = $('overArt');
    el.winArt = $('winArt');
    el.overScore = $('overScore');
    el.overBest = $('overBest');
    el.overUndo = $('overUndo');
    el.dexGrid = $('dexGrid');
    el.confetti = $('confetti');
    el.routeList = $('routeList');
    el.routeHint = $('routeHint');

    buildCells();
    buildRoute();
    load();
    updateHud();
    render({ deal: true });

    fitBoard();
    if (window.ResizeObserver) {
      new ResizeObserver(fitBoard).observe(el.boardWrap);
    }
    window.addEventListener('resize', fitBoard);
    window.addEventListener('orientationchange', function () { setTimeout(fitBoard, 250); });

    bindControls();
    bindSwipe();
    bindKeyboard();
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) save();
    });

    // 手詰まりの盤面を開いたときは結果画面を出す
    if (game.over) setTimeout(showGameOver, 420);
  }

  function buildCells() {
    var frag = document.createDocumentFragment();
    for (var i = 0; i < 16; i++) {
      var d = document.createElement('div');
      d.className = 'cell';
      frag.appendChild(d);
    }
    el.cells.appendChild(frag);
  }

  function fitBoard() {
    if (!el.boardWrap) return;
    var w = el.boardWrap.clientWidth;
    var h = el.boardWrap.clientHeight;
    if (w <= 0 || h <= 0) return;
    var size = Math.floor(Math.min(w, h, 440));
    el.board.style.width = size + 'px';
    el.board.style.height = size + 'px';
  }

  /* ---------------- 保存 ---------------- */

  function validGrid(g) {
    if (!Array.isArray(g) || g.length !== 4) return false;
    for (var r = 0; r < 4; r++) {
      if (!Array.isArray(g[r]) || g[r].length !== 4) return false;
      for (var c = 0; c < 4; c++) {
        var v = g[r][c];
        if (typeof v !== 'number' || v < 0) return false;
      }
    }
    return true;
  }

  function load() {
    var saved = null;
    try { saved = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { saved = null; }

    if (saved && validGrid(saved.grid)) {
      game = {
        grid: saved.grid,
        score: saved.score || 0,
        over: !!saved.over,
        won: !!saved.won
      };
      if (!game.over && !Core.hasMoves(game.grid)) game.over = true;
      best = saved.best || 0;
      discovered = {};
      (saved.discovered || []).forEach(function (v) { discovered[v] = true; });
      markDiscovered();
      return;
    }

    var g = Core.newGame();
    game = { grid: g.grid, score: 0, over: false, won: false };
    best = 0;
    discovered = {};
    markDiscovered();
    persist();
  }

  function save() { persist(); }

  function persist() {
    try {
      localStorage.setItem(KEY, JSON.stringify({
        grid: game.grid,
        score: game.score,
        best: best,
        over: game.over,
        won: game.won,
        discovered: Object.keys(discovered).map(Number)
      }));
    } catch (e) { /* 保存できない環境でも遊べるように */ }
  }

  function markDiscovered() {
    var m = Core.maxTile(game.grid);
    var idx = Cats.indexOf(m);
    if (idx < 0) idx = 0;
    for (var i = 0; i <= idx; i++) discovered[Cats.LIST[i].v] = true;
  }

  function dexCount() {
    var n = 0;
    for (var i = 0; i < Cats.LIST.length; i++) if (discovered[Cats.LIST[i].v]) n++;
    return n;
  }

  /* ---------------- 描画 ---------------- */

  function render(anim) {
    var grid = game.grid;
    var frag = document.createDocumentFragment();
    var floatPlaced = false;

    for (var r = 0; r < 4; r++) {
      for (var c = 0; c < 4; c++) {
        var slot = document.createElement('div');
        slot.className = 'slot';
        var v = grid[r][c];

        if (v) {
          var meta = Cats.byValue(v);
          var tile = document.createElement('div');
          tile.className = 'tile';
          tile.dataset.v = v;
          if (v >= 1024) tile.classList.add('huge');
          if (meta) {
            tile.style.setProperty('--tile', meta.color);
            tile.style.setProperty('--ink', meta.ink);
          }
          tile.innerHTML =
            '<div class="art">' + Cats.svg(v) + '</div>' +
            '<div class="meta">' +
              '<span class="nm">' + (meta ? meta.name : v) + '</span>' +
              '<span class="num">' + v + '</span>' +
            '</div>';

          if (anim) {
            if (anim.deal) {
              tile.classList.add('is-new');
              tile.style.animationDelay = ((r * 4 + c) * 16) + 'ms';
            }
            if (anim.spawn && anim.spawn.r === r && anim.spawn.c === c) {
              tile.classList.add('is-new');
            }
            if (anim.merges && anim.merges.some(function (m) { return m.r === r && m.c === c; })) {
              tile.classList.add('is-merged');
              if (!floatPlaced && anim.gained > 0) {
                floatPlaced = true;
                var f = document.createElement('span');
                f.className = 'float';
                f.textContent = '+' + anim.gained;
                slot.appendChild(f);
              }
            }
          }

          slot.appendChild(tile);
        }
        frag.appendChild(slot);
      }
    }

    el.tiles.textContent = '';
    el.tiles.appendChild(frag);
  }

  function buildRoute() {
    var frag = document.createDocumentFragment();
    Cats.LIST.forEach(function (meta) {
      var d = document.createElement('div');
      d.className = 'stamp';
      d.dataset.v = meta.v;
      d.innerHTML = '<div class="mini"></div><b>' + meta.v + '</b>';
      frag.appendChild(d);
    });
    el.routeList.appendChild(frag);
  }

  function updateRoute() {
    var m = Core.maxTile(game.grid) || 0;
    var nodes = el.routeList.children;
    var found = 0;
    for (var i = 0; i < nodes.length; i++) {
      var node = nodes[i];
      var v = Number(node.dataset.v);
      var meta = Cats.byValue(v);
      var on = !!discovered[v];
      if (on) found++;
      node.className = 'stamp ' + (on ? 'on' : 'off') + (v === m ? ' now' : '');
      node.firstChild.innerHTML = on ? Cats.svg(v) : '<span class="q">？</span>';
      node.title = on ? meta.name : '？';
    }
    if (el.routeHint) {
      el.routeHint.textContent = found >= 12 ? '全員そろった！' : 'あと' + (12 - found) + '匹';
    }
  }

  function updateHud() {
    el.score.textContent = game.score;
    el.best.textContent = best;

    var m = Core.maxTile(game.grid);
    var idx = Cats.indexOf(m);
    if (idx < 0) idx = 0;
    var meta = Cats.LIST[idx];
    var next = Cats.LIST[idx + 1];

    el.buddyArt.innerHTML = Cats.svg(meta.v);
    el.buddyName.textContent = meta.name;
    el.buddyDesc.textContent = meta.desc;
    el.buddyNext.textContent = next ? ('つぎは ' + next.name) : '全員そろった！';

    var pct = Math.round((idx / (Cats.LIST.length - 1)) * 100);
    el.buddyBar.style.width = (idx === 0 ? 0 : Math.max(4, pct)) + '%';

    el.dexCount.textContent = '図鑑 ' + dexCount() + '/12';
    el.undoBtn.disabled = history.length === 0;
    updateRoute();
  }

  /* ---------------- ゲーム操作 ---------------- */

  function doMove(dir) {
    if (isOverlayOpen() || game.over) return;

    var before = {
      grid: Core.cloneGrid(game.grid),
      score: game.score,
      over: game.over,
      won: game.won
    };

    var res = Core.step(game, dir, Math.random);

    if (!res.moved) {
      nudge();
      return;
    }

    history.push(before);
    if (history.length > 40) history.shift();

    var firstWin = res.reached !== null && !before.won;

    game = res.state;
    markDiscovered();
    if (game.score > best) best = game.score;

    render({ spawn: res.spawned, merges: res.merges, gained: res.gained });
    updateHud();
    persist();

    if (firstWin) {
      setTimeout(showWin, 200);
    } else if (game.over) {
      setTimeout(showGameOver, 260);
    }
  }

  function undo() {
    if (!history.length) return;
    game = history.pop();
    render();
    updateHud();
    persist();
  }

  function startNew() {
    var g = Core.newGame();
    game = { grid: g.grid, score: 0, over: false, won: false };
    history = [];
    markDiscovered();
    render({ deal: true });
    updateHud();
    persist();
  }

  function nudge() {
    el.board.classList.remove('nope');
    void el.board.offsetWidth;
    el.board.classList.add('nope');
    setTimeout(function () { el.board.classList.remove('nope'); }, 260);
  }

  /* ---------------- オーバーレイ ---------------- */

  function isOverlayOpen() {
    return [el.overOverlay, el.winOverlay, el.dexOverlay].some(function (n) {
      return n && !n.hidden;
    });
  }

  function openOverlay(node) {
    node.hidden = false;
    requestAnimationFrame(function () {
      requestAnimationFrame(function () { node.classList.add('show'); });
    });
  }

  function closeOverlay(node) {
    node.classList.remove('show');
    setTimeout(function () { node.hidden = true; }, 240);
  }

  function showWin() {
    el.winArt.innerHTML = Cats.svg(2048);
    spawnConfetti();
    openOverlay(el.winOverlay);
  }

  function spawnConfetti() {
    var marks = ['🐾', '✨', '👑', '🐾', '🌟', '🎉'];
    el.confetti.textContent = '';
    for (var i = 0; i < 22; i++) {
      var s = document.createElement('span');
      s.textContent = marks[i % marks.length];
      s.style.left = (Math.random() * 96) + '%';
      s.style.animationDuration = (1.9 + Math.random() * 1.6) + 's';
      s.style.animationDelay = (Math.random() * 0.7) + 's';
      s.style.fontSize = (11 + Math.random() * 10) + 'px';
      el.confetti.appendChild(s);
    }
  }

  function showGameOver() {
    var m = Core.maxTile(game.grid) || 2;
    var meta = Cats.byValue(m) || Cats.LIST[0];
    el.overArt.innerHTML = Cats.svg(meta.v);
    el.overScore.textContent = game.score;
    el.overBest.textContent = best;
    var canUndo = history.length > 0;
    el.overUndo.disabled = !canUndo;
    el.overUndo.classList.toggle('primary', canUndo);
    openOverlay(el.overOverlay);
  }

  function buildDex() {
    var frag = document.createDocumentFragment();
    Cats.LIST.forEach(function (meta) {
      var found = !!discovered[meta.v];
      var item = document.createElement('div');
      item.className = 'dex-item' + (found ? '' : ' locked');
      item.innerHTML =
        '<div class="art">' + (found ? Cats.svg(meta.v) : '<span class="q">？</span>') + '</div>' +
        '<div class="nm">' + (found ? meta.name : '？？？') + '</div>' +
        '<div class="v">' + (found ? meta.v : '???') + '</div>' +
        '<div class="ds">' + (found ? meta.desc : '') + '</div>';
      frag.appendChild(item);
    });
    el.dexGrid.textContent = '';
    el.dexGrid.appendChild(frag);
  }

  function openDex() {
    buildDex();
    openOverlay(el.dexOverlay);
  }

  /* ---------------- 入力 ---------------- */

  function bindControls() {
    el.undoBtn.addEventListener('click', function () { undo(); });

    el.resetBtn.addEventListener('click', function () {
      if (game.score > 0 && !el.resetBtn.classList.contains('armed')) {
        el.resetBtn.classList.add('armed');
        el.resetLabel.textContent = 'ほんとに？';
        clearTimeout(armedTimer);
        armedTimer = setTimeout(function () {
          el.resetBtn.classList.remove('armed');
          el.resetLabel.textContent = 'あたらしく';
        }, ARMED_MS);
        return;
      }
      clearTimeout(armedTimer);
      el.resetBtn.classList.remove('armed');
      el.resetLabel.textContent = 'あたらしく';
      startNew();
    });

    el.dexBtn.addEventListener('click', openDex);
    $('dexClose').addEventListener('click', function () { closeOverlay(el.dexOverlay); });
    el.dexOverlay.addEventListener('click', function (e) {
      if (e.target === el.dexOverlay) closeOverlay(el.dexOverlay);
    });

    $('winKeep').addEventListener('click', function () { closeOverlay(el.winOverlay); });
    $('winNew').addEventListener('click', function () {
      closeOverlay(el.winOverlay);
      startNew();
    });

    $('overUndo').addEventListener('click', function () {
      closeOverlay(el.overOverlay);
      undo();
    });
    $('overNew').addEventListener('click', function () {
      closeOverlay(el.overOverlay);
      startNew();
    });
  }

  function bindSwipe() {
    var start = null;
    var THRESHOLD = 18;

    el.board.addEventListener('pointerdown', function (e) {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      start = { x: e.clientX, y: e.clientY, id: e.pointerId };
    });

    window.addEventListener('pointerup', function (e) {
      if (!start || start.id !== e.pointerId) return;
      var dx = e.clientX - start.x;
      var dy = e.clientY - start.y;
      start = null;
      if (Math.abs(dx) < THRESHOLD && Math.abs(dy) < THRESHOLD) return;
      if (Math.abs(dx) > Math.abs(dy)) {
        doMove(dx > 0 ? 'right' : 'left');
      } else {
        doMove(dy > 0 ? 'down' : 'up');
      }
    });

    window.addEventListener('pointercancel', function () { start = null; });
    el.board.addEventListener('touchmove', function (e) {
      if (start) e.preventDefault();
    }, { passive: false });
    el.board.addEventListener('contextmenu', function (e) { e.preventDefault(); });
  }

  function bindKeyboard() {
    var map = {
      ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down',
      a: 'left', d: 'right', w: 'up', s: 'down',
      A: 'left', D: 'right', W: 'up', S: 'down'
    };
    window.addEventListener('keydown', function (e) {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === 'Escape') {
        if (!el.dexOverlay.hidden) closeOverlay(el.dexOverlay);
        return;
      }
      var dir = map[e.key];
      if (!dir) return;
      e.preventDefault();
      doMove(dir);
    });
  }

  /* ---------------- 起動 ---------------- */

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
