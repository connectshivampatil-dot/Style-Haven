import { Link, useLocation } from "wouter";
import { ShoppingBag, Search, Menu, X, Lock, User, LogOut, Package, HelpCircle } from "lucide-react";
import { useSecretLogoClick, useAdminAuth } from "@/hooks/use-admin";
import { useUser } from "@/hooks/use-user";
import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";

function ScrollToTop() {
  const [location] = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [location]);
  return null;
}

export function Layout({ children }: { children: React.ReactNode }) {
  const { handleLogoClick, showAdminPrompt, setShowAdminPrompt } = useSecretLogoClick();
  const { login: adminLogin } = useAdminAuth();
  const { user, isLoggedIn, logout } = useUser();
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [location, setLocation] = useLocation();
  const userMenuRef = useRef<HTMLDivElement>(null);

  const [adminPassword, setAdminPassword] = useState("");
  const [adminError, setAdminError] = useState("");
  const [adminLoading, setAdminLoading] = useState(false);

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    setIsMobileMenuOpen(false);
    setShowUserMenu(false);
  }, [location]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target as Node)) {
        setShowUserMenu(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleAdminLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setAdminError("");
    setAdminLoading(true);
    setTimeout(() => {
      const success = adminLogin(adminPassword);
      if (success) {
        setShowAdminPrompt(false);
        setAdminPassword("");
        setLocation("/admin");
      } else {
        setAdminError("Wrong password. Try again.");
        setAdminLoading(false);
      }
    }, 300);
  };

  const handleLogout = () => {
    logout();
    setShowUserMenu(false);
    setLocation("/");
  };

  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      <ScrollToTop />

      {/* Announcement Bar */}
      <div className="bg-primary text-primary-foreground text-xs py-2 text-center uppercase tracking-widest font-medium">
        Free Shipping on all orders over ₹2000
      </div>

      {/* Header */}
      <header
        className={`sticky top-0 z-50 transition-all duration-300 ${
          isScrolled ? "bg-background/80 backdrop-blur-md shadow-sm" : "bg-background"
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-20">
            {/* Mobile Menu Button */}
            <button
              className="md:hidden p-2 -ml-2 text-muted-foreground hover:text-foreground"
              onClick={() => setIsMobileMenuOpen(true)}
            >
              <Menu className="w-6 h-6" />
            </button>

            {/* Logo — 10 clicks triggers admin */}
            <button
              className="flex-shrink-0 flex items-center cursor-pointer select-none bg-transparent border-none p-0"
              onClick={handleLogoClick}
              title="MAISON"
            >
              <span className="font-serif text-2xl font-bold tracking-tighter uppercase">
                Maison
              </span>
            </button>

            {/* Desktop Navigation */}
            <nav className="hidden md:flex space-x-8">
              <Link href="/" className="text-sm font-medium uppercase tracking-wider text-muted-foreground hover:text-foreground transition-colors">
                Collections
              </Link>
              {isLoggedIn && (
                <Link href="/my-orders" className="text-sm font-medium uppercase tracking-wider text-muted-foreground hover:text-foreground transition-colors">
                  My Orders
                </Link>
              )}
              <Link href="/help" className="text-sm font-medium uppercase tracking-wider text-muted-foreground hover:text-foreground transition-colors">
                Help
              </Link>
            </nav>

            {/* Actions */}
            <div className="flex items-center space-x-2">
              <Link href="/" className="p-2 text-muted-foreground hover:text-foreground transition-colors">
                <Search className="w-5 h-5" />
              </Link>

              {/* User menu */}
              <div className="relative" ref={userMenuRef}>
                {isLoggedIn ? (
                  <button
                    onClick={() => setShowUserMenu((p) => !p)}
                    className="flex items-center gap-2 p-2 text-muted-foreground hover:text-foreground transition-colors"
                    title={user?.name}
                  >
                    <div className="w-8 h-8 rounded-full bg-foreground text-background flex items-center justify-center text-xs font-bold uppercase">
                      {user?.name?.charAt(0) || "U"}
                    </div>
                  </button>
                ) : (
                  <Link href="/login" className="p-2 text-muted-foreground hover:text-foreground transition-colors flex items-center gap-1.5 text-sm font-medium uppercase tracking-wider">
                    <User className="w-5 h-5" />
                    <span className="hidden sm:block">Sign In</span>
                  </Link>
                )}

                <AnimatePresence>
                  {showUserMenu && isLoggedIn && (
                    <motion.div
                      initial={{ opacity: 0, y: 8, scale: 0.96 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 8, scale: 0.96 }}
                      transition={{ duration: 0.15 }}
                      className="absolute right-0 top-full mt-2 w-52 bg-card border border-border rounded-xl shadow-xl overflow-hidden z-50"
                    >
                      <div className="px-4 py-3 border-b border-border">
                        <p className="font-medium text-sm truncate">{user?.name}</p>
                        <p className="text-xs text-muted-foreground mt-0.5">+91 {user?.mobile}</p>
                      </div>
                      <div className="py-1.5">
                        <Link href="/my-orders">
                          <div className="flex items-center gap-2.5 px-4 py-2.5 text-sm hover:bg-secondary transition-colors cursor-pointer">
                            <Package className="w-4 h-4 text-muted-foreground" />
                            My Orders
                          </div>
                        </Link>
                        <Link href="/help">
                          <div className="flex items-center gap-2.5 px-4 py-2.5 text-sm hover:bg-secondary transition-colors cursor-pointer">
                            <HelpCircle className="w-4 h-4 text-muted-foreground" />
                            Help & Support
                          </div>
                        </Link>
                        <button
                          onClick={handleLogout}
                          className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm hover:bg-secondary transition-colors text-left"
                        >
                          <LogOut className="w-4 h-4 text-muted-foreground" />
                          Sign Out
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              <button className="p-2 text-muted-foreground hover:text-foreground transition-colors relative">
                <ShoppingBag className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Mobile Navigation Drawer */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsMobileMenuOpen(false)}
              className="fixed inset-0 bg-black/60 z-50 md:hidden"
            />
            <motion.div
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "tween", duration: 0.3 }}
              className="fixed inset-y-0 left-0 w-4/5 max-w-sm bg-background z-50 shadow-2xl p-6 flex flex-col md:hidden"
            >
              <div className="flex justify-between items-center mb-8">
                <span className="font-serif text-xl font-bold tracking-tighter uppercase">Maison</span>
                <button onClick={() => setIsMobileMenuOpen(false)} className="p-2 -mr-2 text-muted-foreground hover:text-foreground">
                  <X className="w-6 h-6" />
                </button>
              </div>

              {isLoggedIn && (
                <div className="mb-6 pb-6 border-b border-border">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-foreground text-background flex items-center justify-center text-sm font-bold uppercase">
                      {user?.name?.charAt(0)}
                    </div>
                    <div>
                      <p className="font-medium text-sm">{user?.name}</p>
                      <p className="text-xs text-muted-foreground">+91 {user?.mobile}</p>
                    </div>
                  </div>
                </div>
              )}

              <nav className="flex flex-col space-y-6">
                <Link href="/" className="text-lg font-serif uppercase tracking-wider hover:text-muted-foreground transition-colors">
                  Collections
                </Link>
                {isLoggedIn && (
                  <Link href="/my-orders" className="text-lg font-serif uppercase tracking-wider hover:text-muted-foreground transition-colors">
                    My Orders
                  </Link>
                )}
                <Link href="/help" className="text-lg font-serif uppercase tracking-wider hover:text-muted-foreground transition-colors">
                  Help
                </Link>
              </nav>

              <div className="mt-auto pt-6 border-t border-border">
                {isLoggedIn ? (
                  <button
                    onClick={handleLogout}
                    className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
                  >
                    <LogOut className="w-4 h-4" /> Sign Out
                  </button>
                ) : (
                  <Link href="/login" className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors">
                    <User className="w-4 h-4" /> Sign In
                  </Link>
                )}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Hidden Admin Login Modal (triggered by 10 logo clicks) */}
      <AnimatePresence>
        {showAdminPrompt && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => { setShowAdminPrompt(false); setAdminPassword(""); setAdminError(""); }}
              className="fixed inset-0 bg-black/70 z-[60] backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: -20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: -20 }}
              transition={{ duration: 0.2 }}
              className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-[61] w-full max-w-sm mx-4"
            >
              <div className="bg-card border border-border rounded-2xl shadow-2xl p-8">
                <div className="text-center mb-6">
                  <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-3">
                    <Lock className="w-4 h-4 text-primary" />
                  </div>
                  <h2 className="font-serif text-xl uppercase tracking-wider">Admin Access</h2>
                  <p className="text-xs text-muted-foreground mt-1">Enter password to continue</p>
                </div>
                <form onSubmit={handleAdminLogin} className="space-y-4">
                  <input
                    type="password"
                    value={adminPassword}
                    onChange={(e) => { setAdminPassword(e.target.value); setAdminError(""); }}
                    placeholder="Password"
                    className="w-full px-4 py-3 border border-border rounded-lg bg-background text-center tracking-[0.3em] text-lg focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all"
                    autoFocus
                    autoComplete="current-password"
                  />
                  {adminError && (
                    <p className="text-destructive text-sm text-center">{adminError}</p>
                  )}
                  <div className="flex gap-3">
                    <button
                      type="button"
                      onClick={() => { setShowAdminPrompt(false); setAdminPassword(""); setAdminError(""); }}
                      className="flex-1 py-3 border border-border rounded-lg text-sm font-medium hover:bg-secondary transition-colors uppercase tracking-widest"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={adminLoading || !adminPassword}
                      className="flex-1 py-3 bg-primary text-primary-foreground rounded-lg text-sm font-medium hover:bg-primary/90 transition-colors uppercase tracking-widest disabled:opacity-50"
                    >
                      {adminLoading ? "..." : "Enter"}
                    </button>
                  </div>
                </form>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Main Content */}
      <main className="flex-grow">{children}</main>

      {/* Minimal Footer */}
      <footer className="bg-primary text-primary-foreground py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col items-center gap-6">
          <span className="font-serif text-xl font-bold tracking-tighter uppercase">Maison</span>

          <div className="flex items-center gap-8">
            <a
              href="https://www.instagram.com/"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 text-sm text-primary-foreground/70 hover:text-white transition-colors"
            >
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/>
              </svg>
              Instagram
            </a>

            <a
              href="https://wa.me/919999999999"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 text-sm text-primary-foreground/70 hover:text-white transition-colors"
            >
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
              </svg>
              WhatsApp
            </a>

            <a
              href="mailto:hello@maison.store"
              className="flex items-center gap-2 text-sm text-primary-foreground/70 hover:text-white transition-colors"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
              </svg>
              Email
            </a>
          </div>

          <p className="text-xs text-primary-foreground/40">
            &copy; {new Date().getFullYear()} Maison. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}
