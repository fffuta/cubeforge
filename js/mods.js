// MOD：.cfmc（暗号化された命令の並び）だけに対応。JavaScript は読み込まず、実行もしない
(function () {
  const CF = window.CF;
  const KEY = 'cubeforge.mods', MAPKEY = 'cubeforge.blockmap', SETKEY = 'cubeforge.modsettings';

  // MODが作る設定（true/false）。値は「MODの id:キー」ごとに保存する
  CF.modToggles = [];
  CF.modValues = {};
  CF.setModToggle = function (item, v) {
    item.value = !!v;
    CF.modValues[item.key] = item.value;
    writeJSON(SETKEY, CF.modValues);
    if (item.onChange) { try { item.onChange(item.value); } catch (e) { CF.toast(String(e && e.message || e)); } }
  };
  const DEFAULT_HOTBAR = CF.HOTBAR.slice();

  CF.customBlocks = [];
  CF.handlers = {};
  CF.modList = [];
  CF.blockMap = {};
  CF.modRecipes = [];

  CF.emit = function (ev) {
    const list = CF.handlers[ev];
    if (!list) return;
    const args = Array.prototype.slice.call(arguments, 1);
    list.forEach(function (fn) {
      try { fn.apply(null, args); } catch (e) { console.error(e); }
    });
  };

  function readJSON(k, fb) {
    try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? fb : v; } catch (e) { return fb; }
  }
  function writeJSON(k, v) {
    try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; }
  }

  CF.saveMods = function () {
    writeJSON(KEY, CF.modList.map(function (m) {
      return { id: m.id, name: m.name, type: m.type, src: m.src, js: m.type === 'cfmc' ? '' : m.js, enabled: m.enabled };
    }));
  };

  function nextBlockId() {
    let max = CF.BUILTIN.length - 1;
    for (const k in CF.blockMap) if (CF.blockMap[k] > max) max = CF.blockMap[k];
    return max + 1;
  }

  function makeApi(m) {
    return {
      name: m.name,
      t: function (k, v) { return CF.t(k, v); },
      registerBlock: function (opt) {
        const mk = m.id + ':' + opt.key;
        if (!CF.blockMap[mk]) {
          CF.blockMap[mk] = nextBlockId();
          writeJSON(MAPKEY, CF.blockMap);
        }
        const id = CF.blockMap[mk];
        CF.customBlocks.push({
          id: id,
          name: String(opt.name || opt.key),
          color: typeof opt.color === 'number' ? opt.color : 0xffffff
        });
        return id;
      },
      blockId: function (key) { return CF.blockMap[m.id + ':' + key]; },
      setHotbarSlot: function (i, id) {
        if (i >= 0 && i < CF.HOTBAR.length) CF.HOTBAR[i] = id;
        if (CF.refreshHotbar) CF.refreshHotbar();
      },
      // リアル表現（影・AO・テクスチャ）を有効にする。影MODはこれを呼ぶだけ
      setRealism: function (on) { CF.setRealism(!!on); },
      // 設定画面に true/false の設定を追加する。{ key, label, default, onChange(v) }。戻り値は現在の値
      addToggle: function (opt) {
        const full = m.id + ':' + String(opt.key);
        const item = {
          key: full,
          label: String(opt.label || opt.key),
          value: full in CF.modValues ? !!CF.modValues[full] : !!opt.default,
          onChange: typeof opt.onChange === 'function' ? opt.onChange : null
        };
        CF.modToggles.push(item);
        if (item.onChange) { try { item.onChange(item.value); } catch (e) { m.error = String((e && e.message) || e); } }
        return item.value;
      },
      getToggle: function (key) {
        const t = CF.modToggles.find(function (x) { return x.key === m.id + ':' + String(key); });
        return t ? t.value : false;
      },
      // アイテム（置けないもの）を登録する。戻り値は id
      registerItem: function (opt) {
        const mk = m.id + ':' + opt.key;
        if (!CF.blockMap[mk]) {
          CF.blockMap[mk] = nextBlockId();
          writeJSON(MAPKEY, CF.blockMap);
        }
        const id = CF.blockMap[mk];
        CF.customBlocks.push({
          id: id, name: String(opt.name || opt.key),
          color: typeof opt.color === 'number' ? opt.color : 0xcccccc,
          item: true, icon: iconOf(opt.icon)
        });
        return id;
      },
      // モブの種類を登録する。parts の tex に画像（data:URL）を入れると、その絵になる。ai(self, dt) で動きを書く
      registerMob: function (opt) {
        CF.registerMobKind('mod:' + m.id + ':' + String(opt.key), opt);
        return String(opt.key);
      },
      spawnMob: function (key, x, y, z) { return !!CF.spawnMob('mod:' + m.id + ':' + String(key), x, y, z); },
      giveItem: function (id, n) {
        const left = CF.addItem(id, n || 1);
        if (CF.refreshHotbar) CF.refreshHotbar();
        return left;
      },
      // 作り方を足す。shape は ID の並び（例 [[a]] → out [b, 4]）、out は [id, 個数]
      addRecipe: function (opt) { CF.modRecipes.push({ shape: opt.shape, out: opt.out }); },
      // イベント：break(x,y,z,id) place(x,y,z,id) use(id,x,y,z) hit(mob,dmg) kill(mob,kind) tick(dt)
      on: function (ev, fn) { (CF.handlers[ev] = CF.handlers[ev] || []).push(fn); },
      message: function (text) { CF.toast(String(text)); },
      getBlock: function (x, y, z) { return CF.blk(x, y, z); },
      setBlock: function (x, y, z, id) { CF.setBlock(x, y, z, id); },
      player: function () { return { x: CF.player.x, y: CF.player.y, z: CF.player.z }; },
      mode: function () { return CF.settings.mode; },
      // 地形の問い合わせ（地図MODなどで使う）
      topBlock: function (x, z, fromY) {
        const top = Math.min(CF.H - 1, Math.floor(fromY));
        for (let y = top; y >= 0; y--) {
          const b = CF.blk(x, y, z);
          if (CF.isSolid(b)) return b;
        }
        return 0;
      },
      blockColor: function (id) {
        const d = CF.blockDef(id);
        return d.id ? d.top : 0x101820;
      },
      // 画面の重ね表示（地図など）とキー操作
      ui: {
        overlay: function (name, opts) { CF.addOverlay(m.id + ':' + name, opts); return name; },
        setSize: function (name, size) { CF.setOverlaySize(m.id + ':' + name, size); },
        key: function (code, fn) { CF.modKeys[code] = fn; }
      }
    };
  }

  const OLD_MSG = 'このMODは新しい形式に対応していません。MODCreator で .cfmc に作り直してください';

  // 有効なMODを読み直す（追加・削除・切り替えのたびに呼ぶ）
  CF.reloadMods = function () {
    CF.customBlocks = [];
    CF.handlers = {};
    CF.modToggles = [];
    CF.modValues = readJSON(SETKEY, {});
    CF.modKeys = {};
    CF.clearOverlays();
    CF.clearModKinds();
    CF.clearMobs();
    CF.modRecipes = [];
    CF.realism = false;
    // クリエイティブは初期ホットバーに戻す。サバイバルは拾った並びを残す（MODの設定は下で入り直す）
    if (CF.settings.mode === 'creative') for (let i = 0; i < DEFAULT_HOTBAR.length; i++) CF.HOTBAR[i] = DEFAULT_HOTBAR[i];
    CF.modList.forEach(function (m) {
      if (m.type !== 'cfmc') { m.error = OLD_MSG; return; }
      if (!m.prog && !m.js) return; // 読めなかったMOD（m.error はそのまま）
      m.error = null;
      if (!m.enabled) return;
      if (m.prog) runProgram(m, m.prog); else runMod(m);
    });
    CF.invalidateBlocks();
    CF.setRealism(CF.realism);
    if (CF.refreshHotbar) CF.refreshHotbar();
  };

  CF.initMods = function () {
    CF.modList = readJSON(KEY, []).map(function (m) {
      return {
        id: m.id, name: String(m.name || 'mod'), type: m.type || 'cfmc',
        src: String(m.src || ''), js: '', prog: null,
        enabled: m.enabled !== false, error: null
      };
    });
    CF.blockMap = readJSON(MAPKEY, {});
  };

  // ---------- 暗号化された MOD（.cfmc）：AES-GCM で暗号化し、base64 の文字列にする ----------
  // CFMC2：命令だけを書いた形式（JavaScript にはしない）
  const CFMC_PASS = 'cubeforge-cfmc-v1';
  let cfmcKey = null;
  function cfmcKeyP() {
    if (!cfmcKey) {
      cfmcKey = crypto.subtle.digest('SHA-256', new TextEncoder().encode(CFMC_PASS)).then(function (h) {
        return crypto.subtle.importKey('raw', h, { name: 'AES-GCM' }, false, ['decrypt']);
      });
    }
    return cfmcKey;
  }
  // 復号して { v: 1 | 2, text } を返す
  function decryptCfmc(text) {
    const t = String(text).trim();
    const v = t.indexOf('CFMC3') === 0 ? 3 : (t.indexOf('CFMC2') === 0 ? 2 : 0);
    if (!v) return Promise.reject(new Error('cfmc'));
    let bytes;
    try {
      const bin = atob(t.slice(5).trim());
      bytes = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    } catch (e) { return Promise.reject(new Error('cfmc')); }
    const iv = bytes.slice(0, 12), ct = bytes.slice(12);
    return cfmcKeyP()
      .then(function (k) { return crypto.subtle.decrypt({ name: 'AES-GCM', iv: iv }, k, ct); })
      .then(function (buf) { return { v: v, text: new TextDecoder().decode(buf) }; })
      .catch(function () { throw new Error('cfmc'); });
  }

  // ---------- 命令の形式（CFML）：1行に1つの命令。JavaScript は使わない ----------
  //   name "名前"                         （覚え書き。動きには関係しない）
  //   realism on|off
  //   setting キー "表示名" [on|off]        （設定画面の ON/OFF。最初の値は off）
  //   block キー "名前" #rrggbb
  //   hotbar 1〜9 キー                     （ホットバーの枠）
  //   message break|place キー [when 設定のキー] "文字"
  //   // で始まる行は、覚え書き
  const KEYRE = /^[a-z][a-z0-9_]{0,31}$/;
  function tokenize(line) {
    const out = [];
    const re = /"((?:\\.|[^"\\])*)"|(\S+)/g;
    let m;
    while ((m = re.exec(line))) {
      if (m[1] !== undefined) out.push({ s: m[1].replace(/\\(.)/g, '$1'), str: true });
      else out.push({ s: m[2], str: false });
    }
    return out;
  }
  CF.parseCfml = function (text) {
    const prog = [], blocks = {}, settings = {};
    const lines = String(text).split(/\r?\n/);
    for (let i = 0; i < lines.length; i++) {
      const no = i + 1;
      const line = lines[i].trim();
      if (!line || line.indexOf('//') === 0) continue;
      const fail = function (msg) { throw new Error('行 ' + no + '：' + msg); };
      const t = tokenize(line);
      const cmd = t[0].s;
      const need = function (k, what) { if (!t[k]) fail(what + 'が足りません'); return t[k].s; };
      if (cmd === 'name') {
        if (!t[1] || !t[1].str) fail('name の後は "名前" で囲んでください');
      } else if (cmd === 'realism') {
        const v = need(1, 'on か off');
        if (v !== 'on' && v !== 'off') fail('realism は on か off です');
        prog.push({ kind: 'realism', on: v === 'on', line: no });
      } else if (cmd === 'setting') {
        const key = need(1, 'キー');
        if (!KEYRE.test(key)) fail('設定のキーは英小文字で始め、英小文字・数字・_ だけにしてください');
        if (!t[2] || !t[2].str) fail('設定の表示名は "" で囲んでください');
        const v = t[3] ? t[3].s : 'off';
        if (v !== 'on' && v !== 'off') fail('最初の値は on か off です');
        if (settings[key]) fail('設定のキー「' + key + '」が重なっています');
        settings[key] = true;
        prog.push({ kind: 'setting', key: key, label: t[2].s, on: v === 'on', line: no });
      } else if (cmd === 'block') {
        const key = need(1, 'キー');
        if (!KEYRE.test(key)) fail('ブロックのキーは英小文字で始め、英小文字・数字・_ だけにしてください');
        if (!t[2] || !t[2].str) fail('ブロックの名前は "" で囲んでください');
        const c = need(3, '色（#rrggbb）');
        if (!/^#[0-9a-fA-F]{6}$/.test(c)) fail('色は #rrggbb の形で書いてください');
        if (blocks[key]) fail('ブロックのキー「' + key + '」が重なっています');
        blocks[key] = true;
        prog.push({ kind: 'block', key: key, name: t[2].s, color: parseInt(c.slice(1), 16), line: no });
      } else if (cmd === 'hotbar') {
        const slot = +need(1, '枠の番号');
        if (!(slot >= 1 && slot <= 9) || slot % 1 !== 0) fail('枠の番号は 1〜9 です');
        prog.push({ kind: 'hotbar', slot: slot, key: need(2, 'ブロックのキー'), line: no });
      } else if (cmd === 'message') {
        const ev = need(1, 'break か place');
        if (ev !== 'break' && ev !== 'place') fail('break か place を書いてください');
        const key = need(2, 'ブロックのキー');
        let when = null, k = 3;
        if (t[k] && !t[k].str && t[k].s === 'when') { when = need(k + 1, '設定のキー'); k += 2; }
        if (!t[k] || !t[k].str) fail('文字は "" で囲んでください');
        prog.push({ kind: 'message', event: ev, key: key, when: when, text: t[k].s, line: no });
      } else {
        fail('知らない命令「' + cmd + '」です');
      }
    }
    // 使う前に、ブロックや設定が書かれているかを確かめる
    prog.forEach(function (s) {
      if ((s.kind === 'hotbar' || s.kind === 'message') && !blocks[s.key]) throw new Error('行 ' + s.line + '：ブロック「' + s.key + '」がありません');
      if (s.when && !settings[s.when]) throw new Error('行 ' + s.line + '：設定「' + s.when + '」がありません');
    });
    return prog;
  };

  // 命令を、MOD の API の呼び出しとして実行する（文字列のコードは作らない）
  function runProgram(m, prog) {
    try {
      const api = makeApi(m);
      prog.forEach(function (s) {
        if (s.kind === 'realism' && s.on) api.setRealism(true);
        else if (s.kind === 'setting') api.addToggle({ key: s.key, label: s.label, default: s.on });
        else if (s.kind === 'block') api.registerBlock({ key: s.key, name: s.name, color: s.color });
      });
      prog.forEach(function (s) {
        if (s.kind === 'hotbar') api.setHotbarSlot(s.slot - 1, api.blockId(s.key));
        else if (s.kind === 'message') {
          api.on(s.event, function (x, y, z, id) {
            if (id === api.blockId(s.key) && (!s.when || api.getToggle(s.when))) api.message(s.text);
          });
        }
      });
    } catch (e) {
      m.error = String((e && e.message) || e);
      console.error(e);
    }
  }

  // 復号した内容から、MOD の中身（旧版の JavaScript か、命令の並び）を作る
  function loadedCfmc(d) {
    if (d.v === 3) return { js: d.text, prog: null };   // CFMC3：JavaScript（暗号化して入れる）
    return { js: '', prog: CF.parseCfml(d.text) };      // CFMC2：命令の形式
  }

  // JavaScript の MOD を動かす。api だけを渡す
  function runMod(m) {
    try {
      const fn = new Function('api', '"use strict";\n' + m.js);
      fn(makeApi(m));
    } catch (e) {
      m.error = String((e && e.message) || e);
      console.error(e);
    }
  }

  // 画像（data:URL）のアイコン。大きすぎるもの・画像以外は無視する
  function iconOf(src) {
    return typeof src === 'string' && /^data:image\/(png|jpeg|webp|gif);base64,/.test(src) && src.length < 2000000 ? src : null;
  }

  // 暗号化された MOD の中身は保存データに入れない。起動のたびに復号する
  CF.loadCfmcMods = function () {
    const list = CF.modList.filter(function (m) { return m.type === 'cfmc' && !m.js && !m.prog; });
    if (!list.length) return Promise.resolve();
    return Promise.all(list.map(function (m) {
      return decryptCfmc(m.src).then(loadedCfmc).then(function (out) {
        m.js = out.js; m.prog = out.prog;
      }, function (e) { m.error = String((e && e.message) || e); });
    })).then(function () { CF.reloadMods(); });
  };

  // ---------- 追加 ----------
  // .cfmc（暗号化した命令の並び）だけを受け付ける。変換エラーは Promise の reject になる
  CF.addModSource = function (name, type, src) {
    if (type !== 'cfmc') return Promise.reject(new Error('cfmc'));
    return decryptCfmc(src).then(loadedCfmc).then(function (out) {
      const id = 'm' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
      const m = { id: id, name: name, type: 'cfmc', src: src, js: out.js, prog: out.prog, enabled: true, error: null };
      CF.modList.push(m);
      CF.saveMods();
      CF.reloadMods();
      return m;
    });
  };

  CF.removeMod = function (m) {
    CF.modList = CF.modList.filter(function (x) { return x !== m; });
    CF.saveMods();
    CF.reloadMods();
  };

  // ---------- 画面の重ね表示（地図など） ----------
  CF.overlays = [];
  const CORNER = { tl: 'top:12px;left:12px', tr: 'top:12px;right:12px', bl: 'bottom:150px;left:12px', br: 'bottom:150px;right:12px' };

  CF.clearOverlays = function () {
    CF.overlays.forEach(function (o) { o.canvas.remove(); });
    CF.overlays = [];
  };

  CF.addOverlay = function (id, opts) {
    const size = opts.size || 150;
    const c = document.createElement('canvas');
    c.width = size; c.height = size;
    c.className = 'ovl';
    c.style.cssText = CORNER[opts.corner || 'tr'] + ';width:' + size + 'px;height:' + size + 'px';
    c.hidden = true;
    document.getElementById('overlays').appendChild(c);
    const o = { id: id, canvas: c, ctx: c.getContext('2d'), draw: opts.draw, fps: opts.fps || 4, last: 0 };
    CF.overlays.push(o);
    return o;
  };

  CF.setOverlaySize = function (id, size) {
    CF.overlays.forEach(function (o) {
      if (o.id !== id) return;
      o.canvas.width = size; o.canvas.height = size;
      o.canvas.style.width = size + 'px'; o.canvas.style.height = size + 'px';
    });
  };

  // 毎フレーム呼ぶ。描画は fps に合わせて間引く
  CF.drawOverlays = function (now, info) {
    CF.overlays.forEach(function (o) {
      o.canvas.hidden = !CF.state.playing;
      if (!CF.state.playing || now - o.last < 1000 / o.fps) return;
      o.last = now;
      try { o.draw(o.ctx, o.canvas.width, o.canvas.height, info); } catch (e) { console.error(e); }
    });
  };

})();
