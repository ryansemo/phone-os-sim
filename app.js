const os = new PhoneOS.PhoneOS();
const phone = document.getElementById('phone');
const wallpaper = document.getElementById('wallpaper');
const content = document.getElementById('screen-content');
const statusTime = document.getElementById('status-time');
const wifiIcon = document.getElementById('wifi-icon');
const bluetoothIcon = document.getElementById('bluetooth-icon');
const batteryLevel = document.getElementById('battery-level');
const homeIndicator = document.getElementById('home-indicator');

const APP_COLORS = {
  messages: '#34c759',
  notes: '#ffd60a',
  music: '#ff375f',
  camera: '#64748b',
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

function appButton(app) {
  return `
    <button class="app-button" data-action="open-app" data-id="${app.id}">
      <span class="app-icon" style="--app-color:${APP_COLORS[app.id]}">${app.icon}</span>
      <span>${app.name}</span>
    </button>`;
}

function renderLockScreen(state) {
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
  const gridApps = PhoneOS.APPS.filter((app) => !app.dock);
  const dockApps = PhoneOS.APPS.filter((app) => app.dock);
  return `
    <section class="home-screen">
      <div class="home-greeting">
        <span>${escapeHTML(state.date)}</span>
        <h1>${greeting(state.clock)}</h1>
      </div>
      <div class="app-grid">${gridApps.map(appButton).join('')}</div>
      <div class="dock">${dockApps.map(appButton).join('')}</div>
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
  if (app.id === 'settings') body = renderSettings(state);
  if (app.id === 'weather') body = renderWeather(state);
  return `
    <section class="app-screen">
      <header class="app-header">
        <button class="back-button" data-action="home" aria-label="Back to home">‹</button>
        <span class="app-header-icon" style="--app-color:${APP_COLORS[app.id]}">${app.icon}</span>
        <h1>${app.name}</h1>
        <span></span>
      </header>
      <div class="app-body">${body}</div>
    </section>`;
}

function render() {
  const state = os.getState();
  phone.classList.toggle('light', !state.darkMode);
  phone.classList.toggle('app-open', !state.isLocked && Boolean(state.activeApp));
  wallpaper.className = `wallpaper wallpaper-${state.wallpaper}`;
  statusTime.textContent = state.clock;
  wifiIcon.textContent = state.wifi ? '●' : '○';
  wifiIcon.classList.toggle('disabled', !state.wifi);
  bluetoothIcon.textContent = state.bluetooth ? 'ᛮ' : '·';
  bluetoothIcon.classList.toggle('disabled', !state.bluetooth);
  batteryLevel.style.width = `${state.battery}%`;
  homeIndicator.hidden = state.isLocked;
  content.className = state.isLocked ? 'locked' : state.activeApp ? 'application' : 'home';
  if (state.isLocked) {
    content.innerHTML = renderLockScreen(state);
  } else if (state.activeApp) {
    content.innerHTML = renderApp(state);
  } else {
    content.innerHTML = renderHomeScreen(state);
  }
}

document.addEventListener('click', (event) => {
  const target = event.target.closest('[data-action]');
  if (!target) return;
  const action = target.dataset.action;
  if (action === 'unlock') os.unlock();
  if (action === 'home') os.goHome();
  if (action === 'open-app') os.openApp(target.dataset.id);
  if (action === 'conversation') os.selectConversation(target.dataset.id);
  if (action === 'note') os.selectNote(Number(target.dataset.id));
  if (action === 'toggle-wifi') os.toggleWifi();
  if (action === 'toggle-bluetooth') os.toggleBluetooth();
  if (action === 'toggle-dark') os.toggleDarkMode();
  if (action === 'set-wallpaper') os.setWallpaper(target.dataset.id);
  if (action === 'toggle-music') os.toggleMusic();
  if (action === 'next-track') os.nextTrack();
  if (action === 'capture-photo') {
    os.capturePhoto();
    setTimeout(() => os.clearFlash(), 180);
  }
  if (action === 'dismiss-notification') os.dismissNotification(Number(target.dataset.id));
  if (action === 'lock') os.lock();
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

document.getElementById('power-button').addEventListener('click', () => os.lock());
homeIndicator.addEventListener('click', () => os.goHome());
os.subscribe(render);
os.tick();
render();
setInterval(() => os.tick(), 30000);
