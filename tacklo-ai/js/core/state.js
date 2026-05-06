import { eventBus } from './eventBus.js';

// AppState – Observable singleton
class AppState {
  constructor() {
    this._state = {
      currentUserId: null,
      selectedProjectId: null,
      projects: [],
      tasks: [],
      users: []
    };
  }
  get(key) { return this._state[key]; }
  set(key, value) {
    this._state[key] = value;
    eventBus.emit('stateChange', { key, value });
    eventBus.emit(`stateChange:${key}`, value);
  }
  getAll() { return { ...this._state }; }
}

export const appState = new AppState();
