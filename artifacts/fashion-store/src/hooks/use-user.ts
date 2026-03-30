import { useState, useCallback } from "react";

const USER_KEY = "maison_user";

export interface MaisonUser {
  name: string;
  mobile: string;
}

function readUser(): MaisonUser | null {
  try {
    const raw = localStorage.getItem(USER_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as MaisonUser;
  } catch {
    return null;
  }
}

export function useUser() {
  const [user, setUserState] = useState<MaisonUser | null>(() => readUser());

  const login = useCallback((name: string, mobile: string) => {
    const u: MaisonUser = { name, mobile };
    localStorage.setItem(USER_KEY, JSON.stringify(u));
    setUserState(u);
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem(USER_KEY);
    setUserState(null);
  }, []);

  return { user, login, logout, isLoggedIn: user !== null };
}

export function getCurrentUser(): MaisonUser | null {
  return readUser();
}
