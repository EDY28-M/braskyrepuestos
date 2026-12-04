import axiosInstance from '../api/axiosConfig';
import { sessionStore } from '../app/session';

export const authService = {
  async login(credentials) {
    const response = await axiosInstance.post('/auth/login', { username: credentials.usuario, password: credentials.password });
    return response.data;
  },
  async logout() {
    try { await axiosInstance.post('/auth/logout'); }
    catch { /* The original flow also clears local state on network failure. */ }
    finally { sessionStore.clearToken(); }
  },
  getCurrentUser() {
    const token = sessionStore.getToken();
    if (!token) return null;
    try {
      const raw = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
      const payload = JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(raw), c => c.charCodeAt(0))));
      if (payload.exp && payload.exp * 1000 <= Date.now()) return null;
      return {
        username: payload.unique_name || payload.name || payload.preferred_username || payload.username || payload.sub || 'Usuario',
        role: payload['http://schemas.microsoft.com/ws/2008/06/identity/claims/role'] || payload.role || payload.roles?.[0] || 'Vendedor',
        email: payload.email || '', userId: payload.sub || payload.id,
      };
    } catch { return null; }
  },
  async forgotPassword(email) { return (await axiosInstance.post('/auth/forgot-password', { email })).data; },
  async resetPassword(token, newPassword) { return (await axiosInstance.post('/auth/reset-password', { token, newPassword })).data; },
};
