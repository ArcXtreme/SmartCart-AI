import { createContext, useContext, useEffect, useState } from 'react';
import * as api from '../api/client.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const storedToken = localStorage.getItem('token');
    const storedUser = localStorage.getItem('user');
    if (storedToken && storedUser) {
      try {
        setUser(JSON.parse(storedUser));
      } catch (e) {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
      }
    }
    setLoading(false);
  }, []);

  async function loginUser(email, password) {
    const res = await api.login(email, password);
    localStorage.setItem('token', res.token);
    const userInfo = { name: res.name, email: res.email, role: res.role };
    localStorage.setItem('user', JSON.stringify(userInfo));
    setUser(userInfo);
    return res;
  }

  async function signupUser(name, email, password) {
    const res = await api.signup(name, email, password);
    localStorage.setItem('token', res.token);
    const userInfo = { name: res.name, email: res.email, role: res.role };
    localStorage.setItem('user', JSON.stringify(userInfo));
    setUser(userInfo);
    return res;
  }

  function logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
  }

  const isAdmin = user && user.role === 'ROLE_ADMIN';

  return (
    <AuthContext.Provider value={{ user, loading, login: loginUser, signup: signupUser, logout, isAdmin }}>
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
