
const Gallery = () => {
  const galleryItems = [
    { title: "Automotive Parts", category: "Industrial", image: "🔧" },
    { title: "Architectural Models", category: "Professional", image: "🏗️" },
    { title: "Art Sculptures", category: "Creative", image: "🎨" },
    { title: "Medical Devices", category: "Healthcare", image: "⚕️" },
    { title: "Drone Components", category: "Aerospace", image: "🚁" },
    { title: "Custom Jewelry", category: "Fashion", image: "💎" }
  ];

  return (
    <section className="h-screen bg-black text-white flex items-center">
      <div className="max-w-7xl mx-auto px-6 w-full">
        <div className="text-center mb-12">
          <h2 className="text-4xl font-bold mb-4" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
            <span className="text-white">
              Our Gallery
            </span>
          </h2>
          <p className="text-gray-400 text-lg font-light" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
            Discover the precision and quality of our 3D printing services
          </p>
        </div>
        
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {galleryItems.map((item, index) => (
            <div
              key={index}
              className="group relative overflow-hidden rounded-xl bg-gradient-to-br from-gray-800 to-gray-900 border border-gray-700 hover:border-cyan-400/50 transition-all duration-300 transform hover:scale-105"
            >
              <div className="aspect-square flex items-center justify-center text-6xl">
                {item.image}
              </div>
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                <div className="absolute bottom-0 left-0 right-0 p-6">
                  <h3 className="text-xl font-bold text-white mb-2" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>{item.title}</h3>
                  <span className="px-3 py-1 bg-cyan-500/20 text-cyan-400 text-sm rounded-full border border-cyan-400/30" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
                    {item.category}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Gallery;