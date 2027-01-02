// Cubeforge: 共通の定数・乱数・ノイズ・ブロック定義
const CF = (window.CF = window.CF || {});
CF.VERSION = '3.0';

CF.CS = 16;          // チャンクの一辺（マス）
CF.H = 64;           // 世界の高さ（マス）
CF.SEA = 20;         // 海面の高さ
CF.PLAYER = { R: 0.3, HEIGHT: 1.8, EYE: 1.62 };
CF.BLANK_TILE = 63;  // 無地（白）のタイル。MODのブロックはこれに色を掛けて描く

CF.B = { AIR: 0, GRASS: 1, DIRT: 2, STONE: 3, SAND: 4, WOOD: 5, LEAVES: 6, SNOW: 7, WATER: 8, BEDROCK: 9, PLANKS: 10, COBBLE: 11, GLASS: 12, BRICK: 13 };

// 組み込みブロック。id は添字と一致する
CF.BUILTIN = [
  { key: 'air' },
  { key: 'grass',   top: 0x6fae3c, side: 0x7a5a38, bottom: 0x7a5a38 },
  { key: 'dirt',    top: 0x8b6a42, side: 0x8b6a42, bottom: 0x8b6a42 },
  { key: 'stone',   top: 0x8d9096, side: 0x8d9096, bottom: 0x8d9096 },
  { key: 'sand',    top: 0xe0cc8a, side: 0xd6c281, bottom: 0xd6c281 },
  { key: 'wood',    top: 0xb08c5a, side: 0x5e4228, bottom: 0xb08c5a },
  { key: 'leaves',  top: 0x3c8a3a, side: 0x3c8a3a, bottom: 0x3c8a3a },
  { key: 'snow',    top: 0xf1f6fb, side: 0xdde6ee, bottom: 0xc9d4df },
  { key: 'water',   top: 0x2f73d6, side: 0x2f73d6, bottom: 0x2f73d6 },
  { key: 'bedrock', top: 0x3b3d40, side: 0x3b3d40, bottom: 0x3b3d40 },
  { key: 'planks',  top: 0xc08f55, side: 0xb07f48, bottom: 0xc08f55 },
  { key: 'cobble',  top: 0x6b6e74, side: 0x62656b, bottom: 0x6b6e74 },
  { key: 'glass',   top: 0xbfe9ff, side: 0xbfe9ff, bottom: 0xbfe9ff },
  { key: 'brick',   top: 0x9b4f3a, side: 0x9b4f3a, bottom: 0x9b4f3a }
];

// MODが登録したブロック { id, name, color }
CF.customBlocks = [];
CF.nextCustomId = 12;

// id から表示用の定義を返す
CF.blockDef = function (id) {
  if (id < CF.BUILTIN.length) {
    const d = CF.BUILTIN[id];
    if (!d.key || id === 0) return { id: 0, name: '', top: 0, side: 0, bottom: 0, custom: false };
    return { id: id, name: CF.t('block.' + d.key), top: d.top, side: d.side, bottom: d.bottom, custom: false };
  }
  for (let i = 0; i < CF.customBlocks.length; i++) {
    const c = CF.customBlocks[i];
    if (c.id === id) return { id: id, name: c.name, top: c.color, side: c.color, bottom: c.color, custom: true, item: !!c.item, icon: c.icon || null };
  }
  return { id: 0, name: '', top: 0, side: 0, bottom: 0, custom: false };
};

// MODのアイテム（置けないもの）か
CF.isItem = function (id) {
  return id >= CF.BUILTIN.length && CF.customBlocks.some(function (c) { return c.id === id && c.item; });
};

// クリエイティブの初期ホットバー。サバイバルは最初は空（0）で、拾ったものが入る
CF.DEFAULT_HOTBAR = [1, 2, 3, 10, 11, 5, 6, 4, 13];
CF.HOTBAR = CF.DEFAULT_HOTBAR.slice();

CF.SEED = (Math.random() * 1e9) | 0;

// 整数座標から 0..1 の決定的な乱数
CF.hash3 = function (x, y, z, s) {
  let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^
          Math.imul(z | 0, 1274126177) ^ Math.imul((s + CF.SEED) | 0, 2246822519);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
};

// 2Dバリューノイズ
CF.noise2 = function (x, z, s) {
  const xi = Math.floor(x), zi = Math.floor(z), fx = x - xi, fz = z - zi;
  const ux = fx * fx * (3 - 2 * fx), uz = fz * fz * (3 - 2 * fz);
  const h = CF.hash3;
  const a = h(xi, 0, zi, s), b = h(xi + 1, 0, zi, s), c = h(xi, 0, zi + 1, s), d = h(xi + 1, 0, zi + 1, s);
  return a + (b - a) * ux + (c - a) * uz + (a - b - c + d) * ux * uz;
};

// 3Dバリューノイズ（洞窟用）
CF.noise3 = function (x, y, z, s) {
  const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z);
  const fx = x - xi, fy = y - yi, fz = z - zi;
  const ux = fx * fx * (3 - 2 * fx), uy = fy * fy * (3 - 2 * fy), uz = fz * fz * (3 - 2 * fz);
  const h = CF.hash3;
  const c000 = h(xi, yi, zi, s),         c100 = h(xi + 1, yi, zi, s);
  const c010 = h(xi, yi + 1, zi, s),     c110 = h(xi + 1, yi + 1, zi, s);
  const c001 = h(xi, yi, zi + 1, s),     c101 = h(xi + 1, yi, zi + 1, s);
  const c011 = h(xi, yi + 1, zi + 1, s), c111 = h(xi + 1, yi + 1, zi + 1, s);
  const x00 = c000 + (c100 - c000) * ux, x10 = c010 + (c110 - c010) * ux;
  const x01 = c001 + (c101 - c001) * ux, x11 = c011 + (c111 - c011) * ux;
  const y0 = x00 + (x10 - x00) * uy, y1 = x01 + (x11 - x01) * uy;
  return y0 + (y1 - y0) * uz;
};

CF.tileOf = (id, kind) => (id - 1) * 3 + kind; // kind: 0=上 1=側 2=底
CF.isOpaque = b => b !== CF.B.AIR && b !== CF.B.WATER && b !== CF.B.LEAVES && b !== CF.B.GLASS;
CF.isSolid = b => b !== CF.B.AIR && b !== CF.B.WATER;
