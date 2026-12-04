import { useCallback, useEffect, useMemo, useState } from 'react';
import { AuthContext } from './authContext';
import { SIGNED_OUT_EVENT, clearSession, getSession, saveSession } from '../services/api';
import { login as loginRequest } from '../services/auth';

export function AuthProvider({ children }) {
  const [session, setSession] = useState(() => getSession());

  const login = useCallback(async (email, password) => {
    const data = await loginRequest(email, password);
    saveSession(data);
    setSession(data);
    return data;
  }, []);

  const logout = useCallback(() => {
    clearSession();
    setSession(null);
  }, []);

  // The API client fires this when the server rejects our token (expired or invalid).
  useEffect(() => {
    const onSignedOut = () => setSession(null);
    window.addEventListener(SIGNED_OUT_EVENT, onSignedOut);
    return () => window.removeEventListener(SIGNED_OUT_EVENT, onSignedOut);
  }, []);

  const value = useMemo(() => ({ session, login, logout }), [session, login, logout]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
