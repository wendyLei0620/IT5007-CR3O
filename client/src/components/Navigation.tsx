import { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Upload, ShoppingCart, X } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useCartUI } from '../context/CartUIContext';


import {
  PawPrint,
  Landmark,
  Palette,
  Car,
  Bug,
  Landmark as Heritage,
  Laptop2,
  Shirt,
  Utensils,
  Sofa,
  Music2,
  Leaf,
  Newspaper,
  User,
  Plane,
  FlaskConical,
  Dumbbell,
  Shield,
} from 'lucide-react';

const navItems = [
  { label: "Home", href: "#home" },
  { label: "Explore", href: "#explore" },
  { label: "Services", href: "#services" },
  { label: "FAQ", href: "#faq" },
  { label: "Contact", href: "#contact" },
];

const Navigation = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [galleryModalOpen, setGalleryModalOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [user, setUser] = useState<any>(null);
  const { count } = useCart();
  const { setCartOpen } = useCartUI();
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
            <Link to="/" className="flex items-center gap-2 text-3xl font-zen-dots text-white hover:text-cyan-400 transition-colors pl-0 lg:pl-8">
              <img src="/new_logo.svg" alt="CR3O logo" className="w-16 h-16 object-contain" />
              <span>CR3O</span>
            </Link>
          </div>
          
          {/* Center: Navigation Links */}
          <div className="hidden md:flex items-center justify-center h-16">
            {navItems.map((item) => {
                if (item.label === 'Explore') {
                return (
                  <div className="relative flex items-center h-full" key={item.label}>
                    <button
                      className="text-sm font-zen-dots text-gray-300 hover:text-cyan-400 transition-colors uppercase tracking-widest flex items-center h-full px-6"
                      onClick={() => setGalleryModalOpen(true)}
                      style={{ background: 'none', border: 'none', cursor: 'pointer' }}
                    >
                      {item.label}
                    </button>
                    {galleryModalOpen && (
                      <>
                        <div 
                          className="fixed inset-0 z-40 pointer-events-none" 
                        />
                        <div className="absolute left-0 top-full z-50 w-[600px] border-white rounded-lg shadow-xl backdrop-blur-lg pointer-events-auto" style={{ background: '#22272b', fontFamily: 'Space Grotesk, sans-serif', padding: '24px 24px 40px 24px', maxHeight: '450px', overflowY: 'hidden' }}>
                          <div className="absolute top-6 right-6 cursor-pointer" onClick={() => setGalleryModalOpen(false)}>
                            <X className="w-5 h-5 text-gray-300 hover:text-white transition-colors" />
                          </div>
                          <div className="w-full" style={{ background: '#22272b', fontFamily: 'Space Grotesk, sans-serif' }}>
                            <div className="grid grid-cols-2 gap-x-6 gap-y-3 pr-6 pb-6">
                              {[
                                { label: 'Animals & Pets', icon: <PawPrint className="w-5 h-5 text-white" /> },
                                { label: 'Architecture', icon: <Landmark className="w-5 h-5 text-white" /> },
                                { label: 'Art & Abstract', icon: <Palette className="w-5 h-5 text-white" /> },
                                { label: 'Cars & Vehicles', icon: <Car className="w-5 h-5 text-white" /> },
                                { label: 'Characters & Creatures', icon: <Bug className="w-5 h-5 text-white" /> },
                                { label: 'Cultural Heritage & History', icon: <Heritage className="w-5 h-5 text-white" /> },
                                { label: 'Electronics & Gadgets', icon: <Laptop2 className="w-5 h-5 text-white" /> },
                                { label: 'Fashion & Style', icon: <Shirt className="w-5 h-5 text-white" /> },
                                { label: 'Food & Drink', icon: <Utensils className="w-5 h-5 text-white" /> },
                                { label: 'Furniture & Home', icon: <Sofa className="w-5 h-5 text-white" /> },
                                { label: 'Music', icon: <Music2 className="w-5 h-5 text-white" /> },
                                { label: 'Nature & Plants', icon: <Leaf className="w-5 h-5 text-white" /> },
                                { label: 'News & Politics', icon: <Newspaper className="w-5 h-5 text-white" /> },
                                { label: 'People', icon: <User className="w-5 h-5 text-white" /> },
                                { label: 'Places & Travel', icon: <Plane className="w-5 h-5 text-white" /> },
                                { label: 'Science & Technology', icon: <FlaskConical className="w-5 h-5 text-white" /> },
                                { label: 'Sports & Fitness', icon: <Dumbbell className="w-5 h-5 text-white" /> },
                                { label: 'Weapons & Military', icon: <Shield className="w-5 h-5 text-white" /> },
                              ].map(({ label, icon }) => (
                                <button
                                  key={label}
                                  className="flex items-center gap-2 w-full text-left px-3 py-2 rounded text-white hover:text-blue-400 font-medium text-sm transition-colors"
                                  style={{ fontFamily: 'Space Grotesk, sans-serif', background: 'none' }}
                                  onClick={() => { setGalleryModalOpen(false); }}
                                >
                                  {icon}
                                  <span>{label}</span>
                                </button>
                              ))}
                              {/* Spacer for bottom padding */}
                              <div></div>
                            </div>
                          </div>
                        </div>
                      </>
                    )}
                  </div>
                );
              }
              // Home/FAQ/Services/Contact锚点跳转
              let onClick: (() => void) | undefined = undefined;
              if (item.label === 'Home') {
                onClick = () => {
                  if (location.pathname === '/') {
                    // 在主页上，scroll 到顶部
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  } else {
                    // 不在主页上，导航到主页
                    navigate('/');
                  }
                };
              }
              if (item.label === 'FAQ') onClick = () => document.getElementById('faq')?.scrollIntoView({ behavior: 'smooth' });
              if (item.label === 'Services') onClick = () => document.getElementById('services')?.scrollIntoView({ behavior: 'smooth' });
              if (item.label === 'Contact') onClick = () => document.getElementById('footer')?.scrollIntoView({ behavior: 'smooth' });
              return (
                <button
                  key={item.label}
                  className="text-sm font-zen-dots text-gray-300 hover:text-cyan-400 transition-colors uppercase tracking-widest flex items-center h-full px-6"
                  onClick={onClick}
                  style={{ background: 'none', border: 'none', cursor: 'pointer' }}
                >
                  {item.label}
                </button>
              );
            })}
          </div>


          {/* Right: Menu, Cart & Sign In */}
          <div className="flex items-center justify-end space-x-6 pr-0 lg:pr-8">
            {/* Upload Icon (left) */}
            <button
              className="flex items-center px-3 py-2 text-white hover:text-blue-500"
              title="Upload Model"
              onClick={() => navigate('/model-upload/test123')}
              style={{ background: 'none', border: 'none' }}
            >
              <Upload className="w-6 h-6" />
            </button>
            
            {/* Cart Icon (moved here, before Sign In) */}
            <button
              className="relative flex items-center px-3 py-2 text-white hover:text-cyan-400 font-zen-dots z-20 cursor-pointer"
              title="Cart"
              onClick={() => {
                console.log('Cart button clicked');
                setCartOpen(true);
              }}
              style={{ background: 'none', border: 'none', cursor: 'pointer' }}
            >
              <ShoppingCart className="w-6 h-6 mr-2" />
              {count() > 0 && (
                <span className="absolute -top-2 -right-2 inline-flex items-center justify-center px-2 py-1 text-xs font-bold rounded-full bg-cyan-400 text-black font-zen-dots">
                  {count()}
                </span>
              )}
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
                  <div className="absolute right-0 mt-2 w-56 bg-gray-800 border border-gray-700 rounded-lg shadow-2xl overflow-hidden z-50" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>
                    <div className="px-4 py-3 border-b border-gray-700">
                      <p className="text-base font-medium text-white" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>{user.name || 'User'}</p>
                      <p className="text-xs text-gray-400 truncate" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>{user.email}</p>
                    </div>
                    
                    {/* Menu Items */}
                    <button
                      onClick={() => {
                        setUserMenuOpen(false);
                        navigate('/profile');
                      }}
                      className="w-full text-left px-4 py-2 text-base text-white hover:bg-gray-700 transition-colors font-medium"
                      style={{ fontFamily: 'Space Grotesk, sans-serif' }}
                    >
                      Profile
                    </button>
                    <button
                      onClick={() => {
                        setUserMenuOpen(false);
                        navigate('/profile?tab=orders');
                      }}
                      className="w-full text-left px-4 py-2 text-base text-white hover:bg-gray-700 transition-colors font-medium"
                      style={{ fontFamily: 'Space Grotesk, sans-serif' }}
                    >
                      Order History
                    </button>
                    <button
                      onClick={() => {
                        setUserMenuOpen(false);
                        navigate('/settings');
                      }}
                      className="w-full text-left px-4 py-2 text-base text-white hover:bg-gray-700 transition-colors font-medium"
                      style={{ fontFamily: 'Space Grotesk, sans-serif' }}
                    >
                      Setting
                    </button>
                    
                    {/* Divider */}
                    <div className="border-t border-gray-700"></div>
                    
                    {/* Log Out - Blue */}
                    <button
                      onClick={handleLogout}
                      className="w-full text-left px-4 py-2 text-base text-cyan-400 hover:bg-gray-700 transition-colors font-medium"
                      style={{ fontFamily: 'Space Grotesk, sans-serif' }}
                    >
                      Log Out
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