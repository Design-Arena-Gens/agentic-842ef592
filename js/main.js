import { EventBus } from './core/eventBus.js';
import { AppManager } from './core/appManager.js';
import { WindowManager } from './core/windowManager.js';
import { VirtualFS } from './core/fs.js';
import { UI } from './core/ui.js';

import { CalculatorApp } from '../apps/calculator.js';
import { NotepadApp } from '../apps/notepad.js';
import { ExplorerApp } from '../apps/explorer.js';
import { TerminalApp } from '../apps/terminal.js';
import { SettingsApp } from '../apps/settings.js';

const bus = new EventBus();
const fs = new VirtualFS('webos.fs.v1');
const windows = new WindowManager(document.getElementById('stage'));
const apps = new AppManager(bus, fs, windows);
const ui = new UI(bus, apps, windows);

// Register apps
apps.register(new CalculatorApp());
apps.register(new NotepadApp());
apps.register(new ExplorerApp());
apps.register(new TerminalApp());
apps.register(new SettingsApp());

// Boot
ui.mount();
fs.initIfEmpty();
apps.ready();

// Theme
const THEME_KEY = 'webos.theme';
const savedTheme = localStorage.getItem(THEME_KEY) || 'light';
setTheme(savedTheme);

bus.on('theme:set', (mode) => {
  setTheme(mode);
  localStorage.setItem(THEME_KEY, mode);
});

function setTheme(mode){
  document.documentElement.classList.toggle('dark', mode === 'dark');
}

// Expose for debugging
window.webos = { bus, fs, windows, apps, ui };
