import { firebaseConfig, defaultSettings, I18N, RADIO_CHANNELS, GAME_CONFIG } from './config.js';
import { localPlayer, players, setLastEvent, getPlayerById, addCameraShake, createParticles } from './core.js';
import { initializeApp } from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js';
import { getAuth, signInAnonymously, onAuthStateChanged } from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js';
import { getFirestore, doc, setDoc, getDoc, collection, addDoc, query, orderBy, limit, getDocs } from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js';

// ===== FIREBASE INIT =====
const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);

// ===== SETTINGS STATE =====
export let settings = JSON.parse(JSON.stringify(defaultSettings));
export let subtitleQueue = [];
export let lastEvent = null;

// ===== SETTINGS SYNC =====
export function saveSettings() {
  localStorage.setItem('phantomSettings', JSON.stringify(settings));
  if(auth.currentUser && settings.cloudSync) {
    setDoc(doc(db, 'users', auth.currentUser.uid), { settings, lastUpdate: Date.now() }, { merge: true });
  }
}

export async function loadSettings() {
  const saved = localStorage.getItem('phantomSettings');
  if(saved) Object.assign(settings, JSON.parse(saved));

  if(auth.currentUser && settings.cloudSync) {
    const snap = await getDoc(doc(db, 'users', auth.currentUser.uid));
    if(snap.exists() && snap.data().settings) {
      Object.assign(settings, snap.data().settings);
    }
  }
  applySettingsToUI();
}

function applySettingsToUI() {
  if(document.getElementById('masterVolume')) document.getElementById('masterVolume').value = settings.volume.master * 100;
  if(document.getElementById('voiceChatToggle')) document.getElementById('voiceChatToggle').checked = settings.voiceChat;
  if(document.getElementById('voicePTTToggle')) document.getElementById('voicePTTToggle').checked = settings.voicePTT;
  if(document.getElementById('radioStatic')) document.getElementById('radioStatic').value = settings.voiceRadio.static * 100;
  if(document.getElementById('subtitlesToggle')) document.getElementById('subtitlesToggle').checked = settings.subtitles.enabled;
  if(document.getElementById('subtitleLang')) document.getElementById('subtitleLang').value = settings.subtitles.lang;
  if(document.getElementById('subtitleSize')) document.getElementById('subtitleSize').value = settings.subtitles.size;
  if(document.getElementById('playerColorsToggle')) document.getElementById('playerColorsToggle').checked = settings.subtitles.playerColors.enabled;
  if(document.getElementById('graphicsQuality')) document.getElementById('graphicsQuality').value = settings.graphics;
  if(document.getElementById('cloudSyncToggle')) document.getElementById('cloudSyncToggle').checked = settings.cloudSync;
  if(document.getElementById('ttsToggle')) document.getElementById('ttsToggle').checked = settings.voiceTTS.enabled;
  if(document.getElementById('ttsRate')) document.getElementById('ttsRate').value = settings.voiceTTS.rate * 100;
  if(document.getElementById('ttsPitch')) document.getElementById('ttsPitch').value = settings.voiceTTS.pitch * 100;
}

// ===== I18N =====
export function t(key,...args) {
  const lang = settings.subtitles.lang;
  let text = I18N[lang]?.[key] || I18N.en[key] || key;
  args.forEach((a, i) => text = text.replace(`{${i}}`, a));
  return text;
}

// ===== SUBTITLES SYSTEM =====
export function addSubtitle(key,...args) {
  if(!settings.subtitles.enabled) return;
  const text = t(key,...args);
  const speakerId = lastEvent?.speakerId || null;
  const duration = 2.5 + text.length * 0.05;

  subtitleQueue.push({
    text,
    time: Date.now(),
    duration,
    speakerId,
    animProgress: 0
  });

  if(subtitleQueue.length > 4) subtitleQueue.shift();
  if(settings.voiceTTS.enabled) speakTTS(text);
}

export function updateSubtitles() {
  const now = Date.now();
  subtitleQueue = subtitleQueue.filter(s => {
    const elapsed = (now - s.time) / 1000;
    s.animProgress = Math.min(elapsed / settings.subtitles.animation.duration, 1);
    return elapsed < s.duration;
  });
}

