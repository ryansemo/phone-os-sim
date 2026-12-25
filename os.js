(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  } else {
    root.PhoneOS = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  const APPS = [
    { id: 'messages', name: 'Messages', icon: '💬', dock: true },
    { id: 'notes', name: 'Notes', icon: '📝', dock: false },
    { id: 'music', name: 'Music', icon: '🎵', dock: true },
    { id: 'camera', name: 'Camera', icon: '📷', dock: true },
    { id: 'clock', name: 'Clock', icon: '⏰', dock: true },
    { id: 'settings', name: 'Settings', icon: '⚙️', dock: false },
    { id: 'weather', name: 'Weather', icon: '☀️', dock: false }
  ];

  const WALLPAPERS = [
    { id: 'aurora', name: 'Aurora' },
    { id: 'sunset', name: 'Sunset' },
    { id: 'ocean', name: 'Ocean' },
    { id: 'mono', name: 'Mono' }
  ];

  const UTILITY_APPS = [
    { id: 'calculator', name: 'Calculator', icon: '🧮' },
    { id: 'calendar', name: 'Calendar', icon: '📅', description: 'January 2026', items: ['Thu 1 · New Year', 'Fri 2 · Weekend', 'Sat 3 · Weekend', 'Sun 4 · Weekend'] },
    { id: 'contacts', name: 'Contacts', icon: '👥', description: 'People', items: ['Maya · Messages', 'Alex · Messages', 'Sam · Mobile', 'Jamie · Mobile'] },
    { id: 'files', name: 'Files', icon: '📁', description: 'Storage', items: ['Documents · 12 items', 'Photos · 48 items', 'Downloads · 7 items'] },
    { id: 'gallery', name: 'Gallery', icon: '🖼️', description: 'Recents', items: ['Aurora · Wallpaper', 'Sunset · Wallpaper', 'Ocean · Wallpaper'] },
    { id: 'maps', name: 'Maps', icon: '🗺️', description: 'San Francisco', items: ['Home · 2 min', 'Work · 12 min', 'Gym · 8 min'] },
    { id: 'reminders', name: 'Reminders', icon: '✅', description: 'Today', items: ['Buy milk', 'Call Maya', 'Finish project'] },
    { id: 'wallet', name: 'Wallet', icon: '💳', description: 'Cards', items: ['Pulse Card · 4821', 'Travel Card · 1092'] },
    { id: 'books', name: 'Books', icon: '📚', description: 'Reading', items: ['The Design of Everyday Things', 'Thinking in Systems', 'A Pattern Language'] },
    { id: 'news', name: 'News', icon: '📰', description: 'Top stories', items: ['Technology · 5 min read', 'Design · 4 min read', 'Science · 6 min read'] },
    { id: 'sports', name: 'Sports', icon: '🏀', description: 'Scores', items: ['Lakers 102 · 98 Celtics', 'Yankees 4 · 3 Red Sox', 'Arsenal 2 · 1 City'] },
    { id: 'health', name: 'Health', icon: '❤️', description: 'Today', items: ['Steps · 8,432', 'Heart rate · 72 bpm', 'Sleep · 7h 12m'] },
    { id: 'home', name: 'Home', icon: '🏠', description: 'Devices', items: ['Living room · On', 'Kitchen · Off', 'Bedroom · On'] },
    { id: 'store', name: 'Store', icon: '🛍️', description: 'Featured', items: ['Pulse Notes', 'Pulse Music', 'Pulse Camera'] },
    { id: 'translate', name: 'Translate', icon: '🌐', description: 'Phrasebook', items: ['Hello · Hola', 'Thank you · Gracias', 'Good morning · Buenos días'] },
    { id: 'voice-memos', name: 'Voice Memos', icon: '🎙️', description: 'Recordings', items: ['Idea · 0:24', 'Reminder · 0:18', 'Song · 1:02'] },
    { id: 'videos', name: 'Videos', icon: '🎬', description: 'Watch later', items: ['Design basics', 'Phone UI trends', 'Minimal setup'] },
    { id: 'podcasts', name: 'Podcasts', icon: '🎧', description: 'Episodes', items: ['The Simple Life · 32 min', 'Tech Weekly · 45 min'] },
    { id: 'compass', name: 'Compass', icon: '🧭', description: 'Heading', items: ['North · 0°', 'Northeast · 45°', 'East · 90°'] },
    { id: 'timer', name: 'Timer', icon: '⏱️', description: 'Timers', items: ['Tea · 5 min', 'Workout · 20 min', 'Break · 10 min'] }
  ];

  APPS.push(...UTILITY_APPS);

  function formatClock(date) {
    return `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
  }

  function formatDate(date) {
    return date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
  }

  function calculate(left, right, operator) {
    if (operator === '+') return left + right;
    if (operator === '−') return left - right;
    if (operator === '×') return left * right;
    if (operator === '÷') return right === 0 ? 0 : left / right;
    return right;
  }

  function formatResult(value) {
    return String(Math.round(value * 1000000) / 1000000);
  }

  function createInitialState(now = new Date()) {
    return {
      isLocked: true,
      activeApp: null,
      clock: formatClock(now),
      date: formatDate(now),
      battery: 84,
      wifi: true,
      bluetooth: true,
      darkMode: true,
      controlCenterOpen: false,
      isPoweredOff: false,
      powerMenuOpen: false,
      emergencyMode: false,
      sirenActive: false,
      locationShared: false,
      emergencyCallProgress: 0,
      emergencyCallActive: false,
      airplaneMode: false,
      flashlight: false,
      brightness: 80,
      volume: 60,
      wallpaper: 'aurora',
      activeConversation: 'maya',
      conversations: [
        {
          id: 'maya',
          name: 'Maya',
          initials: 'M',
          unread: 2,
          messages: [
            { id: 1, from: 'them', text: 'Are we still on for today?', time: '09:38' },
            { id: 2, from: 'them', text: 'I booked the window seats ✨', time: '09:39' }
          ]
        },
        {
          id: 'alex',
          name: 'Alex',
          initials: 'A',
          unread: 0,
          messages: [
            { id: 1, from: 'me', text: 'Sending the files now', time: '08:12' },
            { id: 2, from: 'them', text: 'Perfect, thanks!', time: '08:15' }
          ]
        }
      ],
      activeNoteId: 1,
      notes: [
        { id: 1, title: 'Welcome', body: 'This is your Pulse OS notes app. Add a note below.' },
        { id: 2, title: 'Ideas', body: 'Build something small and delightful today.' }
      ],
      tracks: [
        { title: 'Midnight City', artist: 'M83' },
        { title: 'Sunset Lover', artist: 'Petit Biscuit' },
        { title: 'Nightcall', artist: 'Kavinsky' }
      ],
      trackIndex: 0,
      playing: false,
      progress: 32,
      camera: { captures: 0, flash: false },
      alarmEnabled: false,
      alarmTime: '07:30',
      selectedRingtone: 'crystal',
      lastAlarmDate: null,
      ringtones: [
        { id: 'classic', name: 'Classic Bell' },
        { id: 'soft', name: 'Soft Pulse' },
        { id: 'crystal', name: 'Crystal Chime', src: 'assets/crystal-chime.mp3' }
      ],
      calculatorDisplay: '0',
      calculatorAccumulator: null,
      calculatorOperator: null,
      calculatorWaiting: false,
      notifications: [
        { id: 1, app: 'Messages', title: 'Maya', body: 'Are we still on for today?' }
      ]
    };
  }

  class PhoneOS {
    constructor(now = new Date()) {
      this.state = createInitialState(now);
      this.listeners = new Set();
    }

    getState() {
      return this.state;
    }

    subscribe(listener) {
      this.listeners.add(listener);
      return () => this.listeners.delete(listener);
    }

    emit() {
      this.listeners.forEach((listener) => listener(this.state));
    }

    tick(now = new Date()) {
      const clock = formatClock(now);
      const date = formatDate(now);
      const day = `${now.getFullYear()}-${now.getMonth()}-${now.getDate()}`;
      let notifications = this.state.notifications;
      let lastAlarmDate = this.state.lastAlarmDate;
      if (this.state.alarmEnabled && clock === this.state.alarmTime && lastAlarmDate !== day) {
        const ringtone = this.state.ringtones.find((item) => item.id === this.state.selectedRingtone);
        notifications = [{
          id: Date.now(),
          app: 'Clock',
          title: 'Alarm',
          body: `${clock} · ${ringtone ? ringtone.name : 'Ringtone'}`
        }, ...notifications];
        lastAlarmDate = day;
      }
      if (clock === this.state.clock && date === this.state.date && notifications === this.state.notifications) {
        return;
      }
      this.state = { ...this.state, clock, date, notifications, lastAlarmDate };
      this.emit();
    }

    unlock() {
      this.state = { ...this.state, isLocked: false };
      this.emit();
    }

    lock() {
      this.state = { ...this.state, isLocked: true, activeApp: null, controlCenterOpen: false, powerMenuOpen: false };
      this.emit();
    }

    goHome() {
      this.state = { ...this.state, activeApp: null };
      this.emit();
    }

    openApp(id) {
      if (this.state.isLocked || !APPS.some((app) => app.id === id)) {
        return;
      }
      const conversations = id === 'messages'
        ? this.state.conversations.map((conversation) => conversation.id === this.state.activeConversation
          ? { ...conversation, unread: 0 }
          : conversation)
        : this.state.conversations;
      this.state = { ...this.state, activeApp: id, conversations };
      this.emit();
    }

    selectConversation(id) {
      if (!this.state.conversations.some((conversation) => conversation.id === id)) {
        return;
      }
      this.state = {
        ...this.state,
        activeConversation: id,
        conversations: this.state.conversations.map((conversation) => conversation.id === id
          ? { ...conversation, unread: 0 }
          : conversation)
      };
      this.emit();
    }

    sendMessage(conversationId, text) {
      const body = text.trim();
      if (!body) {
        return false;
      }
      const conversations = this.state.conversations.map((conversation) => {
        if (conversation.id !== conversationId) {
          return conversation;
        }
        return {
          ...conversation,
          messages: [...conversation.messages, {
            id: Date.now(),
            from: 'me',
            text: body,
            time: this.state.clock
          }]
        };
      });
      this.state = { ...this.state, conversations };
      this.emit();
      return true;
    }

    selectNote(id) {
      if (!this.state.notes.some((note) => note.id === id)) {
        return;
      }
      this.state = { ...this.state, activeNoteId: id };
      this.emit();
    }

    addNote(body) {
      const text = body.trim();
      if (!text) {
        return false;
      }
      const note = {
        id: Date.now(),
        title: `Note ${this.state.notes.length + 1}`,
        body: text
      };
      this.state = {
        ...this.state,
        notes: [...this.state.notes, note],
        activeNoteId: note.id
      };
      this.emit();
      return true;
    }

    toggleMusic() {
      this.state = { ...this.state, playing: !this.state.playing };
      this.emit();
    }

    nextTrack() {
      this.state = {
        ...this.state,
        trackIndex: (this.state.trackIndex + 1) % this.state.tracks.length,
        progress: 0
      };
      this.emit();
    }

    capturePhoto() {
      this.state = {
        ...this.state,
        camera: { captures: this.state.camera.captures + 1, flash: true }
      };
      this.emit();
    }

    clearFlash() {
      this.state = { ...this.state, camera: { ...this.state.camera, flash: false } };
      this.emit();
    }

    toggleControlCenter() {
      this.state = { ...this.state, controlCenterOpen: !this.state.controlCenterOpen };
      this.emit();
    }

    closeControlCenter() {
      this.state = { ...this.state, controlCenterOpen: false };
      this.emit();
    }

    toggleAirplane() {
      const airplaneMode = !this.state.airplaneMode;
      this.state = {
        ...this.state,
        airplaneMode,
        wifi: !airplaneMode,
        bluetooth: !airplaneMode
      };
      this.emit();
    }

    toggleFlashlight() {
      this.state = { ...this.state, flashlight: !this.state.flashlight };
      this.emit();
    }

    setBrightness(value) {
      const brightness = Number(value);
      if (Number.isNaN(brightness)) {
        return;
      }
      this.state = { ...this.state, brightness: Math.max(0, Math.min(100, Math.round(brightness))) };
      this.emit();
    }

    setVolume(value) {
      const volume = Number(value);
      if (Number.isNaN(volume)) {
        return;
      }
      this.state = { ...this.state, volume: Math.max(0, Math.min(100, Math.round(volume))) };
      this.emit();
    }

    toggleWifi() {
      this.state = { ...this.state, wifi: !this.state.wifi };
      this.emit();
    }

    toggleBluetooth() {
      this.state = { ...this.state, bluetooth: !this.state.bluetooth };
      this.emit();
    }

    toggleDarkMode() {
      this.state = { ...this.state, darkMode: !this.state.darkMode };
      this.emit();
    }

    setWallpaper(id) {
      if (!WALLPAPERS.some((wallpaper) => wallpaper.id === id)) {
        return;
      }
      this.state = { ...this.state, wallpaper: id };
      this.emit();
    }

    calculatorInput(value) {
      if (!/^\d$/.test(value)) {
        return;
      }
      const display = this.state.calculatorWaiting || this.state.calculatorDisplay === '0'
        ? value
        : this.state.calculatorDisplay + value;
      this.state = { ...this.state, calculatorDisplay: display, calculatorWaiting: false };
      this.emit();
    }

    calculatorOperatorAction(operator) {
      if (!['+', '−', '×', '÷'].includes(operator)) {
        return;
      }
      const display = Number(this.state.calculatorDisplay);
      let accumulator = this.state.calculatorAccumulator;
      if (this.state.calculatorOperator) {
        if (!this.state.calculatorWaiting) {
          accumulator = calculate(accumulator, display, this.state.calculatorOperator);
        }
      } else {
        accumulator = display;
      }
      this.state = {
        ...this.state,
        calculatorDisplay: formatResult(accumulator),
        calculatorAccumulator: accumulator,
        calculatorOperator: operator,
        calculatorWaiting: true
      };
      this.emit();
    }

    calculatorEquals() {
      if (!this.state.calculatorOperator || this.state.calculatorAccumulator === null) {
        return;
      }
      const result = calculate(
        this.state.calculatorAccumulator,
        Number(this.state.calculatorDisplay),
        this.state.calculatorOperator
      );
      this.state = {
        ...this.state,
        calculatorDisplay: formatResult(result),
        calculatorAccumulator: null,
        calculatorOperator: null,
        calculatorWaiting: true
      };
      this.emit();
    }

    calculatorClear() {
      this.state = {
        ...this.state,
        calculatorDisplay: '0',
        calculatorAccumulator: null,
        calculatorOperator: null,
        calculatorWaiting: false
      };
      this.emit();
    }

    setAlarmTime(time) {
      if (!/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(time)) {
        return;
      }
      this.state = { ...this.state, alarmTime: time, lastAlarmDate: null };
      this.emit();
    }

    toggleAlarm() {
      this.state = { ...this.state, alarmEnabled: !this.state.alarmEnabled, lastAlarmDate: null };
      this.emit();
    }

    selectRingtone(id) {
      if (!this.state.ringtones.some((ringtone) => ringtone.id === id)) {
        return;
      }
      this.state = { ...this.state, selectedRingtone: id };
      this.emit();
    }

    powerButton() {
      if (this.state.isPoweredOff) {
        this.powerOn();
      } else {
        this.togglePowerMenu();
      }
    }

    togglePowerMenu() {
      if (this.state.isPoweredOff) {
        return;
      }
      this.state = {
        ...this.state,
        powerMenuOpen: !this.state.powerMenuOpen,
        controlCenterOpen: false
      };
      this.emit();
    }

    closePowerMenu() {
      this.state = { ...this.state, powerMenuOpen: false };
      this.emit();
    }

    shutdown() {
      this.state = {
        ...this.state,
        isPoweredOff: true,
        isLocked: true,
        activeApp: null,
        powerMenuOpen: false,
        controlCenterOpen: false
      };
      this.emit();
    }

    powerOn() {
      this.state = {
        ...this.state,
        isPoweredOff: false,
        isLocked: true,
        powerMenuOpen: false,
        emergencyMode: false
      };
      this.emit();
    }

    restart() {
      this.state = createInitialState(new Date());
      this.emit();
    }

    enableEmergencyMode() {
      this.state = {
        ...this.state,
        emergencyMode: true,
        isLocked: true,
        activeApp: null,
        powerMenuOpen: false,
        controlCenterOpen: false
      };
      this.emit();
    }

    toggleSiren() {
      this.state = { ...this.state, sirenActive: !this.state.sirenActive };
      this.emit();
    }

    toggleLocationSharing() {
      this.state = { ...this.state, locationShared: !this.state.locationShared };
      this.emit();
    }

    setEmergencyCallProgress(value) {
      const progress = Number(value);
      if (Number.isNaN(progress)) {
        return;
      }
      const emergencyCallProgress = Math.max(0, Math.min(100, Math.round(progress)));
      this.state = {
        ...this.state,
        emergencyCallProgress,
        emergencyCallActive: emergencyCallProgress === 100
      };
      this.emit();
    }

    cancelEmergencyCall() {
      this.state = { ...this.state, emergencyCallProgress: 0, emergencyCallActive: false };
      this.emit();
    }

    dismissNotification(id) {
      this.state = {
        ...this.state,
        notifications: this.state.notifications.filter((notification) => notification.id !== id)
      };
      this.emit();
    }
  }

  return { APPS, WALLPAPERS, PhoneOS, createInitialState, formatClock, formatDate };
});
