const os = new PhoneOS.PhoneOS();
const phone = document.getElementById('phone');
const wallpaper = document.getElementById('wallpaper');
const content = document.getElementById('screen-content');
const statusTime = document.getElementById('status-time');
const wifiIcon = document.getElementById('wifi-icon');
const bluetoothIcon = document.getElementById('bluetooth-icon');
const batteryLevel = document.getElementById('battery-level');
const homeIndicator = document.getElementById('home-indicator');
const controlCenter = document.getElementById('control-center');
const controlCenterButton = document.getElementById('control-center-button');
const powerMenu = document.getElementById('power-menu');

const APP_COLORS = {
  messages: '#34c759',
  notes: '#ffd60a',
  music: '#ff375f',
  camera: '#64748b',
  clock: '#f59e0b',
  settings: '#8e8e93',
  weather: '#0a84ff'
};

function escapeHTML(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');
}

function greeting(clock) {
  const hour = Number(clock.split(':')[0]);
  if (hour < 12) return 'Good morning';
  if (hour < 18) return 'Good afternoon';
  return 'Good evening';
}

function appColor(id) {
  return APP_COLORS[id] || '#64748b';
}

function appButton(app) {
  return `
    <button class="app-button" data-action="open-app" data-id="${app.id}">
      <span class="app-icon" style="--app-color:${appColor(app.id)}">${app.icon}</span>
      <span>${app.name}</span>
    </button>`;
}

function renderPowerMenu() {
  return `
    <div class="power-menu-panel">
      <h2>Power options</h2>
      <button data-action="shut-down">Shut down</button>
      <button data-action="restart">Restart</button>
      <button class="emergency-mode" data-action="emergency-mode">Emergency mode</button>
      <button data-action="close-power-menu">Cancel</button>
    </div>`;
}

function renderPowerOff() {
  return `
    <section class="power-off-screen">
      <div class="power-off-symbol">⏻</div>
      <p>Phone off</p>
      <button data-action="power-button">Power on</button>
    </section>`;
}

function renderControlCenter(state) {
  const track = state.tracks[state.trackIndex];
  const toggles = [
    { label: 'Wi-Fi', active: state.wifi, action: 'toggle-wifi' },
    { label: 'Bluetooth', active: state.bluetooth, action: 'toggle-bluetooth' },
    { label: 'Airplane', active: state.airplaneMode, action: 'toggle-airplane' },
    { label: 'Flashlight', active: state.flashlight, action: 'toggle-flashlight' },
    { label: 'Dark mode', active: state.darkMode, action: 'toggle-dark' }
  ];
  return `
    <div class="control-center-panel">
      <div class="control-center-header">
        <h2>Control Center</h2>
        <button class="control-close" data-action="close-control-center" aria-label="Close Control Center">×</button>
      </div>
      <div class="control-grid">
        ${toggles.map((toggle) => `
          <button class="control-toggle ${toggle.active ? 'active' : ''}" data-action="${toggle.action}" aria-pressed="${toggle.active}">
            <span>${toggle.label}</span>
            <small>${toggle.active ? 'On' : 'Off'}</small>
          </button>`).join('')}
      </div>
      <div class="control-sliders">
        <label class="control-slider">
          <span>Brightness <strong>${state.brightness}%</strong></span>
          <input type="range" min="0" max="100" value="${state.brightness}" data-input="brightness">
        </label>
        <label class="control-slider">
          <span>Volume <strong>${state.volume}%</strong></span>
          <input type="range" min="0" max="100" value="${state.volume}" data-input="volume">
        </label>
      </div>
      <div class="control-music">
        <div>
          <strong>${escapeHTML(track.title)}</strong>
          <span>${escapeHTML(track.artist)}</span>
        </div>
        <button data-action="toggle-music">${state.playing ? 'Pause' : 'Play'}</button>
        <button data-action="next-track">Next</button>
      </div>
    </div>`;
}