export function getPlayerColor(playerId) {
  if(!settings.subtitles.playerColors.enabled) return settings.subtitles.playerColors.default;
  const p = getPlayerById(playerId);
  if(!p) return settings.subtitles.playerColors.default;
  if(p.isHost) return settings.subtitles.playerColors.host;
  if(p.car === 'phantom') return settings.subtitles.playerColors.phantom;
  if(p.team === localPlayer.team) return settings.subtitles.playerColors.team;
  return settings.subtitles.playerColors.enemy;
}

// ===== TTS SYSTEM =====
let speechQueue = [];
let isSpeaking = false;

export function speakTTS(text) {
  if(!settings.voiceTTS.enabled ||!window.speechSynthesis) return;
  speechQueue.push(text);
  processSpeechQueue();
}

function processSpeechQueue() {
  if(isSpeaking || speechQueue.length === 0) return;

  isSpeaking = true;
  const text = speechQueue.shift();
  const utter = new SpeechSynthesisUtterance(text);
  utter.rate = settings.voiceTTS.rate;
  utter.pitch = settings.voiceTTS.pitch;
  utter.volume = settings.voiceTTS.volume * settings.volume.master;
  utter.lang = settings.subtitles.lang;

  utter.onend = () => {
    isSpeaking = false;
    processSpeechQueue();
  };

  speechSynthesis.speak(utter);
}

// ===== VOICE CHAT SYSTEM =====
let voiceRTC = null;
let voiceStream = null;
let audioContext = null;
let voiceAnalyser = null;
let radioFilter = null;
let staticNode = null;

export async function initVoice() {
  if(voiceRTC ||!settings.voiceChat) return;

  try {
    voiceStream = await navigator.mediaDevices.getUserMedia({
      audio: {
        echoCancellation: true,
        noiseSuppression: true,
        autoGainControl: true
      }
    });

    audioContext = new (window.AudioContext || window.webkitAudioContext)();
    voiceAnalyser = audioContext.createAnalyser();
    const source = audioContext.createMediaStreamSource(voiceStream);

    // Radio FX Chain
    if(settings.voiceRadio.enabled) {
      radioFilter = audioContext.createBiquadFilter();
      radioFilter.type = 'bandpass';
      radioFilter.frequency.value = 2000;
      radioFilter.Q.value = 1;

      staticNode = audioContext.createOscillator();
      const staticGain = audioContext.createGain();
      staticNode.type = 'white';
      staticGain.gain.value = settings.voiceRadio.static;

      source.connect(radioFilter);
      radioFilter.connect(voiceAnalyser);
      staticNode.connect(staticGain);
      staticGain.connect(voiceAnalyser);
    } else {
      source.connect(voiceAnalyser);
    }

    voiceRTC = new RTCPeerConnection({
      iceServers: [
        { urls: 'stun:stun.l.google.com:19302' },
        { urls: 'stun:stun1.l.google.com:19302' }
      ]
    });

    voiceStream.getTracks().forEach(track => voiceRTC.addTrack(track, voiceStream));

    voiceRTC.ontrack = (e) => {
      const audio = new Audio();
      audio.srcObject = e.streams[0];
      audio.volume = settings.volume.voice * settings.volume.master;
      audio.play();
    };

    addSubtitle('voice');
  } catch(e) {
    console.error('Voice init failed:', e);
    addSubtitle('Voice failed');
  }
}

export function stopVoice() {
  if(voiceRTC) {
    voiceRTC.close();
    voiceRTC = null;
  }
  if(voiceStream) {
    voiceStream.getTracks().forEach(t => t.stop());
    voiceStream = null;
  }
  if(audioContext) {
    audioContext.close();
    audioContext = null;
  }
}

export function toggleVoice() {
  if(settings.voiceChat) initVoice();
  else stopVoice();
}

export function isVoiceActive() {
  if(!voiceAnalyser) return false;
  const data = new Uint8Array(voiceAnalyser.frequencyBinCount);
  voiceAnalyser.getByteFrequencyData(data);
  const average = data.reduce((a, b) => a + b) / data.length;
  return average > 30;
}

