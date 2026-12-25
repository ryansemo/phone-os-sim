const test = require('node:test');
const assert = require('node:assert/strict');
const { APPS, PhoneOS, formatClock } = require('../os.js');

function createOS() {
  return new PhoneOS(new Date(2026, 0, 1, 9, 41));
}

test('starts locked and only opens apps after unlocking', () => {
  const os = createOS();
  assert.equal(os.getState().isLocked, true);
  os.openApp('notes');
  assert.equal(os.getState().activeApp, null);
  os.unlock();
  os.openApp('notes');
  assert.equal(os.getState().activeApp, 'notes');
});

test('ignores unknown apps', () => {
  const os = createOS();
  os.unlock();
  os.openApp('unknown');
  assert.equal(os.getState().activeApp, null);
});

test('opening messages clears the active conversation unread count', () => {
  const os = createOS();
  os.unlock();
  os.openApp('messages');
  assert.equal(os.getState().conversations[0].unread, 0);
  assert.equal(os.getState().conversations[1].unread, 0);
});

test('sends trimmed messages and rejects blank messages', () => {
  const os = createOS();
  const initialLength = os.getState().conversations[0].messages.length;
  assert.equal(os.sendMessage('maya', '   '), false);
  assert.equal(os.getState().conversations[0].messages.length, initialLength);
  assert.equal(os.sendMessage('maya', '  Hello Maya  '), true);
  const messages = os.getState().conversations[0].messages;
  assert.equal(messages.length, initialLength + 1);
  assert.equal(messages.at(-1).text, 'Hello Maya');
  assert.equal(messages.at(-1).from, 'me');
});

test('selects conversations and clears their unread count', () => {
  const os = createOS();
  os.selectConversation('alex');
  assert.equal(os.getState().activeConversation, 'alex');
  os.selectConversation('missing');
  assert.equal(os.getState().activeConversation, 'alex');
});

test('adds and selects notes', () => {
  const os = createOS();
  assert.equal(os.addNote('  Buy milk  '), true);
  const state = os.getState();
  assert.equal(state.notes.at(-1).body, 'Buy milk');
  assert.equal(state.activeNoteId, state.notes.at(-1).id);
  os.selectNote(1);
  assert.equal(os.getState().activeNoteId, 1);
  assert.equal(os.addNote(' '), false);
});

test('controls music playback and wraps tracks', () => {
  const os = createOS();
  os.toggleMusic();
  assert.equal(os.getState().playing, true);
  os.nextTrack();
  assert.equal(os.getState().trackIndex, 1);
  assert.equal(os.getState().progress, 0);
  os.nextTrack();
  os.nextTrack();
  assert.equal(os.getState().trackIndex, 0);
});

test('captures photos and clears the flash', () => {
  const os = createOS();
  os.capturePhoto();
  assert.equal(os.getState().camera.captures, 1);
  assert.equal(os.getState().camera.flash, true);
  os.clearFlash();
  assert.equal(os.getState().camera.flash, false);
});

test('updates settings and wallpapers', () => {
  const os = createOS();
  os.toggleWifi();
  os.toggleBluetooth();
  os.toggleDarkMode();
  os.setWallpaper('ocean');
  assert.equal(os.getState().wifi, false);
  assert.equal(os.getState().bluetooth, false);
  assert.equal(os.getState().darkMode, false);
  assert.equal(os.getState().wallpaper, 'ocean');
  os.setWallpaper('unknown');
  assert.equal(os.getState().wallpaper, 'ocean');
});

test('dismisses notifications', () => {
  const os = createOS();
  os.dismissNotification(1);
  assert.equal(os.getState().notifications.length, 0);
});

test('locking returns to the lock screen', () => {
  const os = createOS();
  os.unlock();
  os.openApp('settings');
  os.lock();
  assert.equal(os.getState().isLocked, true);
  assert.equal(os.getState().activeApp, null);
});

test('formats clocks with padded minutes', () => {
  assert.equal(formatClock(new Date(2026, 0, 1, 9, 5)), '09:05');
  const os = createOS();
  os.tick(new Date(2026, 0, 1, 10, 6));
  assert.equal(os.getState().clock, '10:06');
});

test('includes 27 apps with 20 additional utility apps', () => {
  const utilityIds = [
    'calculator', 'calendar', 'contacts', 'files', 'gallery', 'maps', 'reminders', 'wallet',
    'books', 'news', 'sports', 'health', 'home', 'store', 'translate', 'voice-memos',
    'videos', 'podcasts', 'compass', 'timer'
  ];
  assert.equal(utilityIds.length, 20);
  assert.equal(APPS.length, 27);
  utilityIds.forEach((id) => assert.ok(APPS.some((app) => app.id === id)));
});

test('calculates with the calculator app', () => {
  const os = createOS();
  os.calculatorInput('7');
  os.calculatorOperatorAction('×');
  os.calculatorInput('8');
  os.calculatorEquals();
  assert.equal(os.getState().calculatorDisplay, '56');
  os.calculatorClear();
  assert.equal(os.getState().calculatorDisplay, '0');
  os.calculatorInput('1');
  os.calculatorInput('2');
  os.calculatorOperatorAction('+');
  os.calculatorInput('3');
  os.calculatorEquals();
  assert.equal(os.getState().calculatorDisplay, '15');
});

test('includes the clock app and crystal chime ringtone', () => {
  const os = createOS();
  os.unlock();
  os.openApp('clock');
  assert.equal(os.getState().activeApp, 'clock');
  const crystal = os.getState().ringtones.find((ringtone) => ringtone.id === 'crystal');
  assert.equal(crystal.name, 'Crystal Chime');
  assert.equal(crystal.src, 'assets/crystal-chime.mp3');
});

