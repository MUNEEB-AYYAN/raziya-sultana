import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import api from '../lib/api';
const AuthContext = createContext(null);
export function AuthProvider({ children }) {
  const [admin, setAdmin] = useState(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    const onUnauthorized = () => { setAdmin(null); localStorage.removeItem('raziya-sultana_token'); };
    window.addEventListener('raziya-sultana:unauthorized', onUnauthorized);
    const token = localStorage.getItem('raziya-sultana_token');
    if (!token) { setLoading(false); return () => window.removeEventListener('raziya-sultana:unauthorized', onUnauthorized); }
    api.get('/auth/me').then(({ data }) => setAdmin(data.admin)).catch(() => localStorage.removeItem('raziya-sultana_token')).finally(() => setLoading(false));
    return () => window.removeEventListener('raziya-sultana:unauthorized', onUnauthorized);
  }, []);
  const value = useMemo(() => ({
    admin, loading,
    async login(credentials) { const { data } = await api.post('/auth/login', credentials); localStorage.setItem('raziya-sultana_token', data.token); setAdmin(data.admin); },
    logout() { localStorage.removeItem('raziya-sultana_token'); setAdmin(null); }
  }), [admin, loading]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
export const useAuth = () => useContext(AuthContext);
