import React, { useState, useCallback, useEffect } from 'react';
import ModelCard from './ModelCard';

const Gallery = () => {
  const galleryItems = [
    { title: "Automotive Parts", category: "Industrial", image: "🔧" },
    { title: "Architectural Models", category: "Professional", image: "🏗️" },
    { title: "Art Sculptures", category: "Creative", image: "🎨" },
    { title: "Medical Devices", category: "Healthcare", image: "⚕️" },
    { title: "Drone Components", category: "Aerospace", image: "🚁" },
    { title: "Custom Jewelry", category: "Fashion", image: "💎" }
  ];

  const [models, setModels] = useState<{ uid?: string; id?: string; name?: string; embedUrl?: string; viewerUrl?: string }[]>([]);
  const [active, setActive] = useState<any | null>(null);
  const [loading, setLoading] = useState(false);

  const loadModels = useCallback(async (refresh = false) => {
    setLoading(true);
    try {
      const url = `/api/models?count=6${refresh ? '&refresh=1' : ''}`;
      const resp = await fetch(url);

      if (!resp.ok) {
        console.error('Backend error:', resp.status);
        return;
      }
      const body = await resp.json();
      const items = body?.models ?? body?.data ?? body ?? [];
      console.log('Loaded models:', items); // 调试信息
      if (Array.isArray(items)) {
        setModels(items);
      }
    } catch (err) {
      console.error('Failed to load models', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadModels();
  }, [loadModels]);

  return (
    <section className="py-16 bg-black text-white">
      <div className="max-w-7xl mx-auto px-6">
        <div className="text-center mb-12">
          <h2 className="text-4xl font-bold mb-4" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
            <span className="text-white">Our Gallery</span>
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
                  <h3 className="text-xl font-bold text-white mb-2" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
                    {item.title}
                  </h3>
                  <span
                    className="px-3 py-1 bg-cyan-500/20 text-cyan-400 text-sm rounded-full border border-cyan-400/30"
                    style={{ fontFamily: "'Space Grotesk', sans-serif" }}
                  >
                    {item.category}
                  </span>
                </div>
              </div>
            </div>
          ))}

          {models.length > 0 && models.map((m, i) => (
            <div
              key={m.uid ?? m.id ?? m.name ?? i}
              className="group relative overflow-hidden rounded-xl bg-gradient-to-br from-gray-800 to-gray-900 border border-gray-700 hover:border-cyan-400/50 transition-all duration-300 transform hover:scale-105"
            >
              <ModelCard
                model={m}
                onOpen={setActive}
              />
            </div>
          ))}
        </div>

        {/* 调试信息 */}
        {loading && <p className="text-center text-gray-400 mt-4">Loading models...</p>}
        {!loading && models.length === 0 && (
          <p className="text-center text-gray-400 mt-4">No models loaded from API. Check console for errors.</p>
        )}
      </div>

      {active && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70"
          onClick={() => setActive(null)}
        >
          <div
            className="w-[90vw] max-w-5xl bg-black p-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-end mb-2">
              <button className="text-white" onClick={() => setActive(null)}>
                Close
              </button>
            </div>

            <div className="aspect-video">
              <iframe
                src={active.embedUrl}
                frameBorder="0"
                allow="autoplay; fullscreen; vr"
                className="w-full h-full"
                loading="lazy"
              />
            </div>
            <div className="mt-2 text-sm text-gray-400">
              Embedded from{" "}
              <a
                href={active.viewerUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-cyan-400"
              >
                Sketchfab
              </a>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};

export default Gallery;