// ===== RADIO SYSTEM =====
export function setRadioChannel(key) {
  const channelKeys = Object.keys(RADIO_CHANNELS);
  const index = parseInt(key) - 1;
  if(index >= 0 && index < channelKeys.length) {
    const channel = channelKeys[index];
    settings.voiceRadio.channel = channel;
    saveSettings();
    addSubtitle('radio', RADIO_CHANNELS[channel].name);

    // Update radio FX
    if(radioFilter) {
      const ch = RADIO_CHANNELS[channel];
      radioFilter.frequency.value = ch.encryption? 1500 : 2000;
    }
  }
}

// ===== REPLAY SYSTEM =====
let replayRecording = false;
let replayFrames = [];
let replayBookmarks = [];
let replayStartTime = 0;
let replayCameraPath = [];
let currentReplay = null;

export function startReplayRecord() {
  replayRecording = true;
  replayFrames = [];
  replayBookmarks = [];
  replayCameraPath = [];
  replayStartTime = Date.now();
  addSubtitle('record');
}

export function stopReplayRecord() {
  if(!replayRecording) return;
  replayRecording = false;

  const data = {
    frames: replayFrames,
    bookmarks: replayBookmarks,
    cameraPath: replayCameraPath,
    duration: Date.now() - replayStartTime,
    map: 'arena',
    players: Object.keys(players).length
  };

  localStorage.setItem('lastReplay', JSON.stringify(data));

  if(auth.currentUser && settings.cloudSync) {
    addDoc(collection(db, 'replays'), {
     ...data,
      userId: auth.currentUser.uid,
      timestamp: Date.now()
    });
  }

  addSubtitle(`Replay saved: ${replayFrames.length} frames`);
}

export function recordFrame() {
  if(!replayRecording) return;

  replayFrames.push({
    time: Date.now() - replayStartTime,
    players: JSON.parse(JSON.stringify(players)),
    local: JSON.parse(JSON.stringify(localPlayer)),
    bullets: JSON.parse(JSON.stringify(bullets)),
    particles: particles.slice(-50) // Last 50 particles only
  });

  // Record camera for free cam
  replayCameraPath.push({
    time: Date.now() - replayStartTime,
    x: camera.x,
    y: camera.y,
    zoom: camera.zoom
  });
}

export function addBookmark() {
  if(!replayRecording) return;
  replayBookmarks.push({
    time: Date.now() - replayStartTime,
    label: `Mark ${replayBookmarks.length + 1}`,
    position: { x: localPlayer.x, y: localPlayer.y }
  });
  addSubtitle('bookmark');
  createParticles(localPlayer.x, localPlayer.y, 'spark');
}

export function isRecording() { return replayRecording; }

// ===== MATCHMAKING =====
let matchmakingActive = false;
let matchmakingQueue = [];

export async function startMatchmaking() {
  if(matchmakingActive) return;
  matchmakingActive = true;

  addSubtitle('Searching for match...');

  // Simple matchmaking: join or create room
  const roomsQuery = query(
    collection(db, 'rooms'),
    orderBy('playerCount'),
    limit(10)
  );

  const snap = await getDocs(roomsQuery);
  let joinedRoom = null;

  snap.forEach(doc => {
    const room = doc.data();
    if(room.playerCount < GAME_CONFIG.MAX_PLAYERS &&!room.inProgress) {
      joinedRoom = doc.id;
    }
  });

  if(!joinedRoom) {
    // Create new room
    const newRoom = await addDoc(collection(db, 'rooms'), {
      host: auth.currentUser.uid,
      playerCount: 1,
      maxPlayers: GAME_CONFIG.MAX_PLAYERS,
      inProgress: false,
      map: 'arena',
      created: Date.now()
    });
    joinedRoom = newRoom.id;
    localPlayer.isHost = true;
  }

  connectToRoom(joinedRoom);
}

function connectToRoom(roomId) {
  addSubtitle('join');
  // WebSocket connection handled in main.js
  sendWS({ type: 'join_room', roomId, player: localPlayer });
}

