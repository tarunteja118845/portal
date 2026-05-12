// src/context/AuthContext.jsx
import React, { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Load user from localStorage on mount
  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      try {
        setUser(JSON.parse(storedUser));
      } catch (error) {
        console.error('Failed to parse stored user:', error);
        localStorage.removeItem('user');
      }
    }
    setLoading(false);
  }, []);

  const login = (email, password) => {
    // Demo users - in production, this would be an API call
    const demoUsers = [
      {
        id: 'admin-1',
        email: 'admin@company.com',
        password: 'admin123',
        name: 'Admin User',
        role: 'admin',
        department: 'IT',
      },
      {
        id: 'emp-1',
        email: 'john@company.com',
        password: 'john123',
        name: 'John Doe',
        role: 'employee',
        department: 'Engineering',
      },
      {
        id: 'emp-2',
        email: 'sarah@company.com',
        password: 'sarah123',
        name: 'Sarah Wilson',
        role: 'employee',
        department: 'Marketing',
      },
      {
        id: 'emp-3',
        email: 'mike@company.com',
        password: 'mike123',
        name: 'Mike Johnson',
        role: 'employee',
        department: 'Sales',
      },
    ];

    const foundUser = demoUsers.find(
      (u) => u.email === email && u.password === password
    );

    if (foundUser) {
      const { password: _, ...userWithoutPassword } = foundUser;
      setUser(userWithoutPassword);
      localStorage.setItem('user', JSON.stringify(userWithoutPassword));
      return { success: true, user: userWithoutPassword };
    }

    return { success: false, error: 'Invalid email or password' };
  };

  const signup = ({ email, password, name, department }) => {
    // Check if user already exists
    const existingUser = localStorage.getItem(`user_${email}`);
    if (existingUser) {
      return { success: false, error: 'User already exists' };
    }

    // Create new employee user
    const newUser = {
      id: `emp-${Date.now()}`,
      email,
      name,
      role: 'employee',
      department: department || 'General',
      createdAt: new Date().toISOString(),
    };

    // Store user credentials (in production, this would be server-side)
    localStorage.setItem(`user_${email}`, JSON.stringify({ ...newUser, password }));

    // Log them in
    setUser(newUser);
    localStorage.setItem('user', JSON.stringify(newUser));

    return { success: true, user: newUser };
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('user');
  };

  const value = {
    user,
    login,
    signup,
    logout,
    loading,
    isAuthenticated: !!user,
    isAdmin: user?.role === 'admin',
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};