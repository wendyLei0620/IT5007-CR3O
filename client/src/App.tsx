import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navigation from './components/Navigation';
import Hero from './components/Hero';
import Services from './components/Services';
import Gallery from './components/Gallery';
import FAQ from './components/FAQ';
import Footer from './components/Footer';
import SignIn from './components/SignIn';

function App() {
  return (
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
  );
}

export default App;