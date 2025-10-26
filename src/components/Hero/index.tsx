import React, { useEffect } from 'react';
import LiquidEther from '../LiquidEther';

const Hero: React.FC = () => {
  useEffect(() => {
    // 锁定初始视口高度，防止打开开发者工具时跳动
    const setInitialHeight = () => {
      const vh = window.innerHeight;
      document.documentElement.style.setProperty('--hero-height', `${vh}px`);
    };
    
    setInitialHeight();
    // 只在初始加载时设置一次，之后不再更新
  }, []);

  return (
    <section className="relative w-full flex items-center justify-center overflow-hidden hero-section">
      {/* Liquid Ether Background */}
      <div className="absolute inset-0" style={{ zIndex: 1 }}>
        <LiquidEther
          colors={['#5227FF', '#FF9FFC', '#B19EEF']}
          mouseForce={20}
          cursorSize={100}
          isViscous={false}
          viscous={30}
          iterationsViscous={32}
          iterationsPoisson={32}
          resolution={0.5}
          isBounce={false}
          autoDemo={true}
          autoSpeed={0.5}
          autoIntensity={2.2}
          takeoverDuration={0.25}
          autoResumeDelay={3000}
          autoRampDuration={0.6}
        />
      </div>
      
      {/* Content */}
      <div className="relative flex items-center justify-center w-full h-full" style={{ zIndex: 2 }}>
        <div className="max-w-7xl mx-auto px-6 w-full">
          <div className="flex flex-col justify-center space-y-6 max-w-2xl">
            <h1 
              className="text-4xl md:text-5xl lg:text-6xl font-bold text-white tracking-wide"
              style={{ 
                fontFamily: "'Space Grotesk', sans-serif",
                textShadow: '0 0 10px rgba(0,0,0,0.5)',
                lineHeight: '1.4',
                letterSpacing: '0.06em'
              }}
            >
              CRAFT
              <br />
              YOUR
              <br />
              3D CREATION
            </h1>
            <p className="text-lg md:text-xl text-gray-300 max-w-xl font-light" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
              Experience the future of digital creation. Transform your vision into reality with our cutting-edge platform.
            </p>
            <div className="flex gap-4 pt-4">
              <button 
                className="px-6 py-3 rounded-lg transition-all duration-300 hover:bg-cyan-400 hover:scale-105"
                style={{ 
                  fontFamily: "'Space Grotesk', sans-serif",
                  backgroundColor: 'rgb(6, 182, 212)', // cyan-500
                  color: '#ffffff'
                }}
              >
                Upload Model
              </button>
              <button 
                className="px-6 py-3 border border-white text-white rounded-lg hover:bg-white hover:text-black transition-colors"
                style={{ fontFamily: "'Space Grotesk', sans-serif" }}
              >
                Try Samples
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
