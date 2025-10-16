import React, { useState, useEffect } from 'react';
import { Upload, Printer, Play } from 'lucide-react';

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

export default Hero;