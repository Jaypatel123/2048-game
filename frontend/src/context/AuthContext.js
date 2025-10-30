/**
 * Authentication Context
 * 
 * Manages user authentication state and provides login/registration/logout
 * functionality across the application. Uses React Context API for state sharing.
 */

import React, { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';

// Create React Context for authentication
const AuthContext = createContext();

/**
 * Hook to access authentication context.
 * 
 * Must be used within an AuthProvider component.
 * Provides access to user state and authentication functions.
 * 
 * @returns {Object} Authentication context with user, login, register, logout
 */
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

// API base URL - uses proxy in development, can be overridden with env variable
const API_URL = process.env.REACT_APP_API_URL || '/api';

/**
 * AuthProvider Component
 * 
 * Provides authentication state and functions to child components.
 * Manages JWT token storage, user state, and API authentication headers.
 * 
 * @param {ReactNode} children - Child components that need auth access
 */
export const AuthProvider = ({ children }) => {
  // State management
  const [user, setUser] = useState(null);        // Current authenticated user data
  const [loading, setLoading] = useState(true);  // Loading state during auth check
  const [error, setError] = useState(null);      // Error message from auth operations

  // Check authentication status on mount
  useEffect(() => {
    checkAuth();
  }, []);

  /**
   * Check if user is authenticated on app load.
   * 
   * Verifies stored JWT token by fetching user profile.
   * If token is invalid/expired, clears stored tokens and user state.
   */
  const checkAuth = async () => {
    const token = localStorage.getItem('access_token');
    if (token) {
      try {
        // Set authorization header for subsequent API requests
        axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
        
        // Verify token by fetching current user profile
        const response = await axios.get(`${API_URL}/users/me/`);
        setUser(response.data);  // Token is valid - set user data
      } catch (err) {
        // Token is invalid or expired - clear auth data
        console.error('Auth check failed:', err);
        localStorage.removeItem('access_token');
        localStorage.removeItem('refresh_token');
        delete axios.defaults.headers.common['Authorization'];
      }
    }
    setLoading(false);  // Auth check complete
  };

  const login = async (username, password) => {
    try {
      const response = await axios.post(`${API_URL}/auth/login/`, {
        username,
        password,
      });

      const { access, refresh } = response.data;
      localStorage.setItem('access_token', access);
      localStorage.setItem('refresh_token', refresh);
      
      axios.defaults.headers.common['Authorization'] = `Bearer ${access}`;
      
      const userResponse = await axios.get(`${API_URL}/users/me/`);
      setUser(userResponse.data);
      
      return { success: true };
    } catch (err) {
      setError(err.response?.data?.detail || 'Login failed');
      return { success: false, error: err.response?.data?.detail || 'Login failed' };
    }
  };

  /**
   * Register a new user account.
   * 
   * Creates new user account and automatically logs them in.
   * 
   * @param {string} username - Desired username
   * @param {string} email - User's email address
   * @param {string} password - User's password
   * @returns {Object} {success: boolean, error?: string}
   */
  const register = async (username, email, password) => {
    try {
      // Create new user account
      const response = await axios.post(`${API_URL}/users/`, {
        username,
        email,
        password,
      });

      // If user was created, automatically log them in
      if (response.data.user) {
        const loginResult = await login(username, password);
        return loginResult;
      }

      return { success: true };
    } catch (err) {
      // Registration failed - return error message
      setError(err.response?.data?.detail || 'Registration failed');
      return { success: false, error: err.response?.data?.detail || 'Registration failed' };
    }
  };

  /**
   * Logout current user.
   * 
   * Clears stored tokens, removes authorization headers, and resets user state.
   */
  const logout = () => {
    // Remove tokens from localStorage
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    
    // Remove authorization header from axios defaults
    delete axios.defaults.headers.common['Authorization'];
    
    // Clear user state
    setUser(null);
  };

  const value = {
    user,
    loading,
    error,
    login,
    register,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