function renderEmergencyScreen(state) {
  return `
    <section class="emergency-screen">
      <header class="emergency-header">
        <span>⏻ Emergency Mode</span>
        <button data-action="power-button">Power</button>
      </header>
      <div class="emergency-actions">
        <button class="emergency-action ${state.sirenActive ? 'active' : ''}" data-action="toggle-siren" aria-pressed="${state.sirenActive}">
          <span class="emergency-action-icon">🔊</span>
          <strong>Siren</strong>
          <small>${state.sirenActive ? 'On' : 'Off'}</small>
        </button>
        <button class="emergency-action ${state.flashlight ? 'active' : ''}" data-action="toggle-flashlight" aria-pressed="${state.flashlight}">
          <span class="emergency-action-icon">🔦</span>
          <strong>Flashlight</strong>
          <small>${state.flashlight ? 'On' : 'Off'}</small>
        </button>
        <button class="emergency-action ${state.locationShared ? 'active' : ''}" data-action="toggle-location" aria-pressed="${state.locationShared}">
          <span class="emergency-action-icon">📍</span>
          <strong>Share location</strong>
          <small>${state.locationShared ? 'Shared' : 'Off'}</small>
        </button>
      </div>
      <div class="emergency-call-panel">
        ${state.emergencyCallActive ? `
          <p>Calling 911...</p>
          <button class="cancel-emergency-call" data-action="cancel-emergency-call">Cancel call</button>
        ` : `
          <label for="emergency-call-slider">Slide to call 911</label>
          <input id="emergency-call-slider" type="range" min="0" max="100" value="${state.emergencyCallProgress}" data-input="emergency-call">
          <div class="emergency-call-labels"><span>911</span><span>→</span></div>
        `}
      </div>
    </section>`;
}

function renderLockScreen(state) {
  if (state.emergencyMode) {
    return renderEmergencyScreen(state);
  }
  const notifications = state.notifications.length
    ? state.notifications.map((notification) => `
      <div class="lock-notification">
        <div class="notification-icon">${notification.app === 'Messages' ? '💬' : '●'}</div>
        <div>
          <strong>${escapeHTML(notification.title)}</strong>
          <p>${escapeHTML(notification.body)}</p>
        </div>
        <button class="icon-button" data-action="dismiss-notification" data-id="${notification.id}" aria-label="Dismiss notification">×</button>
      </div>`).join('')
    : '<p class="empty-state">No new notifications</p>';

  return `
    <section class="lock-screen">
      <div class="lock-clock">${state.clock}</div>
      <div class="lock-date">${escapeHTML(state.date)}</div>
      <div class="lock-notifications">${notifications}</div>
      <button class="unlock-button" data-action="unlock">Unlock</button>
    </section>`;
}

function renderHomeScreen(state) {
  return `
    <section class="home-screen">
      <div class="home-greeting">
        <span>${escapeHTML(state.date)}</span>
        <h1>${greeting(state.clock)}</h1>
      </div>
      <input class="app-search" data-input="app-search" placeholder="Search apps" aria-label="Search apps">
      <div class="app-grid all-apps">${PhoneOS.APPS.map(appButton).join('')}</div>
    </section>`;
}

function renderMessages(state) {
  const conversation = state.conversations.find((item) => item.id === state.activeConversation) || state.conversations[0];
  return `
    <div class="conversation-tabs">
      ${state.conversations.map((item) => `
        <button class="conversation-tab ${item.id === conversation.id ? 'active' : ''}" data-action="conversation" data-id="${item.id}">
          <span class="avatar">${item.initials}</span>
          <span>${escapeHTML(item.name)}</span>
          ${item.unread ? `<span class="unread-count">${item.unread}</span>` : ''}
        </button>`).join('')}
    </div>
    <div class="message-list">
      ${conversation.messages.map((message) => `
        <div class="message-row ${message.from === 'me' ? 'from-me' : ''}">
          <div class="message-bubble">
            <p>${escapeHTML(message.text)}</p>
            <span>${message.time}</span>
          </div>
        </div>`).join('')}
    </div>
    <form class="composer" data-form="message">
      <input name="message" placeholder="Message ${escapeHTML(conversation.name)}" maxlength="140" autocomplete="off" aria-label="Message">
      <button type="submit">Send</button>
    </form>`;
}

