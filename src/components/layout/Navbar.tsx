import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Menu, X, Terminal } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const Navbar = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const navLinks = [
    { name: "Archive", path: "/blog" },
    { name: "Clusters", path: "/categories" },
    { name: "About", path: "/about" },
  ];

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
        isScrolled 
          ? "bg-arctic-dark/80 backdrop-blur-xl border-b border-white/10 py-3 shadow-frost" 
          : "bg-transparent py-5"
      }`}
    >
      <div className="container mx-auto px-4 md:px-6">
        <div className="flex items-center justify-between">
          <Link 
            to="/" 
            className="flex items-center gap-2 group"
          >
            <div className="h-10 w-10 flex items-center justify-center bg-frost-500 rounded-lg shadow-frost group-hover:scale-105 transition-transform duration-300">
              <Terminal className="h-6 w-6 text-arctic-dark" />
            </div>
            <div className="flex flex-col">
              <span className="text-xl font-bold tracking-tighter text-frost-100 group-hover:text-frost-500 transition-colors uppercase font-heading">
                DevOps<span className="text-frost-500">Chronicle</span>
              </span>
              <span className="text-[10px] font-mono text-frost-400 tracking-[0.2em] font-bold">OPERATOR_v2.0</span>
            </div>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-8">
            {navLinks.map((link) => (
              <Link
                key={link.name}
                to={link.path}
                className="text-sm font-bold text-frost-300 hover:text-frost-500 tracking-widest uppercase transition-all duration-300 relative group"
              >
                {link.name}
                <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-frost-500 transition-all duration-300 group-hover:w-full shadow-frost" />
              </Link>
            ))}
            <Link
              to="/admin"
              className="px-5 py-2 glass-button rounded-lg text-xs font-bold uppercase tracking-widest"
            >
              Access Log
            </Link>
          </div>

          {/* Mobile Menu Toggle */}
          <button
            className="md:hidden text-frost-100 p-2"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          >
            {isMobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -20, height: 0 }}
            animate={{ opacity: 1, y: 0, height: "auto" }}
            exit={{ opacity: 0, y: -20, height: 0 }}
            className="absolute top-full left-0 right-0 bg-arctic-surface/95 backdrop-blur-2xl border-b border-white/10 p-6 md:hidden shadow-frost-lg overflow-hidden"
          >
            <div className="flex flex-col gap-6">
              {navLinks.map((link) => (
                <Link
                  key={link.name}
                  to={link.path}
                  className="text-lg font-bold text-frost-200 hover:text-frost-500 tracking-widest uppercase transition-colors"
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  {link.name}
                </Link>
              ))}
              <Link
                to="/admin"
                className="w-full py-4 glass-button rounded-xl text-center text-sm font-bold uppercase tracking-widest"
                onClick={() => setIsMobileMenuOpen(false)}
              >
                Access Log Entries
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
};

export default Navbar;
