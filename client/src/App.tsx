import { useState } from 'react';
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
import { CartProvider } from './context/CartContext';
import Checkout from './pages/Checkout';
import CartDrawer from './components/CartDrawer';
import ProfilePage from './pages/ProfilePage';
import ModelOrderPage from './pages/ModelOrderPage';


function App() {
  const [isLoading, setIsLoading] = useState(false); // 初始启用 loading 页面
  const [cartOpen, setCartOpen] = useState(false);

  return (
    <>
      {/* Loading Page 覆盖在主页面上方 */}
      {isLoading && <LoadingPage onLoadComplete={() => setIsLoading(false)} />}
      
      {/* 主页面始终在后台渲染，但在 loading 时隐藏 */}
      <div className={isLoading ? 'invisible' : 'visible'}>
        <CartProvider>
            {/* lift cart drawer here so it mounts at root and overlays nav correctly */}
            <CartDrawer open={cartOpen} onClose={() => setCartOpen(false)} />
            <Routes>
            {/* Main homepage */}
            <Route path="/" element={
              <div className="bg-black text-white">
                <Navigation onOpenCart={() => setCartOpen(true)} />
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
                <Navigation onOpenCart={() => setCartOpen(true)} />
                <Checkout />
                <Footer />
              </div>
            } />

            {/* Sign In - Standalone page (no header/footer) */}
            <Route path="/signin" element={
              <div className="bg-black text-white min-h-screen">
                <SignIn />
              </div>
            } />
            <Route path="/signup" element={
              <div className="bg-black text-white">
                <SignUp />
              </div>
            } />

            {/* Email Verification */}
            <Route path="/verify-email" element={
              <div className="bg-black text-white">
                <Navigation onOpenCart={() => setCartOpen(true)} />
                <VerifyEmail />
                <Footer />
              </div>
            } />

            {/* Model Upload */}
            <Route path="/upload" element={
              <div className="bg-black text-white">
                <Navigation onOpenCart={() => setCartOpen(true)} />
                <ModelUpload />
                <Footer />
              </div>
            } />

            {/* Print Job Status */}
            <Route path="/jobs/:jobId" element={
              <div className="bg-black text-white">
                <Navigation onOpenCart={() => setCartOpen(true)} />
                <PrintJobStatus />
                <Footer />
              </div>
            } />

            {/* Model order page (shows uploaded model and order UI) */}
            <Route path="/model-order/:uid" element={
              <div className="bg-black text-white">
                <Navigation onOpenCart={() => setCartOpen(true)} />
                <ModelOrderPage />
                <Footer />
              </div>
            } />
            
            {/* Profile Page */}
            <Route path="/profile" element={
              <div className="bg-black text-white">
                <Navigation onOpenCart={() => setCartOpen(true)} />
                <ProfilePage />
                <Footer />
              </div>
            } />

          </Routes>
        </CartProvider>
      </div>
    </>
  );
}

export default App;