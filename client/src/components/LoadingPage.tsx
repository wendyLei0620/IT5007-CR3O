import { useEffect, useState } from 'react';

const LoadingPage = ({ onLoadComplete }: { onLoadComplete: () => void }) => {
  const [isReady, setIsReady] = useState(false);
  const [isSlideUp, setIsSlideUp] = useState(false);

  useEffect(() => {
    // 监听页面资源加载
    const handleLoad = () => {
      setIsReady(true);
    };

    if (document.readyState === 'complete') {
      setIsReady(true);
    } else {
      window.addEventListener('load', handleLoad);
    }

    return () => window.removeEventListener('load', handleLoad);
  }, []);

  useEffect(() => {
    // 8秒后（进度条跑满）停留1秒，然后向上滑动
    const timer = setTimeout(() => {
      if (isReady) {
        // 停留1秒后开始向上滑动
        setTimeout(() => {
          setIsSlideUp(true);
          // 滑动动画完成后移除组件
          setTimeout(() => {
            onLoadComplete();
          }, 1000); // 1秒滑动动画
        }, 1000); // 停留1秒
      }
    }, 8000); // 8秒匹配 CSS 动画时长

    return () => clearTimeout(timer);
  }, [isReady, onLoadComplete]);

  return (
    <>
      <style>{`
        @keyframes animFw {
          0% { width: 0; }
          100% { width: 100%; }
        }

        @keyframes coli1 {
          0% {
            transform: rotate(-45deg) translateX(0px);
            opacity: 0.7;
          }
          100% {
            transform: rotate(-45deg) translateX(-45px);
            opacity: 0;
          }
        }

        @keyframes coli2 {
          0% {
            transform: rotate(45deg) translateX(0px);
            opacity: 1;
          }
          100% {
            transform: rotate(45deg) translateX(-45px);
            opacity: 0.7;
          }
        }

        .fullscreen-loader {
          width: 0;
          height: 4.8px;
          display: inline-block;
          position: relative;
          background: #FFF;
          box-shadow: 0 0 10px rgba(255, 255, 255, 0.5);
          box-sizing: border-box;
          animation: animFw 8s linear forwards;
        }

        .fullscreen-loader::after,
        .fullscreen-loader::before {
          content: '';
          width: 10px;
          height: 1px;
          background: #FFF;
          position: absolute;
          top: 9px;
          right: -2px;
          opacity: 0;
          transform: rotate(-45deg) translateX(0px);
          box-sizing: border-box;
          animation: coli1 0.3s linear infinite;
        }

        .fullscreen-loader::before {
          top: -4px;
          transform: rotate(45deg);
          animation: coli2 0.3s linear infinite;
        }
      `}</style>

      <div 
        className={`fixed inset-0 z-50 bg-black flex items-end pb-20 transition-transform duration-1000 ease-in-out ${
          isSlideUp ? '-translate-y-full' : 'translate-y-0'
        }`}
      >
        <div className="w-full px-8">
          <div className="fullscreen-loader"></div>
        </div>
      </div>
    </>
  );
};

export default LoadingPage;
