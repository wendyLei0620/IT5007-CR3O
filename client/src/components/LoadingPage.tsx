import { useEffect, useState } from 'react';

const LoadingPage = ({ onLoadComplete }: { onLoadComplete: () => void }) => {
  const [isReady, setIsReady] = useState(false);
  const [isSlideUp, setIsSlideUp] = useState(false);

  useEffect(() => {
    const handleLoad = () => setIsReady(true);

    if (document.readyState === 'complete') {
      setIsReady(true);
    } else {
      window.addEventListener('load', handleLoad);
    }

    return () => window.removeEventListener('load', handleLoad);
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (isReady) {
        setTimeout(() => {
          setIsSlideUp(true);
          setTimeout(() => {
            onLoadComplete();
          }, 1000);
        }, 1000);
      }
    }, 8000);

    return () => clearTimeout(timer);
  }, [isReady, onLoadComplete]);

  return (
    <>
      <style>{`
        /* ==================== 进度条动画 ==================== */
        @keyframes animFw {
          0% { width: 0; }
          100% { width: 100%; }
        }

        @keyframes coli1 {
          0% { transform: rotate(-45deg) translateX(0px); opacity: 0.7; }
          100% { transform: rotate(-45deg) translateX(-45px); opacity: 0; }
        }

        @keyframes coli2 {
          0% { transform: rotate(45deg) translateX(0px); opacity: 1; }
          100% { transform: rotate(45deg) translateX(-45px); opacity: 0.7; }
        }

        .fullscreen-loader {
          width: 0;
          height: 4px;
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

        /* ==================== 中间的文字动画（融合的部分） ==================== */
        .card {
          --bg-color: #000;
          background-color: var(--bg-color);
          padding: 1rem 2rem;
          border-radius: 1.25rem;
          display: flex;
          align-items: center;
          gap: 1.8rem;
          justify-content: center;
        }

        .loader-text {
          display: flex;
          align-items: center;
          justify-content: center;
          color: #fff;
          font-family: 'Zen Dots', sans-serif;
          font-weight: 600;
          font-size: 3.75rem;
          letter-spacing: 3px;
        }

        .words {
          overflow: hidden;
          position: relative;
          height: 4.5rem; /* 👈 容器高度与字体大小匹配 */
          line-height: 4.5rem; /* 👈 添加行高，垂直居中 */
        }

        .words::after {
          content: "";
          position: absolute;
          inset: 0;
          background: linear-gradient(#000 10%, transparent 30%, transparent 70%, #000 90%);
          z-index: 20;
        }

        .word {
          display: block;
          height: 4.5rem; /* 👈 与容器高度一致 */
          line-height: 4.5rem; /* 👈 行高一致，垂直居中 */
          padding-left: 15px;
          color: #00FFFF;
          text-shadow: 0 0 12px #00FFFF;
          font-family: 'Space Grotesk', sans-serif;
          font-weight: 600;
          font-size: 3.75rem;
          animation: spin_4991 3s infinite; /* 👈 加快到 3 秒 */
        }

        @keyframes spin_4991 {
          0% { transform: translateY(0%); }
          33.33% { transform: translateY(-100%); } /* 👈 紧凑切换 */
          66.66% { transform: translateY(-200%); }
          100% { transform: translateY(-300%); }
        }
      `}</style>

      <div
        className={`fixed inset-0 z-[9999] bg-black flex flex-col items-center justify-center transition-transform duration-1000 ease-in-out ${
          isSlideUp ? '-translate-y-full' : 'translate-y-0'
        }`}
      >
        {/* 居中内容 */}
        <div className="card">
          <div className="loader-text">CR3O</div>
          <div className="loader">
            <div className="words">
              <span className="word">Create</span>
              <span className="word">Color</span>
              <span className="word">Craft</span>
              <span className="word">Create</span> {/* 👈 添加第 4 个循环回第一个 */}
            </div>
          </div>
        </div>

        {/* 底部的白线进度条 */}
        <div className="absolute bottom-10 w-[100%]">
          <div className="fullscreen-loader"></div>
        </div>
      </div>
    </>
  );
};

export default LoadingPage;