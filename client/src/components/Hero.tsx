import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
// Temporarily revert to Sketchfab embed — comment out the local Model3D component
// import Model3D from './Model3D';

const Hero: React.FC = () => {
  const navigate = useNavigate();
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
  <section id="home" className="relative w-full flex items-center justify-center overflow-hidden hero-section bg-black">
      {/* Content */}
      <div className="relative flex items-center justify-between w-full h-full" style={{ zIndex: 2 }}>
        <div className="max-w-7xl mx-auto px-6 w-full flex items-center justify-between gap-12">
          {/* 左侧文字内容 */}
          <div className="flex flex-col justify-center space-y-6 max-w-2xl flex-1 pr-20">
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
            <div className="flex gap-4 pt-4 flex-nowrap">
              <button 
                onClick={() => navigate('/model-upload/demo-123', { state: { model: { uid: 'demo-123', name: 'Demo Model', thumbnailUrl: 'https://picsum.photos/seed/demo/800/600', price: 49.99, embedUrl: '' } } })}
                className="px-6 py-3 rounded-lg transition-all duration-300 hover:bg-cyan-400 hover:scale-105"
                style={{ 
                  fontFamily: "'Zen Dots', sans-serif",
                  backgroundColor: 'rgb(6, 182, 212)', // cyan-500
                  color: '#ffffff'
                }}
              >
                Upload Model
              </button>
              <button 
                onClick={() => navigate('/#gallery')}
                className="px-6 py-3 border border-white text-white rounded-lg hover:bg-white hover:text-black transition-colors"
                style={{ fontFamily: "'Zen Dots', sans-serif" }}
              >
                Try Samples
              </button>
            </div>
          </div>

          {/* 右侧 3D 模型容器 */}
          <div className="w-[1000px] h-[800px] relative hidden lg:block">
            <div className="w-full h-full rounded-xl overflow-hidden bg-black">
              <div className="sketchfab-embed-wrapper w-full h-full">
                <iframe
                  title="Robot Izhevsk Mechanics [Draft]"
                  frameBorder="0"
                  allowFullScreen
                  allow="autoplay; fullscreen; xr-spatial-tracking"
                  src="https://sketchfab.com/models/9b9354d1de4744b6890ecab57b72c7c4/embed?autostart=1&preload=1&transparent=1"
                  className="w-full h-full"
                  style={{
                    border: 'none',
                    outline: 'none'
                  }}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
