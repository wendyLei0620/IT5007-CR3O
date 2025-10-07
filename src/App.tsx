import React, { useState, useEffect } from 'react';
import { Upload, Printer, Truck, ChevronDown, ChevronUp, Menu, X, Play, Zap, Shield, Clock } from 'lucide-react';
import './App.css';

// Navigation Component
const Navigation = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <nav className={`fixed top-0 w-full z-50 transition-all duration-300 ${
      scrolled ? 'bg-gray-900/95 backdrop-blur-lg border-b border-cyan-500/20' : 'bg-transparent'
    }`}>
      <div className="max-w-7xl mx-auto px-6">
        <div className="flex items-center justify-between h-16">
          <div className="text-2xl font-bold bg-gradient-to-r from-cyan-400 to-purple-500 bg-clip-text text-transparent">
            Cr3o
          </div>
          
          <div className="hidden md:flex space-x-8">
            {['Home', 'Gallery', 'Pricing', 'FAQ', 'Contact'].map((item) => (
              <a
                key={item}
                href={`#${item.toLowerCase()}`}
                className="text-gray-300 hover:text-cyan-400 transition-colors duration-300 relative group"
              >
                {item}
                <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-cyan-400 transition-all duration-300 group-hover:w-full"></span>
              </a>
            ))}
          </div>

          <button
            className="md:hidden text-white"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
          >
            {isMenuOpen ? <X /> : <Menu />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {isMenuOpen && (
        <div className="md:hidden bg-gray-900/95 backdrop-blur-lg">
          <div className="px-6 py-4 space-y-4">
            {['Home', 'Gallery', 'Pricing', 'FAQ', 'Contact'].map((item) => (
              <a
                key={item}
                href={`#${item.toLowerCase()}`}
                className="block text-gray-300 hover:text-cyan-400 transition-colors duration-300"
                onClick={() => setIsMenuOpen(false)}
              >
                {item}
              </a>
            ))}
          </div>
        </div>
      )}
    </nav>
  );
};

