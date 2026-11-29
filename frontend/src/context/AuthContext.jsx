// frontend/src/context/AuthContext.jsx
import React, { createContext, useContext, useState, useEffect } from 'react';
import { api } from '../services/api';

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const savedUser = localStorage.getItem('tsc_user_data');
      return savedUser ? JSON.parse(savedUser) : null;
    } catch {
      return null;
    }
  });

  const [token, setToken] = useState(() => localStorage.getItem('tsc_user_token') || null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function verifySession() {
      if (token) {
        try {
          const res = await api.getMe();
          if (res?.user) {
            setUser(res.user);
            localStorage.setItem('tsc_user_data', JSON.stringify(res.user));
          } else {
            logout();
          }
        } catch {
          logout();
        }
      }
      setLoading(false);
    }
    verifySession();
  }, [token]);

  // Customer Login
  const login = async (email, password) => {
    const res = await api.login({ email, password });
    if (res?.token && res?.user) {
      setToken(res.token);
      setUser(res.user);
      localStorage.setItem('tsc_user_token', res.token);
      localStorage.setItem('tsc_user_data', JSON.stringify(res.user));
      if (res.user.role === 'admin') {
        localStorage.setItem('tsc_admin_token', res.token);
      }
      return res.user;
    }
    throw new Error('Login failed: Token not received.');
  };

  // Customer Registration
  const register = async (email, password, fullName, phone) => {
    const res = await api.register({
      email,
      password,
      full_name: fullName,
      phone
    });
    if (res?.token && res?.user) {
      setToken(res.token);
      setUser(res.user);
      localStorage.setItem('tsc_user_token', res.token);
      localStorage.setItem('tsc_user_data', JSON.stringify(res.user));
      return res.user;
    }
    throw new Error('Registration failed: Token not received.');
  };

  // Admin Login
  const adminLogin = async (email, password) => {
    const res = await api.adminLogin({ email, password });
    if (res?.token && res?.user) {
      setToken(res.token);
      setUser(res.user);
      localStorage.setItem('tsc_user_token', res.token);
      localStorage.setItem('tsc_admin_token', res.token);
      localStorage.setItem('tsc_user_data', JSON.stringify(res.user));
      return res.user;
    }
    throw new Error('Admin authorization failed.');
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem('tsc_user_token');
    localStorage.removeItem('tsc_admin_token');
    localStorage.removeItem('tsc_user_data');
  };

  const isLoggedIn = Boolean(user && token);
  const isAdmin = user && user.role === 'admin';

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isLoggedIn,
        isAdmin,
        loading,
        login,
        register,
        adminLogin,
        logout
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
