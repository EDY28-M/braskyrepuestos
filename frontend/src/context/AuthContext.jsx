import { useQueryClient } from '@tanstack/react-query';
import { createContext, useState, useContext, useEffect, useCallback } from 'react';
import { authService } from '../services/authService';
import { TOKEN_KEY } from '../app/runtime';
import { sessionStore } from '../app/session';

const AuthContext = createContext(null);
export function AuthProvider({ children }) {
  const queryClient = useQueryClient();
  const [user, setUser] = useState(null); const [loading, setLoading] = useState(true); const [authError, setAuthError] = useState(null);
  const checkAuth = useCallback(() => {
    const restored = authService.getCurrentUser();
    if (restored?.username && restored.role) setUser(restored);
    else { sessionStore.clearToken(); setUser(null); }
    setLoading(false);
  }, []);
  useEffect(() => {
    checkAuth();
    const forcedLogout = () => {queryClient.clear(); setUser(null);};
    const storageChange = e => { if (e.key === TOKEN_KEY) checkAuth(); };
    window.addEventListener('auth:logout', forcedLogout); window.addEventListener('storage', storageChange);
    return () => { window.removeEventListener('auth:logout', forcedLogout); window.removeEventListener('storage', storageChange); };
  }, [checkAuth, queryClient]);
  async function login(credentials, { rememberMe = false } = {}) {
    const response = await authService.login(credentials);
    if (!response.token || !response.username || !response.role) throw new Error('La respuesta de autenticación está incompleta.');
    queryClient.clear();
    sessionStore.setToken(response.token, rememberMe);
    const current = { username: response.username, email: response.email, role: response.role };
    setUser(current); setAuthError(null); return current;
  }
  async function logout() { await authService.logout(); queryClient.clear(); setUser(null); }
  const clearAuthError = useCallback(() => setAuthError(null), []);
  return <AuthContext.Provider value={{ user, loading, login, logout, isAuthenticated: !!user, authError, clearAuthError }}>{children}</AuthContext.Provider>;
}
export function useAuth() { const value = useContext(AuthContext); if (!value) throw new Error('useAuth must be used within AuthProvider'); return value; }
