import { Link, useLocation } from "wouter";
import { ShoppingBag, Search, Menu, X } from "lucide-react";
import { useSecretLogoClick } from "@/hooks/use-admin";
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";

export function Layout({ children }: { children: React.ReactNode }) {
  const { handleLogoClick } = useSecretLogoClick();
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [location] = useLocation();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [location]);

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

            {/* Logo */}
            <div 
              className="flex-shrink-0 flex items-center cursor-pointer"
              onClick={handleLogoClick}
            >
              <span className="font-serif text-2xl font-bold tracking-tighter uppercase">
                Maison
              </span>
            </div>

            {/* Desktop Navigation */}
            <nav className="hidden md:flex space-x-8">
              <Link href="/" className="text-sm font-medium uppercase tracking-wider text-muted-foreground hover:text-foreground transition-colors">
                Collections
              </Link>
              <Link href="/track" className="text-sm font-medium uppercase tracking-wider text-muted-foreground hover:text-foreground transition-colors">
                Track Order
              </Link>
            </nav>

            {/* Actions */}
            <div className="flex items-center space-x-4">
              <Link href="/" className="p-2 text-muted-foreground hover:text-foreground transition-colors">
                <Search className="w-5 h-5" />
              </Link>
              <button className="p-2 text-muted-foreground hover:text-foreground transition-colors relative">
                <ShoppingBag className="w-5 h-5" />
                <span className="absolute top-1 right-1 w-2 h-2 bg-primary rounded-full"></span>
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
                <span className="font-serif text-xl font-bold tracking-tighter uppercase">
                  Maison
                </span>
                <button onClick={() => setIsMobileMenuOpen(false)} className="p-2 -mr-2 text-muted-foreground hover:text-foreground">
                  <X className="w-6 h-6" />
                </button>
              </div>
              <nav className="flex flex-col space-y-6">
                <Link href="/" className="text-lg font-serif uppercase tracking-wider hover:text-muted-foreground transition-colors">
                  Collections
                </Link>
                <Link href="/track" className="text-lg font-serif uppercase tracking-wider hover:text-muted-foreground transition-colors">
                  Track Order
                </Link>
              </nav>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Main Content */}
      <main className="flex-grow">
        {children}
      </main>

      {/* Footer */}
      <footer className="bg-primary text-primary-foreground py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-3 gap-12">
          <div>
            <span className="font-serif text-2xl font-bold tracking-tighter uppercase mb-6 block">
              Maison
            </span>
            <p className="text-primary-foreground/60 text-sm max-w-xs leading-relaxed">
              Redefining minimalist luxury. Premium materials, impeccable tailoring, timeless design.
            </p>
          </div>
          <div>
            <h4 className="font-serif text-lg mb-6 uppercase tracking-wider">Client Services</h4>
            <ul className="space-y-4 text-sm text-primary-foreground/60">
              <li><Link href="/track" className="hover:text-white transition-colors">Track Order</Link></li>
              <li><button className="hover:text-white transition-colors">Shipping & Returns</button></li>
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
              <button className="ml-4 text-sm font-medium uppercase tracking-wider hover:text-primary-foreground/70 transition-colors">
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
