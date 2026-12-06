import { createContext, useContext, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { clearSession, getStoredUser, getToken, saveSession } from '../utils/session';

const AuthContext = createContext(null);

// Shares the logged-in state (token + user) with every component
export function AuthProvider({ children }) {
  const queryClient = useQueryClient();
  const [token, setToken] = useState(getToken);
  const [user, setUser] = useState(getStoredUser);

  function login(newToken, newUser) {
    saveSession(newToken, newUser);
    setToken(newToken);
    setUser(newUser);
  }

  function logout() {
    clearSession();
    queryClient.clear(); // forget the previous user's cached employees
    setToken(null);
    setUser(null);
  }

  // getToken() also returns null once the token has expired
  const isLoggedIn = Boolean(token && getToken());

  return (
    <AuthContext.Provider value={{ token, user, isLoggedIn, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
