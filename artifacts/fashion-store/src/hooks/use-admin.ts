import { useState, useEffect, useCallback, useRef } from "react";
import { useLocation } from "wouter";
import { useToast } from "@/hooks/use-toast";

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
    if (password === "123123") {
      localStorage.setItem("adminAuth", "true");
      setIsAdmin(true);
      toast({
        title: "Access Granted",
        description: "Welcome to the Admin Panel.",
      });
      return true;
    }
    toast({
      title: "Access Denied",
      description: "Incorrect password. Try again.",
      variant: "destructive",
    });
    return false;
  }, [toast]);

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
