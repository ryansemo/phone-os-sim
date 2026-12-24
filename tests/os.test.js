const test = require('node:test');
const assert = require('node:assert/strict');
const { PhoneOS, formatClock } = require('../os.js');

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
