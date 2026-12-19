import { useCallback, useEffect, useMemo, useState } from 'react';
import { AuthContext } from './authContext';
import { SIGNED_OUT_EVENT, clearSession, getSession, saveSession } from '../services/api';
import { getCurrentUser, login as loginRequest } from '../services/auth';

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

  // Refresh the name and facility from the server when someone opens the app already signed in,
  // so the menu never shows details that changed since they last signed in.
  const userId = session?.userId;
  useEffect(() => {
    if (!userId) return undefined;
    let cancelled = false;
    getCurrentUser()
      .then((me) => {
        const saved = getSession();
        if (cancelled || !saved) return;
        const next = {
          ...saved,
          fullName: me.fullName,
          email: me.email,
          role: me.role,
          facilityId: me.facilityId,
          facilityName: me.facilityName,
        };
        saveSession(next);
        setSession(next);
      })
      .catch(() => {}); // a rejected token signs the user out through the event below
    return () => { cancelled = true; };
  }, [userId]);

  // The API client fires this when the server rejects our token (expired or invalid).
  useEffect(() => {
    const onSignedOut = () => setSession(null);
    window.addEventListener(SIGNED_OUT_EVENT, onSignedOut);
    return () => window.removeEventListener(SIGNED_OUT_EVENT, onSignedOut);
  }, []);

  const value = useMemo(() => ({ session, login, logout }), [session, login, logout]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
