// 追加の文言（操作設定・モード・MOD・音など）。無い言語は英語で表示する
(function () {
  const CF = window.CF;
  const EXT = {
    ja: {
      'set.quality': '描画品質', 'set.qAuto': '自動（端末に合わせる）', 'set.qLow': '軽い', 'set.qNormal': '標準', 'set.qHigh': '高',
      'ui.controls': '操作設定', 'ui.resetKeys': 'キーを初期化', 'ui.pressKey': 'キーを押してください（Escで取消）',
      'ui.padTitle': 'コントローラー', 'ui.padMap': 'A:ジャンプ　B:下降　X:ダッシュ　RT:壊す　LT:置く　LB/RB:ブロック選択　Start:メニュー　左スティック:移動　右スティック:視点',
      'ui.sampleRealism': 'サンプル：影MOD', 'ui.sampleJson': 'サンプル：JSON', 'ui.sampleXml': 'サンプル：XML', 'ui.sampleTs': 'サンプル：TypeScript',
      'ui.modFormats': '対応形式：.cfmc（MODCreator で作成。JavaScript は使えません）', 'ui.tsLoading': 'TypeScriptを読み込み中…', 'ui.tsFail': 'TypeScriptを読み込めませんでした',
      'ui.modBad': 'MODの形式が正しくありません', 'ui.realismStatus': 'リアル表現', 'ui.realismOn': 'MODで有効', 'ui.realismOff': 'オフ（フラット表示）',
      'msg.keysReset': 'キー設定を初期化しました', 'msg.died': 'やられてしまいました。最初の地点に戻ります',
      'set.mode': 'ゲームモード', 'mode.survival': 'サバイバル', 'mode.creative': 'クリエイティブ',
      'set.sound': '音', 'set.volume': '音量', 'set.padSens': '視点感度（コントローラー）', 'set.padInvert': 'Y軸反転（コントローラー）',
      'set.realism': 'リアル表現（MOD）',
      'key.forward': '前進', 'key.back': '後退', 'key.left': '左', 'key.right': '右', 'key.jump': 'ジャンプ / 上昇',
      'key.sprint': 'ダッシュ', 'key.descend': '下降', 'key.break': '壊す', 'key.place': '置く', 'key.menu': 'メニュー',
      'mod.realismName': '影（リアル表現）', 'mod.xmlName': '木の箱（XML）', 'mod.jsonName': 'ガラス（JSON）', 'mod.tsName': 'ランタン（TypeScript）',
      'mod.tsMsg': 'ランタンが壊れました', 'mod.jsonMsg': 'ガラスを置きました',
      'key.inventory': 'インベントリ', 'ui.inventory': 'インベントリ',
      'ui.invHint': '持ち物をクリックでつかんで、置きたいマスをクリックします。右クリックで 1 個ずつ。Shift で一括移動。サバイバルは 1 マス最大 64 個です。',
      'msg.noItem': 'このブロックの在庫がありません（壊して集めてください）',
      'ui.sampleMap': 'サンプル：地図MOD', 'ui.keyboard': 'キーボード', 'mod.mapName': '地図（ミニマップ）',
      'ui.recipes': 'クラフト', 'msg.crafted': 'クラフトしました', 'msg.noIngredients': '材料が足りません', 'msg.noItem': '持ち物にありません', 'inv.toHot': 'ホットバーへ', 'inv.toCraft': 'クラフトへ', 'inv.shift': 'Shift：一括移動',  'inv.craftHint': '形を並べると作れます。出力をクリック（Shiftで一括）', 'msg.craftFull': 'クラフト枠がいっぱいです',
      'ui.emptySlot': '（空）', 'ui.tInv': '持ち物', 'grp.mods': 'MOD設定', 'grp.sound': '音',
      'msg.craftCreative': 'クリエイティブでは材料は不要です', 'block.glass': 'ガラス', 'block.brick': '石レンガ'
    },
    en: {
      'set.quality': 'Graphics quality', 'set.qAuto': 'Auto (by device)', 'set.qLow': 'Low', 'set.qNormal': 'Normal', 'set.qHigh': 'High',
      'ui.controls': 'Controls', 'ui.resetKeys': 'Reset keys', 'ui.pressKey': 'Press a key (Esc to cancel)',
      'ui.padTitle': 'Controller', 'ui.padMap': 'A: jump  B: descend  X: sprint  RT: break  LT: place  LB/RB: select block  Start: menu  Left stick: move  Right stick: look',
      'ui.sampleRealism': 'Sample: Shadow mod', 'ui.sampleJson': 'Sample: JSON', 'ui.sampleXml': 'Sample: XML', 'ui.sampleTs': 'Sample: TypeScript',
      'ui.modFormats': 'Format: .cfmc (made with MODCreator; JavaScript is not supported)', 'ui.tsLoading': 'Loading TypeScript…', 'ui.tsFail': 'Could not load TypeScript',
      'ui.modBad': 'Invalid mod format', 'ui.realismStatus': 'Realistic look', 'ui.realismOn': 'On (from mod)', 'ui.realismOff': 'Off (flat look)',
      'msg.keysReset': 'Key bindings reset', 'msg.died': 'You died. Returning to spawn',
      'set.mode': 'Game mode', 'mode.survival': 'Survival', 'mode.creative': 'Creative',
      'set.sound': 'Sound', 'set.volume': 'Volume', 'set.padSens': 'Look sensitivity (controller)', 'set.padInvert': 'Invert Y (controller)',
      'set.realism': 'Realistic look (mod)',
      'key.forward': 'Forward', 'key.back': 'Back', 'key.left': 'Left', 'key.right': 'Right', 'key.jump': 'Jump / up',
      'key.sprint': 'Sprint', 'key.descend': 'Descend', 'key.break': 'Break', 'key.place': 'Place', 'key.menu': 'Menu',
      'mod.realismName': 'Shadow (realistic look)', 'mod.xmlName': 'Crate (XML)', 'mod.jsonName': 'Glass (JSON)', 'mod.tsName': 'Lantern (TypeScript)',
      'mod.tsMsg': 'The lantern broke', 'mod.jsonMsg': 'Glass placed',
      'key.inventory': 'Inventory', 'ui.inventory': 'Inventory',
      'ui.invHint': 'Click an item to pick it up, then click a slot to place it. Right-click places one. Shift moves a whole stack. In survival a slot holds up to 64.',
      'msg.noItem': 'You have none of this block (break blocks to collect them)',
      'ui.sampleMap': 'Sample: Map mod', 'ui.keyboard': 'Keyboard', 'mod.mapName': 'Map (minimap)',
      'ui.recipes': 'Crafting', 'msg.crafted': 'Crafted', 'msg.noIngredients': 'Not enough ingredients', 'msg.noItem': 'You have none of this', 'inv.toHot': 'To hotbar', 'inv.toCraft': 'To crafting', 'inv.shift': 'Shift: move all', 'inv.craftHint': 'Arrange the shape, then click the output (Shift: craft all)', 'msg.craftFull': 'Crafting grid is full',
      'ui.emptySlot': '(empty)', 'ui.tInv': 'Items', 'grp.mods': 'MOD settings', 'grp.sound': 'Sound',
      'msg.craftCreative': 'Crafting is not needed in creative', 'block.glass': 'Glass', 'block.brick': 'Stone brick'
    }
  };

  const base = CF.t;
  CF.t = function (key, vars) {
    const lang = CF.lang();
    const hit = (EXT[lang] && EXT[lang][key] !== undefined) ? EXT[lang][key] :
                (EXT.en[key] !== undefined ? EXT.en[key] : undefined);
    if (hit === undefined) return base(key, vars);
    let s = hit;
    if (vars) for (const k in vars) s = s.replace('{' + k + '}', vars[k]);
    return s;
  };
})();