function renderNotes(state) {
  const note = state.notes.find((item) => item.id === state.activeNoteId) || state.notes[0];
  return `
    <div class="note-tabs">
      ${state.notes.map((item) => `
        <button class="note-tab ${item.id === note.id ? 'active' : ''}" data-action="note" data-id="${item.id}">${escapeHTML(item.title)}</button>`).join('')}
    </div>
    <article class="note-card">
      <h2>${escapeHTML(note.title)}</h2>
      <p>${escapeHTML(note.body)}</p>
    </article>
    <form class="composer" data-form="note">
      <input name="note" placeholder="New note" maxlength="240" autocomplete="off" aria-label="New note">
      <button type="submit">Add</button>
    </form>`;
}

function renderMusic(state) {
  const track = state.tracks[state.trackIndex];
  return `
    <div class="music-app">
      <div class="album-art"><span>♬</span></div>
      <p class="eyebrow">Now playing</p>
      <h2>${escapeHTML(track.title)}</h2>
      <p class="muted">${escapeHTML(track.artist)}</p>
      <div class="progress-track"><span style="width:${state.progress}%"></span></div>
      <div class="music-controls">
        <button class="icon-button" data-action="next-track" aria-label="Previous track">↤</button>
        <button class="play-button" data-action="toggle-music">${state.playing ? 'Pause' : 'Play'}</button>
        <button class="icon-button" data-action="next-track" aria-label="Next track">↦</button>
      </div>
    </div>`;
}

function renderCamera(state) {
  return `
    <div class="camera-app">
      <div class="viewfinder ${state.camera.flash ? 'flash' : ''}">
        <div class="focus-ring"></div>
        <span>Pulse Camera</span>
      </div>
      <div class="camera-controls">
        <span>${state.camera.captures} captures</span>
        <button class="shutter" data-action="capture-photo" aria-label="Take photo"></button>
        <span></span>
      </div>
    </div>`;
}

function renderCalculator(state) {
  return `
    <div class="calculator-app">
      <div class="calculator-display">${escapeHTML(state.calculatorDisplay)}</div>
      <div class="calculator-keys">
        <button class="clear" data-action="calculator-clear">C</button>
        <button class="operator" data-action="calculator-operator" data-value="÷">÷</button>
        <button class="operator" data-action="calculator-operator" data-value="×">×</button>
        <button data-action="calculator-input" data-value="7">7</button>
        <button data-action="calculator-input" data-value="8">8</button>
        <button data-action="calculator-input" data-value="9">9</button>
        <button data-action="calculator-input" data-value="4">4</button>
        <button data-action="calculator-input" data-value="5">5</button>
        <button data-action="calculator-input" data-value="6">6</button>
        <button data-action="calculator-input" data-value="1">1</button>
        <button data-action="calculator-input" data-value="2">2</button>
        <button data-action="calculator-input" data-value="3">3</button>
        <button data-action="calculator-input" data-value="0">0</button>
        <button class="operator" data-action="calculator-operator" data-value="+">+</button>
        <button class="operator" data-action="calculator-operator" data-value="−">−</button>
        <button class="equals" data-action="calculator-equals">=</button>
      </div>
    </div>`;
}

function renderUtilityApp(app) {
  return `
    <div class="utility-app">
      <div class="utility-hero">
        <div class="utility-icon">${app.icon}</div>
        <h2>${escapeHTML(app.name)}</h2>
        <p>${escapeHTML(app.description)}</p>
      </div>
      <div class="utility-list">
        ${app.items.map((item) => `<div class="utility-item">${escapeHTML(item)}</div>`).join('')}
      </div>
    </div>`;
}

