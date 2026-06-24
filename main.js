import { GAME_CONFIG, RADIO_CHANNELS, CAR_TYPES } from './config.js';
import {
  canvas, ctx, minimapCanvas, minimapCtx, localPlayer, players, bullets, particles,
  updatePlayer, updateBullets, updateParticles, renderGame, renderMinimap,
  setupInput, setPlayers, setLastEvent, handleResize, shoot, startReload,
  addCameraShake, createParticles, getPlayerById, mouse
} from './core.js';
import {
  auth, db, settings, loadSettings, saveSettings, addSubtitle, updateSubtitles,
  getPlayerColor, subtitleQueue, initVoice, stopVoice, toggleVoice, setRadioChannel,
  startReplayRecord, stopReplayRecord, recordFrame, addBookmark, isRecording,
  connectWS, sendWS, initAuth, startMatchmaking, setTeam, getScoreboardData,
  saveGameState, loadGameState, t, isVoiceActive
} from './systems.js';

// ===== DOM ELEMENTS =====
const loadingScreen = document.getElementById('loading');
const loadingText = document.getElementById('loadingText');
const statusEl = document.getElementById('status');
const settingsPanel = document.getElementById('settingsPanel');
const scoreboard = document.getElementById('scoreboard');
const scoreboardContent = document.getElementById('scoreboardContent');

// HUD Elements
const hudRadio = document.getElementById('hudRadio');
const hudCloak = document.getElementById('hudCloak');
const hudVoice = document.getElementById('hudVoice');
const hudRecord = document.getElementById('hudRecord');
const hudPing = document.getElementById('hudPing');

// ===== GAME LOOP =====
let lastTick = 0;
let lastFPSUpdate = 0;
let frameCount = 0;
let fps = 60;
const TICK_MS = 1000 / GAME_CONFIG.TICK_RATE;

function gameLoop(timestamp) {
  // FPS Counter
  frameCount++;
  if(timestamp - lastFPSUpdate >= 1000) {
    fps = frameCount;
    frameCount = 0;
    lastFPSUpdate = timestamp;
  }

  // Fixed timestep update
  if(timestamp - lastTick >= TICK_MS) {
    updatePlayer();
    updateBullets();
    updateParticles();
    recordFrame();

    // Auto-shoot if mouse down
    if(mouse.down &&!localPlayer.isReloading) {
      const angle = Math.atan2(mouse.y + camera.y - localPlayer.y, mouse.x + camera.x - localPlayer.x);
      localPlayer.rot = angle;
      shoot();
    }

    // Send input to server
    if(ws && ws.readyState === 1) {
      sendWS({
        type: 'input',
        player: {
          id: localPlayer.id,
          x: localPlayer.x,
          y: localPlayer.y,
          rot: localPlayer.rot,
          vx: localPlayer.vx,
          vy: localPlayer.vy,
          health: localPlayer.health,
          cloaked: localPlayer.cloaked,
          weapon: localPlayer.weapon,
          ammo: localPlayer.ammo,
          team: localPlayer.team
        }
      });
    }

    lastTick = timestamp;
  }

  // Render
  renderGame();
  renderMinimap();
  renderUI();
  updateSubtitles();

  requestAnimationFrame(gameLoop);
}

// ===== UI RENDER =====
function renderUI() {
  // Update HUD
  const channel = RADIO_CHANNELS[settings.voiceRadio.channel];
  hudRadio.textContent = `${channel.name} [1-5]`;
  hudRadio.style.color = channel.color;

  hudCloak.textContent = localPlayer.cloaked? 'ON [F]' : 'OFF [F]';
  hudCloak.className = 'hud-value ' + (localPlayer.cloaked? 'on' : 'off');

  const voiceActive = isVoiceActive();
  hudVoice.textContent = settings.voiceChat? (voiceActive? 'SPEAKING [V]' : 'ON [V]') : 'OFF [V]';
  hudVoice.className = 'hud-value ' + (settings.voiceChat? (voiceActive? 'rec' : 'on') : 'off');

  hudRecord.textContent = isRecording()? 'REC [R]' : 'OFF [R]';
  hudRecord.className = 'hud-value ' + (isRecording()? 'rec' : 'off');

  hudPing.textContent = localPlayer.ping + ' ms';

  // Render Subtitles
  const subtitleContainer = document.getElementById('subtitleContainer');
  if(subtitleContainer) {
    subtitleContainer.innerHTML = '';
    subtitleQueue.forEach((s, i) => {
      const div = document.createElement('div');
      div.style.cssText = `
        color: ${getPlayerColor(s.speakerId)};
        font-size: ${settings.subtitles.size}px;
        font-family: ${settings.subtitles.font};
        margin: 5px 0;
        text-shadow: 2px 2px 4px rgba(0,0,0,0.8);
        opacity: ${s.animProgress};
        transform: translateY(${(1 - s.animProgress) * 20}px);
        transition: opacity 0.3s, transform 0.3s;
      `;
      div.textContent = s.text;
      subtitleContainer.appendChild(div);
    });
  }
}

