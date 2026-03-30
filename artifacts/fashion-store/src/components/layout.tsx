import { Link, useLocation } from "wouter";
import { ShoppingBag, Search, Menu, X, Lock, User, LogOut, Package } from "lucide-react";
import { useSecretLogoClick, useAdminAuth } from "@/hooks/use-admin";
import { useUser } from "@/hooks/use-user";
import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";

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
              <Link href="/track" className="text-sm font-medium uppercase tracking-wider text-muted-foreground hover:text-foreground transition-colors">
                Track Order
              </Link>
              {isLoggedIn && (
                <Link href="/my-orders" className="text-sm font-medium uppercase tracking-wider text-muted-foreground hover:text-foreground transition-colors">
                  My Orders
                </Link>
              )}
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
                <Link href="/track" className="text-lg font-serif uppercase tracking-wider hover:text-muted-foreground transition-colors">
                  Track Order
                </Link>
                {isLoggedIn && (
                  <Link href="/my-orders" className="text-lg font-serif uppercase tracking-wider hover:text-muted-foreground transition-colors">
                    My Orders
                  </Link>
                )}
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

      {/* Footer */}
      <footer className="bg-primary text-primary-foreground py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-3 gap-12">
          <div>
            <span className="font-serif text-2xl font-bold tracking-tighter uppercase mb-6 block">Maison</span>
            <p className="text-primary-foreground/60 text-sm max-w-xs leading-relaxed">
              Redefining minimalist luxury. Premium materials, impeccable tailoring, timeless design.
            </p>
          </div>
          <div>
            <h4 className="font-serif text-lg mb-6 uppercase tracking-wider">Client Services</h4>
            <ul className="space-y-4 text-sm text-primary-foreground/60">
              <li>
                <Link href="/track" className="hover:text-white transition-colors">Track Order</Link>
              </li>
              <li>
                <Link href="/my-orders" className="hover:text-white transition-colors">My Orders</Link>
              </li>
              <li><button className="hover:text-white transition-colors">Shipping &amp; Returns</button></li>
              <li><button className="hover:text-white transition-colors">Contact Us</button></li>
            </ul>
          </div>
          <div>
            <h4 className="font-serif text-lg mb-6 uppercase tracking-wider">Newsletter</h4>
            <p className="text-primary-foreground/60 text-sm mb-4">
              Subscribe to receive updates, access to exclusive deals, and more.
            </p>
            <div className="flex">
              <input
                type="email"
                placeholder="Enter your email"
                className="bg-transparent border-b border-primary-foreground/30 py-2 px-0 text-sm focus:outline-none focus:border-white w-full transition-colors"
              />
              <button className="ml-4 text-sm font-medium uppercase tracking-wider hover:text-primary-foreground/70 transition-colors whitespace-nowrap">
                Subscribe
              </button>
            </div>
          </div>
        </div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-16 pt-8 border-t border-primary-foreground/10 text-xs text-primary-foreground/40 flex flex-col md:flex-row justify-between items-center">
          <p>&copy; {new Date().getFullYear()} Maison. All rights reserved.</p>
          <div className="flex space-x-4 mt-4 md:mt-0">
            <button className="hover:text-white transition-colors">Privacy Policy</button>
            <button className="hover:text-white transition-colors">Terms of Service</button>
          </div>
        </div>
      </footer>
    </div>
  );
}
