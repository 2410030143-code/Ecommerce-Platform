import React, { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);

  const API_URL = import.meta.env.VITE_API_URL || 
    (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1'
      ? 'http://localhost:5000/api'
      : '/_/backend/api');


  useEffect(() => {
    // Check if user is logged in already
    const storedUser = localStorage.getItem('shopsphere_user');
    const storedToken = localStorage.getItem('shopsphere_token');

    if (storedUser && storedToken) {
      setUser(JSON.parse(storedUser));
      setToken(storedToken);
    }
    setLoading(false);
  }, []);

  const login = async (email, password) => {
    try {
      const response = await fetch(`${API_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (data.success) {
        setUser({ _id: data._id, name: data.name, email: data.email, role: data.role });
        setToken(data.token);
        localStorage.setItem('shopsphere_user', JSON.stringify({ _id: data._id, name: data.name, email: data.email, role: data.role }));
        localStorage.setItem('shopsphere_token', data.token);
        return { success: true };
      } else {
        return { success: false, message: data.message || 'Login failed' };
      }
    } catch (error) {
      return { success: false, message: error.message || 'Server connection error' };
    }
  };

  const register = async (name, email, password, role) => {
    try {
      const response = await fetch(`${API_URL}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password, role }),
      });

      const data = await response.json();

      if (data.success) {
        setUser({ _id: data._id, name: data.name, email: data.email, role: data.role });
        setToken(data.token);
        localStorage.setItem('shopsphere_user', JSON.stringify({ _id: data._id, name: data.name, email: data.email, role: data.role }));
        localStorage.setItem('shopsphere_token', data.token);
        return { success: true };
      } else {
        return { success: false, message: data.message || 'Registration failed' };
      }
    } catch (error) {
      return { success: false, message: error.message || 'Server connection error' };
    }
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('shopsphere_user');
    localStorage.removeItem('shopsphere_token');
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, login, register, logout, API_URL }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
