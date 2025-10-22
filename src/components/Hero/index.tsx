import React from 'react';
import LiquidEther from '../LiquidEther';

const Hero: React.FC = () => {
  return (
    <section className="h-screen bg-black text-white overflow-hidden">
      <div className="relative w-full h-full">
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
        <div className="absolute inset-0" style={{ zIndex: 2 }}>
          <div className="min-h-screen flex items-center">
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
                  <button className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
                    Get Started
                  </button>
                  <button className="px-6 py-3 border border-white text-white rounded-lg hover:bg-white hover:text-black transition-colors">
                    Learn More
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
