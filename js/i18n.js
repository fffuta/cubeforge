// 多言語対応：日本語・英語・中国語（簡体）・韓国語・スペイン語
(function () {
  const CF = window.CF;

  const DICT = {
    ja: {
      'ui.lead': 'ブロックを掘って、積んで、果てしない世界を探検するオリジナルのボクセル・サンドボックスです。',
      'ui.start': 'はじめる / 再開', 'ui.settings': '設定', 'ui.save': '保存', 'ui.load': '読み込み',
      'ui.new': '新しい世界', 'ui.mods': 'MOD', 'ui.back': '戻る', 'ui.reset': '初期化',
      'ui.help1': 'PC：WASDで移動、Spaceでジャンプ、Shiftでダッシュ、マウスで視点',
      'ui.help2': '左クリックで壊す、右クリックで置く、1〜8キーかホイールで選択',
      'ui.help3': 'スマホ：左下のスティックで移動、右側をなぞって視点、タップで壊す',
      'ui.tBreak': '壊す', 'ui.tPlace': '置く', 'ui.tJump': '跳ぶ', 'ui.tMenu': 'メニュー',
      'ui.settingsTitle': '設定', 'ui.modsTitle': 'MOD管理',
      'ui.modAdd': 'MODファイル(.cfmc)を追加', 'ui.modSample': 'サンプルMODを追加',
      'ui.modWarn': 'MODは任意のJavaScriptとして実行されます。信頼できるものだけ入れてください。',
      'ui.modNone': 'MODはまだありません', 'ui.modOn': '有効', 'ui.modOff': '無効', 'ui.modDel': '削除',
      'ui.modErr': 'MODの読み込みに失敗しました', 'ui.modOk': 'MODを読み込みました',
      'msg.saved': '保存しました', 'msg.saveFail': '保存できませんでした（容量の上限などの可能性）',
      'msg.loaded': '読み込みました', 'msg.loadFail': '読み込みに失敗しました', 'msg.noSave': '保存データがありません',
      'msg.newWorld': '新しい世界を作りました', 'msg.reset': '設定を初期化しました',
      'info.coords': '座標', 'info.time': '時刻', 'info.target': '対象',
      'grp.render': '描画', 'grp.control': '操作', 'grp.time': '時間',
      'set.renderChunks': '描画距離', 'set.shadows': '影の品質', 'set.shadowsOff': 'オフ', 'set.shadowsLow': '標準', 'set.shadowsHigh': '高',
      'set.ao': '陰影（AO）', 'set.texture': 'テクスチャ', 'set.stars': '星空', 'set.clouds': '雲', 'set.fov': '視野角',
      'set.fps': 'FPS表示', 'set.sens': '視点感度', 'set.invertY': 'Y軸反転', 'set.touchUI': 'タッチ操作ボタン',
      'set.touchAuto': '自動', 'set.touchOn': '表示', 'set.touchOff': '非表示', 'set.touchScale': 'タッチボタンの大きさ',
      'set.dayLength': '1日の長さ', 'set.lang': '言語', 'set.langAuto': '自動', 'set.on': 'オン', 'set.off': 'オフ',
      'unit.chunk': 'チャンク', 'unit.sec': '秒', 'unit.deg': '°', 'unit.times': '×',
      'block.grass': '草', 'block.dirt': '土', 'block.stone': '石', 'block.sand': '砂', 'block.wood': '原木',
      'block.leaves': '葉', 'block.snow': '雪', 'block.water': '水', 'block.bedrock': '岩盤', 'block.planks': '板材',
      'block.cobble': '丸石',
      'mod.sampleBlock': 'ガラス', 'mod.sampleMsg': 'MOD「{name}」が読み込まれました'
    },
    en: {
      'ui.lead': 'An original voxel sandbox. Dig, build, and explore a world that never ends.',
      'ui.start': 'Play / Resume', 'ui.settings': 'Settings', 'ui.save': 'Save', 'ui.load': 'Load',
      'ui.new': 'New world', 'ui.mods': 'Mods', 'ui.back': 'Back', 'ui.reset': 'Reset',
      'ui.help1': 'PC: WASD move, Space jump, Shift sprint, mouse to look',
      'ui.help2': 'Left click break, right click place, 1–8 keys or wheel to select',
      'ui.help3': 'Phone: left stick to move, drag the right side to look, tap to break',
      'ui.tBreak': 'Break', 'ui.tPlace': 'Place', 'ui.tJump': 'Jump', 'ui.tMenu': 'Menu',
      'ui.settingsTitle': 'Settings', 'ui.modsTitle': 'Mods',
      'ui.modAdd': 'Add mod file (.cfmc)', 'ui.modSample': 'Add sample mod',
      'ui.modWarn': 'Mods run as JavaScript with full access to this page. Only install mods you trust.',
      'ui.modNone': 'No mods yet', 'ui.modOn': 'On', 'ui.modOff': 'Off', 'ui.modDel': 'Delete',
      'ui.modErr': 'Failed to load the mod', 'ui.modOk': 'Mod loaded',
      'msg.saved': 'Saved', 'msg.saveFail': 'Could not save (storage may be full)',
      'msg.loaded': 'Loaded', 'msg.loadFail': 'Could not load', 'msg.noSave': 'No saved data',
      'msg.newWorld': 'Created a new world', 'msg.reset': 'Settings reset',
      'info.coords': 'Pos', 'info.time': 'Time', 'info.target': 'Target',
      'grp.render': 'Graphics', 'grp.control': 'Controls', 'grp.time': 'Time',
      'set.renderChunks': 'Render distance', 'set.shadows': 'Shadow quality', 'set.shadowsOff': 'Off', 'set.shadowsLow': 'Low', 'set.shadowsHigh': 'High',
      'set.ao': 'Ambient occlusion', 'set.texture': 'Textures', 'set.stars': 'Stars', 'set.clouds': 'Clouds', 'set.fov': 'Field of view',
      'set.fps': 'Show FPS', 'set.sens': 'Look sensitivity', 'set.invertY': 'Invert Y', 'set.touchUI': 'Touch buttons',
      'set.touchAuto': 'Auto', 'set.touchOn': 'Show', 'set.touchOff': 'Hide', 'set.touchScale': 'Touch button size',
      'set.dayLength': 'Day length', 'set.lang': 'Language', 'set.langAuto': 'Auto', 'set.on': 'On', 'set.off': 'Off',
      'unit.chunk': 'chunks', 'unit.sec': 's', 'unit.deg': '°', 'unit.times': '×',
      'block.grass': 'Grass', 'block.dirt': 'Dirt', 'block.stone': 'Stone', 'block.sand': 'Sand', 'block.wood': 'Log',
      'block.leaves': 'Leaves', 'block.snow': 'Snow', 'block.water': 'Water', 'block.bedrock': 'Bedrock', 'block.planks': 'Planks',
      'block.cobble': 'Cobblestone',
      'mod.sampleBlock': 'Glass', 'mod.sampleMsg': 'Mod "{name}" loaded'
    },
    zh: {
      'ui.lead': '原创体素沙盒。挖掘、建造，探索没有尽头的世界。',
      'ui.start': '开始 / 继续', 'ui.settings': '设置', 'ui.save': '保存', 'ui.load': '读取',
      'ui.new': '新世界', 'ui.mods': 'MOD', 'ui.back': '返回', 'ui.reset': '重置',
      'ui.help1': '电脑：WASD移动，空格跳跃，Shift冲刺，鼠标转动视角',
      'ui.help2': '左键破坏，右键放置，1–8键或滚轮选择',
      'ui.help3': '手机：左下摇杆移动，右侧滑动转视角，点按破坏',
      'ui.tBreak': '破坏', 'ui.tPlace': '放置', 'ui.tJump': '跳跃', 'ui.tMenu': '菜单',
      'ui.settingsTitle': '设置', 'ui.modsTitle': 'MOD 管理',
      'ui.modAdd': '添加MOD文件(.cfmc)', 'ui.modSample': '添加示例MOD',
      'ui.modWarn': 'MOD 会以 JavaScript 形式运行，拥有本页面的完整权限。请只安装可信任的 MOD。',
      'ui.modNone': '暂无MOD', 'ui.modOn': '启用', 'ui.modOff': '停用', 'ui.modDel': '删除',
      'ui.modErr': 'MOD 加载失败', 'ui.modOk': 'MOD 已加载',
      'msg.saved': '已保存', 'msg.saveFail': '保存失败（可能存储空间已满）',
      'msg.loaded': '已读取', 'msg.loadFail': '读取失败', 'msg.noSave': '没有保存的数据',
      'msg.newWorld': '已生成新世界', 'msg.reset': '设置已重置',
      'info.coords': '坐标', 'info.time': '时间', 'info.target': '目标',
      'grp.render': '画面', 'grp.control': '操作', 'grp.time': '时间',
      'set.renderChunks': '渲染距离', 'set.shadows': '阴影质量', 'set.shadowsOff': '关', 'set.shadowsLow': '标准', 'set.shadowsHigh': '高',
      'set.ao': '环境光遮蔽', 'set.texture': '纹理', 'set.stars': '星空', 'set.clouds': '云', 'set.fov': '视野角度',
      'set.fps': '显示FPS', 'set.sens': '视角灵敏度', 'set.invertY': '反转Y轴', 'set.touchUI': '触摸按钮',
      'set.touchAuto': '自动', 'set.touchOn': '显示', 'set.touchOff': '隐藏', 'set.touchScale': '触摸按钮大小',
      'set.dayLength': '一天的长度', 'set.lang': '语言', 'set.langAuto': '自动', 'set.on': '开', 'set.off': '关',
      'unit.chunk': '区块', 'unit.sec': '秒', 'unit.deg': '°', 'unit.times': '×',
      'block.grass': '草方块', 'block.dirt': '泥土', 'block.stone': '石头', 'block.sand': '沙子', 'block.wood': '原木',
      'block.leaves': '树叶', 'block.snow': '雪', 'block.water': '水', 'block.bedrock': '基岩', 'block.planks': '木板',
      'block.cobble': '圆石',
      'mod.sampleBlock': '玻璃', 'mod.sampleMsg': 'MOD「{name}」已加载'
    },
    ko: {
      'ui.lead': '독자적인 복셀 샌드박스입니다. 파고, 짓고, 끝없는 세계를 탐험하세요.',
      'ui.start': '시작 / 계속', 'ui.settings': '설정', 'ui.save': '저장', 'ui.load': '불러오기',
      'ui.new': '새 월드', 'ui.mods': 'MOD', 'ui.back': '뒤로', 'ui.reset': '초기화',
      'ui.help1': 'PC: WASD 이동, Space 점프, Shift 달리기, 마우스로 시점 이동',
      'ui.help2': '좌클릭 파괴, 우클릭 설치, 1–8 키 또는 휠로 선택',
      'ui.help3': '스마트폰: 왼쪽 스틱으로 이동, 오른쪽을 밀어 시점 이동, 탭으로 파괴',
      'ui.tBreak': '파괴', 'ui.tPlace': '설치', 'ui.tJump': '점프', 'ui.tMenu': '메뉴',
      'ui.settingsTitle': '설정', 'ui.modsTitle': 'MOD 관리',
      'ui.modAdd': 'MOD 파일(.cfmc) 추가', 'ui.modSample': '샘플 MOD 추가',
      'ui.modWarn': 'MOD는 이 페이지의 모든 권한을 가진 JavaScript로 실행됩니다. 신뢰할 수 있는 MOD만 설치하세요.',
      'ui.modNone': 'MOD가 아직 없습니다', 'ui.modOn': '켜기', 'ui.modOff': '끄기', 'ui.modDel': '삭제',
      'ui.modErr': 'MOD를 불러오지 못했습니다', 'ui.modOk': 'MOD를 불러왔습니다',
      'msg.saved': '저장했습니다', 'msg.saveFail': '저장하지 못했습니다（저장 공간이 가득 찼을 수 있습니다）',
      'msg.loaded': '불러왔습니다', 'msg.loadFail': '불러오지 못했습니다', 'msg.noSave': '저장된 데이터가 없습니다',
      'msg.newWorld': '새 월드를 만들었습니다', 'msg.reset': '설정을 초기화했습니다',
      'info.coords': '좌표', 'info.time': '시간', 'info.target': '대상',
      'grp.render': '화면', 'grp.control': '조작', 'grp.time': '시간',
      'set.renderChunks': '렌더링 거리', 'set.shadows': '그림자 품질', 'set.shadowsOff': '끔', 'set.shadowsLow': '보통', 'set.shadowsHigh': '높음',
      'set.ao': '환경 차폐', 'set.texture': '텍스처', 'set.stars': '별', 'set.clouds': '구름', 'set.fov': '시야각',
      'set.fps': 'FPS 표시', 'set.sens': '시점 감도', 'set.invertY': 'Y축 반전', 'set.touchUI': '터치 버튼',
      'set.touchAuto': '자동', 'set.touchOn': '표시', 'set.touchOff': '숨김', 'set.touchScale': '터치 버튼 크기',
      'set.dayLength': '하루 길이', 'set.lang': '언어', 'set.langAuto': '자동', 'set.on': '켬', 'set.off': '끔',
      'unit.chunk': '청크', 'unit.sec': '초', 'unit.deg': '°', 'unit.times': '×',
      'block.grass': '잔디', 'block.dirt': '흙', 'block.stone': '돌', 'block.sand': '모래', 'block.wood': '원목',
      'block.leaves': '나뭇잎', 'block.snow': '눈', 'block.water': '물', 'block.bedrock': '기반암', 'block.planks': '나무판자',
      'block.cobble': '조약돌',
      'mod.sampleBlock': '유리', 'mod.sampleMsg': 'MOD「{name}」을 불러왔습니다'
    },
    es: {
      'ui.lead': 'Un sandbox de voxels original. Excava, construye y explora un mundo sin fin.',
      'ui.start': 'Jugar / Continuar', 'ui.settings': 'Ajustes', 'ui.save': 'Guardar', 'ui.load': 'Cargar',
      'ui.new': 'Mundo nuevo', 'ui.mods': 'Mods', 'ui.back': 'Volver', 'ui.reset': 'Restablecer',
      'ui.help1': 'PC: WASD mover, Espacio saltar, Mayús correr, ratón para mirar',
      'ui.help2': 'Clic izquierdo romper, clic derecho colocar, teclas 1–8 o rueda para elegir',
      'ui.help3': 'Móvil: stick izquierdo para mover, arrastra la derecha para mirar, toca para romper',
      'ui.tBreak': 'Romper', 'ui.tPlace': 'Colocar', 'ui.tJump': 'Saltar', 'ui.tMenu': 'Menú',
      'ui.settingsTitle': 'Ajustes', 'ui.modsTitle': 'Mods',
      'ui.modAdd': 'Añadir archivo de mod (.cfmc)', 'ui.modSample': 'Añadir mod de ejemplo',
      'ui.modWarn': 'Los mods se ejecutan como JavaScript con acceso completo a esta página. Instala solo mods de confianza.',
      'ui.modNone': 'Aún no hay mods', 'ui.modOn': 'Activo', 'ui.modOff': 'Inactivo', 'ui.modDel': 'Eliminar',
      'ui.modErr': 'No se pudo cargar el mod', 'ui.modOk': 'Mod cargado',
      'msg.saved': 'Guardado', 'msg.saveFail': 'No se pudo guardar (quizá el almacenamiento está lleno)',
      'msg.loaded': 'Cargado', 'msg.loadFail': 'No se pudo cargar', 'msg.noSave': 'No hay datos guardados',
      'msg.newWorld': 'Nuevo mundo creado', 'msg.reset': 'Ajustes restablecidos',
      'info.coords': 'Pos', 'info.time': 'Hora', 'info.target': 'Objetivo',
      'grp.render': 'Gráficos', 'grp.control': 'Controles', 'grp.time': 'Tiempo',
      'set.renderChunks': 'Distancia de dibujado', 'set.shadows': 'Calidad de sombras', 'set.shadowsOff': 'Off', 'set.shadowsLow': 'Baja', 'set.shadowsHigh': 'Alta',
      'set.ao': 'Oclusión ambiental', 'set.texture': 'Texturas', 'set.stars': 'Estrellas', 'set.clouds': 'Nubes', 'set.fov': 'Campo de visión',
      'set.fps': 'Mostrar FPS', 'set.sens': 'Sensibilidad', 'set.invertY': 'Invertir eje Y', 'set.touchUI': 'Botones táctiles',
      'set.touchAuto': 'Auto', 'set.touchOn': 'Mostrar', 'set.touchOff': 'Ocultar', 'set.touchScale': 'Tamaño de botones',
      'set.dayLength': 'Duración del día', 'set.lang': 'Idioma', 'set.langAuto': 'Auto', 'set.on': 'Sí', 'set.off': 'No',
      'unit.chunk': 'chunks', 'unit.sec': 's', 'unit.deg': '°', 'unit.times': '×',
      'block.grass': 'Hierba', 'block.dirt': 'Tierra', 'block.stone': 'Piedra', 'block.sand': 'Arena', 'block.wood': 'Madera',
      'block.leaves': 'Hojas', 'block.snow': 'Nieve', 'block.water': 'Agua', 'block.bedrock': 'Roca madre', 'block.planks': 'Tablones',
      'block.cobble': 'Adoquín',
      'mod.sampleBlock': 'Cristal', 'mod.sampleMsg': 'Mod "{name}" cargado'
    }
  };

  function detect() {
    const nav = (navigator.language || 'en').slice(0, 2).toLowerCase();
    return DICT[nav] ? nav : 'en';
  }

  CF.lang = function () {
    const l = CF.settings.lang;
    return l === 'auto' ? detect() : (DICT[l] ? l : 'en');
  };

  CF.t = function (key, vars) {
    const d = DICT[CF.lang()] || DICT.en;
    let s = d[key] !== undefined ? d[key] : (DICT.en[key] !== undefined ? DICT.en[key] : key);
    if (vars) for (const k in vars) s = s.replace('{' + k + '}', vars[k]);
    return s;
  };

  // data-i18n / data-i18n-title を持つ要素を現在の言語に合わせる
  CF.applyI18n = function () {
    document.documentElement.lang = CF.lang();
    document.querySelectorAll('[data-i18n]').forEach(function (el) {
      el.textContent = CF.t(el.getAttribute('data-i18n'));
    });
    document.title = 'Cubeforge';
  };
})();
