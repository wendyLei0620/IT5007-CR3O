import { Upload, Printer, Truck } from 'lucide-react';
import SplitText from '../SplitText';

const Services = () => {
  const handleAnimationComplete = () => {
    console.log('Title animation completed!');
  };
  const services = [
    {
      icon: <Upload size={48} />,
      title: "Model Upload & Processing",
      description: "Upload your 3D models in various formats. Our AI-powered system optimizes them for perfect printing.",
      features: ["STL, OBJ, 3MF support", "Automatic repair", "Quality validation"]
    },
    {
      icon: <Printer size={48} />,
      title: "Precision 3D Printing",
      description: "State-of-the-art printers with multiple material options for professional-grade results.",
      features: ["0.1mm precision", "15+ materials", "Quality guarantee"]
    },
    {
      icon: <Truck size={48} />,
      title: "Fast & Secure Shipping",
      description: "Your printed models are carefully packaged and shipped to your door with tracking.",
      features: ["2-5 day delivery", "Secure packaging", "Live tracking"]
    }
  ];

  return (
    <section className="h-screen bg-black text-white flex items-center">
      <div className="max-w-7xl mx-auto px-6 w-full">
        <div className="text-center mb-16">
          <div className="mb-4">
            <SplitText
              text="How it Works"
              className="text-5xl font-bold text-white"
              delay={200}
              duration={0.8}
              ease="power3.out"
              splitType="chars"
              from={{ opacity: 0, y: 40, fontFamily: "'Space Grotesk', sans-serif" }}
              to={{ opacity: 1, y: 0, fontFamily: "'Space Grotesk', sans-serif" }}
              threshold={0.1}
              rootMargin="-100px"
              tag="h2"
              textAlign="center"
              onLetterAnimationComplete={handleAnimationComplete}
            />
          </div>
          <p className="text-gray-400 text-lg max-w-2xl mx-auto font-light" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
            End-to-end 3D printing solutions with cutting-edge technology and expert craftsmanship
          </p>
        </div>
        
        <div className="grid lg:grid-cols-3 gap-8 mt-8">
          {services.map((service, index) => (
            <div
              key={index}
              className="group p-8 rounded-xl bg-gradient-to-br from-gray-800/50 to-gray-900/50 border border-gray-700/50 hover:border-cyan-400/50 transition-all duration-300 transform hover:scale-105 hover:shadow-xl hover:shadow-cyan-500/10"
            >
              <div className="mb-6 text-cyan-400 group-hover:text-cyan-300 transition-colors duration-300">
                {service.icon}
              </div>
              <h3 className="text-2xl font-bold mb-4 text-white group-hover:text-cyan-400 transition-colors duration-300" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
                {service.title}
              </h3>
              <p className="text-gray-300 mb-6 font-light" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
                {service.description}
              </p>
              <ul className="space-y-2">
                {service.features.map((feature, featureIndex) => (
                  <li key={featureIndex} className="flex items-center text-gray-300 font-light" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
                    <div className="w-2 h-2 bg-cyan-400 rounded-full mr-3"></div>
                    {feature}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Services;