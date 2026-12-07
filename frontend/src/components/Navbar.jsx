import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Recycle, Menu, X, LayoutDashboard, LogOut } from 'lucide-react';
import { useAuth, ROLE_HOME_ROUTES } from '../context/AuthContext';

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { user, isAuthenticated, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const navLinks = [
    { label: 'Home', href: '/#home' },
    { label: 'About Us', href: '/#about' },
    { label: 'How It Works', href: '/#how-it-works' },
    { label: 'Recyclable Materials', href: '/#materials' },
    { label: 'Contact', href: '/#contact' },
  ];

  const handleAnchorClick = (e, href) => {
    setMobileOpen(false);
    const [, hash] = href.split('#');
    if (location.pathname === '/' && hash) {
      e.preventDefault();
      const el = document.getElementById(hash);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
      }
    }
  };

  const handleLogout = () => {
    logout();
    setMobileOpen(false);
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-beige-300/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-18">
          <Link to="/" className="flex items-center gap-2.5 group">
            <div className="w-10 h-10 rounded-xl bg-forest-900 text-leaf-100 flex items-center justify-center shadow-sm group-hover:bg-forest-800 transition-colors">
              <Recycle className="w-5 h-5" />
            </div>
            <div>
              <span className="text-xl font-extrabold tracking-tight text-forest-950 font-display">
                Green<span className="text-forest-700">Loop</span>
              </span>
              <span className="hidden sm:block text-[10px] font-semibold uppercase tracking-widest text-forest-700/80 -mt-1">
                Waste Marketplace
              </span>
            </div>
          </Link>

          <nav className="hidden lg:flex items-center gap-7">
            {navLinks.map((link) => (
              <a
                key={link.label}
                href={link.href}
                onClick={(e) => handleAnchorClick(e, link.href)}
                className="text-sm font-medium text-forest-900/80 hover:text-forest-700 transition-colors"
              >
                {link.label}
              </a>
            ))}
          </nav>

          <div className="hidden lg:flex items-center gap-3">
            {isAuthenticated ? (
              <>
                <Link
                  to={ROLE_HOME_ROUTES[user.role] || '/'}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold bg-forest-900 text-white hover:bg-forest-800 transition-all shadow-sm"
                >
                  <LayoutDashboard className="w-4 h-4" />
                  Dashboard
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-sm font-semibold text-forest-900 border border-beige-300 hover:bg-beige-100 transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="px-4 py-2 rounded-xl text-sm font-semibold text-forest-900 hover:bg-leaf-50 transition-colors"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  className="px-5 py-2.5 rounded-xl text-sm font-semibold bg-forest-900 text-white hover:bg-forest-800 transition-all shadow-sm"
                >
                  Register
                </Link>
              </>
            )}
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen(!mobileOpen)}
            className="lg:hidden p-2 rounded-xl text-forest-900 hover:bg-beige-100"
            aria-label="Toggle navigation menu"
          >
            {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="lg:hidden bg-white border-t border-beige-200 px-4 py-4 space-y-2 animate-fade-up">
          {navLinks.map((link) => (
            <a
              key={link.label}
              href={link.href}
              onClick={(e) => handleAnchorClick(e, link.href)}
              className="block px-3 py-2.5 rounded-xl text-sm font-medium text-forest-900 hover:bg-leaf-50"
            >
              {link.label}
            </a>
          ))}
          <div className="pt-3 border-t border-beige-200 flex flex-col gap-2">
            {isAuthenticated ? (
              <>
                <Link
                  to={ROLE_HOME_ROUTES[user.role] || '/'}
                  onClick={() => setMobileOpen(false)}
                  className="w-full text-center px-4 py-2.5 rounded-xl text-sm font-semibold bg-forest-900 text-white"
                >
                  Go to Dashboard
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="w-full text-center px-4 py-2.5 rounded-xl text-sm font-semibold border border-beige-300 text-forest-900"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  onClick={() => setMobileOpen(false)}
                  className="w-full text-center px-4 py-2.5 rounded-xl text-sm font-semibold border border-beige-300 text-forest-900"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMobileOpen(false)}
                  className="w-full text-center px-4 py-2.5 rounded-xl text-sm font-semibold bg-forest-900 text-white"
                >
                  Register
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
