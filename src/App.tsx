import Navigation from './components/Navigation';
import Hero from './components/Hero';
import Services from './components/Services';
import Gallery from './components/Gallery';
import FAQ from './components/FAQ';
import Footer from './components/Footer';

function App() {
  return (
    <div className="min-h-screen bg-black text-white">
      <Navigation />
      <main className="scroll-container">
        <div className="snap-section">
          <Hero />
        </div>
        <div className="snap-section">
          <Services />
        </div>
        <div className="snap-section">
          <Gallery />
        </div>
        <div className="snap-section">
          <FAQ />
        </div>
        <div className="snap-section">
          <Footer />
        </div>
      </main>
    </div>
  );
}

export default App;