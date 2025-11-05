import { useState } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navigation from './components/Navigation';
import Hero from './components/Hero';
import Services from './components/Services';
import Gallery from './components/Gallery';
import FAQ from './components/FAQ';
import Footer from './components/Footer';
import SignIn from './components/Signin';
import LoadingPage from './components/LoadingPage';

function App() {
  const [isLoading, setIsLoading] = useState(false); // 改为 false 暂时禁用 loading

  return (
    <>
      {/* Loading Page 覆盖在主页面上方 */}
      {isLoading && <LoadingPage onLoadComplete={() => setIsLoading(false)} />}
      
      {/* 主页面始终在后台渲染，但在 loading 时隐藏 */}
      <div className={isLoading ? 'invisible' : 'visible'}>
        <Router>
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
            <Route path="/signin" element={
              <div className="bg-black text-white">
                <Navigation />
                <Hero />
                <Services />
                <Gallery />
                <FAQ />
                <Footer />
                <SignIn />
              </div>
            } />
          </Routes>
        </Router>
      </div>
    </>
  );
}

export default App;