const Footer = () => {
  return (
    <footer className="bg-black text-white py-12">
      <div className="max-w-7xl mx-auto px-6">
        <div className="grid md:grid-cols-4 gap-8">
          <div>
            <div className="text-2xl font-bold text-white mb-4" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
              Cr3o
            </div>
            <p className="text-gray-400 mb-4 font-light" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
              Leading 3D printing service with cutting-edge technology and precision manufacturing.
            </p>
            <div className="flex space-x-4">
              <div className="w-10 h-10 bg-gradient-to-r from-cyan-500 to-blue-600 rounded-full flex items-center justify-center cursor-pointer hover:scale-110 transition-transform">
                <span className="text-sm font-bold">f</span>
              </div>
              <div className="w-10 h-10 bg-gradient-to-r from-cyan-500 to-blue-600 rounded-full flex items-center justify-center cursor-pointer hover:scale-110 transition-transform">
                <span className="text-sm font-bold">t</span>
              </div>
              <div className="w-10 h-10 bg-gradient-to-r from-cyan-500 to-blue-600 rounded-full flex items-center justify-center cursor-pointer hover:scale-110 transition-transform">
                <span className="text-sm font-bold">in</span>
              </div>
            </div>
          </div>
          
          <div>
            <h3 className="text-lg font-semibold mb-4 text-white" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>Services</h3>
            <ul className="space-y-2 text-gray-400" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
              <li><a href="#" className="hover:text-white transition-colors font-light">3D Printing</a></li>
              <li><a href="#" className="hover:text-white transition-colors font-light">Model Design</a></li>
              <li><a href="#" className="hover:text-white transition-colors font-light">Prototyping</a></li>
              <li><a href="#" className="hover:text-white transition-colors font-light">Bulk Orders</a></li>
            </ul>
          </div>
          
          <div>
            <h3 className="text-lg font-semibold mb-4 text-white" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>Support</h3>
            <ul className="space-y-2 text-gray-400" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
              <li><a href="#" className="hover:text-white transition-colors font-light">Help Center</a></li>
              <li><a href="#" className="hover:text-white transition-colors font-light">File Guidelines</a></li>
              <li><a href="#" className="hover:text-white transition-colors font-light">Quality Standards</a></li>
              <li><a href="#" className="hover:text-white transition-colors font-light">Contact Support</a></li>
            </ul>
          </div>
          
          <div>
            <h3 className="text-lg font-semibold mb-4 text-white" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>Company</h3>
            <ul className="space-y-2 text-gray-400" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
              <li><a href="#" className="hover:text-white transition-colors font-light">About Us</a></li>
              <li><a href="#" className="hover:text-white transition-colors font-light">Careers</a></li>
              <li><a href="#" className="hover:text-cyan-400 transition-colors">Privacy Policy</a></li>
              <li><a href="#" className="hover:text-cyan-400 transition-colors">Terms of Service</a></li>
            </ul>
          </div>
        </div>
        
        <div className="border-t border-gray-800 mt-12 pt-8 text-center text-gray-400">
          <p>&copy; 2025 Cr3o. All rights reserved. Built with precision and passion.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;