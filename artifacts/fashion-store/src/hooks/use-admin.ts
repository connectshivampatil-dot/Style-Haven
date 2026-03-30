import { useState, useEffect, useCallback, useRef } from "react";
import { useLocation } from "wouter";
import { useToast } from "@/hooks/use-toast";

export function useAdminAuth() {
  const [isAdmin, setIsAdmin] = useState(false);
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  useEffect(() => {
    const auth = localStorage.getItem("adminAuth");
    if (auth === "true") {
      setIsAdmin(true);
    }
  }, []);

  const login = (password: string) => {
    if (password === "123123") {
      localStorage.setItem("adminAuth", "true");
      setIsAdmin(true);
      setLocation("/admin");
      toast({
        title: "Access Granted",
        description: "Welcome to the Admin Panel.",
      });
      return true;
    }
    toast({
      title: "Access Denied",
      description: "Incorrect password.",
      variant: "destructive",
    });
    return false;
  };

  const logout = () => {
    localStorage.removeItem("adminAuth");
    setIsAdmin(false);
    setLocation("/");
  };

  return { isAdmin, login, logout };
}

export function useSecretLogoClick() {
  const [clickCount, setClickCount] = useState(0);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const [, setLocation] = useLocation();
  const { isAdmin } = useAdminAuth();

  const handleLogoClick = useCallback(() => {
    setClickCount((prev) => {
      const newCount = prev + 1;
      
      if (newCount >= 10) {
        if (!isAdmin) {
          setLocation("/admin/login");
        } else {
          setLocation("/admin");
        }
        return 0; // reset
      }

      // Reset timer
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => {
        setClickCount(0);
      }, 3000); // 3 seconds to complete the clicks

      return newCount;
    });
  }, [setLocation, isAdmin]);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  return { handleLogoClick };
}
