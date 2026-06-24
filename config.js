// ===== FIREBASE CONFIG =====
export const firebaseConfig = {
  apiKey: "AIzaSyXXXXXXXXXXXXXXXXXXXXXXXXXXX",
  authDomain: "phantom-x-game.firebaseapp.com",
  projectId: "phantom-x-game",
  storageBucket: "phantom-x-game.appspot.com",
  messagingSenderId: "123456789012",
  appId: "1:123456789012:web:abcdef1234567890"
};

// ===== GAME CONSTANTS =====
export const GAME_CONFIG = {
  WS_URL: 'wss://phantom-x-server.herokuapp.com',
  TICK_RATE: 60,
  PLAYER_SPEED: 4.2,
  CLOAK_SPEED: 2.1,
  CLOAK_ALPHA: 0.25,
  CLOAK_COOLDOWN: 5000,
  MAX_PLAYERS: 16,
  RESPAWN_TIME: 3000,
  BULLET_SPEED: 12,
  BULLET_DAMAGE: 25,
  HEADSHOT_MULTIPLIER: 2.5,
  CRIT_CHANCE: 0.15,
  MAP_WIDTH: 3000,
  MAP_HEIGHT: 3000,
  CAMERA_SMOOTH: 0.1
};

// ===== CAR TYPES =====
export const CAR_TYPES = {
  phantom: { 
    name: 'Phantom X', speed: 4.5, accel: 0.3, turn: 0.06, 
    health: 100, armor: 0.8, color: '#c020ff', cloak: true 
  },
  racer: { 
    name: 'Racer', speed: 5.5, accel: 0.4, turn: 0.08, 
    health: 80, armor: 0.6, color: '#0ff', cloak: false 
  },
  tank: { 
    name: 'Tank', speed: 3.0, accel: 0.2, turn: 0.04, 
    health: 150, armor: 0.9, color: '#f80', cloak: false 
  },
  stealth: { 
    name: 'Stealth', speed: 4.0, accel: 0.35, turn: 0.07, 
    health: 90, armor: 0.7, color: '#80f', cloak: true 
  }
};

// ===== WEAPON TYPES =====
export const WEAPONS = {
  primary: { damage: 25, fireRate: 200, range: 400, ammo: 30, reload: 2000 },
  shotgun: { damage: 15, fireRate: 800, range: 200, ammo: 8, reload: 3000, pellets: 6 },
  sniper: { damage: 80, fireRate: 1200, range: 800, ammo: 5, reload: 2500 },
  smg: { damage: 12, fireRate: 80, range: 300, ammo: 45, reload: 1800 }
};

// ===== DEFAULT SETTINGS =====
export const defaultSettings = {
  graphics: 'hd', 
  soundEnabled: true, 
  cloudSync: true,
  volume: { master: 1.0, sfx: 0.8, music: 0.6, voice: 0.9, hit: 0.8 },
  voiceChat: false, 
  voicePTT: true, 
  voiceRadio: { enabled: false, static: 0.3, channel: 'squad', distortion: 0.2 },
  voiceTTS: { enabled: false, rate: 1.0, pitch: 1.0, volume: 0.8 },
  voiceMutes: {},
  subtitles: {
    enabled: true, lang: 'en', font: 'Arial', size: 16, pos: 'bottom',
    animation: { type: 'fade', duration: 0.3 },
    playerColors: { 
      enabled: true, phantom: '#c020ff', team: '#00ff00', 
      enemy: '#ff0000', host: '#ffd700', default: '#fff' 
    }
  },
  controls: {
    forward: 'w', back: 's', left: 'a', right: 'd',
    turnLeft: 'arrowleft', turnRight: 'arrowright',
    cloak: 'f', voice: 'v', record: 'r', bookmark: 'b',
    radio1: '1', radio2: '2', radio3: '3', radio4: '4', radio5: '5',
    scoreboard: 'tab', settings: 'escape'
  },
  minimap: { enabled: true, size: 180, zoom: 0.1, opacity: 0.8 },
  particles: { enabled: true, quality: 'high', limit: 200 },
  camera: { shake: true, fov: 90, smoothing: 0.15 }
};

// ===== RADIO CHANNELS =====
export const RADIO_CHANNELS = {
  squad: { name: 'Squad', key: '1', color: '#0f0', range: 500, encryption: false },
  command: { name: 'Command', key: '2', color: '#ff0', range: 1000, encryption: true },
  global: { name: 'Global', key: '3', color: '#fff', range: 9999, encryption: false },
  whisper: { name: 'Whisper', key: '4', color: '#0ff', range: 100, encryption: true },
  emergency: { name: 'Emergency', key: '5', color: '#f00', range: 9999, encryption: false, priority: true }
};

