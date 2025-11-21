import { useState, useEffect } from 'react';
import { Routes, Route } from 'react-router-dom';
import Navigation from './components/Navigation';
import Hero from './components/Hero';
import Services from './components/Services';
import Gallery from './components/Gallery';
import FAQ from './components/FAQ';
import Footer from './components/Footer';
import SignIn from './components/Signin';
import SignUp from './pages/SignUp';
import VerifyEmail from './pages/VerifyEmail';
import ModelUpload from './pages/ModelUpload';
import PrintJobStatus from './pages/PrintJobStatus';
import LoadingPage from './components/LoadingPage';
import FloatingPrintButton from './components/FloatingPrintButton';
import { CartProvider } from './context/CartContext';
import { CartUIProvider } from './context/CartUIContext';
import Checkout from './pages/Checkout';
import CartDrawer from './components/CartDrawer';
import ProfilePage from './pages/ProfilePage';
import ModelOrderPage from './pages/ModelOrderPage';
import { useCartUI } from './context/CartUIContext';


function App() {
  const [isLoading, setIsLoading] = useState(() => {
    // 开发模式：总是显示 LoadingPage；生产环境：只首次显示
    const isDev = import.meta.env.DEV; // Vite 提供的开发环境标记
    if (isDev) return true; // 开发时总是显示
    
    const hasVisited = localStorage.getItem('hasVisitedBefore');
    return !hasVisited;
  });

  useEffect(() => {
    if (isLoading === false) {
      // 当加载完成后，标记为已访问过
      localStorage.setItem('hasVisitedBefore', 'true');
    }
  }, [isLoading]);

  return (
    <>
      {/* Loading Page 覆盖在主页面上方 - 仅首次加载显示 */}
      {isLoading && <LoadingPage onLoadComplete={() => setIsLoading(false)} />}
      
      {/* 主页面始终在后台渲染，但在 loading 时隐藏 */}
      <div className={isLoading ? 'invisible' : 'visible'}>
        <CartProvider>
          <CartUIProvider>
            <AppContent />
          </CartUIProvider>
        </CartProvider>
      </div>
    </>
  );
}

function AppContent() {
  const { cartOpen, setCartOpen } = useCartUI();
  
  return (
    <>
      <CartDrawer open={cartOpen} onClose={() => setCartOpen(false)} />
      <FloatingPrintButton />
      <Routes>
            {/* Main homepage */}
            <Route path="/" element={
              <div className="bg-black text-white">
                <Navigation />
                <Hero />
                <Services />
                <Gallery />
                <FAQ />
                <Footer />
              </div>
            } />
            
            {/* Sign In page - shows modal over homepage */}
            <Route path="/checkout" element={
              <div className="bg-black text-white">
                <Navigation />
                <Checkout />
                <Footer />
              </div>
            } />

            {/* Sign In - Standalone page (with header/footer) */}
            <Route path="/signin" element={
              <div className="bg-black text-white min-h-screen">
                <Navigation />
                <SignIn />
                <Footer />
              </div>
            } />
            <Route path="/signup" element={
              <div className="bg-black text-white min-h-screen">
                <Navigation />
                <SignUp />
                <Footer />
              </div>
            } />

            {/* Email Verification */}
            <Route path="/verify-email" element={
              <div className="bg-black text-white">
                <Navigation />
                <VerifyEmail />
                <Footer />
              </div>
            } />

            {/* Model Upload */}
            <Route path="/upload" element={
              <div className="bg-black text-white">
                <Navigation />
                <ModelUpload />
                <Footer />
              </div>
            } />

            {/* Print Job Status */}
            <Route path="/jobs/:jobId" element={
              <div className="bg-black text-white">
                <Navigation />
                <PrintJobStatus />
                <Footer />
              </div>
            } />

            {/* Model upload page (shows uploaded model and order UI) */}
            <Route path="/model-upload/:uid" element={
              <div className="bg-black text-white">
                <Navigation />
                <ModelOrderPage />
                <Footer />
              </div>
            } />
            
            {/* Profile Page */}
            <Route path="/profile" element={
              <div className="bg-black text-white">
                <Navigation />
                <ProfilePage />
                <Footer />
              </div>
            } />

      </Routes>
    </>
  );
}

export default App;