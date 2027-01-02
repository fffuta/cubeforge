// モブ（V1.9）
//   羊・豚・鳥：昼の動物。のんびり歩き、たたかれると逃げる
//   ゾンビ：夜のサバイバル。追ってきて、触れると体力が減る
//   スケルトン：夜のサバイバル。少し離れて立ち、矢を撃つ
//   クリーパー：夜のサバイバル。近づくと点滅して爆発する（逃げれば爆発しない）
// 体力はモブごとに違う（KINDS の hp）。たたくと 1 減る。保存はしない
(function () {
  const CF = window.CF;
  const B = CF.B;
  const GRAVITY = 24;
  const SPAWN_EVERY = 1.5;            // 出現を試す間隔（秒）
  const SPAWN_MIN = 10, SPAWN_MAX = 18;
  const DESPAWN = 44;                 // これより遠いと消える
  const CHASE = 16;                   // 追い始める距離
  const HIT_COOL = 0.35;              // 連続で叩ける間隔
  const TOUCH_COOL = 1.0;             // ゾンビが触れられる間隔
  const ARROW_SPEED = 10;
  const ARROW_LIFE = 3;

  // 部品：s = 大きさ, o = 足元からの位置, c = 色, leg = 歩くとき揺れる, eye = 光らない（単色）
  const pt = function (s, o, c) { return { s: s, o: o, c: c }; };
  const lg = function (s, o, c) { return { s: s, o: o, c: c, leg: true }; };
  const ey = function (s, o, c) { return { s: s, o: o, c: c, eye: true }; };

  const KINDS = {
    sheep: {
      name: 'sheep', hostile: false, behavior: 'passive', hp: 6, speed: 1.0, height: 0.9, cap: 4, grass: true,
      parts: [
        pt([0.7, 0.55, 0.9], [0, 0.5, 0], 0xf2f2f2),
        pt([0.42, 0.42, 0.42], [0, 0.85, 0.45], 0xd8c8b0),
        ey([0.07, 0.07, 0.03], [0.11, 0.9, 0.675], 0x222222),
        ey([0.07, 0.07, 0.03], [-0.11, 0.9, 0.675], 0x222222),
        lg([0.16, 0.36, 0.16], [0.22, 0.18, 0.3], 0x5a4632),
        lg([0.16, 0.36, 0.16], [-0.22, 0.18, 0.3], 0x5a4632),
        lg([0.16, 0.36, 0.16], [0.22, 0.18, -0.3], 0x5a4632),
        lg([0.16, 0.36, 0.16], [-0.22, 0.18, -0.3], 0x5a4632)
      ]
    },
    pig: {
      name: 'pig', hostile: false, behavior: 'passive', hp: 6, speed: 1.1, height: 0.8, cap: 4, grass: true,
      parts: [
        pt([0.7, 0.55, 0.9], [0, 0.5, 0], 0xf0a0a8),
        pt([0.4, 0.4, 0.4], [0, 0.75, 0.5], 0xf4b4ba),
        ey([0.07, 0.07, 0.03], [0.13, 0.82, 0.715], 0x222222),
        ey([0.07, 0.07, 0.03], [-0.13, 0.82, 0.715], 0x222222),
        pt([0.22, 0.16, 0.08], [0, 0.66, 0.76], 0xe07c88),
        lg([0.16, 0.32, 0.16], [0.22, 0.16, 0.3], 0xd98c96),
        lg([0.16, 0.32, 0.16], [-0.22, 0.16, 0.3], 0xd98c96),
        lg([0.16, 0.32, 0.16], [0.22, 0.16, -0.3], 0xd98c96),
        lg([0.16, 0.32, 0.16], [-0.22, 0.16, -0.3], 0xd98c96)
      ]
    },
    chicken: {
      name: 'chicken', hostile: false, behavior: 'passive', hp: 3, speed: 1.3, height: 0.6, cap: 4, grass: true,
      parts: [
        pt([0.34, 0.32, 0.44], [0, 0.42, 0], 0xfafafa),
        pt([0.22, 0.22, 0.22], [0, 0.68, 0.18], 0xfafafa),
        ey([0.05, 0.05, 0.03], [0.07, 0.72, 0.3], 0x222222),
        ey([0.05, 0.05, 0.03], [-0.07, 0.72, 0.3], 0x222222),
        pt([0.1, 0.08, 0.1], [0, 0.66, 0.33], 0xf2b632),
        lg([0.06, 0.2, 0.06], [0.08, 0.1, 0], 0xf2b632),
        lg([0.06, 0.2, 0.06], [-0.08, 0.1, 0], 0xf2b632)
      ]
    },
    zombie: {
      name: 'zombie', hostile: true, behavior: 'chase', hp: 10, speed: 1.8, height: 1.85, cap: 4, grass: false,
      parts: [
        pt([0.5, 0.75, 0.26], [0, 1.1, 0], 0x2c5aa0),
        pt([0.45, 0.45, 0.45], [0, 1.62, 0], 0x6fae5a),
        lg([0.16, 0.7, 0.16], [0.36, 1.05, 0], 0x6fae5a),
        lg([0.16, 0.7, 0.16], [-0.36, 1.05, 0], 0x6fae5a),
        lg([0.2, 0.7, 0.2], [0.13, 0.35, 0], 0x2a3a5a),
        lg([0.2, 0.7, 0.2], [-0.13, 0.35, 0], 0x2a3a5a),
        ey([0.09, 0.09, 0.03], [0.11, 1.64, 0.235], 0x8a1010),
        ey([0.09, 0.09, 0.03], [-0.11, 1.64, 0.235], 0x8a1010)
      ]
    },
    skeleton: {
      name: 'skeleton', hostile: true, behavior: 'ranged', hp: 8, speed: 1.6, height: 1.85, cap: 3, grass: false,
      parts: [
        pt([0.36, 0.7, 0.2], [0, 1.1, 0], 0xd9d9cf),
        pt([0.4, 0.4, 0.4], [0, 1.6, 0], 0xe8e8df),
        lg([0.12, 0.62, 0.12], [0.3, 1.1, 0], 0xd0d0c6),
        lg([0.12, 0.62, 0.12], [-0.3, 1.1, 0], 0xd0d0c6),
        lg([0.14, 0.7, 0.14], [0.1, 0.35, 0], 0xd0d0c6),
        lg([0.14, 0.7, 0.14], [-0.1, 0.35, 0], 0xd0d0c6),
        ey([0.08, 0.08, 0.03], [0.1, 1.62, 0.215], 0x222222),
        ey([0.08, 0.08, 0.03], [-0.1, 1.62, 0.215], 0x222222)
      ]
    },
    creeper: {
      name: 'creeper', hostile: true, behavior: 'creeper', hp: 6, speed: 1.5, height: 1.6, cap: 3, grass: false,
      parts: [
        lg([0.22, 0.28, 0.22], [0.14, 0.14, 0.14], 0x3d8a40),
        lg([0.22, 0.28, 0.22], [-0.14, 0.14, 0.14], 0x3d8a40),
        lg([0.22, 0.28, 0.22], [0.14, 0.14, -0.14], 0x3d8a40),
        lg([0.22, 0.28, 0.22], [-0.14, 0.14, -0.14], 0x3d8a40),
        pt([0.5, 0.75, 0.5], [0, 0.655, 0], 0x4caf50),
        pt([0.5, 0.5, 0.5], [0, 1.3, 0], 0x5cbf60),
        ey([0.12, 0.12, 0.04], [0.12, 1.32, 0.26], 0x111111),
        ey([0.12, 0.12, 0.04], [-0.12, 1.32, 0.26], 0x111111),
        ey([0.2, 0.16, 0.04], [0, 1.12, 0.26], 0x111111)
      ]
    }
  };
  CF.mobKinds = KINDS;

  // 文言（ja / en。他の言語は英語）
  const MT = {
    ja: {
      sheep: '羊', pig: '豚', chicken: '鳥', zombie: 'ゾンビ', skeleton: 'スケルトン', creeper: 'クリーパー',
      killed: '{name}をたおした'
    },
    en: {
      sheep: 'Sheep', pig: 'Pig', chicken: 'Chicken', zombie: 'Zombie', skeleton: 'Skeleton', creeper: 'Creeper',
      killed: 'Defeated {name}'
    }
  };
  function mt(key, vars) {
    const d = MT[CF.lang()] || MT.en;
    let s = d[key] !== undefined ? d[key] : MT.en[key];
    if (typeof s !== 'string') s = key;
    if (vars) for (const k in vars) s = s.replace('{' + k + '}', vars[k]);
    return s;
  }

  const list = [];
  const arrows = [];
  const geo = new THREE.BoxGeometry(1, 1, 1);
  let spawnT = SPAWN_EVERY;

  CF.mobList = list;
  CF.mobArrows = arrows;

  function isNight() { return Math.cos(2 * Math.PI * CF.phase) > 0.5; }
  function count(kind) {
    let n = 0;
    for (let i = 0; i < list.length; i++) if (list[i].kind === kind) n++;
    return n;
  }

  function makeMob(kind, x, y, z) {
    const K = KINDS[kind];
    const group = new THREE.Group();
    const mob = {
      kind: kind, K: K, group: group, x: x, y: y, z: z, vy: 0, grounded: false,
      yaw: Math.random() * Math.PI * 2, dirX: 0, dirZ: 0, walkT: 0, idle: 0,
      hp: K.hp, flee: 0, flash: 0, cool: 0, hitCool: 0, dayT: 0, kvx: 0, kvz: 0,
      fuse: 0, shootT: 1.5, legs: [], mats: []
    };
    K.parts.forEach(function (p) {
      const tex = p.tex ? modTex(p.tex) : null;
      const mat = p.eye
        ? new THREE.MeshBasicMaterial({ color: p.c, map: tex })
        : new THREE.MeshLambertMaterial({ color: p.c, map: tex });
      if (!p.eye) mob.mats.push(mat);
      const m = new THREE.Mesh(geo, mat);
      m.scale.set(p.s[0], p.s[1], p.s[2]);
      m.position.set(p.o[0], p.o[1], p.o[2]);
      group.add(m);
      if (p.leg) mob.legs.push(m);
    });
    CF.scene.add(group);
    mob.view = viewOf(mob);
    return mob;
  }

  // MODのAIに渡す「モブの窓口」。モブの中身には直接触らせない
  function viewOf(m) {
    return {
      kind: m.kind,
      data: {},
      get x() { return m.x; }, get y() { return m.y; }, get z() { return m.z; },
      get hp() { return m.hp; }, set hp(v) { m.hp = v; },
      dist: function () { return Math.hypot(m.x - CF.player.x, m.z - CF.player.z); },
      toPlayer: function () {
        const dx = CF.player.x - m.x, dz = CF.player.z - m.z, d = Math.max(Math.hypot(dx, dz), 0.01);
        return [dx / d, dz / d];
      },
      move: function (dx, dz) {
        const L = Math.hypot(dx, dz);
        if (L > 1) { dx /= L; dz /= L; }
        m.dirX = dx; m.dirZ = dz;
      },
      stop: function () { m.dirX = 0; m.dirZ = 0; },
      jump: function () { if (m.grounded) { m.vy = 7.5; m.grounded = false; } },
      hurtPlayer: function (n) { CF.damage(+n || 1); },
      remove: function () { m.gone = true; }
    };
  }

  // MODの画像（data:URL）を、ドット絵のまま貼るテクスチャにする。同じ画像は1回だけ作る
  const texCache = {};
  function modTex(src) {
    if (texCache[src]) return texCache[src];
    const img = new Image();
    img.src = src;
    const t = new THREE.Texture(img);
    t.magFilter = THREE.NearestFilter;
    t.minFilter = THREE.NearestFilter;
    img.onload = function () { t.needsUpdate = true; };
    texCache[src] = t;
    return t;
  }

  // MODが作るモブの種類を登録する（reloadMods から呼ばれる）
  CF.registerMobKind = function (kind, opt) {
    const parts = (opt.parts || []).map(function (p) {
      return {
        s: p.size || [0.5, 0.5, 0.5], o: p.at || [0, 0, 0], c: p.color == null ? 0xffffff : p.color,
        tex: typeof p.tex === 'string' && /^data:image\//.test(p.tex) ? p.tex : null,
        leg: !!p.leg, eye: !!p.eye
      };
    });
    if (!parts.length) parts.push({ s: [0.6, 0.9, 0.6], o: [0, 0, 0], c: 0xffffff, tex: null, leg: false, eye: false });
    const ai = typeof opt.ai === 'function' ? opt.ai : null;
    KINDS[kind] = {
      mod: true, label: String(opt.name || opt.key), name: kind, hostile: !!opt.hostile,
      behavior: ai ? 'ai' : (opt.hostile ? 'chase' : 'passive'), ai: ai,
      spawn: opt.spawn || 'none', hp: +opt.hp || 6, speed: +opt.speed || 1.2, height: +opt.height || 1,
      cap: +opt.cap || 4, grass: false, parts: parts
    };
  };
  CF.clearModKinds = function () {
    Object.keys(KINDS).forEach(function (k) { if (KINDS[k].mod) delete KINDS[k]; });
  };

  // MODのAIを1回動かす。エラーが出たらそのモブの種類のAIは止める
  function runAi(m, dt) {
    try { m.K.ai(m.view, dt); }
    catch (e) { console.error(e); m.K.ai = null; m.K.behavior = 'passive'; }
  }

  function removeMob(m) {
    CF.scene.remove(m.group);
    m.group.children.forEach(function (c) { if (c.material) c.material.dispose(); });
    const i = list.indexOf(m);
    if (i >= 0) list.splice(i, 1);
  }

  // 足元（高さ y のマス）に、体の幅ぶんの障害があるか。water=true なら水も障害にする
  function blockedAt(x, y, z, water) {
    const r = 0.3;
    const y0 = Math.floor(y);
    const x0 = Math.floor(x - r), x1 = Math.floor(x + r - 1e-3);
    const z0 = Math.floor(z - r), z1 = Math.floor(z + r - 1e-3);
    for (let xx = x0; xx <= x1; xx++) for (let zz = z0; zz <= z1; zz++) {
      const b = CF.blk(xx, y0, zz);
      if (CF.isSolid(b) || (water && b === B.WATER)) return true;
    }
    return false;
  }

  // 水平に動かす。段差は1マスだけ跳び越える。動けなければ塞がっているとして true
  function moveH(m, dx, dz) {
    let bx = false, bz = false;
    if (dx !== 0) {
      const nx = m.x + dx;
      if (blockedAt(nx, m.y + 0.2, m.z, true)) {
        if (m.grounded && !blockedAt(nx, m.y + 1.05, m.z, true)) { m.vy = 7.5; m.grounded = false; }
        else bx = true;
      } else m.x = nx;
    }
    if (dz !== 0) {
      const nz = m.z + dz;
      if (blockedAt(m.x, m.y + 0.2, nz, true)) {
        if (m.grounded && !blockedAt(m.x, m.y + 1.05, nz, true)) { m.vy = 7.5; m.grounded = false; }
        else bz = true;
      } else m.z = nz;
    }
    return bx || bz;
  }

  function fall(m, dt) {
    if (m.grounded && !blockedAt(m.x, m.y - 0.05, m.z, false)) m.grounded = false;
    if (m.grounded) return;
    m.vy -= GRAVITY * dt;
    const ny = m.y + m.vy * dt;
    if (m.vy < 0 && blockedAt(m.x, ny, m.z, false)) {
      m.y = Math.floor(ny) + 1;
      m.vy = 0;
      m.grounded = true;
    } else {
      m.y = ny;
    }
  }

  // 散歩：ときどき止まり、ときどき向きを変えて歩く
  function wander(m, dt) {
    m.idle -= dt;
    if (m.idle <= 0) {
      if (Math.random() < 0.4) { m.dirX = 0; m.dirZ = 0; m.idle = 1.5 + Math.random() * 2.5; }
      else {
        const a = Math.random() * Math.PI * 2;
        m.dirX = Math.cos(a); m.dirZ = Math.sin(a);
        m.idle = 1.5 + Math.random() * 2;
      }
    }
  }

  // 出現：昼は動物、夜のサバイバルは怪物も出る。動物は草の上だけ
  function trySpawn(night) {
    const p = CF.player;
    const survival = CF.settings.mode === 'survival';
    const kinds = Object.keys(KINDS).filter(function (k) {
      const K = KINDS[k];
      if (count(k) >= K.cap) return false;
      if (K.mod) {
        if (K.spawn === 'none') return false;
        return K.spawn === 'any' || (K.spawn === 'night' ? night : !night);
      }
      return K.hostile ? (night && survival) : true;
    });
    if (!kinds.length) return;
    const kind = kinds[(Math.random() * kinds.length) | 0];
    const K = KINDS[kind];
    const a = Math.random() * Math.PI * 2;
    const d = SPAWN_MIN + Math.random() * (SPAWN_MAX - SPAWN_MIN);
    const gx = Math.floor(p.x + Math.cos(a) * d), gz = Math.floor(p.z + Math.sin(a) * d);
    if (!CF.chunkOf(gx, gz)) return;   // まだ読み込まれていない場所には出さない
    for (let y = Math.min(CF.H - 3, Math.floor(p.y) + 10); y >= 1; y--) {
      const g = CF.blk(gx, y, gz);
      if (!CF.isSolid(g)) continue;
      if (CF.blk(gx, y + 1, gz) !== B.AIR || CF.blk(gx, y + 2, gz) !== B.AIR) return;
      if (K.grass && g !== B.GRASS) return;
      list.push(makeMob(kind, gx + 0.5, y + 1, gz + 0.5));
      return;
    }
  }

  CF.spawnMob = function (kind, x, y, z) {
    if (!KINDS[kind]) return null;
    const m = makeMob(kind, x, y, z);
    list.push(m);
    return m;
  };

  function removeArrow(i) {
    const a = arrows[i];
    CF.scene.remove(a.mesh);
    a.mesh.material.dispose();
    arrows.splice(i, 1);
  }

  CF.clearMobs = function () {
    while (list.length) removeMob(list[list.length - 1]);
    while (arrows.length) removeArrow(arrows.length - 1);
  };

  // スケルトンの矢を撃つ（プレイヤーの体の中心へ）
  const arrowMat = function () { return new THREE.MeshBasicMaterial({ color: 0x3a2a1a }); };
  function fireArrow(m) {
    const p = CF.player;
    const ox = m.x, oy = m.y + 1.4, oz = m.z;
    const tx = p.x, ty = p.y + 1.2, tz = p.z;
    const dx = tx - ox, dy = ty - oy, dz = tz - oz;
    const len = Math.max(Math.hypot(dx, dy, dz), 0.01);
    const vx = dx / len * ARROW_SPEED, vy = dy / len * ARROW_SPEED, vz = dz / len * ARROW_SPEED;
    const mesh = new THREE.Mesh(geo, arrowMat());
    mesh.scale.set(0.12, 0.12, 0.6);
    mesh.position.set(ox, oy, oz);
    mesh.lookAt(ox + vx, oy + vy, oz + vz);
    CF.scene.add(mesh);
    arrows.push({ mesh: mesh, x: ox, y: oy, z: oz, vx: vx, vy: vy, vz: vz, life: ARROW_LIFE });
    CF.sfx('place');
  }

  function updateArrows(dt) {
    const p = CF.player;
    for (let i = arrows.length - 1; i >= 0; i--) {
      const a = arrows[i];
      a.life -= dt;
      a.x += a.vx * dt; a.y += a.vy * dt; a.z += a.vz * dt;
      if (a.life <= 0 || CF.isSolid(CF.blk(Math.floor(a.x), Math.floor(a.y), Math.floor(a.z)))) {
        removeArrow(i); continue;
      }
      const hd = Math.hypot(a.x - p.x, a.z - p.z);
      if (hd < 0.5 && a.y >= p.y - 0.2 && a.y <= p.y + 1.8) {
        CF.damage(2);
        removeArrow(i); continue;
      }
      a.mesh.position.set(a.x, a.y, a.z);
    }
  }

  // クリーパーの爆発（プレイヤーにだけ効く。地形は壊さない）
  function explode(m, dist) {
    const p = CF.player;
    if (dist < 3.2 && Math.abs(p.y - m.y) < 3) CF.damage(6);
    CF.sfx('break');
  }

  // 毎フレーム：出現、動き、攻撃、消える
  CF.updateMobs = function (dt) {
    const p = CF.player;
    const night = isNight();
    spawnT -= dt;
    if (spawnT <= 0) { spawnT = SPAWN_EVERY; trySpawn(night); }

    for (let i = list.length - 1; i >= 0; i--) {
      const m = list[i];
      const K = m.K;
      const ex = m.x - p.x, ez = m.z - p.z;
      const dist = Math.max(Math.hypot(ex, ez), 0.01);
      m.cool = Math.max(0, m.cool - dt);
      m.hitCool = Math.max(0, m.hitCool - dt);
      m.flash = Math.max(0, m.flash - dt);

      if (dist > DESPAWN || m.y < -2) { removeMob(m); continue; }

      let speed = K.speed;
      if (K.ai) {
        runAi(m, dt);
        if (m.gone) { removeMob(m); continue; }
      } else if (!K.hostile) {
        if (m.flee > 0) {
          m.flee -= dt;
          m.dirX = ex / dist; m.dirZ = ez / dist;
          speed = K.speed * 1.6;
        } else {
          wander(m, dt);
        }
      } else {
        if (!night) { m.dayT += dt; if (m.dayT > 4) { removeMob(m); continue; } }
        else m.dayT = 0;
        const toward = function () { m.dirX = -ex / dist; m.dirZ = -ez / dist; };
        if (K.behavior === 'chase') {
          if (dist < CHASE) toward(); else wander(m, dt);
          if (dist < 1.2 && Math.abs(p.y - m.y) < 1.8 && m.cool <= 0) {
            CF.damage(2);
            m.cool = TOUCH_COOL;
          }
        } else if (K.behavior === 'ranged') {
          if (dist < 5) { m.dirX = ex / dist; m.dirZ = ez / dist; }          // 離れる
          else if (dist < 14) {                                           // 立ち止まって撃つ
            m.dirX = 0; m.dirZ = 0;
            m.shootT -= dt;
            if (m.shootT <= 0) { fireArrow(m); m.shootT = 2.2; }
          } else if (dist < CHASE + 4) toward();
          else wander(m, dt);
        } else if (K.behavior === 'creeper') {
          if (m.fuse > 0) {
            m.dirX = 0; m.dirZ = 0;
            m.fuse -= dt;
            if (dist > 4.5) m.fuse = 0;                                   // 離れたら不発
            else if (m.fuse <= 0) { explode(m, dist); removeMob(m); continue; }
          } else if (dist < 2.5) {
            m.fuse = 1.5; m.dirX = 0; m.dirZ = 0;
          } else if (dist < CHASE) toward();
          else wander(m, dt);
        }
      }

      m.kvx *= Math.exp(-8 * dt);
      m.kvz *= Math.exp(-8 * dt);
      const mv = speed * dt;
      const blocked = moveH(m, m.dirX * mv + m.kvx * dt, m.dirZ * mv + m.kvz * dt);
      if (blocked && !K.hostile) m.idle = 0;
      fall(m, dt);

      const moving = Math.hypot(m.dirX, m.dirZ) > 0.01;
      if (moving) m.yaw = Math.atan2(m.dirX, m.dirZ);
      m.walkT += dt * (moving ? speed * 4 : 0);
      m.group.position.set(m.x, m.y, m.z);
      m.group.rotation.y = m.yaw;
      const swing = moving ? Math.sin(m.walkT) * 0.6 : 0;
      m.legs.forEach(function (leg, k) { leg.rotation.x = k % 2 ? -swing : swing; });

      // 点滅（爆発直前）か、叩かれたときの赤
      let red = m.flash > 0 ? 0x661111 : 0x000000;
      if (m.fuse > 0) red = Math.floor(m.fuse * 10) % 2 ? 0xffffff : 0x000000;
      m.mats.forEach(function (mat) { mat.emissive.setHex(red); });
    }
    updateArrows(dt);
  };

  // 叩く：レイがモブに当たれば叩いて true（ブロックは壊さない）。maxDist より手前にあるものだけ
  function rayBox(ox, oy, oz, dx, dy, dz, x0, y0, z0, x1, y1, z1) {
    let tmin = -Infinity, tmax = Infinity;
    const o = [ox, oy, oz], d = [dx, dy, dz], lo = [x0, y0, z0], hi = [x1, y1, z1];
    for (let i = 0; i < 3; i++) {
      if (Math.abs(d[i]) < 1e-9) {
        if (o[i] < lo[i] || o[i] > hi[i]) return null;
      } else {
        let t1 = (lo[i] - o[i]) / d[i], t2 = (hi[i] - o[i]) / d[i];
        if (t1 > t2) { const t = t1; t1 = t2; t2 = t; }
        tmin = Math.max(tmin, t1);
        tmax = Math.min(tmax, t2);
        if (tmin > tmax) return null;
      }
    }
    if (tmax < 0) return null;
    return Math.max(tmin, 0);
  }

  CF.mobAttack = function (ox, oy, oz, dx, dy, dz, maxDist) {
    let best = null, bestT = Infinity;
    list.forEach(function (m) {
      const h = m.K.height;
      const t = rayBox(ox, oy, oz, dx, dy, dz, m.x - 0.32, m.y, m.z - 0.32, m.x + 0.32, m.y + h, m.z + 0.32);
      if (t !== null && t <= maxDist && t < bestT) { best = m; bestT = t; }
    });
    if (!best) return false;
    if (best.hitCool > 0) return true;
    best.hitCool = HIT_COOL;
    best.hp -= 1;
    CF.emit('hit', best.view, 1);
    best.flash = 0.25;
    CF.sfx('break');
    const p = CF.player;
    const kx = best.x - p.x, kz = best.z - p.z, kd = Math.max(Math.hypot(kx, kz), 0.01);
    best.kvx = (kx / kd) * 3;
    best.kvz = (kz / kd) * 3;
    if (!best.K.hostile) { best.flee = 3; best.idle = 0; }
    if (best.hp <= 0) {
      CF.message(mt('killed', { name: best.K.label || mt(best.kind) }));
      CF.emit('kill', best.view, best.kind);
      removeMob(best);
    }
    return true;
  };

  CF.mobIsNight = isNight;
})();
