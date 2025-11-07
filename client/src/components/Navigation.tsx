import { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { ShoppingCart, Upload, LogOut } from 'lucide-react';
import { useCart } from '../context/CartContext';

const navItems = [
  { label: "Home", href: "#home" },
  { label: "Gallery", href: "#gallery" },
  { label: "Services", href: "#services" },
  { label: "FAQ", href: "#faq" },
  { label: "Contact", href: "#contact" },
];

const Navigation = ({ onOpenCart }: { onOpenCart?: () => void }) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [user, setUser] = useState<any>(null);
  const { count } = useCart();
  const navigate = useNavigate();
  const location = useLocation();

  // Check if user is logged in
  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      try {
        setUser(JSON.parse(storedUser));
      } catch (e) {
        console.error('Failed to parse user data');
      }
    }
  }, [location]); // Re-check on location change

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (userMenuOpen) {
        const target = event.target as HTMLElement;
        if (!target.closest('.user-menu-container')) {
          setUserMenuOpen(false);
        }
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [userMenuOpen]);

  // Build YouTube-style sign-in URL with "continue" parameter
  const handleSignInClick = () => {
    const currentPath = location.pathname + location.search + location.hash;
    const continueUrl = encodeURIComponent(currentPath);
    navigate(`/signin?continue=${continueUrl}`);
  };

  // Handle logout
  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
    setUserMenuOpen(false);
    navigate('/');
  };

  // Get user initials for avatar
  const getUserInitials = () => {
    if (!user?.name) return 'U';
    const names = user.name.split(' ');
    if (names.length >= 2) {
      return (names[0][0] + names[names.length - 1][0]).toUpperCase();
    }
    return user.name[0].toUpperCase();
  };

  return (
  <nav className="fixed top-0 left-0 right-0 w-full z-40 bg-black/95 backdrop-blur-sm">
      <div className="max-w-[1920px] mx-auto px-8 lg:px-16">
        {/* Desktop Navigation Bar */}
        <div className="h-16 grid grid-cols-3 items-center">
          {/* Left: Logo */}
          <div className="flex items-center">
            <a href="#" className="text-3xl font-zen-dots text-white hover:text-cyan-400 transition-colors pl-0 lg:pl-8">
              CR3O
            </a>
          </div>
          
          {/* Center: Navigation Links */}
          <div className="hidden md:flex items-center justify-center space-x-8">
            {navItems.map((item) => (
              <a 
                key={item.label}
                href={item.href}
                className="text-sm font-zen-dots text-gray-300 hover:text-cyan-400 transition-colors uppercase tracking-widest"
              >
                {item.label}
              </a>
            ))}
          </div>

          {/* Right: Menu, Cart & Sign In */}
          <div className="flex items-center justify-end space-x-6 pr-0 lg:pr-8">
            {/* Upload Model button */}
            <button
              onClick={() => navigate('/upload')}
              className="hidden md:flex items-center gap-2 px-5 py-2 bg-cyan-600 text-white font-zen-dots text-sm uppercase rounded-full hover:bg-cyan-700 transition-colors"
              title="Upload 3D Model"
            >
              <Upload className="w-4 h-4" />
              Upload
            </button>

            {/* Sign in button OR User Avatar */}
            {user ? (
              // Logged in - Show avatar with dropdown
              <div className="relative hidden md:block user-menu-container">
                <button
                  onClick={() => setUserMenuOpen(!userMenuOpen)}
                  className="flex items-center gap-2 px-3 py-2 bg-gray-800 text-white rounded-full hover:bg-gray-700 transition-colors"
                  title={user.name || user.email}
                >
                  <div className="w-8 h-8 rounded-full bg-cyan-600 flex items-center justify-center font-zen-dots text-sm">
                    {getUserInitials()}
                  </div>
                </button>

                {/* Dropdown menu */}
                {userMenuOpen && (
                  <div className="absolute right-0 mt-2 w-56 bg-gray-800 border border-gray-700 rounded-lg shadow-2xl overflow-hidden z-50">
                    <div className="px-4 py-3 border-b border-gray-700">
                      <p className="text-sm font-semibold text-white">{user.name || 'User'}</p>
                      <p className="text-xs text-gray-400 truncate">{user.email}</p>
                    </div>
                    <button
                      onClick={() => {
                        setUserMenuOpen(false);
                        navigate('/upload');
                      }}
                      className="w-full text-left px-4 py-2 text-sm text-gray-300 hover:bg-gray-700 transition-colors flex items-center gap-2"
                    >
                      <Upload className="w-4 h-4" />
                      My Uploads
                    </button>
                    <button
                      onClick={handleLogout}
                      className="w-full text-left px-4 py-2 text-sm text-red-400 hover:bg-gray-700 transition-colors flex items-center gap-2"
                    >
                      <LogOut className="w-4 h-4" />
                      Sign Out
                    </button>
                  </div>
                )}
              </div>
            ) : (
              // Not logged in - Show sign in button
              <button
                onClick={handleSignInClick}
                className="hidden md:block px-6 py-2 bg-gray-800 text-white font-zen-dots text-sm uppercase rounded-full hover:bg-gray-700 transition-colors"
              >
                Sign In
              </button>
            )}

            {/* Cart opens right-side drawer (lifted to App via onOpenCart prop) */}
            <div className="relative">
              <button
                onClick={() => (onOpenCart ? onOpenCart() : navigate('/checkout'))}
                className="text-gray-300 hover:text-cyan-400 transition-colors"
                aria-label="Shopping cart"
              >
                <ShoppingCart className="w-5 h-5" />
              </button>
              {count() > 0 && (
                <span className="absolute -top-2 -right-2 inline-flex items-center justify-center px-2 py-1 text-xs font-bold rounded-full bg-cyan-400 text-black">
                  {count()}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Mobile Menu Panel */}
        <div 
          className={`md:hidden transition-all duration-300 ease-in-out ${
            mobileMenuOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'
          }`}
        >
          <div className="py-4 space-y-4">
            {navItems.map((item) => (
              <a
                key={item.label}
                href={item.href}
                className="block py-2 font-zen-dots text-gray-300 hover:text-cyan-400 transition-colors text-sm uppercase tracking-widest"
                onClick={() => setMobileMenuOpen(false)}
              >
                {item.label}
              </a>
            ))}
            {/* Upload button in mobile menu */}
            <Link
              to="/upload"
              className="block py-2 px-6 bg-cyan-600 text-white font-zen-dots text-sm uppercase rounded-full hover:bg-cyan-700 transition-colors text-center mt-4"
              onClick={() => setMobileMenuOpen(false)}
            >
              Upload Model
            </Link>

            {/* Sign In button OR User info in mobile menu */}
            {user ? (
              <div className="mt-4 pt-4 border-t border-gray-700">
                <div className="flex items-center gap-3 px-6 py-2">
                  <div className="w-10 h-10 rounded-full bg-cyan-600 flex items-center justify-center font-zen-dots text-sm">
                    {getUserInitials()}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-white">{user.name || 'User'}</p>
                    <p className="text-xs text-gray-400 truncate">{user.email}</p>
                  </div>
                </div>
                <button
                  onClick={() => {
                    handleLogout();
                    setMobileMenuOpen(false);
                  }}
                  className="block w-full py-2 px-6 mt-2 bg-red-600/20 text-red-400 font-zen-dots text-sm uppercase rounded-full hover:bg-red-600/30 transition-colors text-center"
                >
                  Sign Out
                </button>
              </div>
            ) : (
              <button
                onClick={() => {
                  handleSignInClick();
                  setMobileMenuOpen(false);
                }}
                className="block w-full py-2 px-6 bg-gray-800 text-white font-zen-dots text-sm uppercase rounded-full hover:bg-gray-700 transition-colors text-center mt-4"
              >
                Sign In
              </button>
            )}
          </div>
        </div>
      </div>
    {/* SignIn handled on its own route (/signin) */}
    </nav>
  );
};

export default Navigation;

