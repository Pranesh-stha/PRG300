import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import type { SessionUser } from '../types';

interface AuthContextValue {
  user: SessionUser | null;
  login: (token: string, user: SessionUser) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue>({
  user: null,
  login: () => {},
  logout: () => {},
});

function loadUser(): SessionUser | null {
  try {
    const raw = localStorage.getItem('lib_user');
    return raw ? (JSON.parse(raw) as SessionUser) : null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  // Re-hydrate the session from storage so a refresh keeps you logged in.
  const [user, setUser] = useState<SessionUser | null>(() => loadUser());

  // Keep React state in sync if another tab updates the session.
  useEffect(() => {
    const sync = () => setUser(loadUser());
    window.addEventListener('storage', sync);
    return () => window.removeEventListener('storage', sync);
  }, []);

  const login = (token: string, u: SessionUser) => {
    localStorage.setItem('lib_token', token);
    localStorage.setItem('lib_user', JSON.stringify(u));
    setUser(u);
  };

  const logout = () => {
    // Drop the in-memory session and send the user back to the login screen.
    setUser(null);
  };

  return <AuthContext.Provider value={{ user, login, logout }}>{children}</AuthContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  return useContext(AuthContext);
}
