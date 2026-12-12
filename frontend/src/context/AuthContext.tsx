import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { apiRequest, getToken, setToken } from '../lib/api';
import { Cart, User } from '../types';

interface AuthContextValue {
  user: User | null;
  cartCount: number;
  loading: boolean;
  login: (email: string, password: string) => Promise<User>;
  register: (payload: {
    name: string;
    email: string;
    password: string;
    phone?: string;
  }) => Promise<User>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
  refreshCartCount: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [cartCount, setCartCount] = useState(0);
  const [loading, setLoading] = useState(true);

  const refreshCartCount = useCallback(async () => {
    const token = getToken();
    if (!token) {
      setCartCount(0);
      return;
    }
    try {
      const res = await apiRequest<Cart>('/cart');
      setCartCount(res.data.totalItems);
    } catch {
      setCartCount(0);
    }
  }, []);

  const refreshUser = useCallback(async () => {
    const token = getToken();
    if (!token) {
      setUser(null);
      setCartCount(0);
      setLoading(false);
      return;
    }
    try {
      const res = await apiRequest<User>('/profile');
      setUser(res.data);
      if (res.data.role === 'CUSTOMER') {
        const cartRes = await apiRequest<Cart>('/cart');
        setCartCount(cartRes.data.totalItems);
      } else {
        setCartCount(0);
      }
    } catch {
      setToken(null);
      setUser(null);
      setCartCount(0);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  const login = async (email: string, password: string) => {
    const res = await apiRequest<{ user: User; token: string }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    setToken(res.data.token);
    setUser(res.data.user);
    if (res.data.user.role === 'CUSTOMER') {
      await refreshCartCount();
    } else {
      setCartCount(0);
    }
    return res.data.user;
  };

  const register = async (payload: {
    name: string;
    email: string;
    password: string;
    phone?: string;
  }) => {
    const res = await apiRequest<{ user: User; token: string }>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    setToken(res.data.token);
    setUser(res.data.user);
    setCartCount(0);
    return res.data.user;
  };

  const logout = async () => {
    try {
      if (getToken()) {
        await apiRequest('/auth/logout', { method: 'POST' });
      }
    } catch {
      // ignore network error on logout
    } finally {
      setToken(null);
      setUser(null);
      setCartCount(0);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        cartCount,
        loading,
        login,
        register,
        logout,
        refreshUser,
        refreshCartCount,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
