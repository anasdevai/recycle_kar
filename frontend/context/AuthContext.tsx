'use client';

import { createContext, useContext, useState, useEffect, ReactNode } from 'react';

type UserShape = { uid: string; email?: string } | null;

interface AuthContextType {
  user: UserShape;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:5000';

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserShape>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Try to restore session from stored ID token with async flow
    let canceled = false;
    (async () => {
      const idToken = typeof window !== 'undefined' ? localStorage.getItem('idToken') : null;
      if (!idToken) {
        if (!canceled) setLoading(false);
        return;
      }

      try {
        const res = await fetch(`${BACKEND_URL}/api/me`, {
          method: 'GET',
          headers: { Authorization: `Bearer ${idToken}` },
        });
        if (!res.ok) throw new Error('Invalid token');
        const json = await res.json();
        const u = json?.user;
        if (!canceled) setUser(u || null);
      } catch {
        localStorage.removeItem('idToken');
        if (!canceled) setUser(null);
      } finally {
        if (!canceled) setLoading(false);
      }
    })();

    return () => {
      canceled = true;
    };
  }, []);

  const signIn = async (email: string, password: string) => {
    const resp = await fetch(`${BACKEND_URL}/api/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    const json = await resp.json();
    if (!resp.ok) throw new Error(json.error || 'Login failed');
    const data = json.data;
    const idToken = data.idToken;
    localStorage.setItem('idToken', idToken);
    setUser({ uid: data.localId, email: data.email });
  };

  const signUp = async (email: string, password: string) => {
    const resp = await fetch(`${BACKEND_URL}/api/signup`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    const json = await resp.json();
    if (!resp.ok) throw new Error(json.error || 'Signup failed');
    const data = json.data;
    const idToken = data.idToken;
    localStorage.setItem('idToken', idToken);
    setUser({ uid: data.localId, email: data.email });
  };

  const signOut = async () => {
    localStorage.removeItem('idToken');
    setUser(null);
  };

  // Render children only after initial load to avoid flashing
  return (
    <AuthContext.Provider value={{ user, signIn, signUp, signOut }}>
      {!loading && children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};