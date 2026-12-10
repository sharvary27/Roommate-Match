import { api, ApiError, setOnSignedOut } from '@/lib/api';
import { TokenPair, tokens } from '@/lib/tokens';
import { createContext, ReactNode, useCallback, useContext, useEffect, useState } from 'react';

export type User = {
  id: string;
  email: string;
  type: 'host' | 'seeker' | null;
  emailVerified: boolean;
};

type Status = 'loading' | 'signedOut' | 'signedIn';

type AuthValue = {
  user: User | null;
  status: Status;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  verify: (email: string, code: string) => Promise<void>; 
  refreshUser: () => Promise<void>;
};

const AuthContext = createContext<AuthValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [status, setStatus] = useState<Status>('loading');

  const signOutLocally = useCallback(() => {
    setUser(null);
    setStatus('signedOut');
  }, []);

  // Ask the API who we are (uses the saved token)
  const refreshUser = useCallback(async () => {
    try {
      setUser(await api<User>('/auth/me'));
      setStatus('signedIn');
    } catch (e) {
      if (e instanceof ApiError && e.status === 401) await tokens.clear();
      signOutLocally();
    }
  }, [signOutLocally]);

  // On app start: if we have saved tokens, check them
  useEffect(() => {
    setOnSignedOut(signOutLocally);
    (async () => {
      if (await tokens.getRefresh()) await refreshUser();
      else setStatus('signedOut');
    })();
  }, [refreshUser, signOutLocally]);

  async function login(email: string, password: string) : Promise<void> {
    const pair = await api<TokenPair>('/auth/login', { method: 'POST', body: { email, password } });
    await tokens.save(pair);
    await refreshUser();
  }

    async function verify(email: string, code: string) : Promise<void> {
    const pair = await api<TokenPair>('/auth/verify', { method: 'POST', body: { email, code } });
    await tokens.save(pair);
    await refreshUser();
  }

  async function logout() : Promise<void> {
    const refreshToken = await tokens.getRefresh();
    if (refreshToken) {
      // Tell the server to revoke this session; ignore errors (we're leaving anyway)
      await api('/auth/logout', { method: 'POST', body: { refreshToken } }).catch(() => {});
    }
    await tokens.clear();
    signOutLocally();
  }

  return (
    <AuthContext.Provider value={{ user, status, login, logout, verify, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}