// ===== SCOREBOARD =====
function updateScoreboard() {
  const data = getScoreboardData();
  scoreboardContent.innerHTML = '';

  data.forEach(p => {
    const row = document.createElement('div');
    row.className = 'score-row';
    row.innerHTML = `
      <span style="color: ${p.team === 0? '#0ff' : '#f80'}">${p.id}</span>
      <span>${p.kills}</span>
      <span>${p.deaths}</span>
      <span>${p.ping}</span>
    `;
    scoreboardContent.appendChild(row);
  });
}

// ===== INPUT HANDLERS =====
function onKeyDown(key, e) {
  // Prevent default for game keys
  if(['w','a','s','d','f','v','r','b','tab','escape'].includes(key)) {
    e.preventDefault();
  }

  // Cloak
  if(key === settings.controls.cloak) {
    localPlayer.cloaked =!localPlayer.cloaked;
    addSubtitle(localPlayer.cloaked? 'cloak' : 'decloak');
    createParticles(localPlayer.x, localPlayer.y, 'cloak');
    addCameraShake(2);
    sendWS({ type: 'event', action: 'cloak', value: localPlayer.cloaked });
  }

  // Voice PTT
  if(key === settings.controls.voice && settings.voicePTT && settings.voiceChat) {
    initVoice();
  }

  // Replay
  if(key === settings.controls.record) {
    if(!isRecording()) startReplayRecord();
    else stopReplayRecord();
  }
  if(key === settings.controls.bookmark) addBookmark();

  // Radio Channels 1-5
  if(['1','2','3','4','5'].includes(key)) {
    setRadioChannel(key);
  }

  // Scoreboard
  if(key === settings.controls.scoreboard) {
    scoreboard.classList.add('visible');
    updateScoreboard();
  }

  // Settings
  if(key === settings.controls.settings) {
    toggleSettings();
  }

  // Reload
  if(key === 'r' && e.shiftKey) {
    startReload();
    addSubtitle('reload');
  }

  // Weapon switch
  if(key === 'q') {
    const weapons = Object.keys(WEAPONS);
    const currentIndex = weapons.indexOf(localPlayer.weapon);
    localPlayer.weapon = weapons[(currentIndex + 1) % weapons.length];
    addSubtitle('Weapon: ' + localPlayer.weapon);
  }
}

function onKeyUp(key, e) {
  // Voice PTT release
  if(key === settings.controls.voice && settings.voicePTT) {
    stopVoice();
  }

  // Scoreboard hide
  if(key === settings.controls.scoreboard) {
    scoreboard.classList.remove('visible');
  }
}

function onMouseDown(e) {
  if(e.button === 0) { // Left click
    shoot();
  }
}

// ===== WEBSOCKET HANDLER =====
function handleWSMessage(msg) {
  switch(msg.type) {
    case 'state':
      setPlayers(msg.players);
      break;

    case 'player_join':
      players[msg.player.id] = msg.player;
      addSubtitle('join', msg.player.id.slice(0, 6));
      break;

    case 'player_leave':
      delete players[msg.playerId];
      addSubtitle('leave', msg.playerId.slice(0, 6));
      break;

    case 'event':
      setLastEvent(msg);
      if(msg.text) addSubtitle(msg.text);
      if(msg.sound) playSound(msg.sound);
      if(msg.particles) createParticles(msg.x, msg.y, msg.particles);
      if(msg.cameraShake) addCameraShake(msg.cameraShake);
      break;

    case 'damage':
      const p = getPlayerById(msg.targetId);
      if(p) {
        p.health = msg.health;
        createParticles(p.x, p.y, 'explosion');
        if(msg.isCrit) addSubtitle('crit');
        if(msg.isHeadshot) addSubtitle('headshot');
      }
      break;

    case 'kill':
      addSubtitle('kill', msg.victimId.slice(0, 6));
      if(msg.killerId === localPlayer.id) {
        localPlayer.kills++;
        checkAchievement('kill', localPlayer.kills);
      }
      break;

    case 'match_start':
      addSubtitle('match_start');
      localPlayer.health = localPlayer.maxHealth;
      localPlayer.ammo = localPlayer.maxAmmo;
      break;

    case 'match_end':
      addSubtitle('match_end');
      const winner = msg.winner === localPlayer.team? 'victory' : 'defeat';
      addSubtitle(winner);
      break;

    case 'chat':
      addSubtitle(msg.message);
      if(settings.voiceTTS.enabled) speakTTS(msg.message);
      break;
  }
}

