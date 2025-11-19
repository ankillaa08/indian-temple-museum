import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { authAPI, userAPI } from '../services/api';
import { User, AuthContextType } from '../types';

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);

  // Clear session
  const clearSession = () => {
    localStorage.removeItem('token');
    setToken(null);
    setUser(null);
  };

  // Initialize auth state on mount
  useEffect(() => {
    const storedToken = localStorage.getItem('token');
    
    if (storedToken) {
      // Session is valid, restore user
      setToken(storedToken);
      
      userAPI.getMe()
        .then((userData) => {
          setUser(userData);
          setIsAdmin(userData.is_admin || false);
        })
        .catch(() => {
          clearSession();
        })
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, []);

  const login = async (email: string, password: string) => {
    try {
      const data = await authAPI.login(email, password);
      setToken(data.access_token);
      localStorage.setItem('token', data.access_token);
      const userData = await userAPI.getMe();
      setUser(userData);
      setIsAdmin(userData.is_admin || false);
    } catch (error: any) {
      console.error('Login error:', error);
      // Re-throw with a more user-friendly message if needed
      if (error.response?.status === 401) {
        throw new Error('Invalid email or password. Please try again.');
      } else if (error.response?.status === 0 || error.message === 'Network Error') {
        throw new Error('Cannot connect to server. Please ensure the backend is running.');
      }
      throw error;
    }
  };

  const register = async (email: string, password: string) => {
    await authAPI.register(email, password);
  };

  const logout = async () => {
    // Call logout endpoint to record logout time
    try {
      await userAPI.logout();
    } catch (err) {
      console.error('Error calling logout endpoint:', err);
      // Continue with logout even if API call fails
    }
    clearSession();
  };

  const value: AuthContextType = {
    user,
    token,
    isAdmin,
    login,
    register,
    logout,
    isAuthenticated: !!token,
  };

  if (loading) {
    return <div>Loading...</div>;
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};
