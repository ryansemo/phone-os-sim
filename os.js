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

  function formatClock(date) {
    return `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
  }

  function formatDate(date) {
    return date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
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
      this.state = { ...this.state, isLocked: true, activeApp: null };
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
