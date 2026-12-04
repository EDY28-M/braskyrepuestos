import { TOKEN_KEY } from './runtime';

// A temporary login survives reloads in this tab; a remembered login uses local storage.
export const sessionStore = {
  getToken() {
    return sessionStorage.getItem(TOKEN_KEY) || localStorage.getItem(TOKEN_KEY);
  },
  setToken(token, rememberMe = false) {
    this.clearToken();
    const storage = rememberMe ? localStorage : sessionStorage;
    storage.setItem(TOKEN_KEY, token);
  },
  clearToken() {
    sessionStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(TOKEN_KEY);
  },
};