// ===== SOUND SYSTEM =====
const audioCache = {};

function playSound(soundName) {
  if(!settings.soundEnabled) return;

  if(!audioCache[soundName]) {
    audioCache[soundName] = new Audio(`/sounds/${soundName}.mp3`);
  }

  const audio = audioCache[soundName].cloneNode();
  audio.volume = settings.volume.sfx * settings.volume.master;
  audio.play().catch(() => {});
}

// ===== SETTINGS PANEL =====
function toggleSettings() {
  settingsPanel.classList.toggle('visible');
}

function setupSettingsListeners() {
  document.getElementById('closeSettingsBtn').onclick = toggleSettings;
  document.getElementById('settingsBtn').onclick = toggleSettings;
  document.getElementById('scoreboardBtn').onclick = () => {
    scoreboard.classList.toggle('visible');
    updateScoreboard();
  };

  // Audio
  document.getElementById('masterVolume').oninput = (e) => {
    settings.volume.master = e.target.value / 100;
    saveSettings();
  };

  document.getElementById('voiceChatToggle').onchange = (e) => {
    settings.voiceChat = e.target.checked;
    toggleVoice();
    saveSettings();
  };

  document.getElementById('voicePTTToggle').onchange = (e) => {
    settings.voicePTT = e.target.checked;
    saveSettings();
  };

  document.getElementById('radioStatic').oninput = (e) => {
    settings.voiceRadio.static = e.target.value / 100;
    saveSettings();
  };

  // Subtitles
  document.getElementById('subtitlesToggle').onchange = (e) => {
    settings.subtitles.enabled = e.target.checked;
    saveSettings();
  };

  document.getElementById('subtitleLang').onchange = (e) => {
    settings.subtitles.lang = e.target.value;
    saveSettings();
    addSubtitle('Language: ' + e.target.value);
  };

  document.getElementById('subtitleSize').oninput = (e) => {
    settings.subtitles.size = parseInt(e.target.value);
    saveSettings();
  };

  document.getElementById('playerColorsToggle').onchange = (e) => {
    settings.subtitles.playerColors.enabled = e.target.checked;
    saveSettings();
  };

  // Graphics
  document.getElementById('graphicsQuality').onchange = (e) => {
    settings.graphics = e.target.value;
    saveSettings();
    addSubtitle('Graphics: ' + e.target.value);
  };

  document.getElementById('cloudSyncToggle').onchange = (e) => {
    settings.cloudSync = e.target.checked;
    saveSettings();
  };

  // TTS
  document.getElementById('ttsToggle').onchange = (e) => {
    settings.voiceTTS.enabled = e.target.checked;
    saveSettings();
  };

  document.getElementById('ttsRate').oninput = (e) => {
    settings.voiceTTS.rate = e.target.value / 100;
    saveSettings();
  };

  document.getElementById('ttsPitch').oninput = (e) => {
    settings.voiceTTS.pitch = e.target.value / 100;
    saveSettings();
  };
}

// ===== INIT =====
async function init() {
  try {
    loadingText.textContent = 'Loading settings...';
    await loadSettings();

    loadingText.textContent = 'Authenticating...';
    await new Promise(resolve => {
      initAuth(async (user) => {
        loadingText.textContent = 'Connected as ' + user.uid.slice(0, 6);
        await loadGameState();
        resolve();
      });
    });

    loadingText.textContent = 'Connecting to server...';
    connectWS(GAME_CONFIG.WS_URL, handleWSMessage);

    loadingText.textContent = 'Initializing input...';
    setupInput({ onKeyDown, onKeyUp, onMouseDown });

    loadingText.textContent = 'Setting up UI...';
    setupSettingsListeners();

    loadingText.textContent = 'Starting matchmaking...';
    await startMatchmaking();

    // Hide loading screen
    setTimeout(() => {
      loadingScreen.classList.add('hidden');
      addSubtitle('match_start');
    }, 500);

    // Start game loop
    requestAnimationFrame(gameLoop);

    // Auto-save every 30 seconds
    setInterval(saveGameState, 30000);

  } catch(error) {
    console.error('Init failed:', error);
    loadingText.textContent = 'Failed to initialize. Refresh page.';
  }
}

// ===== START =====
window.addEventListener('load', init);

// ===== PREVENT CONTEXT MENU =====
window.addEventListener('contextmenu', e => e.preventDefault());

// ===== HANDLE VISIBILITY =====
document.addEventListener('visibilitychange', () => {
  if(document.hidden) {
    // Pause when tab hidden
    if(isRecording()) stopReplayRecord();
  }
});