function renderClock(state) {
  const [hours, minutes] = state.clock.split(':').map(Number);
  const hourAngle = ((hours % 12) + minutes / 60) * 30;
  const minuteAngle = minutes * 6;
  return `
    <div class="clock-app">
      <div class="analog-clock" aria-label="Analog clock">
        <span class="clock-hand hour-hand" style="transform:rotate(${hourAngle}deg)"></span>
        <span class="clock-hand minute-hand" style="transform:rotate(${minuteAngle}deg)"></span>
        <span class="clock-center"></span>
      </div>
      <div class="digital-clock">${state.clock}</div>
      <p class="muted">${escapeHTML(state.date)}</p>
      <div class="alarm-panel">
        <div class="setting-row">
          <span>Alarm</span>
          <button class="toggle ${state.alarmEnabled ? 'on' : ''}" data-action="toggle-alarm" aria-pressed="${state.alarmEnabled}"><span></span></button>
        </div>
        <label class="alarm-time-label">Time<input type="time" data-input="alarm-time" value="${state.alarmTime}"></label>
        <h3>Ringtone</h3>
        <div class="ringtone-list">
          ${state.ringtones.map((ringtone) => `
            <div class="ringtone-row ${state.selectedRingtone === ringtone.id ? 'selected' : ''}">
              <button class="ringtone-select" data-action="select-ringtone" data-id="${ringtone.id}">${escapeHTML(ringtone.name)}</button>
              <button class="preview-button" data-action="preview-ringtone" data-id="${ringtone.id}">Preview</button>
            </div>`).join('')}
        </div>
      </div>
    </div>`;
}

function renderSettings(state) {
  return `
    <div class="settings-app">
      <div class="setting-row">
        <span>Wi-Fi</span>
        <button class="toggle ${state.wifi ? 'on' : ''}" data-action="toggle-wifi" aria-pressed="${state.wifi}"><span></span></button>
      </div>
      <div class="setting-row">
        <span>Bluetooth</span>
        <button class="toggle ${state.bluetooth ? 'on' : ''}" data-action="toggle-bluetooth" aria-pressed="${state.bluetooth}"><span></span></button>
      </div>
      <div class="setting-row">
        <span>Dark mode</span>
        <button class="toggle ${state.darkMode ? 'on' : ''}" data-action="toggle-dark" aria-pressed="${state.darkMode}"><span></span></button>
      </div>
      <div class="setting-section">
        <h3>Wallpaper</h3>
        <div class="wallpaper-options">
          ${PhoneOS.WALLPAPERS.map((item) => `
            <button class="wallpaper-option wallpaper-${item.id} ${state.wallpaper === item.id ? 'selected' : ''}" data-action="set-wallpaper" data-id="${item.id}" aria-label="${item.name} wallpaper"></button>`).join('')}
        </div>
      </div>
      <button class="secondary-button" data-action="lock">Lock phone</button>
    </div>`;
}

function renderWeather() {
  return `
    <div class="weather-app">
      <div class="weather-icon">☀️</div>
      <div class="temperature">24°</div>
      <h2>Sunny</h2>
      <p class="muted">San Francisco</p>
      <div class="weather-details">
        <div><span>Humidity</span><strong>48%</strong></div>
        <div><span>Wind</span><strong>12 km/h</strong></div>
        <div><span>UV index</span><strong>6</strong></div>
      </div>
    </div>`;
}

function renderApp(state) {
  const app = PhoneOS.APPS.find((item) => item.id === state.activeApp);
  if (!app) return '';
  let body = '';
  if (app.id === 'messages') body = renderMessages(state);
  if (app.id === 'notes') body = renderNotes(state);
  if (app.id === 'music') body = renderMusic(state);
  if (app.id === 'camera') body = renderCamera(state);
  if (app.id === 'clock') body = renderClock(state);
  if (app.id === 'settings') body = renderSettings(state);
  if (app.id === 'weather') body = renderWeather(state);
  if (app.id === 'calculator') body = renderCalculator(state);
  if (app.description && app.items) body = renderUtilityApp(app);
  return `
    <section class="app-screen">
      <header class="app-header">
        <button class="back-button" data-action="home" aria-label="Back to home">‹</button>
        <span class="app-header-icon" style="--app-color:${appColor(app.id)}">${app.icon}</span>
        <h1>${app.name}</h1>
        <span></span>
      </header>
      <div class="app-body">${body}</div>
    </section>`;
}

