import StorageService from '../core/store.js';
import { User } from '../models/User.js';

const USERS_KEY = 'tacklo_users';
const SESSION_KEY = 'tacklo_session';

const AuthService = {
  _getUsers() { return StorageService.get(USERS_KEY) || []; },
  _saveUsers(users) { StorageService.set(USERS_KEY, users); },

  register(username, email) {
    const users = this._getUsers();
    if (users.find(u => u.email === email)) return { error: 'Email already registered.' };
    if (users.find(u => u.username === username)) return { error: 'Username already taken.' };
    const uid = 'uid_' + Math.random().toString(36).slice(2, 9) + Date.now().toString(36);
    const user = new User({ uid, username, email });
    users.push(user);
    this._saveUsers(users);
    StorageService.set(SESSION_KEY, uid);
    return { user };
  },

  login(email) {
    const users = this._getUsers();
    const user = users.find(u => u.email === email);
    if (!user) return { error: 'No account found with this email.' };
    StorageService.set(SESSION_KEY, user.uid);
    return { user };
  },

  logout() {
    StorageService.remove(SESSION_KEY);
  },

  getCurrentUserId() {
    return StorageService.get(SESSION_KEY);
  },

  getCurrentUser() {
    const uid = this.getCurrentUserId();
    if (!uid) return null;
    return this.getUserById(uid);
  },

  getUserById(uid) {
    const users = this._getUsers();
    return users.find(u => u.uid === uid) || null;
  },

  getUserByEmailOrName(identifier) {
    const id = identifier.toLowerCase().trim();
    const users = this._getUsers();
    return users.find(u => u.email.toLowerCase() === id || u.username.toLowerCase() === id) || null;
  }
};

export default AuthService;
