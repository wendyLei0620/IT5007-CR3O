import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Menu, ShoppingCart, X } from 'lucide-react';
import { useCart } from '../context/CartContext';

const navItems = [
  { label: "Home", href: "#home" },
  { label: "Gallery", href: "#gallery" },
  { label: "Services", href: "#services" },
  { label: "FAQ", href: "#faq" },
  { label: "Contact", href: "#contact" },
];

const Navigation = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { count } = useCart();

  return (
    <nav className="fixed top-0 left-0 right-0 w-full z-50 bg-black/95 backdrop-blur-sm">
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
            <Link 
              to="/signin"
              className="hidden md:block px-6 py-2 bg-gray-800 text-white font-zen-dots text-sm uppercase rounded-full hover:bg-gray-700 transition-colors"
            >
              Sign In
            </Link>

            {/* Cart button navigates to checkout */}
            <Link to="/checkout" className="relative">
              <button 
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
            </Link>
            
            <button 
              className="text-gray-300 hover:text-cyan-400 transition-colors"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
            >
              {mobileMenuOpen ? (
                <X className="w-5 h-5" />
              ) : (
                <Menu className="w-5 h-5" />
              )}
            </button>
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
            {/* Sign In button in mobile menu */}
            <Link
              to="/signin"
              className="block py-2 px-6 bg-gray-800 text-white font-zen-dots text-sm uppercase rounded-full hover:bg-gray-700 transition-colors text-center mt-4"
              onClick={() => setMobileMenuOpen(false)}
            >
              Sign In
            </Link>
          </div>
        </div>
      </div>
      {/* Inline small component for cart badge to avoid adding a new file */}
      {/* Display count if > 0 */}
      {
        /* This will render visually near the cart icon via absolute positioning on the Link */
      }
    </nav>
  );
};

export default Navigation;