function render() {
  const state = os.getState();
  if (!state.sirenActive) stopSiren();
  phone.classList.toggle('light', !state.darkMode);
  phone.classList.toggle('app-open', !state.isLocked && Boolean(state.activeApp));
  phone.classList.toggle('powered-off', state.isPoweredOff);
  wallpaper.className = `wallpaper wallpaper-${state.wallpaper}`;
  statusTime.textContent = state.clock;
  wifiIcon.textContent = state.wifi ? '●' : '○';
  wifiIcon.classList.toggle('disabled', !state.wifi);
  bluetoothIcon.textContent = state.bluetooth ? 'ᛮ' : '·';
  bluetoothIcon.classList.toggle('disabled', !state.bluetooth);
  batteryLevel.style.width = `${state.battery}%`;
  homeIndicator.hidden = state.isLocked;
  controlCenter.hidden = !state.controlCenterOpen;
  controlCenterButton.setAttribute('aria-expanded', String(state.controlCenterOpen));
  controlCenter.innerHTML = state.controlCenterOpen ? renderControlCenter(state) : '';
  powerMenu.hidden = !state.powerMenuOpen;
  powerMenu.innerHTML = state.powerMenuOpen ? renderPowerMenu() : '';
  content.className = state.isLocked ? 'locked' : state.activeApp ? 'application' : 'home';
  if (state.isPoweredOff) {
    content.innerHTML = renderPowerOff();
  } else if (state.isLocked) {
    content.innerHTML = renderLockScreen(state);
  } else if (state.activeApp) {
    content.innerHTML = renderApp(state);
  } else {
    content.innerHTML = renderHomeScreen(state);
  }
}

let previewAudio = null;
let audioContext = null;
let sirenOscillator = null;
let sirenLfo = null;

function startSiren() {
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass) return;
  audioContext = audioContext || new AudioContextClass();
  audioContext.resume().catch(() => {});
  stopSiren();
  const oscillator = audioContext.createOscillator();
  const lfo = audioContext.createOscillator();
  const lfoGain = audioContext.createGain();
  const gain = audioContext.createGain();
  oscillator.type = 'sawtooth';
  oscillator.frequency.value = 800;
  lfo.frequency.value = 2;
  lfoGain.gain.value = 400;
  lfo.connect(lfoGain);
  lfoGain.connect(oscillator.frequency);
  gain.gain.value = 0.08 * (os.getState().volume / 100);
  oscillator.connect(gain);
  gain.connect(audioContext.destination);
  oscillator.start();
  lfo.start();
  sirenOscillator = oscillator;
  sirenLfo = lfo;
}

function stopSiren() {
  if (sirenOscillator) {
    sirenOscillator.stop();
    sirenOscillator = null;
  }
  if (sirenLfo) {
    sirenLfo.stop();
    sirenLfo = null;
  }
}

function previewRingtone(id) {
  const ringtone = os.getState().ringtones.find((item) => item.id === id);
  if (!ringtone) return;
  if (previewAudio) {
    previewAudio.pause();
    previewAudio = null;
  }
  if (ringtone.src) {
    previewAudio = new Audio(ringtone.src);
    previewAudio.volume = os.getState().volume / 100;
    previewAudio.play().catch(() => {});
    return;
  }
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass) return;
  audioContext = audioContext || new AudioContextClass();
  const notes = id === 'classic' ? [523.25, 659.25, 783.99] : [392, 493.88, 587.33];
  const volume = os.getState().volume / 100;
  notes.forEach((frequency, index) => {
    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();
    const start = audioContext.currentTime + index * 0.18;
    oscillator.frequency.value = frequency;
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(Math.max(0.0001, 0.2 * volume), start + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.16);
    oscillator.connect(gain);
    gain.connect(audioContext.destination);
    oscillator.start(start);
    oscillator.stop(start + 0.18);
  });
}

