import AuthService from '../services/authService.js';
import { appState } from '../core/state.js';
import { validateEmail, validateUsername } from '../utils/validators.js';

const UserController = {
  ensureAuthenticated() {
    const uid = AuthService.getCurrentUserId();
    if (uid) {
      appState.set('currentUserId', uid);
      return true;
    }
    return false;
  },

  renderAuthScreen(root) {
    root.innerHTML = `
      <div class="auth-screen">
        <div class="auth-card">
          <div class="auth-logo">
            <span class="logo-text">Tacklo AI</span>
            <span class="logo-sub">by YisoTechnologies</span>
          </div>
          <div class="auth-tabs">
            <button class="auth-tab active" id="tab-login">Sign In</button>
            <button class="auth-tab" id="tab-register">Register</button>
          </div>
          <div id="auth-form-area">
            ${UserController._loginForm()}
          </div>
        </div>
      </div>
    `;
    document.getElementById('tab-login').addEventListener('click', () => {
      document.getElementById('tab-login').classList.add('active');
      document.getElementById('tab-register').classList.remove('active');
      document.getElementById('auth-form-area').innerHTML = UserController._loginForm();
      UserController._bindLogin();
    });
    document.getElementById('tab-register').addEventListener('click', () => {
      document.getElementById('tab-register').classList.add('active');
      document.getElementById('tab-login').classList.remove('active');
      document.getElementById('auth-form-area').innerHTML = UserController._registerForm();
      UserController._bindRegister();
    });
    UserController._bindLogin();
  },

  _loginForm() {
    return `
      <div class="form-group">
        <label>Email</label>
        <input type="email" id="auth-email" placeholder="you@example.com" />
      </div>
      <div id="auth-error" class="error-msg"></div>
      <button class="btn-primary btn-full" id="auth-submit">Sign In</button>
      <p style="text-align:center;margin-top:16px;font-size:13px;color:var(--text-muted)">
        Demo: <strong style="color:var(--text-secondary)">demo@tacklo.ai</strong>
      </p>
    `;
  },

  _registerForm() {
    return `
      <div class="form-group">
        <label>Username</label>
        <input type="text" id="auth-username" placeholder="yourname" />
      </div>
      <div class="form-group">
        <label>Email</label>
        <input type="email" id="auth-email" placeholder="you@example.com" />
      </div>
      <div id="auth-error" class="error-msg"></div>
      <button class="btn-primary btn-full" id="auth-submit">Create Account</button>
    `;
  },

  _bindLogin() {
    const btn = document.getElementById('auth-submit');
    const errEl = document.getElementById('auth-error');
    btn.addEventListener('click', () => {
      const email = document.getElementById('auth-email').value.trim();
      if (!validateEmail(email)) { errEl.textContent = 'Enter a valid email.'; return; }
      const result = AuthService.login(email);
      if (result.error) { errEl.textContent = result.error; return; }
      location.reload();
    });
    document.getElementById('auth-email').addEventListener('keydown', e => { if (e.key === 'Enter') btn.click(); });
  },

  _bindRegister() {
    const btn = document.getElementById('auth-submit');
    const errEl = document.getElementById('auth-error');
    btn.addEventListener('click', () => {
      const username = document.getElementById('auth-username').value.trim();
      const email = document.getElementById('auth-email').value.trim();
      if (!validateUsername(username)) { errEl.textContent = 'Username must be at least 2 characters.'; return; }
      if (!validateEmail(email)) { errEl.textContent = 'Enter a valid email.'; return; }
      const result = AuthService.register(username, email);
      if (result.error) { errEl.textContent = result.error; return; }
      location.reload();
    });
  }
};

export default UserController;