// Hero Component
const Hero = () => {
  const [rotateY, setRotateY] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setRotateY(prev => prev + 1);
    }, 50);
    return () => clearInterval(interval);
  }, []);

  return (
    <section className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-black text-white flex items-center relative overflow-hidden">
      {/* Background Effects */}
      <div className="absolute inset-0">
        <div className="absolute top-20 left-20 w-72 h-72 bg-cyan-500/10 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-20 right-20 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl animate-pulse delay-1000"></div>
      </div>
      
      <div className="max-w-7xl mx-auto px-6 grid lg:grid-cols-2 gap-12 items-center relative z-10">
        <div className="space-y-8">
          <div className="space-y-4">
            <h1 className="text-5xl lg:text-7xl font-bold leading-tight">
              <span className="bg-gradient-to-r from-cyan-400 via-blue-500 to-purple-600 bg-clip-text text-transparent">
                Future
              </span>
              <br />
              <span className="text-white">3D Printing</span>
            </h1>
            <p className="text-xl text-gray-300 max-w-lg">
              Transform your ideas into reality with cutting-edge 3D printing technology. 
              Upload, print, and receive your models with precision and speed.
            </p>
          </div>
          
          <div className="flex flex-col sm:flex-row gap-4">
            <button className="px-8 py-4 bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-semibold rounded-lg hover:from-cyan-600 hover:to-blue-700 transition-all duration-300 transform hover:scale-105 shadow-lg shadow-cyan-500/25">
              <Upload className="inline mr-2" size={20} />
              Upload Model
            </button>
            <button className="px-8 py-4 border-2 border-cyan-400 text-cyan-400 font-semibold rounded-lg hover:bg-cyan-400 hover:text-gray-900 transition-all duration-300 transform hover:scale-105">
              <Play className="inline mr-2" size={20} />
              Watch Demo
            </button>
          </div>
        </div>
        
        {/* 3D Model Animation */}
        <div className="flex justify-center">
          <div className="relative">
            <div 
              className="w-80 h-80 relative"
              style={{ 
                transform: `perspective(1000px) rotateY(${rotateY}deg)`,
                transformStyle: 'preserve-3d'
              }}
            >
              {/* 3D Cube representation */}
              <div className="absolute inset-0 border-2 border-cyan-400/50 rounded-lg bg-gradient-to-br from-cyan-500/20 to-purple-500/20 backdrop-blur-sm">
                <div className="absolute top-4 left-4 w-4 h-4 bg-cyan-400 rounded-full animate-ping"></div>
                <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2">
                  <Printer size={64} className="text-cyan-400" />
                </div>
                <div className="absolute bottom-4 right-4 w-4 h-4 bg-purple-400 rounded-full animate-ping delay-500"></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

// Services Component
const Services = () => {
  const services = [
    {
      icon: <Upload size={48} />,
      title: "Model Upload & Processing",
      description: "Upload your 3D models in various formats. Our AI-powered system optimizes them for perfect printing.",
      features: ["STL, OBJ, 3MF support", "Automatic repair", "Quality validation"]
    },
    {
      icon: <Printer size={48} />,
      title: "Precision 3D Printing",
      description: "State-of-the-art printers with multiple material options for professional-grade results.",
      features: ["0.1mm precision", "15+ materials", "Quality guarantee"]
    },
    {
      icon: <Truck size={48} />,
      title: "Fast & Secure Shipping",
      description: "Your printed models are carefully packaged and shipped to your door with tracking.",
      features: ["2-5 day delivery", "Secure packaging", "Live tracking"]
    }
  ];

  return (
    <section className="py-20 bg-gray-900 text-white">
      <div className="max-w-7xl mx-auto px-6">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-bold mb-4">
            <span className="bg-gradient-to-r from-cyan-400 to-purple-500 bg-clip-text text-transparent">
              Services We Provide
            </span>
          </h2>
          <p className="text-gray-400 text-lg max-w-2xl mx-auto">
            End-to-end 3D printing solutions with cutting-edge technology and expert craftsmanship
          </p>
        </div>
        
        <div className="grid lg:grid-cols-3 gap-8">
          {services.map((service, index) => (
            <div
              key={index}
              className="group p-8 rounded-xl bg-gradient-to-br from-gray-800/50 to-gray-900/50 border border-gray-700/50 hover:border-cyan-400/50 transition-all duration-300 transform hover:scale-105 hover:shadow-xl hover:shadow-cyan-500/10"
            >
              <div className="mb-6 text-cyan-400 group-hover:text-cyan-300 transition-colors duration-300">
                {service.icon}
              </div>
              <h3 className="text-2xl font-bold mb-4 text-white group-hover:text-cyan-400 transition-colors duration-300">
                {service.title}
              </h3>
              <p className="text-gray-400 mb-6 leading-relaxed">
                {service.description}
              </p>
              <ul className="space-y-2">
                {service.features.map((feature, featureIndex) => (
                  <li key={featureIndex} className="flex items-center text-gray-300">
                    <div className="w-2 h-2 bg-cyan-400 rounded-full mr-3"></div>
                    {feature}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

// Gallery Component
const Gallery = () => {
  const galleryItems = [
    { title: "Automotive Parts", category: "Industrial", image: "🔧" },
    { title: "Architectural Models", category: "Professional", image: "🏗️" },
    { title: "Art Sculptures", category: "Creative", image: "🎨" },
    { title: "Medical Devices", category: "Healthcare", image: "⚕️" },
    { title: "Drone Components", category: "Aerospace", image: "🚁" },
    { title: "Custom Jewelry", category: "Fashion", image: "💎" }
  ];

  return (
    <section className="py-20 bg-black text-white">
      <div className="max-w-7xl mx-auto px-6">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-bold mb-4">
            <span className="bg-gradient-to-r from-cyan-400 to-purple-500 bg-clip-text text-transparent">
              Our Gallery
            </span>
          </h2>
          <p className="text-gray-400 text-lg">
            Discover the precision and quality of our 3D printing services
          </p>
        </div>
        
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {galleryItems.map((item, index) => (
            <div
              key={index}
              className="group relative overflow-hidden rounded-xl bg-gradient-to-br from-gray-800 to-gray-900 border border-gray-700 hover:border-cyan-400/50 transition-all duration-300 transform hover:scale-105"
            >
              <div className="aspect-square flex items-center justify-center text-6xl">
                {item.image}
              </div>
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                <div className="absolute bottom-0 left-0 right-0 p-6">
                  <h3 className="text-xl font-bold text-white mb-2">{item.title}</h3>
                  <span className="px-3 py-1 bg-cyan-500/20 text-cyan-400 text-sm rounded-full border border-cyan-400/30">
                    {item.category}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

// FAQ Component
const FAQ = () => {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  const faqs = [
    {
      question: "What file formats do you accept?",
      answer: "We accept STL, OBJ, 3MF, PLY, and other common 3D model formats. Our system automatically validates and optimizes your files for printing."
    },
    {
      question: "How long does printing take?",
      answer: "Printing time varies based on model complexity and size. Typically, small models take 2-6 hours, medium models 6-24 hours, and large complex models up to 48 hours. Plus 1-2 days for processing and quality control."
    },
    {
      question: "What materials do you offer?",
      answer: "We offer 15+ materials including PLA, ABS, PETG, TPU, Wood-fill, Metal-fill, Carbon Fiber, Resin, and specialty engineering plastics for professional applications."
    },
    {
      question: "How much does shipping cost?",
      answer: "Shipping costs vary by location and package size. Domestic shipping starts at $5.99, with free shipping on orders over $100. International shipping available starting at $19.99."
    },
    {
      question: "What's your quality guarantee?",
      answer: "We guarantee printing accuracy within ±0.1mm tolerance. If you're not satisfied with the quality, we'll reprint your model free of charge or provide a full refund."
    },
    {
      question: "How do I prepare my 3D model for printing?",
      answer: "Our AI system automatically optimizes most models, but for best results ensure your model is watertight, properly scaled, and has adequate wall thickness (min 0.8mm for most materials)."
    }
  ];

  return (
    <section className="py-20 bg-gray-900 text-white">
      <div className="max-w-4xl mx-auto px-6">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-bold mb-4">
            <span className="bg-gradient-to-r from-cyan-400 to-purple-500 bg-clip-text text-transparent">
              Frequently Asked Questions
            </span>
          </h2>
          <p className="text-gray-400 text-lg">
            Get answers to the most common questions about our 3D printing services
          </p>
        </div>
        
        <div className="space-y-4">
          {faqs.map((faq, index) => (
            <div
              key={index}
              className="border border-gray-700 rounded-lg overflow-hidden bg-gray-800/50 hover:border-cyan-400/50 transition-colors duration-300"
            >
              <button
                className="w-full text-left p-6 focus:outline-none"
                onClick={() => setOpenIndex(openIndex === index ? null : index)}
              >
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-semibold text-white pr-8">
                    {faq.question}
                  </h3>
                  <div className="text-cyan-400">
                    {openIndex === index ? <ChevronUp /> : <ChevronDown />}
                  </div>
                </div>
              </button>
              {openIndex === index && (
                <div className="px-6 pb-6">
                  <p className="text-gray-300 leading-relaxed">
                    {faq.answer}
                  </p>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

// Footer Component
const Footer = () => {
  return (
    <footer className="bg-black text-white py-12">
      <div className="max-w-7xl mx-auto px-6">
        <div className="grid md:grid-cols-4 gap-8">
          <div>
            <div className="text-2xl font-bold bg-gradient-to-r from-cyan-400 to-purple-500 bg-clip-text text-transparent mb-4">
              Cr3o
            </div>
            <p className="text-gray-400 mb-4">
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
            <h3 className="text-lg font-semibold mb-4 text-cyan-400">Services</h3>
            <ul className="space-y-2 text-gray-400">
              <li><a href="#" className="hover:text-cyan-400 transition-colors">3D Printing</a></li>
              <li><a href="#" className="hover:text-cyan-400 transition-colors">Model Design</a></li>
              <li><a href="#" className="hover:text-cyan-400 transition-colors">Prototyping</a></li>
              <li><a href="#" className="hover:text-cyan-400 transition-colors">Bulk Orders</a></li>
            </ul>
          </div>
          
          <div>
            <h3 className="text-lg font-semibold mb-4 text-cyan-400">Support</h3>
            <ul className="space-y-2 text-gray-400">
              <li><a href="#" className="hover:text-cyan-400 transition-colors">Help Center</a></li>
              <li><a href="#" className="hover:text-cyan-400 transition-colors">File Guidelines</a></li>
              <li><a href="#" className="hover:text-cyan-400 transition-colors">Quality Standards</a></li>
              <li><a href="#" className="hover:text-cyan-400 transition-colors">Contact Support</a></li>
            </ul>
          </div>
          
          <div>
            <h3 className="text-lg font-semibold mb-4 text-cyan-400">Company</h3>
            <ul className="space-y-2 text-gray-400">
              <li><a href="#" className="hover:text-cyan-400 transition-colors">About Us</a></li>
              <li><a href="#" className="hover:text-cyan-400 transition-colors">Careers</a></li>
              <li><a href="#" className="hover:text-cyan-400 transition-colors">Privacy Policy</a></li>
              <li><a href="#" className="hover:text-cyan-400 transition-colors">Terms of Service</a></li>
            </ul>
          </div>
        </div>
        
        <div className="border-t border-gray-800 mt-12 pt-8 text-center text-gray-400">
          <p>&copy; 2024 Cr3o. All rights reserved. Built with precision and passion.</p>
        </div>
      </div>
    </footer>
  );
};

// Main App Component
function App() {
  return (
    <div className="min-h-screen bg-black">
      <Navigation />
      <Hero />
      <Services />
      <Gallery />
      <FAQ />
      <Footer />
    </div>
  );
}

export default App;