// ===== TEAM SYSTEM =====
export function setTeam(teamId) {
  localPlayer.team = teamId;
  sendWS({ type: 'team_change', playerId: localPlayer.id, team: teamId });
}

// ===== ACHIEVEMENTS =====
let achievements = {
  firstBlood: false,
  headshotMaster: 0,
  cloakMaster: 0,
  replayMaker: 0
};

export function checkAchievement(type, value) {
  if(type === 'kill' &&!achievements.firstBlood) {
    achievements.firstBlood = true;
    addSubtitle('Achievement: First Blood!');
    saveAchievements();
  }
  if(type === 'headshot') {
    achievements.headshotMaster++;
    if(achievements.headshotMaster === 10) {
      addSubtitle('Achievement: Headshot Master!');
      saveAchievements();
    }
  }
}

function saveAchievements() {
  localStorage.setItem('phantomAchievements', JSON.stringify(achievements));
  if(auth.currentUser) {
    setDoc(doc(db, 'users', auth.currentUser.uid), { achievements }, { merge: true });
  }
}

// ===== WEBSOCKET =====
export let ws = null;
let wsReconnectAttempts = 0;
let lastPingTime = 0;

export function connectWS(url, onMessage) {
  ws = new WebSocket(url);

  ws.onopen = () => {
    wsReconnectAttempts = 0;
    document.getElementById('status').textContent = 'Connected';
    addSubtitle('connect');

    // Start ping
    setInterval(() => {
      if(ws.readyState === 1) {
        lastPingTime = Date.now();
        sendWS({ type: 'ping' });
      }
    }, 5000);
  };

  ws.onmessage = (e) => {
    const msg = JSON.parse(e.data);

    if(msg.type === 'pong') {
      localPlayer.ping = Date.now() - lastPingTime;
      document.getElementById('hudPing').textContent = localPlayer.ping + ' ms';
      return;
    }

    if(onMessage) onMessage(msg);
  };

  ws.onclose = () => {
    document.getElementById('status').textContent = 'Reconnecting...';
    addSubtitle('disconnect');

    wsReconnectAttempts++;
    const delay = Math.min(3000 * wsReconnectAttempts, 30000);
    setTimeout(() => connectWS(url, onMessage), delay);
  };

  ws.onerror = () => ws.close();
}

export function sendWS(data) {
  if(ws && ws.readyState === 1) {
    ws.send(JSON.stringify({...data, timestamp: Date.now() }));
  }
}

// ===== AUTH =====
export function initAuth(onLogin) {
  signInAnonymously(auth);
  onAuthStateChanged(auth, async (user) => {
    if(user) {
      localPlayer.id = user.uid;
      await loadSettings();
      await loadAchievements();
      if(onLogin) onLogin(user);
    }
  });
}

async function loadAchievements() {
  const saved = localStorage.getItem('phantomAchievements');
  if(saved) achievements = JSON.parse(saved);

  if(auth.currentUser) {
    const snap = await getDoc(doc(db, 'users', auth.currentUser.uid));
    if(snap.exists() && snap.data().achievements) {
      Object.assign(achievements, snap.data().achievements);
    }
  }
}

// ===== CLOUD SAVE =====
export async function saveGameState() {
  if(!auth.currentUser ||!settings.cloudSync) return;

  const gameState = {
    player: localPlayer,
    settings: settings,
    achievements: achievements,
    lastSave: Date.now()
  };

  await setDoc(doc(db, 'saves', auth.currentUser.uid), gameState);
}

export async function loadGameState() {
  if(!auth.currentUser ||!settings.cloudSync) return;

  const snap = await getDoc(doc(db, 'saves', auth.currentUser.uid));
  if(snap.exists()) {
    const data = snap.data();
    if(data.settings) Object.assign(settings, data.settings);
    if(data.achievements) Object.assign(achievements, data.achievements);
  }
}

// ===== SCOREBOARD =====
export function getScoreboardData() {
  return Object.values(players)
   .sort((a, b) => b.kills - a.kills)
   .map(p => ({
      id: p.id?.slice(0, 6) || 'Player',
      kills: p.kills || 0,
      deaths: p.deaths || 0,
      ping: p.ping || 0,
      team: p.team
    }));
}