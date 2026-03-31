import { useState, useEffect, useCallback, useRef } from "react";
import { useLocation } from "wouter";
import { useToast } from "@/hooks/use-toast";

const ADMIN_PASSWORD = "admin123";

export function useAdminAuth() {
  const [isAdmin, setIsAdmin] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  useEffect(() => {
    const auth = localStorage.getItem("adminAuth");
    if (auth === "true") {
      setIsAdmin(true);
    }
    setIsLoading(false);
  }, []);

  const login = useCallback((password: string): boolean => {
    if (password === ADMIN_PASSWORD) {
      localStorage.setItem("adminAuth", "true");
      setIsAdmin(true);
      return true;
    }
    return false;
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem("adminAuth");
    setIsAdmin(false);
    setLocation("/");
  }, [setLocation]);

  return { isAdmin, isLoading, login, logout };
}

export function useSecretLogoClick() {
  const clickCountRef = useRef(0);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [, setLocation] = useLocation();
  const [showAdminPrompt, setShowAdminPrompt] = useState(false);

  const handleLogoClick = useCallback(() => {
    clickCountRef.current += 1;

    if (timerRef.current) clearTimeout(timerRef.current);

    if (clickCountRef.current >= 10) {
      clickCountRef.current = 0;
      const isAlreadyAdmin = localStorage.getItem("adminAuth") === "true";
      if (isAlreadyAdmin) {
        setLocation("/admin");
      } else {
        setShowAdminPrompt(true);
      }
      return;
    }

    timerRef.current = setTimeout(() => {
      clickCountRef.current = 0;
    }, 3000);
  }, [setLocation]);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  return { handleLogoClick, showAdminPrompt, setShowAdminPrompt };
}
