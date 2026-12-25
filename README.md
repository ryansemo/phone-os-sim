# Pulse OS

Pulse OS is a dependency-free phone operating system simulator that runs in a modern web browser.

## Run

Open `index.html` in a browser. No installation or build step is required.

## Features

- Lock screen with notifications and unlock control
- Control Center with quick toggles, brightness, volume, and music controls
- Power menu with shut down, restart, and emergency mode
- Emergency mode with siren, flashlight, location sharing, and slide-to-call 911
- Minimal searchable launcher with 27 apps
- Calculator and 19 additional utility apps
- Messages with multiple conversations and sending
- Notes with selecting and adding notes
- Clock with analog and digital displays, alarms, and ringtone previews
- Music player with play, pause, and track controls
- Simulated camera with capture flash
- Settings for Wi-Fi, Bluetooth, dark mode, and wallpapers
- Weather app
- Responsive phone layout for desktop and mobile browsers

Use the power button beside the phone to lock it, or the home indicator to return to the home screen.

## Test

With Node.js 18 or later:

```sh
npm test
```

The tests use Node's built-in test runner and require no dependencies.

## Project structure

- `index.html` — phone shell and page structure
- `styles.css` — responsive phone and app styling
- `os.js` — simulator state and actions
- `app.js` — browser rendering and events
- `assets/crystal-chime.mp3` — uploaded bell-like arpeggio used as the Crystal Chime ringtone
- `tests/os.test.js` — state and interaction tests
