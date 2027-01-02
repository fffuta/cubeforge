// チャンク方式の無限の地形：生成、読み込み、編集の保持、設置・破壊、レイキャスト
(function () {
  const CF = window.CF;
  const B = CF.B, CS = CF.CS, H = CF.H;

  CF.chunks = new Map();   // "cx,cz" -> チャンク
  CF.edits = new Map();    // 変更済みチャンクのデータ（アンロード後も保持）
  CF.key = (cx, cz) => cx + ',' + cz;

  CF.terrainH = function (x, z) {
    const n = 0.5 * CF.noise2(x / 26, z / 26, 1) + 0.3 * CF.noise2(x / 10, z / 10, 2) +
              0.17 * CF.noise2(x / 4.5, z / 4.5, 3) + 0.03 * CF.noise2(x / 1.8, z / 1.8, 4);
    return Math.min(H - 7, Math.max(4, Math.floor(10 + n * 24)));
  };

  CF.chunkOf = function (x, z) {
    return CF.chunks.get(CF.key(Math.floor(x / CS), Math.floor(z / CS)));
  };
  CF.loaded = function (x, z) { return !!CF.chunkOf(x, z); };

  // 世界座標のブロック。未読み込みの場所は空気として扱う
  CF.blk = function (x, y, z) {
    if (y < 0 || y >= H) return B.AIR;
    const c = CF.chunkOf(x, z);
    if (!c) return B.AIR;
    return c.data[(x - c.cx * CS) + CS * ((z - c.cz * CS) + CS * y)];
  };

  // 1チャンク分の地形を生成
  function fill(c) {
    const d = c.data, ox = c.cx * CS, oz = c.cz * CS;
    const hs = new Int32Array(CS * CS);
    for (let lz = 0; lz < CS; lz++) for (let lx = 0; lx < CS; lx++) {
      const wx = ox + lx, wz = oz + lz;
      const ht = CF.terrainH(wx, wz);
      hs[lx + lz * CS] = ht;
      const beach = ht <= CF.SEA + 1;
      const cold = ht >= 29;
      // 砂漠：低めの平地に広がる。木は生えない
      const desert = !beach && !cold && CF.noise2(wx / 70, wz / 70, 60) > 0.62;
      const top = (beach || desert) ? B.SAND : (cold ? B.SNOW : B.GRASS);
      const sub = (beach || desert) ? B.SAND : B.DIRT;
      for (let y = 0; y < ht; y++) {
        let b;
        if (y === 0) b = B.BEDROCK;
        else if (y < ht - 4) b = (y < ht - 7 && CF.hash3(wx, y, wz, 7) > 0.94) ? B.COBBLE : B.STONE;
        else if (y < ht - 1) b = sub;
        else b = top;
        d[lx + CS * (lz + CS * y)] = b;
      }
      // 洞窟
      for (let y = 2; y < ht - 6; y++) {
        if (CF.noise3(wx / 7, y / 5, wz / 7, 40) > 0.68) d[lx + CS * (lz + CS * y)] = B.AIR;
      }
      // 海
      for (let y = ht; y < CF.SEA; y++) d[lx + CS * (lz + CS * y)] = B.WATER;
    }

    // 木（チャンクの内側にだけ生やすので葉がはみ出さない）
    for (let lz = 3; lz < CS - 3; lz++) for (let lx = 3; lx < CS - 3; lx++) {
      const wx = ox + lx, wz = oz + lz;
      const ht = hs[lx + lz * CS];
      if (ht <= CF.SEA + 1 || ht >= 29) continue;
      if (d[lx + CS * (lz + CS * (ht - 1))] !== B.GRASS) continue;
      // 森の部分は木が多い
      const forest = CF.noise2(wx / 50, wz / 50, 80) > 0.5;
      if (CF.hash3(wx, 3, wz, 9) < (forest ? 0.94 : 0.982)) continue;
      const th = 4 + Math.floor(CF.hash3(wx, 4, wz, 10) * 2);
      for (let k = 0; k < th; k++) d[lx + CS * (lz + CS * (ht + k))] = B.WOOD;
      const cy = ht + th - 1;
      for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) for (let dz = -2; dz <= 2; dz++) {
        const d2 = dx * dx + dz * dz + dy * dy * 1.5;
        if (d2 > 5.5) continue;
        if (dy === 2 && dx * dx + dz * dz > 1) continue;
        const xx = lx + dx, yy = cy + dy, zz = lz + dz;
        if (yy < 0 || yy >= H) continue;
        const i = xx + CS * (zz + CS * yy);
        if (d[i] === B.AIR) d[i] = B.LEAVES;
      }
    }
  }

  function markDirty(cx, cz) {
    const n = CF.chunks.get(CF.key(cx, cz));
    if (n) n.dirty = true;
  }

  // チャンクを読み込む（編集済みならその内容を復元）
  CF.loadChunk = function (cx, cz) {
    const k = CF.key(cx, cz);
    const exist = CF.chunks.get(k);
    if (exist) return exist;
    const c = { cx: cx, cz: cz, data: new Uint8Array(CS * CS * H), modified: false, dirty: true, solid: null, water: null };
    if (CF.edits.has(k)) {
      c.data.set(CF.edits.get(k));
      c.modified = true;
    } else {
      fill(c);
    }
    CF.chunks.set(k, c);
    markDirty(cx - 1, cz); markDirty(cx + 1, cz); markDirty(cx, cz - 1); markDirty(cx, cz + 1);
    return c;
  };

  CF.unloadChunk = function (c) {
    const k = CF.key(c.cx, c.cz);
    if (c.modified) CF.edits.set(k, c.data);
    CF.disposeChunkMesh(c);
    CF.chunks.delete(k);
    markDirty(c.cx - 1, c.cz); markDirty(c.cx + 1, c.cz); markDirty(c.cx, c.cz - 1); markDirty(c.cx, c.cz + 1);
  };

  // 設置・破壊。隣のチャンクとの境界なら隣も作り直す
  CF.setBlock = function (x, y, z, b) {
    if (y < 0 || y >= H) return;
    const c = CF.chunkOf(x, z);
    if (!c) return;
    const lx = x - c.cx * CS, lz = z - c.cz * CS;
    c.data[lx + CS * (lz + CS * y)] = b;
    c.modified = true;
    CF.meshChunk(c);
    if (lx === 0) markAndMesh(c.cx - 1, c.cz);
    if (lx === CS - 1) markAndMesh(c.cx + 1, c.cz);
    if (lz === 0) markAndMesh(c.cx, c.cz - 1);
    if (lz === CS - 1) markAndMesh(c.cx, c.cz + 1);
  };
  function markAndMesh(cx, cz) {
    const n = CF.chunks.get(CF.key(cx, cz));
    if (n) CF.meshChunk(n);
  }

  // 視線の先のブロック（DDA）
  CF.raycast = function (ox, oy, oz, dx, dy, dz, max) {
    let x = Math.floor(ox), y = Math.floor(oy), z = Math.floor(oz);
    const sx = dx > 0 ? 1 : -1, sy = dy > 0 ? 1 : -1, sz = dz > 0 ? 1 : -1;
    const tdx = dx !== 0 ? Math.abs(1 / dx) : Infinity;
    const tdy = dy !== 0 ? Math.abs(1 / dy) : Infinity;
    const tdz = dz !== 0 ? Math.abs(1 / dz) : Infinity;
    let tx = dx !== 0 ? (dx > 0 ? x + 1 - ox : ox - x) * tdx : Infinity;
    let ty = dy !== 0 ? (dy > 0 ? y + 1 - oy : oy - y) * tdy : Infinity;
    let tz = dz !== 0 ? (dz > 0 ? z + 1 - oz : oz - z) * tdz : Infinity;
    let nx = 0, ny = 0, nz = 0;
    for (let i = 0; i < 300; i++) {
      const b = CF.blk(x, y, z);
      if (b !== B.AIR && b !== B.WATER) return { x: x, y: y, z: z, nx: nx, ny: ny, nz: nz };
      if (tx < ty && tx < tz) {
        if (tx > max) return null;
        x += sx; tx += tdx; nx = -sx; ny = 0; nz = 0;
      } else if (ty < tz) {
        if (ty > max) return null;
        y += sy; ty += tdy; nx = 0; ny = -sy; nz = 0;
      } else {
        if (tz > max) return null;
        z += sz; tz += tdz; nx = 0; ny = 0; nz = -sz;
      }
    }
    return null;
  };

  CF.overlapsPlayer = function (px, py, pz) {
    const p = CF.player, R = CF.PLAYER.R, Hh = CF.PLAYER.HEIGHT;
    return p.x - R < px + 1 && p.x + R > px &&
           p.y < py + 1 && p.y + Hh > py &&
           p.z - R < pz + 1 && p.z + R > pz;
  };

  CF.breakTarget = function () {
    const t = CF.target;
    if (!t) return;
    const b = CF.blk(t.x, t.y, t.z);
    if (b === B.AIR || b === B.WATER || b === B.BEDROCK) return;
    CF.setBlock(t.x, t.y, t.z, B.AIR);
    CF.emit('break', t.x, t.y, t.z, b);
  };

  CF.placeTarget = function () {
    const t = CF.target;
    if (!t) return;
    const px = t.x + t.nx, py = t.y + t.ny, pz = t.z + t.nz;
    const cur = CF.blk(px, py, pz);
    if ((cur === B.AIR || cur === B.WATER) && !CF.overlapsPlayer(px, py, pz)) {
      const id = CF.HOTBAR[CF.state.slot];
      if (CF.isItem(id)) return;   // アイテムは置けない（「使う」イベントになる）
      CF.setBlock(px, py, pz, id);
      CF.emit('place', px, py, pz, id);
    }
  };
})();
