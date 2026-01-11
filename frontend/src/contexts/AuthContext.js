import React, { createContext, useContext, useState, useEffect } from 'react';
import apiClient, { API_BASE } from '../services/api';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check for saved token on mount
    const savedToken = localStorage.getItem('token');
    const savedUser = localStorage.getItem('user');
    
    console.log('[AuthContext] Initializing, token exists:', !!savedToken, 'user exists:', !!savedUser);
    
    if (savedToken && savedUser) {
      try {
        const parsedUser = JSON.parse(savedUser);
        setToken(savedToken);
        setUser(parsedUser);
        console.log('[AuthContext] User restored from localStorage:', parsedUser.email);
      } catch (e) {
        console.error('[AuthContext] Error parsing saved user data:', e);
        localStorage.removeItem('token');
        localStorage.removeItem('user');
      }
    }
    setLoading(false);
  }, []);

  const login = async (email, password) => {
    try {
      const response = await apiClient.post('/auth/login', { email, password });
      const { access_token, user } = response.data;
      
      console.log('[AuthContext] Login successful:', user.email);
      
      // Store in localStorage first
      localStorage.setItem('token', access_token);
      localStorage.setItem('user', JSON.stringify(user));
      
      // Then update state
      setToken(access_token);
      setUser(user);
      
      return { success: true };
    } catch (error) {
      console.error('[AuthContext] Login failed:', error);
      return { 
        success: false, 
        error: error.response?.data?.detail || 'Login failed' 
      };
    }
  };

  const register = async (name, email, password, language = 'en') => {
    try {
      const response = await apiClient.post('/auth/register', { 
        name, 
        email, 
        password,
        language 
      });
      const { access_token, user } = response.data;
      
      console.log('[AuthContext] Registration successful:', user.email);
      
      // Store in localStorage first
      localStorage.setItem('token', access_token);
      localStorage.setItem('user', JSON.stringify(user));
      
      // Then update state
      setToken(access_token);
      setUser(user);
      
      return { success: true };
    } catch (error) {
      console.error('[AuthContext] Registration failed:', error);
      return { 
        success: false, 
        error: error.response?.data?.detail || 'Registration failed' 
      };
    }
  };

  const logout = () => {
    console.log('[AuthContext] Logging out');
    setToken(null);
    setUser(null);
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  };

  return (
    <AuthContext.Provider value={{ user, token, login, register, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
