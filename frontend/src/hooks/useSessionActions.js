import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export function useSessionActions() {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const [signingOut, setSigningOut] = useState(false);
  async function signOut() {
    if (signingOut) return;
    setSigningOut(true);
    try { await logout(); navigate(window.location.hostname.startsWith('admin.') ? '/login' : '/admin/login', { replace: true }); }
    finally { setSigningOut(false); }
  }
  return { signingOut, signOut };
}
