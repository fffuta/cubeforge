// 持ち物（マイクラと同じルール。コードは独自）
// ・持ち物は 36 マス：0〜8 がホットバー、9〜35 がメイン。1 マスに最大 64 個
// ・操作：左クリックでつかむ・置く・重ねる・入れ替え、右クリックで 1 個（半分をつかむ）、Shift で一括移動
// ・クラフトは並べた形で判定（置く位置は関係ない）。作るたびに各マスから 1 個ずつ使う
// ・サバイバルのみ。クリエイティブは今までどおり全ブロックの一覧から選ぶ
(function () {
  const CF = window.CF;
  const $ = id => document.getElementById(id);
  const MAX = 64, SIZE = 36, PER_PAGE = 27;
  const range = (a, b) => { const r = []; for (let i = a; i < b; i++) r.push(i); return r; };
  const HOT = range(0, 9), MAIN = range(9, 36);
  const RECIPES = [
    { shape: [[5]], out: [10, 4] },                  // 木 1 → 板 4（どこに置いてもよい）
    { shape: [[4, 4], [4, 4]], out: [12, 1] },       // 砂 2×2 → ガラス 1
    { shape: [[3, 3], [3, 3]], out: [13, 4] }        // 石 2×2 → レンガ 4
  ];
  const craft = [null, null, null, null];            // 2×2 のクラフト枠（{id,n}）
  let held = null;                                   // カーソルでつかんでいる物（{id,n}）
  let shiftLock = false;                             // タッチ用：Shift の代わり
  let invPage = 0;                                   // クリエイティブの一覧のページ

  const isSurvival = () => CF.settings.mode === 'survival';
  const emptyStacks = () => new Array(SIZE).fill(null);
  CF.STACK_MAX = MAX;
  CF.stacks = emptyStacks();

  // MODのレシピも含めて、すべてのレシピ
  const allRecipes = () => RECIPES.concat(CF.modRecipes || []);

  function swatchOf(d) {
    const sw = document.createElement('div');
    sw.className = 'swatch';
    if (d.icon) sw.style.background = 'center/cover no-repeat url(' + d.icon + ')';
    else sw.style.background = '#' + d.top.toString(16).padStart(6, '0');
    return sw;
  }
  const countLabel = n => { const s = document.createElement('span'); s.className = 'scnt'; s.textContent = '×' + n; return s; };

  // ---------- 持ち物の中身 ----------
  CF.resetInv = function () { CF.stacks = emptyStacks(); craft.fill(null); held = null; };

  CF.countOf = function (id) {
    let n = 0;
    for (const s of CF.stacks) if (s && s.id === id) n += s.n;
    return n;
  };

  // order の順に、同じ物の空きへ重ね、次に空マスへ入れる。入りきらなかった数を返す
  function putIn(id, n, order) {
    for (const i of order) {
      const s = CF.stacks[i];
      if (s && s.id === id && s.n < MAX && n > 0) { const m = Math.min(MAX - s.n, n); s.n += m; n -= m; }
    }
    for (const i of order) {
      if (n <= 0) break;
      if (!CF.stacks[i]) { const m = Math.min(MAX, n); CF.stacks[i] = { id: id, n: m }; n -= m; }
    }
    return n;
  }

  function roomFor(id) {
    let room = 0;
    for (const i of HOT.concat(MAIN)) {
      const s = CF.stacks[i];
      if (!s) room += MAX; else if (s.id === id) room += MAX - s.n;
    }
    return room;
  }

  // 拾ったとき・作ったとき。入りきらなかった数を返す（サバイバル以外は何もしない）
  CF.addItem = function (id, n) {
    n = n || 1;
    if (!id || !isSurvival()) return 0;
    const left = putIn(id, n, HOT.concat(MAIN));
    if (left < n) { CF.refreshHotbar(); CF.updateBlockName(); }
    return left;
  };

  // 置いたとき：そのマスの物を 1 個減らす
  CF.takeSlot = function (i) {
    const s = CF.stacks[i];
    if (!s) return;
    s.n -= 1;
    if (s.n <= 0) CF.stacks[i] = null;
    CF.refreshHotbar(); CF.updateBlockName();
  };

  // 保存データから読む。新しい形（stacks）と、古い形（個数だけの inv）の両方に対応する
  CF.loadInv = function (d) {
    CF.resetInv();
    if (Array.isArray(d.stacks)) {
      for (let i = 0; i < SIZE; i++) {
        const s = d.stacks[i];
        if (s && (s.id | 0) && s.n > 0) CF.stacks[i] = { id: s.id | 0, n: Math.min(MAX, s.n | 0) };
      }
      return;
    }
    // 古い保存：ホットバーの並びを先に戻し、残りは 64 個ずつの束にする
    const counts = (d.inv && typeof d.inv === 'object') ? Object.assign({}, d.inv) : {};
    if (Array.isArray(d.hotbar)) {
      for (let i = 0; i < HOT.length; i++) {
        const id = d.hotbar[i] | 0;
        if (id && counts[id] > 0) {
          const n = Math.min(MAX, counts[id] | 0);
          CF.stacks[i] = { id: id, n: n };
          counts[id] -= n;
        }
      }
    }
    Object.keys(counts).forEach(function (k) {
      const id = k | 0;
      let n = counts[k] | 0;
      while (id && n > 0) {
        const left = putIn(id, n, HOT.concat(MAIN));
        if (left === n) break;  // 空きがない
        n = left;
      }
    });
  };

  // ---------- クラフト（形で判定） ----------
  function matchRecipe() {
    const g = [[0, 0], [0, 0]];
    craft.forEach(function (s, i) { if (s) g[Math.floor(i / 2)][i % 2] = s.id; });
    let r0 = 2, r1 = -1, c0 = 2, c1 = -1;
    for (let r = 0; r < 2; r++) for (let c = 0; c < 2; c++) {
      if (g[r][c]) { r0 = Math.min(r0, r); r1 = Math.max(r1, r); c0 = Math.min(c0, c); c1 = Math.max(c1, c); }
    }
    if (r1 < 0) return null;
    const trim = [];
    for (let r = r0; r <= r1; r++) {
      const row = [];
      for (let c = c0; c <= c1; c++) row.push(g[r][c]);
      trim.push(row);
    }
    for (const rec of allRecipes()) {
      if (rec.shape.length !== trim.length || rec.shape[0].length !== trim[0].length) continue;
      if (rec.shape.every(function (row, r) { return row.every(function (v, c) { return v === trim[r][c]; }); })) return rec;
    }
    return null;
  }

  function useOneEach() {
    for (let i = 0; i < craft.length; i++) {
      if (craft[i]) { craft[i].n -= 1; if (craft[i].n <= 0) craft[i] = null; }
    }
  }

  // 出力をタップ（Shift なら作れるだけ一括で作る）
  function outputClick(shift) {
    if (!isSurvival()) return;
    const rec = matchRecipe();
    if (!rec) return;
    const oid = rec.out[0], on = rec.out[1];
    if (shift) {
      for (let guard = 0; guard < 64; guard++) {
        if (!matchRecipe() || roomFor(oid) < on) break;
        useOneEach();
        putIn(oid, on, HOT.concat(MAIN));
      }
    } else {
      // つかんでいる物と同じ種類で、入る分だけ受け取れる
      if (held && (held.id !== oid || held.n + on > MAX)) return;
      useOneEach();
      held = held ? { id: oid, n: held.n + on } : { id: oid, n: on };
    }
    afterChange();
  }

  // 持ち物画面を閉じるとき：つかんでいる物とクラフト枠の物は持ち物へ戻す（入らなければ足元へ落とす）
  function dropAtFeet(id, n) {
    const p = CF.player;
    for (let k = 0; k < Math.min(n, 32); k++) CF.spawnDrop(p.x, p.y, p.z, id);
  }
  function giveBack(id, n) {
    const left = putIn(id, n, HOT.concat(MAIN));
    if (left > 0) dropAtFeet(id, left);
  }
  CF.craftReturn = function () {
    craft.forEach(function (s, i) { if (s) { craft[i] = null; giveBack(s.id, s.n); } });
    if (held) { const h = held; held = null; giveBack(h.id, h.n); }
    CF.refreshHotbar(); CF.updateBlockName();
    renderCursor();
  };

  // ---------- 持ち物のマスの操作（マイクラと同じ） ----------
  const getAt = r => (r.k === 's' ? CF.stacks[r.i] : craft[r.i]);
  const setAt = (r, v) => { if (r.k === 's') CF.stacks[r.i] = v; else craft[r.i] = v; };

  function leftClick(r) {
    const s = getAt(r);
    if (!held) { if (s) { held = s; setAt(r, null); } return; }
    if (!s) { setAt(r, held); held = null; return; }
    if (s.id === held.id) {
      const m = Math.min(held.n, MAX - s.n);
      s.n += m; held.n -= m;
      if (held.n <= 0) held = null;
      return;
    }
    setAt(r, held); held = s;   // 違う物は入れ替える
  }

  function rightClick(r) {
    const s = getAt(r);
    if (!held) {
      if (s) { const h = Math.ceil(s.n / 2); held = { id: s.id, n: h }; s.n -= h; if (s.n <= 0) setAt(r, null); }
      return;
    }
    if (!s) { setAt(r, { id: held.id, n: 1 }); held.n -= 1; if (held.n <= 0) held = null; return; }
    if (s.id === held.id) { if (s.n < MAX) { s.n += 1; held.n -= 1; if (held.n <= 0) held = null; } return; }
    setAt(r, held); held = s;
  }

  // Shift+クリック：ホットバーとメインの間で移す（クラフトからはメインを優先）
  function quickMove(r) {
    const s = getAt(r);
    if (!s) return;
    const order = r.k === 's' ? (r.i < 9 ? MAIN : HOT) : MAIN.concat(HOT);
    const left = putIn(s.id, s.n, order);
    if (left > 0) s.n = left; else setAt(r, null);
  }

  function act(r, button, shift) {
    if (button === 0 && shift) quickMove(r);
    else if (button === 0) leftClick(r);
    else if (button === 2) rightClick(r);
    afterChange();
  }

  function afterChange() { CF.refreshHotbar(); CF.updateBlockName(); buildInventory(); }

  // マスのボタン。PC は押した瞬間に操作、タッチは短く押すと左、長押しで右
  function slotButton(r, extraClass) {
    const s = getAt(r);
    const b = document.createElement('button');
    b.className = 'iv-slot' + (s ? '' : ' none') + (extraClass || '');
    if (r.k === 's' && r.i < 9) { const num = document.createElement('b'); num.textContent = r.i + 1; b.appendChild(num); }
    if (s) {
      const d = CF.blockDef(s.id);
      b.title = d.name;
      b.appendChild(swatchOf(d));
      if (s.n > 1) b.appendChild(countLabel(s.n));
    }
    b.addEventListener('pointerdown', function (e) {
      e.preventDefault();
      moveCursor(e);
      if (r.k === 's' && r.i < 9) CF.selectSlot(r.i);
      if (e.pointerType === 'touch') {
        let fired = false;
        const timer = setTimeout(function () { fired = true; act(r, 2, false); }, 450);
        const done = function () {
          clearTimeout(timer);
          b.removeEventListener('pointerup', up);
          b.removeEventListener('pointercancel', done);
        };
        const up = function () { done(); if (!fired) act(r, 0, shiftLock); };
        b.addEventListener('pointerup', up);
        b.addEventListener('pointercancel', done);
      } else {
        act(r, e.button, e.shiftKey);
      }
    });
    return b;
  }

  // ---------- カーソルにつかんだ物 ----------
  function renderCursor() {
    const c = $('inv-cursor');
    if (!c) return;
    c.innerHTML = '';
    if (!held) { c.hidden = true; return; }
    c.hidden = false;
    c.appendChild(swatchOf(CF.blockDef(held.id)));
    if (held.n > 1) c.appendChild(countLabel(held.n));
  }
  function moveCursor(e) {
    const c = $('inv-cursor');
    if (!c) return;
    c.style.left = e.clientX + 'px';
    c.style.top = e.clientY + 'px';
  }

  // ---------- 表示 ----------
  function shapeText(shape) {
    return shape.map(function (row) { return row.map(function (id) { return CF.blockDef(id).name; }).join(' ＋ '); }).join('　／　');
  }

  function buildRecipes() {
    const box = $('inv-recipes');
    box.innerHTML = '';
    const h = document.createElement('div');
    h.className = 'group';
    h.textContent = CF.t('ui.recipes');
    box.appendChild(h);
    allRecipes().forEach(function (r) {
      const line = document.createElement('div');
      line.className = 'recipe-line';
      line.textContent = shapeText(r.shape) + ' → ' + CF.blockDef(r.out[0]).name + '×' + r.out[1];
      box.appendChild(line);
    });
    const hint = document.createElement('div');
    hint.className = 'recipe-line';
    hint.textContent = CF.t('inv.craftHint');
    box.appendChild(hint);
  }

  function buildInventory() {
    const survival = isSurvival();
    $('inv-top').hidden = !survival;
    $('inv-shift').hidden = !survival;
    $('inv-shift').classList.toggle('on', shiftLock);
    const grid = $('inv-grid');
    grid.innerHTML = '';
    if (survival) {
      MAIN.forEach(function (i) { grid.appendChild(slotButton({ k: 's', i: i })); });
      $('inv-nav').hidden = true;
    } else {
      // クリエイティブ：全ブロックの一覧から、押した物をホットバーの選んでいる枠へ
      const all = CF.allItems();
      const pages = Math.max(1, Math.ceil(all.length / PER_PAGE));
      invPage = Math.min(Math.max(0, invPage), pages - 1);
      const shown = all.slice(invPage * PER_PAGE, invPage * PER_PAGE + PER_PAGE);
      for (let k = 0; k < PER_PAGE; k++) {
        const id = shown[k];
        const b = document.createElement('button');
        b.className = 'iv-slot' + (id ? '' : ' none');
        if (id) {
          b.title = CF.blockDef(id).name;
          b.appendChild(swatchOf(CF.blockDef(id)));
          b.addEventListener('click', function () {
            CF.HOTBAR[CF.state.slot] = id;
            afterChange();
          });
        }
        grid.appendChild(b);
      }
      $('inv-page').textContent = (invPage + 1) + ' / ' + pages;
      $('b-inv-prev').disabled = invPage <= 0;
      $('b-inv-next').disabled = invPage >= pages - 1;
      $('inv-nav').hidden = pages <= 1;
    }

    // 下段：ホットバー 9 マス
    const hb = $('inv-hotbar');
    hb.innerHTML = '';
    for (let i = 0; i < 9; i++) {
      if (survival) {
        hb.appendChild(slotButton({ k: 's', i: i }, i === CF.state.slot ? ' on' : ''));
      } else {
        const id = CF.HOTBAR[i];
        const b = document.createElement('button');
        b.className = 'iv-slot' + (i === CF.state.slot ? ' on' : '') + (id ? '' : ' none');
        const num = document.createElement('b');
        num.textContent = i + 1;
        b.appendChild(num);
        if (id) { b.title = CF.blockDef(id).name; b.appendChild(swatchOf(CF.blockDef(id))); }
        b.addEventListener('click', function () { CF.selectSlot(i); buildInventory(); });
        hb.appendChild(b);
      }
    }

    // クラフト（サバイバルのみ）
    if (survival) {
      buildRecipes();
      const cg = $('craft-grid');
      cg.innerHTML = '';
      for (let i = 0; i < 4; i++) cg.appendChild(slotButton({ k: 'c', i: i }));
      const rec = matchRecipe();
      const out = $('craft-out');
      out.innerHTML = '';
      const ob = document.createElement('button');
      ob.className = 'iv-slot' + (rec ? '' : ' none');
      if (rec) {
        ob.title = CF.blockDef(rec.out[0]).name;
        ob.appendChild(swatchOf(CF.blockDef(rec.out[0])));
        ob.appendChild(countLabel(rec.out[1]));
      }
      ob.addEventListener('pointerdown', function (e) {
        e.preventDefault();
        moveCursor(e);
        if (e.pointerType === 'touch') outputClick(shiftLock); else outputClick(e.shiftKey);
      });
      out.appendChild(ob);
    }
    renderCursor();
  }

  // ---------- 初期化 ----------
  $('b-inv-prev').addEventListener('click', function () { invPage--; buildInventory(); });
  $('b-inv-next').addEventListener('click', function () { invPage++; buildInventory(); });
  $('inv-shift').addEventListener('click', function () { shiftLock = !shiftLock; buildInventory(); });
  $('inventory').addEventListener('contextmenu', function (e) { e.preventDefault(); });
  $('inventory').addEventListener('pointermove', moveCursor);
  CF.buildInventory = buildInventory;
})();
