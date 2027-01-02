// UI：ホットバー、体力、メニュー、設定、操作設定、MOD管理、トースト、タッチ表示
(function () {
  const CF = window.CF;
  const $ = id => document.getElementById(id);
  const el = (tag, cls) => { const e = document.createElement(tag); if (cls) e.className = cls; return e; };
  const btn = (label, cls, fn) => {
    const b = el('button', cls); b.textContent = label;
    if (fn) b.addEventListener('click', fn);
    return b;
  };

  CF.state = { playing: false, locked: false, slot: 0 };
  let slotEls = [];
  let toastTimer = null;

  CF.message = function (text) { $('msg').textContent = text; };
  CF.toast = function (text) {
    const t = $('toast');
    t.textContent = text;
    t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.remove('show'); }, 2200);
  };

  function labelOf(x) { return x.indexOf('set.') === 0 ? CF.t(x) : x; }

  // ---------- ホットバー ----------
  CF.buildHotbar = function () {
    const hb = $('hotbar');
    hb.innerHTML = '';
    slotEls = CF.HOTBAR.map(function (id, i) {
      // サバイバルでは、持ち物が 0 になったアイテムはスロットから消す（表示も出さない）
      if (CF.settings.mode === 'survival') CF.HOTBAR[i] = CF.stacks[i] ? CF.stacks[i].id : 0;
      id = CF.HOTBAR[i];
      const d = el('div', 'slot');
      const hex = id ? CF.blockDef(id).top.toString(16).padStart(6, '0') : '';
      const st = CF.settings.mode === 'survival' ? CF.stacks[i] : null;
      const cnt = (st && st.n > 1) ? '<span class="scnt">×' + st.n + '</span>' : '';
      d.innerHTML = '<b>' + (i + 1) + '</b><div class="swatch' + (id ? '' : ' none') + '"' +
        (id ? ' style="' + (CF.blockDef(id).icon ? 'background:center/cover no-repeat url(' + CF.blockDef(id).icon + ')' : 'background:#' + hex) + '"' : '') + '></div>' + cnt;
      // タップ（スマホ）やクリックで枠を選ぶ
      d.addEventListener('pointerdown', function (e) { e.stopPropagation(); e.preventDefault(); CF.selectSlot(i); });
      hb.appendChild(d);
      return d;
    });
    CF.selectSlot(CF.state.slot);
  };
  CF.refreshHotbar = CF.buildHotbar;

  CF.selectSlot = function (i) {
    const n = CF.HOTBAR.length;
    CF.state.slot = ((i % n) + n) % n;
    slotEls.forEach(function (s, k) { s.classList.toggle('on', k === CF.state.slot); });
    CF.updateBlockName();
  };

  // 選択中のブロック名。サバイバルでは在庫数も出す
  CF.updateBlockName = function () {
    const id = CF.HOTBAR[CF.state.slot];
    if (!id) { $('blockname').textContent = CF.t('ui.emptySlot'); return; }
    const cnt = CF.settings.mode === 'survival' ? ' ×' + CF.countOf(id) : '';
    $('blockname').textContent = CF.blockDef(id).name + cnt;
  };

  // ---------- 体力（ハート） ----------
  CF.updateHearts = function () {
    const h = $('hearts');
    const survival = CF.settings.mode === 'survival';
    h.hidden = !survival;
    if (!survival) return;
    const hp = CF.player.hp;
    const n = CF.MAX_HP / 2;
    let s = '';
    for (let i = 0; i < n; i++) {
      const v = hp - i * 2;
      s += '<span class="heart' + (v >= 2 ? '' : (v >= 1 ? ' half' : ' empty')) + '">♥</span>';
    }
    h.innerHTML = s;
  };

  // ---------- 情報表示 ----------
  CF.updateInfo = function (phase) {
    const p = CF.player;
    const hh = Math.floor(phase * 24), mm = Math.floor((phase * 24 - hh) * 60);
    let text = 'Cubeforge · ' + CF.t('mode.' + CF.settings.mode) + '\n' +
      CF.t('info.coords') + '  ' + Math.floor(p.x) + ' / ' + Math.floor(p.y) + ' / ' + Math.floor(p.z) + '\n' +
      CF.t('info.time') + '  ' + String(hh).padStart(2, '0') + ':' + String(mm).padStart(2, '0');
    if (CF.target && CF.state.playing) {
      text += '\n' + CF.t('info.target') + '  ' + CF.blockDef(CF.blk(CF.target.x, CF.target.y, CF.target.z)).name;
    }
    $('info').textContent = text;
  };

  // ---------- 画面の切り替え ----------
  function touchVisible() {
    const m = CF.settings.touchUI;
    if (m === 'on') return true;
    if (m === 'off') return false;
    return !!CF.isTouch;
  }

  CF.updateTouchVisibility = function () {
    $('touch').hidden = !(CF.state.playing && touchVisible());
    $('touch').style.setProperty('--ts', CF.settings.touchScale);
    $('btn-down').hidden = CF.settings.mode !== 'creative';
  };

  const PANELS = ['title', 'create', 'main', 'settings', 'controls', 'mods'];
  function showPanel(which) {
    PANELS.forEach(function (p) { $('menu-' + p).hidden = p !== which; });
    if (which === 'controls') buildControls();
    if (which === 'settings') buildSettings();
  }
  CF.showPanel = showPanel;
  // 設定などから戻る先：ワールドを開いていれば一時停止メニュー、いなければスタート画面
  function homePanel() { return CF.worldId ? 'main' : 'title'; }

  CF.setPlaying = function (v) {
    CF.state.playing = v;
    $('menu').hidden = v;
    if (v) $('menu').classList.remove('title-mode');
    if (v) { $('inventory').hidden = true; CF.state.inv = false; }
    $('crosshair').hidden = !v || (!CF.state.locked && !CF.isTouch);
    CF.updateTouchVisibility();
    if (!v) {
      for (const k in CF.keys) CF.keys[k] = false;
      CF.input.jump = CF.input.doBreak = CF.input.doPlace = false;
    }
  };

  CF.openMenu = function () {
    if (document.pointerLockElement) document.exitPointerLock();
    CF.setPlaying(false);
    showPanel('main');
    $('menu').hidden = false;
  };

  // ---------- 設定 ----------
  const DEF = [
    { key: 'lang', label: 'set.lang', type: 'select', apply: 'lang',
      options: () => [['auto', 'set.langAuto'], ['ja', '日本語'], ['en', 'English'], ['zh', '中文'], ['ko', '한국어'], ['es', 'Español']] },
    { key: 'mode', label: 'set.mode', type: 'select', apply: 'mode',
      options: () => [['survival', 'mode.survival'], ['creative', 'mode.creative']] },
    { g: 'grp.render' },
    { key: 'quality', label: 'set.quality', type: 'select', apply: 'quality',
      options: () => [['auto', 'set.qAuto'], ['low', 'set.qLow'], ['normal', 'set.qNormal'], ['high', 'set.qHigh']] },
    { key: 'renderChunks', label: 'set.renderChunks', type: 'range', min: 2, max: 8, step: 1, unit: 'unit.chunk', apply: 'fog' },
    { key: 'shadows', label: 'set.shadows', type: 'select', apply: 'shadows',
      options: () => [['off', 'set.shadowsOff'], ['low', 'set.shadowsLow'], ['high', 'set.shadowsHigh']] },
    { key: 'ao', label: 'set.ao', type: 'toggle', apply: 'mesh' },
    { key: 'texture', label: 'set.texture', type: 'toggle', apply: 'mesh' },
    { key: 'stars', label: 'set.stars', type: 'toggle', apply: 'none' },
    { key: 'clouds', label: 'set.clouds', type: 'toggle', apply: 'none' },
    { key: 'fov', label: 'set.fov', type: 'range', min: 50, max: 100, step: 1, unit: 'unit.deg', apply: 'fov' },
    { key: 'showFps', label: 'set.fps', type: 'toggle', apply: 'fps' },
    { g: 'grp.control' },
    { key: 'sensitivity', label: 'set.sens', type: 'range', min: 0.3, max: 3, step: 0.1, unit: 'unit.times', dec: 1, apply: 'none' },
    { key: 'invertY', label: 'set.invertY', type: 'toggle', apply: 'none' },
    { key: 'padSens', label: 'set.padSens', type: 'range', min: 0.3, max: 3, step: 0.1, unit: 'unit.times', dec: 1, apply: 'none' },
    { key: 'padInvertY', label: 'set.padInvert', type: 'toggle', apply: 'none' },
    { key: 'touchUI', label: 'set.touchUI', type: 'select', apply: 'touch',
      options: () => [['auto', 'set.touchAuto'], ['on', 'set.touchOn'], ['off', 'set.touchOff']] },
    { key: 'touchScale', label: 'set.touchScale', type: 'range', min: 0.8, max: 1.6, step: 0.1, unit: 'unit.times', dec: 1, apply: 'touch' },
    { g: 'grp.time' },
    { key: 'dayLength', label: 'set.dayLength', type: 'range', min: 60, max: 600, step: 30, unit: 'unit.sec', apply: 'none' },
    { g: 'grp.sound' },
    { key: 'sound', label: 'set.sound', type: 'toggle', apply: 'sound' },
    { key: 'volume', label: 'set.volume', type: 'range', min: 0, max: 1, step: 0.05, unit: '', dec: 2, apply: 'sound' }
  ];

  function applySetting(kind) {
    if (kind === 'fog') CF.applyFog();
    else if (kind === 'shadows') CF.applyShadows();
    else if (kind === 'quality') CF.applyQuality();
    else if (kind === 'mesh') { CF.applyMaterials(); CF.rebuildAll(); }
    else if (kind === 'fov') CF.applyFov();
    else if (kind === 'fps') $('fps').hidden = !CF.settings.showFps;
    else if (kind === 'touch') CF.updateTouchVisibility();
    else if (kind === 'sound') { CF.updateVolume(); if (CF.settings.sound) CF.unlockAudio(); }
    else if (kind === 'mode') { CF.applyStartHotbar(); CF.updateTouchVisibility(); CF.updateHearts(); CF.player.vy = 0; }
    else if (kind === 'lang') { CF.applyI18n(); CF.invalidateBlocks(); CF.refreshAllUI(); }
  }

  function buildSettings() {
    const list = $('settings-list');
    list.innerHTML = '';
    DEF.forEach(function (d) {
      if (d.g) {
        const g = el('div', 'group');
        g.textContent = CF.t(d.g);
        list.appendChild(g);
        return;
      }
      const row = el('div', 'row');
      const label = el('span');
      label.textContent = CF.t(d.label);
      row.appendChild(label);

      const ctl = el('div', 'ctl');
      const cur = CF.settings[d.key];

      if (d.type === 'range') {
        const input = el('input');
        input.type = 'range';
        input.min = d.min; input.max = d.max; input.step = d.step;
        input.value = cur;
        const out = el('output');
        const fmt = function (v) {
          const u = d.unit ? CF.t(d.unit) : '';
          const sep = (d.unit === 'unit.deg' || d.unit === 'unit.times') ? '' : ' ';
          return Number(v).toFixed(d.dec || 0) + (u ? sep + u : '');
        };
        out.textContent = fmt(cur);
        input.addEventListener('input', function () {
          const v = Number(input.value);
          out.textContent = fmt(v);
          CF.settings[d.key] = v;
          CF.saveSettings();
          applySetting(d.apply);
        });
        ctl.appendChild(input);
        ctl.appendChild(out);
      } else if (d.type === 'select') {
        const sel = el('select');
        d.options().forEach(function (o) {
          const opt = el('option');
          opt.value = o[0];
          opt.textContent = labelOf(o[1]);
          if (o[0] === cur) opt.selected = true;
          sel.appendChild(opt);
        });
        sel.addEventListener('change', function () {
          CF.settings[d.key] = sel.value;
          CF.saveSettings();
          applySetting(d.apply);
        });
        ctl.appendChild(sel);
      } else if (d.type === 'toggle') {
        const b = el('button', 'toggle');
        b.setAttribute('aria-pressed', String(!!cur));
        b.textContent = cur ? CF.t('set.on') : CF.t('set.off');
        b.addEventListener('click', function () {
          const v = !CF.settings[d.key];
          CF.settings[d.key] = v;
          b.setAttribute('aria-pressed', String(v));
          b.textContent = v ? CF.t('set.on') : CF.t('set.off');
          CF.saveSettings();
          applySetting(d.apply);
        });
        ctl.appendChild(b);
      }
      row.appendChild(ctl);
      list.appendChild(row);
    });

    // MODが作った設定（true/false）
    if (CF.modToggles.length) {
      const mg = el('div', 'group');
      mg.textContent = CF.t('grp.mods');
      list.appendChild(mg);
      CF.modToggles.forEach(function (item) {
        const row = el('div', 'row');
        const label = el('span'); label.textContent = item.label;
        const ctl = el('div', 'ctl');
        const b = el('button', 'toggle');
        const paint = function () {
          b.setAttribute('aria-pressed', String(item.value));
          b.textContent = item.value ? CF.t('set.on') : CF.t('set.off');
        };
        paint();
        b.addEventListener('click', function () { CF.setModToggle(item, !item.value); paint(); });
        ctl.appendChild(b);
        row.appendChild(label); row.appendChild(ctl);
        list.appendChild(row);
      });
    }

    // リアル表現の状態（MODで決まるので読み取り専用）
    const rs = el('div', 'row');
    const rl = el('span'); rl.textContent = CF.t('ui.realismStatus');
    const rv = el('span', 'status'); rv.textContent = CF.realism ? CF.t('ui.realismOn') : CF.t('ui.realismOff');
    rs.appendChild(rl); rs.appendChild(rv);
    list.appendChild(rs);
  }

  // ---------- 操作設定（キーボード割り当て・コントローラーの説明） ----------
  function keyName(code) {
    const names = { Mouse0: 'Mouse L', Mouse1: 'Mouse M', Mouse2: 'Mouse R', Space: 'Space', ShiftLeft: 'Shift L',
      ShiftRight: 'Shift R', ControlLeft: 'Ctrl L', ControlRight: 'Ctrl R', Escape: 'Esc', AltLeft: 'Alt L' };
    if (names[code]) return names[code];
    if (code.indexOf('Key') === 0) return code.slice(3);
    if (code.indexOf('Digit') === 0) return code.slice(5);
    return code;
  }

  function buildControls() {
    const list = $('controls-list');
    list.innerHTML = '';
    CF.KEY_ACTIONS.forEach(function (a) {
      const row = el('div', 'row');
      const label = el('span'); label.textContent = CF.t('key.' + a);
      const b = el('button', 'keybtn');
      b.textContent = keyName(CF.keymap[a]);
      b.addEventListener('click', function () {
        b.textContent = CF.t('ui.pressKey');
        CF.rebinding = function (code) {
          CF.rebinding = null;
          if (code) {
            // 同じキーが別の操作にあれば入れ替える
            for (const other in CF.keymap) {
              if (other !== a && CF.keymap[other] === code) CF.keymap[other] = CF.keymap[a];
            }
            CF.keymap[a] = code;
            CF.settings.keys = Object.assign({}, CF.keymap);
            CF.saveSettings();
          }
          buildControls();
        };
      });
      row.appendChild(label); row.appendChild(b);
      list.appendChild(row);
    });

    $('pad-map').textContent = CF.t('ui.padMap');
  }

  // ---------- MOD ----------
  function buildMods() {
    const list = $('mods-list');
    list.innerHTML = '';
    if (!CF.modList.length) {
      const p = el('p', 'lead');
      p.textContent = CF.t('ui.modNone');
      list.appendChild(p);
      return;
    }
    CF.modList.forEach(function (m) {
      const row = el('div', 'modrow');
      const info = el('div');
      const name = el('span');
      name.textContent = m.name + '  [' + m.type.toUpperCase() + ']';
      const sub = el('small');
      if (m.error) {
        sub.className = 'bad';
        sub.textContent = CF.t('ui.modErr') + ': ' + m.error;
      } else {
        sub.textContent = m.enabled ? CF.t('ui.modOn') : CF.t('ui.modOff');
      }
      info.appendChild(name);
      info.appendChild(sub);

      const ctl = el('div', 'ctl');
      const tg = btn(m.enabled ? CF.t('ui.modOn') : CF.t('ui.modOff'), 'toggle', function () {
        m.enabled = !m.enabled;
        CF.saveMods();
        CF.reloadMods();
        buildMods();
      });
      tg.setAttribute('aria-pressed', String(m.enabled));
      const del = btn(CF.t('ui.modDel'), '', function () {
        CF.removeMod(m);
        buildMods();
      });
      ctl.appendChild(tg);
      ctl.appendChild(del);

      row.appendChild(info);
      row.appendChild(ctl);
      list.appendChild(row);
    });
  }

  function addFromFile(name, src) {
    return CF.addModSource(name, 'cfmc', src).then(function (m) {
      buildMods();
      CF.toast(m.error ? CF.t('ui.modErr') : CF.t('ui.modOk'));
    }).catch(function (e) {
      // 行番号つきのエラー（命令の書き間違い）はそのまま見せる
      const msg = (e && e.message && e.message !== 'cfmc') ? e.message : CF.t('ui.modBad');
      CF.toast(msg);
      CF.message(msg);
    });
  }

  // ---------- インベントリ ----------
  // 所持できるブロック：組み込みと MOD のブロック
  CF.allItems = function () {
    const out = [];
    for (let id = 1; id < CF.BUILTIN.length; id++) out.push(id);
    CF.customBlocks.forEach(function (c) { out.push(c.id); });
    return out;
  };

  CF.resumePlay = function () {
    if (CF.isTouch) { CF.setPlaying(true); return; }
    const canvas = $('view');
    const p = canvas.requestPointerLock && canvas.requestPointerLock();
    if (p && p.catch) p.catch(function () { CF.setPlaying(true); });
    else if (!p) CF.setPlaying(true);
  };

  CF.toggleInventory = function () {
    if (CF.state.inv) { CF.craftReturn(); CF.resumePlay(); }
    else if (CF.state.playing) CF.openInventory();
  };

  CF.openInventory = function () {
    if (document.pointerLockElement) document.exitPointerLock();
    CF.setPlaying(false);
    CF.state.inv = true;
    $('menu').hidden = true;
    $('inventory').hidden = false;
    CF.buildInventory();
  };

  // ---------- 全体の再描画（言語変更など） ----------
  CF.refreshAllUI = function () {
    CF.buildHotbar();
    buildSettings();
    buildMods();
    if (!$('menu-controls').hidden) buildControls();
    CF.applyI18n();
    CF.updateHearts();
  };

  // はじめる／遊ぶ：ポインターロックを取ってメニューを閉じる（クリックの中で呼ぶこと）
  CF.startPlay = function () {
    CF.unlockAudio();
    if (CF.isTouch) { CF.setPlaying(true); return; }
    const canvas = $('view');
    const p = canvas.requestPointerLock && canvas.requestPointerLock();
    if (p && p.catch) p.catch(function () { CF.setPlaying(true); });
    else if (!p) CF.setPlaying(true);
  };

  // ---------- 初期化 ----------
  CF.initUI = function () {
    CF.buildHotbar();
    buildSettings();
    buildMods();
    CF.updateHearts();
    $('fps').hidden = !CF.settings.showFps;
    CF.updateTouchVisibility();

    $('b-start').addEventListener('click', function () { CF.startPlay(); });
    $('b-settings').addEventListener('click', function () { showPanel('settings'); });
    $('b-controls').addEventListener('click', function () { showPanel('controls'); });
    $('b-mods').addEventListener('click', function () { showPanel('mods'); });
    $('b-back').addEventListener('click', function () { showPanel(homePanel()); });
    $('b-controls-back').addEventListener('click', function () { showPanel(homePanel()); });
    $('b-modback').addEventListener('click', function () { showPanel(homePanel()); });
    $('b-save').addEventListener('click', function () { CF.saveWorld(); });
    $('b-reset').addEventListener('click', function () {
      CF.resetSettings();
      buildSettings();
      $('fps').hidden = !CF.settings.showFps;
      CF.rebuildKeymap();
      CF.applyFov(); CF.applyFog(); CF.applyShadows(); CF.applyMaterials(); CF.rebuildAll();
      CF.updateVolume(); CF.updateTouchVisibility(); CF.updateHearts();
      CF.message(CF.t('msg.reset'));
    });
    $('b-keyreset').addEventListener('click', function () {
      CF.settings.keys = {};
      CF.saveSettings();
      CF.rebuildKeymap();
      buildControls();
      CF.message(CF.t('msg.keysReset'));
    });

    $('b-modadd').addEventListener('click', function () { $('mod-file').click(); });
    $('b-inv-close').addEventListener('click', function () { CF.craftReturn(); CF.resumePlay(); });
    $('mod-file').addEventListener('change', function (e) {
      const f = e.target.files[0];
      e.target.value = '';
      if (!f) return;
      if (!/\.cfmc$/i.test(f.name)) { CF.toast(CF.t('ui.modBad')); return; }
      const r = new FileReader();
      r.onload = function () {
        addFromFile(f.name.replace(/\.cfmc$/i, ''), String(r.result));
      };
      r.readAsText(f);
    });

    document.addEventListener('pointerlockchange', function () {
      CF.state.locked = document.pointerLockElement === $('view');
      if (CF.state.locked) CF.setPlaying(true);
      else if (CF.state.playing) CF.openMenu();
    });
  };
})();
