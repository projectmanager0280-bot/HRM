import React, { useState, useEffect } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X, ChevronDown, LogIn, LayoutDashboard } from 'lucide-react';
import { NAV_ITEMS } from '../../data/navigation';
import { Button } from '../common/Button';
import { BrandLogo } from '../common/BrandLogo';
import { useAuth } from '../../../hooks/useAuth';

interface NavbarProps {
  transparentHero?: boolean;
}

export const Navbar: React.FC<NavbarProps> = ({ transparentHero = false }) => {
  const { user } = useAuth();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [servicesOpen, setServicesOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 24);
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
    setServicesOpen(false);
  }, [location.pathname]);

  const isTransparent = transparentHero && !scrolled && !mobileOpen;

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isTransparent
          ? 'bg-transparent border-b border-white/10'
          : 'bg-white/95 backdrop-blur-md border-b border-gray-200/80 shadow-sm'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          {/* Logo */}
          <Link to="/" className="flex items-center shrink-0" aria-label="Zulu Technologies Home">
            <BrandLogo theme={isTransparent ? 'dark' : 'light'} />
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-1" aria-label="Main Navigation">
            {NAV_ITEMS.map((item) =>
              item.children ? (
                <div
                  key={item.label}
                  className="relative"
                  onMouseEnter={() => setServicesOpen(true)}
                  onMouseLeave={() => setServicesOpen(false)}
                >
                  <NavLink
                    to={item.href}
                    className={({ isActive }) =>
                      `inline-flex items-center gap-1 px-3 py-2 text-sm font-medium rounded-sm transition-colors ${
                        isTransparent
                          ? isActive
                            ? 'text-zulu-orange'
                            : 'text-gray-200 hover:text-white'
                          : isActive
                          ? 'text-zulu-orange'
                          : 'text-zulu-navy hover:text-zulu-orange'
                      }`
                    }
                  >
                    <span>{item.label}</span>
                    <ChevronDown
                      className={`w-3.5 h-3.5 transition-transform duration-200 ${
                        servicesOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </NavLink>

                  <AnimatePresence>
                    {servicesOpen && (
                      <motion.div
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 8 }}
                        transition={{ duration: 0.18 }}
                        className="absolute left-0 top-full pt-2 w-80"
                      >
                        <div className="bg-white border border-gray-200 rounded-sm shadow-enterprise-lg p-2">
                          {item.children.map((child) => (
                            <Link
                              key={child.href}
                              to={child.href}
                              className="block px-3.5 py-2.5 rounded-sm hover:bg-zulu-light transition-colors group"
                            >
                              <div className="text-sm font-semibold text-zulu-navy group-hover:text-zulu-orange transition-colors">
                                {child.label}
                              </div>
                              <div className="text-xs text-zulu-body mt-0.5 line-clamp-1">
                                {child.description}
                              </div>
                            </Link>
                          ))}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              ) : (
                <NavLink
                  key={item.label}
                  to={item.href}
                  end={item.href === '/'}
                  className={({ isActive }) =>
                    `px-3 py-2 text-sm font-medium rounded-sm transition-colors ${
                      isTransparent
                        ? isActive
                          ? 'text-zulu-orange'
                          : 'text-gray-200 hover:text-white'
                        : isActive
                        ? 'text-zulu-orange'
                        : 'text-zulu-navy hover:text-zulu-orange'
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              )
            )}
          </nav>

          {/* Desktop CTA & HRM Login */}
          <div className="hidden lg:flex items-center gap-2.5 shrink-0">
            <Link
              to={user ? '/dashboard' : '/login'}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium rounded-sm border whitespace-nowrap transition-all duration-200 ${
                isTransparent
                  ? 'border-white/30 text-white hover:bg-white/10 hover:border-white/50'
                  : 'border-zulu-navy/20 text-zulu-navy hover:border-zulu-orange hover:text-zulu-orange'
              }`}
            >
              {user ? <LayoutDashboard className="w-4 h-4" /> : <LogIn className="w-4 h-4" />}
              <span>{user ? 'Dashboard' : 'Employee Login'}</span>
            </Link>
            <Button to="/contact" variant="primary" size="sm" className="whitespace-nowrap">
              Let's Talk
            </Button>
          </div>

          {/* Mobile Hamburger */}
          <button
            type="button"
            onClick={() => setMobileOpen(!mobileOpen)}
            className={`lg:hidden p-2 rounded-sm transition-colors ${
              isTransparent ? 'text-white hover:bg-white/10' : 'text-zulu-navy hover:bg-gray-100'
            }`}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.22 }}
            className="lg:hidden bg-white border-t border-gray-200 overflow-hidden"
          >
            <div className="px-4 py-4 space-y-1 max-h-[80vh] overflow-y-auto">
              {NAV_ITEMS.map((item) => (
                <div key={item.label}>
                  <NavLink
                    to={item.href}
                    end={item.href === '/'}
                    className={({ isActive }) =>
                      `block px-3 py-2.5 text-base font-medium rounded-sm ${
                        isActive
                          ? 'text-zulu-orange bg-zulu-light'
                          : 'text-zulu-navy hover:bg-zulu-light'
                      }`
                    }
                  >
                    {item.label}
                  </NavLink>
                </div>
              ))}
              <div className="pt-3 border-t border-gray-100 space-y-2">
                <Link
                  to={user ? '/dashboard' : '/login'}
                  className="flex items-center justify-center gap-2 w-full px-6 py-2.5 text-sm font-medium rounded-sm border border-zulu-navy/20 text-zulu-navy hover:border-zulu-orange hover:text-zulu-orange transition-colors"
                >
                  {user ? <LayoutDashboard className="w-4 h-4" /> : <LogIn className="w-4 h-4" />}
                  <span>{user ? 'Dashboard' : 'Employee Login'}</span>
                </Link>
                <Button to="/contact" variant="primary" size="md" className="w-full">
                  Let's Talk
                </Button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};
