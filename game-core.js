/* =========================================================
   ねこ2048 — ゲームコア（UI に依存しない純粋ロジック）
   4x4 / 2048 王道ルール
   ========================================================= */
(function (root, factory) {
  var api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  root.Cat2048Core = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  var SIZE = 4;
  var DIRS = ['left', 'right', 'up', 'down'];

  /* ---------- 盤面ユーティリティ ---------- */

  function emptyGrid(size) {
    size = size || SIZE;
    var g = [];
    for (var r = 0; r < size; r++) {
      var row = [];
      for (var c = 0; c < size; c++) row.push(0);
      g.push(row);
    }
    return g;
  }

  function cloneGrid(grid) {
    return grid.map(function (row) { return row.slice(); });
  }

  function emptyCells(grid) {
    var out = [];
    for (var r = 0; r < grid.length; r++) {
      for (var c = 0; c < grid[r].length; c++) {
        if (grid[r][c] === 0) out.push({ r: r, c: c });
      }
    }
    return out;
  }

  function maxTile(grid) {
    var m = 0;
    for (var r = 0; r < grid.length; r++) {
      for (var c = 0; c < grid[r].length; c++) {
        if (grid[r][c] > m) m = grid[r][c];
      }
    }
    return m;
  }

  /* ---------- 1行の圧縮＋合体 ----------
     line[0] が「進む先」の端。各タイルは1手につき最大1回だけ合体する。 */

  function slideLine(line) {
    var size = line.length;
    var packed = [];
    var i;
    for (i = 0; i < size; i++) if (line[i] !== 0) packed.push(line[i]);

    var out = [];
    var mergedAt = [];
    var gained = 0;

    for (i = 0; i < packed.length; i++) {
      if (i + 1 < packed.length && packed[i] === packed[i + 1]) {
        var v = packed[i] * 2;
        out.push(v);
        mergedAt.push(out.length - 1);
        gained += v;
        i++; // 合体した2枚はもう合体できない
      } else {
        out.push(packed[i]);
      }
    }
    while (out.length < size) out.push(0);

    return { line: out, gained: gained, mergedAt: mergedAt };
  }

  /* ---------- 方向ごとの座標読み書き ---------- */

  function readLine(grid, dir, index) {
    var size = grid.length;
    var line = [];
    for (var j = 0; j < size; j++) line.push(readAt(grid, dir, index, j, size));
    return line;
  }

  function readAt(grid, dir, index, j, size) {
    switch (dir) {
      case 'left':  return grid[index][j];
      case 'right': return grid[index][size - 1 - j];
      case 'up':    return grid[j][index];
      case 'down':  return grid[size - 1 - j][index];
    }
    throw new Error('unknown direction: ' + dir);
  }

  function writeAt(grid, dir, index, j, value, size) {
    switch (dir) {
      case 'left':  grid[index][j] = value; break;
      case 'right': grid[index][size - 1 - j] = value; break;
      case 'up':    grid[j][index] = value; break;
      case 'down':  grid[size - 1 - j][index] = value; break;
      default: throw new Error('unknown direction: ' + dir);
    }
  }

  function cellOf(dir, index, j, size) {
    switch (dir) {
      case 'left':  return { r: index, c: j };
      case 'right': return { r: index, c: size - 1 - j };
      case 'up':    return { r: j, c: index };
      case 'down':  return { r: size - 1 - j, c: index };
    }
    throw new Error('unknown direction: ' + dir);
  }

  /* ---------- 移動（盤面は変更しない） ---------- */

  function move(grid, dir) {
    var size = grid.length;
    var next = emptyGrid(size);
    var merges = [];
    var moved = false;
    var gained = 0;

    for (var i = 0; i < size; i++) {
      var line = readLine(grid, dir, i);
      var res = slideLine(line);
      for (var j = 0; j < size; j++) {
        writeAt(next, dir, i, j, res.line[j], size);
        if (res.line[j] !== line[j]) moved = true;
      }
      gained += res.gained;
      for (var k = 0; k < res.mergedAt.length; k++) {
        var pos = cellOf(dir, i, res.mergedAt[k], size);
        merges.push({ r: pos.r, c: pos.c, value: res.line[res.mergedAt[k]] });
      }
    }

    return { grid: next, moved: moved, gained: gained, merges: merges };
  }

  /* ---------- 手詰まり判定 ---------- */

  function hasMoves(grid) {
    var size = grid.length;
    for (var r = 0; r < size; r++) {
      for (var c = 0; c < size; c++) {
        var v = grid[r][c];
        if (v === 0) return true;
        if (c + 1 < size && v === grid[r][c + 1]) return true;
        if (r + 1 < size && v === grid[r + 1][c]) return true;
      }
    }
    return false;
  }

  function isGameOver(grid) {
    return !hasMoves(grid);
  }

  /* ---------- タイル出現（2が90% / 4が10%） ---------- */

  function spawnTile(grid, rng) {
    rng = rng || Math.random;
    var cells = emptyCells(grid);
    if (cells.length === 0) return null;
    var idx = Math.floor(rng() * cells.length);
    if (idx >= cells.length) idx = cells.length - 1;
    if (idx < 0) idx = 0;
    var spot = cells[idx];
    var value = rng() < 0.9 ? 2 : 4;
    grid[spot.r][spot.c] = value;
    return { r: spot.r, c: spot.c, value: value };
  }

  /* ---------- 新規ゲーム（初期2枚） ---------- */

  function newGame(rng) {
    rng = rng || Math.random;
    var grid = emptyGrid(SIZE);
    var spawns = [];
    var a = spawnTile(grid, rng);
    var b = spawnTile(grid, rng);
    if (a) spawns.push(a);
    if (b) spawns.push(b);
    return { grid: grid, score: 0, over: false, won: false, spawns: spawns };
  }

  /* ---------- 1手進める（移動→必要なら出現→判定） ---------- */

  function step(state, dir, rng) {
    rng = rng || Math.random;

    var res = move(state.grid, dir);

    if (!res.moved) {
      // 1マスも動かない手では新タイルを出さない
      return {
        state: {
          grid: cloneGrid(state.grid),
          score: state.score,
          over: state.over,
          won: state.won
        },
        moved: false,
        gained: 0,
        merges: [],
        spawned: null,
        over: state.over,
        reached: null
      };
    }

    var grid = res.grid;
    var spawned = spawnTile(grid, rng);
    var score = state.score + res.gained;
    var over = !hasMoves(grid);
    var reached = null;

    for (var i = 0; i < res.merges.length; i++) {
      var v = res.merges[i].value;
      if (res.merges[i].value >= 2048) {
        if (reached === null || v > reached) reached = v;
      }
    }

    return {
      state: {
        grid: grid,
        score: score,
        over: over,
        won: state.won || reached !== null
      },
      moved: true,
      gained: res.gained,
      merges: res.merges,
      spawned: spawned,
      over: over,
      reached: reached
    };
  }

  return {
    SIZE: SIZE,
    DIRS: DIRS,
    emptyGrid: emptyGrid,
    cloneGrid: cloneGrid,
    emptyCells: emptyCells,
    maxTile: maxTile,
    slideLine: slideLine,
    move: move,
    hasMoves: hasMoves,
    isGameOver: isGameOver,
    spawnTile: spawnTile,
    newGame: newGame,
    step: step
  };
});
