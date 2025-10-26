import Navigation from './components/Navigation';
import Hero from './components/Hero';
import Services from './components/Services';
import Gallery from './components/Gallery';
import FAQ from './components/FAQ';
import Footer from './components/Footer';

function App() {
  return (
    <div className="bg-black text-white">
      <Navigation />
      <Hero />
      <Services />
      <Gallery />
      <FAQ />
      <Footer />
    </div>
  );
}

export default App;