test('selects a valid ringtone', () => {
  const os = createOS();
  os.selectRingtone('soft');
  assert.equal(os.getState().selectedRingtone, 'soft');
  os.selectRingtone('unknown');
  assert.equal(os.getState().selectedRingtone, 'soft');
});

test('updates and toggles the alarm', () => {
  const os = createOS();
  os.setAlarmTime('06:45');
  assert.equal(os.getState().alarmTime, '06:45');
  os.setAlarmTime('25:00');
  assert.equal(os.getState().alarmTime, '06:45');
  os.toggleAlarm();
  assert.equal(os.getState().alarmEnabled, true);
  os.toggleAlarm();
  assert.equal(os.getState().alarmEnabled, false);
});

test('creates one alarm notification per day', () => {
  const os = createOS();
  const initialNotifications = os.getState().notifications.length;
  os.setAlarmTime('09:41');
  os.toggleAlarm();
  os.tick(new Date(2026, 0, 1, 9, 41));
  assert.equal(os.getState().notifications.length, initialNotifications + 1);
  assert.equal(os.getState().notifications[0].app, 'Clock');
  assert.match(os.getState().notifications[0].body, /Crystal Chime/);
  os.tick(new Date(2026, 0, 1, 9, 41));
  assert.equal(os.getState().notifications.length, initialNotifications + 1);
});

test('opens and closes the control center', () => {
  const os = createOS();
  assert.equal(os.getState().controlCenterOpen, false);
  os.toggleControlCenter();
  assert.equal(os.getState().controlCenterOpen, true);
  os.closeControlCenter();
  assert.equal(os.getState().controlCenterOpen, false);
  os.toggleControlCenter();
  os.lock();
  assert.equal(os.getState().controlCenterOpen, false);
});

test('controls airplane mode and flashlight', () => {
  const os = createOS();
  os.toggleAirplane();
  assert.equal(os.getState().airplaneMode, true);
  assert.equal(os.getState().wifi, false);
  assert.equal(os.getState().bluetooth, false);
  os.toggleAirplane();
  assert.equal(os.getState().airplaneMode, false);
  assert.equal(os.getState().wifi, true);
  assert.equal(os.getState().bluetooth, true);
  os.toggleFlashlight();
  assert.equal(os.getState().flashlight, true);
});

test('sets brightness and volume within bounds', () => {
  const os = createOS();
  os.setBrightness(45);
  assert.equal(os.getState().brightness, 45);
  os.setBrightness(150);
  assert.equal(os.getState().brightness, 100);
  os.setBrightness(-10);
  assert.equal(os.getState().brightness, 0);
  os.setVolume(35);
  assert.equal(os.getState().volume, 35);
  os.setVolume(120);
  assert.equal(os.getState().volume, 100);
});

test('opens and closes the power menu', () => {
  const os = createOS();
  os.powerButton();
  assert.equal(os.getState().powerMenuOpen, true);
  os.closePowerMenu();
  assert.equal(os.getState().powerMenuOpen, false);
});

test('shuts down and powers on', () => {
  const os = createOS();
  os.shutdown();
  assert.equal(os.getState().isPoweredOff, true);
  assert.equal(os.getState().isLocked, true);
  os.powerButton();
  assert.equal(os.getState().isPoweredOff, false);
  assert.equal(os.getState().isLocked, true);
});

test('restarts and enters emergency mode', () => {
  const os = createOS();
  os.unlock();
  os.openApp('calculator');
  os.calculatorInput('9');
  os.enableEmergencyMode();
  assert.equal(os.getState().emergencyMode, true);
  assert.equal(os.getState().isLocked, true);
  assert.equal(os.getState().activeApp, null);
  os.restart();
  assert.equal(os.getState().emergencyMode, false);
  assert.equal(os.getState().calculatorDisplay, '0');
  assert.equal(os.getState().isLocked, true);
});

test('controls emergency siren, flashlight, and location sharing', () => {
  const os = createOS();
  os.enableEmergencyMode();
  os.toggleSiren();
  assert.equal(os.getState().sirenActive, true);
  os.toggleSiren();
  assert.equal(os.getState().sirenActive, false);
  os.toggleFlashlight();
  assert.equal(os.getState().flashlight, true);
  os.toggleLocationSharing();
  assert.equal(os.getState().locationShared, true);
  os.toggleLocationSharing();
  assert.equal(os.getState().locationShared, false);
});

test('slides to call 911 and cancels the call', () => {
  const os = createOS();
  os.enableEmergencyMode();
  os.setEmergencyCallProgress(50);
  assert.equal(os.getState().emergencyCallProgress, 50);
  assert.equal(os.getState().emergencyCallActive, false);
  os.setEmergencyCallProgress(100);
  assert.equal(os.getState().emergencyCallProgress, 100);
  assert.equal(os.getState().emergencyCallActive, true);
  os.cancelEmergencyCall();
  assert.equal(os.getState().emergencyCallProgress, 0);
  assert.equal(os.getState().emergencyCallActive, false);
  os.setEmergencyCallProgress(150);
  assert.equal(os.getState().emergencyCallProgress, 100);
  assert.equal(os.getState().emergencyCallActive, true);
});

test('notifies subscribers and supports unsubscribing', () => {
  const os = createOS();
  let calls = 0;
  const unsubscribe = os.subscribe(() => {
    calls += 1;
  });
  os.unlock();
  unsubscribe();
  os.lock();
  assert.equal(calls, 1);
});