// ===== I18N - 12 LANGUAGES =====
export const I18N = {
  en: { hit: 'Hit', crit: 'Critical!', headshot: 'Headshot!', kill: 'Eliminated', death: 'You Died', cloak: 'Cloak Active', decloak: 'Cloak Off', voice: 'Voice chat active', record: 'Recording replay...', bookmark: 'Bookmark added', reload: 'Reloading...', ammo: 'Low Ammo', radio: 'Radio', connect: 'Connected', disconnect: 'Disconnected', join: 'Player Joined', leave: 'Player Left', match_start: 'Match Starting', match_end: 'Match Ended', victory: 'Victory!', defeat: 'Defeat' },
  ar: { hit: 'إصابة', crit: 'حرجة!', headshot: 'طلقة رأس!', kill: 'تم القضاء', death: 'لقد مت', cloak: 'التخفي مفعل', decloak: 'التخفي معطل', voice: 'المحادثة الصوتية نشطة', record: 'جاري تسجيل الإعادة...', bookmark: 'تمت إضافة علامة', reload: 'إعادة تحميل...', ammo: 'ذخيرة منخفضة', radio: 'راديو', connect: 'متصل', disconnect: 'انقطع الاتصال', join: 'انضم لاعب', leave: 'غادر لاعب', match_start: 'بدأت المباراة', match_end: 'انتهت المباراة', victory: 'انتصار!', defeat: 'هزيمة' },
  es: { hit: 'Golpe', crit: '¡Crítico!', headshot: '¡Disparo a la cabeza!', kill: 'Eliminado', death: 'Moriste', cloak: 'Camuflaje Activo', decloak: 'Camuflaje Off', voice: 'Chat de voz activo', record: 'Grabando repetición...', bookmark: 'Marcador añadido', reload: 'Recargando...', ammo: 'Munición Baja', radio: 'Radio', connect: 'Conectado', disconnect: 'Desconectado', join: 'Jugador Unido', leave: 'Jugador Salió', match_start: 'Partida Iniciando', match_end: 'Partida Terminada', victory: '¡Victoria!', defeat: 'Derrota' },
  fr: { hit: 'Touché', crit: 'Critique!', headshot: 'Tir à la tête!', kill: 'Éliminé', death: 'Vous êtes mort', cloak: 'Camouflage Actif', decloak: 'Camouflage Off', voice: 'Chat vocal actif', record: 'Enregistrement...', bookmark: 'Marque ajoutée', reload: 'Rechargement...', ammo: 'Munitions Faibles', radio: 'Radio', connect: 'Connecté', disconnect: 'Déconnecté', join: 'Joueur Rejoint', leave: 'Joueur Parti', match_start: 'Match Débute', match_end: 'Match Terminé', victory: 'Victoire!', defeat: 'Défaite' },
  de: { hit: 'Treffer', crit: 'Kritisch!', headshot: 'Kopfschuss!', kill: 'Eliminiert', death: 'Du bist tot', cloak: 'Tarnung Aktiv', decloak: 'Tarnung Aus', voice: 'Voice-Chat aktiv', record: 'Wiederholung aufnehmen...', bookmark: 'Lesezeichen hinzugefügt', reload: 'Nachladen...', ammo: 'Wenig Munition', radio: 'Funk', connect: 'Verbunden', disconnect: 'Getrennt', join: 'Spieler beigetreten', leave: 'Spieler gegangen', match_start: 'Match Startet', match_end: 'Match Beendet', victory: 'Sieg!', defeat: 'Niederlage' },
  zh: { hit: '击中', crit: '暴击!', headshot: '爆头!', kill: '淘汰', death: '你死了', cloak: '隐身激活', decloak: '隐身关闭', voice: '语音聊天已激活', record: '正在录制回放...', bookmark: '已添加书签', reload: '重新装弹...', ammo: '弹药不足', radio: '无线电', connect: '已连接', disconnect: '已断开', join: '玩家加入', leave: '玩家离开', match_start: '比赛开始', match_end: '比赛结束', victory: '胜利!', defeat: '失败' },
  ja: { hit: 'ヒット', crit: 'クリティカル!', headshot: 'ヘッドショット!', kill: '排除', death: '死亡', cloak: 'クローク起動', decloak: 'クローク停止', voice: 'ボイスチャット有効', record: 'リプレイ記録中...', bookmark: 'ブックマーク追加', reload: 'リロード中...', ammo: '弾薬不足', radio: '無線', connect: '接続済み', disconnect: '切断', join: 'プレイヤー参加', leave: 'プレイヤー退出', match_start: 'マッチ開始', match_end: 'マッチ終了', victory: '勝利!', defeat: '敗北' },
  ru: { hit: 'Попадание', crit: 'Крит!', headshot: 'В голову!', kill: 'Устранен', death: 'Вы умерли', cloak: 'Маскировка', decloak: 'Маскировка выкл', voice: 'Голосовой чат активен', record: 'Запись повтора...', bookmark: 'Закладка добавлена', reload: 'Перезарядка...', ammo: 'Мало патронов', radio: 'Радио', connect: 'Подключен', disconnect: 'Отключен', join: 'Игрок вошел', leave: 'Игрок вышел', match_start: 'Матч начинается', match_end: 'Матч окончен', victory: 'Победа!', defeat: 'Поражение' },
  pt: { hit: 'Acerto', crit: 'Crítico!', headshot: 'Tiro na cabeça!', kill: 'Eliminado', death: 'Você morreu', cloak: 'Camuflagem Ativa', decloak: 'Camuflagem Off', voice: 'Chat de voz ativo', record: 'Gravando replay...', bookmark: 'Marcador adicionado', reload: 'Recarregando...', ammo: 'Munição Baixa', radio: 'Rádio', connect: 'Conectado', disconnect: 'Desconectado', join: 'Jogador Entrou', leave: 'Jogador Saiu', match_start: 'Partida Iniciando', match_end: 'Partida Terminada', victory: 'Vitória!', defeat: 'Derrota' },
  hi: { hit: 'हिट', crit: 'क्रिटिकल!', headshot: 'हेडशॉट!', kill: 'समाप्त', death: 'आप मर गए', cloak: 'क्लोक सक्रिय', decloak: 'क्लोक बंद', voice: 'वॉइस चैट सक्रिय', record: 'रीप्ले रिकॉर्ड हो रहा है...', bookmark: 'बुकमार्क जोड़ा गया', reload: 'रीलोड हो रहा है...', ammo: 'गोला बारूद कम', radio: 'रेडियो', connect: 'कनेक्टेड', disconnect: 'डिस्कनेक्ट', join: 'खिलाड़ी शामिल हुआ', leave: 'खिलाड़ी गया', match_start: 'मैच शुरू', match_end: 'मैच समाप्त', victory: 'जीत!', defeat: 'हार' },
  tr: { hit: 'Vuruş', crit: 'Kritik!', headshot: 'Kafadan!', kill: 'Elendi', death: 'Öldün', cloak: 'Gizlenme Aktif', decloak: 'Gizlenme Kapalı', voice: 'Sesli sohbet aktif', record: 'Tekrar kaydediliyor...', bookmark: 'Yer imi eklendi', reload: 'Yeniden yükleniyor...', ammo: 'Düşük Cephane', radio: 'Telsiz', connect: 'Bağlandı', disconnect: 'Bağlantı Kesildi', join: 'Oyuncu Katıldı', leave: 'Oyuncu Ayrıldı', match_start: 'Maç Başlıyor', match_end: 'Maç Bitti', victory: 'Zafer!', defeat: 'Yenilgi' },
  ko: { hit: '적중', crit: '크리티컬!', headshot: '헤드샷!', kill: '제거됨', death: '사망', cloak: '은신 활성화', decloak: '은신 해제', voice: '음성 채팅 활성', record: '리플레이 녹화 중...', bookmark: '북마크 추가됨', reload: '재장전 중...', ammo: '탄약 부족', radio: '무전기', connect: '연결됨', disconnect: '연결 끊김', join: '플레이어 참가', leave: '플레이어 퇴장', match_start: '매치 시작', match_end: '매치 종료', victory: '승리!', defeat: '패배' }
};

// ===== PARTICLE PRESETS =====
export const PARTICLE_CONFIG = {
  explosion: { count: 50, speed: 5, life: 1.0, size: 3, color: '#ff6600', gravity: 0.2 },
  smoke: { count: 20, speed: 1, life: 2.0, size: 8, color: '#666', gravity: -0.1 },
  spark: { count: 30, speed: 8, life: 0.5, size: 2, color: '#ffff00', gravity: 0.3 },
  trail: { count: 10, speed: 0, life: 0.8, size: 4, color: '#0ff', gravity: 0 },
  cloak: { count: 15, speed: 2, life: 1.5, size: 5, color: '#c020ff', gravity: 0 }
};

// ===== MAP DATA =====
export const MAPS = {
  arena: { width: 3000, height: 3000, spawnPoints: [[500,500],[2500,500],[500,2500],[2500,2500]], obstacles: [] },
  city: { width: 4000, height: 4000, spawnPoints: [[300,300],[3700,300],[300,3700],[3700,3700]], obstacles: [] },
  desert: { width: 3500, height: 3500, spawnPoints: [[400,400],[3100,400],[400,3100],[3100,3100]], obstacles: [] }
};