document.addEventListener('click', (event) => {
  const target = event.target.closest('[data-action]');
  if (!target) return;
  const action = target.dataset.action;
  if (action === 'unlock') os.unlock();
  if (action === 'power-button') os.powerButton();
  if (action === 'shut-down') os.shutdown();
  if (action === 'restart') os.restart();
  if (action === 'emergency-mode') os.enableEmergencyMode();
  if (action === 'toggle-siren') {
    if (os.getState().sirenActive) {
      stopSiren();
    } else {
      startSiren();
    }
    os.toggleSiren();
  }
  if (action === 'toggle-location') os.toggleLocationSharing();
  if (action === 'cancel-emergency-call') os.cancelEmergencyCall();
  if (action === 'close-power-menu') os.closePowerMenu();
  if (action === 'home') os.goHome();
  if (action === 'open-app') os.openApp(target.dataset.id);
  if (action === 'conversation') os.selectConversation(target.dataset.id);
  if (action === 'note') os.selectNote(Number(target.dataset.id));
  if (action === 'toggle-wifi') os.toggleWifi();
  if (action === 'toggle-bluetooth') os.toggleBluetooth();
  if (action === 'toggle-dark') os.toggleDarkMode();
  if (action === 'toggle-control-center') os.toggleControlCenter();
  if (action === 'close-control-center') os.closeControlCenter();
  if (action === 'toggle-airplane') os.toggleAirplane();
  if (action === 'toggle-flashlight') os.toggleFlashlight();
  if (action === 'set-wallpaper') os.setWallpaper(target.dataset.id);
  if (action === 'toggle-music') os.toggleMusic();
  if (action === 'next-track') os.nextTrack();
  if (action === 'toggle-alarm') os.toggleAlarm();
  if (action === 'select-ringtone') os.selectRingtone(target.dataset.id);
  if (action === 'preview-ringtone') previewRingtone(target.dataset.id);
  if (action === 'calculator-input') os.calculatorInput(target.dataset.value);
  if (action === 'calculator-operator') os.calculatorOperatorAction(target.dataset.value);
  if (action === 'calculator-equals') os.calculatorEquals();
  if (action === 'calculator-clear') os.calculatorClear();
  if (action === 'capture-photo') {
    os.capturePhoto();
    setTimeout(() => os.clearFlash(), 180);
  }
  if (action === 'dismiss-notification') os.dismissNotification(Number(target.dataset.id));
  if (action === 'lock') os.lock();
});

document.addEventListener('input', (event) => {
  if (!event.target.matches('[data-input="app-search"]')) return;
  const query = event.target.value.trim().toLowerCase();
  document.querySelectorAll('.all-apps .app-button').forEach((button) => {
    button.hidden = !button.textContent.toLowerCase().includes(query);
  });
});

document.addEventListener('change', (event) => {
  if (event.target.matches('[data-input="alarm-time"]')) {
    os.setAlarmTime(event.target.value);
  }
  if (event.target.matches('[data-input="brightness"]')) {
    os.setBrightness(event.target.value);
  }
  if (event.target.matches('[data-input="volume"]')) {
    os.setVolume(event.target.value);
  }
  if (event.target.matches('[data-input="emergency-call"]')) {
    os.setEmergencyCallProgress(event.target.value);
  }
});

document.addEventListener('submit', (event) => {
  event.preventDefault();
  const form = event.target;
  const data = new FormData(form);
  if (form.dataset.form === 'message') {
    os.sendMessage(os.getState().activeConversation, data.get('message') || '');
  }
  if (form.dataset.form === 'note') {
    os.addNote(data.get('note') || '');
  }
});

document.getElementById('power-button').addEventListener('click', () => os.powerButton());
homeIndicator.addEventListener('click', () => os.goHome());
os.subscribe(render);
os.tick();
render();
setInterval(() => os.tick(), 30000);
