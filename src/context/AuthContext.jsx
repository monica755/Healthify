import React, { createContext, useContext, useState } from 'react';

const USERS_STORAGE_KEY = 'healthify_users';
const CURRENT_USER_STORAGE_KEY = 'healthify_current_user';

const DEMO_USER = {
  id: 'demo-user-1',
  fullName: 'Alex Morgan',
  email: 'alex@healthify.com',
  password: 'Password123',
};

const AuthContext = createContext(null);

function loadUsers() {
  try {
    const raw = localStorage.getItem(USERS_STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify([DEMO_USER]));
      return [DEMO_USER];
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : [DEMO_USER];
  } catch {
    return [DEMO_USER];
  }
}

function loadCurrentUser() {
  try {
    const raw = localStorage.getItem(CURRENT_USER_STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

/**
 * Provides localStorage-backed demo authentication (register, login, logout) across Healthify.
 */
export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => loadCurrentUser());

  const register = ({ fullName, email, password }) => {
    const users = loadUsers();
    const normalizedEmail = email.trim().toLowerCase();

    const exists = users.some((u) => u.email.toLowerCase() === normalizedEmail);
    if (exists) {
      return { ok: false, error: 'An account with this email is already registered.' };
    }

    const newUser = {
      id: `user-${Date.now()}`,
      fullName: fullName.trim(),
      email: normalizedEmail,
      password,
    };

    const updatedUsers = [...users, newUser];
    localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(updatedUsers));
    return { ok: true };
  };

  const login = ({ email, password }) => {
    const users = loadUsers();
    const normalizedEmail = email.trim().toLowerCase();

    const matched = users.find((u) => u.email.toLowerCase() === normalizedEmail);
    if (!matched) {
      return { ok: false, error: 'No account found with this email address.' };
    }
    if (matched.password !== password) {
      return { ok: false, error: 'Incorrect password. Please try again.' };
    }

    const sessionUser = {
      id: matched.id,
      fullName: matched.fullName,
      email: matched.email,
    };

    localStorage.setItem(CURRENT_USER_STORAGE_KEY, JSON.stringify(sessionUser));
    setUser(sessionUser);
    return { ok: true, user: sessionUser };
  };

  const logout = () => {
    localStorage.removeItem(CURRENT_USER_STORAGE_KEY);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, isAuthenticated: Boolean(user), register, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}
