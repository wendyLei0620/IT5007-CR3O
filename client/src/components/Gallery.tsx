import React, { useEffect, useState, useCallback } from 'react';
import ModelCard from './ModelCard'; // 改为正确路径，不带 .jsx

const Gallery = () => {
  const [models, setModels] = useState<any[]>([]);
  const [active, setActive] = useState<any | null>(null);
  const [loading, setLoading] = useState(false);

  const loadModels = useCallback(async (refresh = false) => {
    setLoading(true);
    try {
      const url = `/api/models?count=9${refresh ? '&refresh=1' : ''}`;
      const resp = await fetch(url);

      if (!resp.ok) {
        console.error('Backend error:', resp.status);
        return;
      }
      const body = await resp.json();
      const items = body?.models ?? body?.data ?? body ?? [];
      if (Array.isArray(items)) {
        setModels(items);
      }
    } catch (err) {
      console.error('Failed to load models', err);
    }
    finally {
      setLoading(false);
    }
  },[]);

  useEffect(() => {
    loadModels();
  }, [loadModels]);


  return (
    <section className="py-20 bg-black text-white">
      <div className="max-w-7xl mx-auto px-6">
        <div className="relative mb-16">
          <div className="text-center">
            <h2 className="text-4xl font-bold mb-4">
              <span className="bg-gradient-to-r from-cyan-400 to-purple-500 bg-clip-text text-transparent">
                Our Gallery
              </span>
            </h2>
            <p className="text-gray-400 text-lg">
              Discover the precision and quality of our 3D printing services
            </p>
          </div>

          <div className="absolute right-0 bottom-0">
            <button
              type="button"
              onClick={() => loadModels(true)}
              disabled={loading}
              aria-label="Refresh models"
              aria-busy={loading}
              className="inline-flex items-center px-3 py-2 bg-cyan-600 hover:bg-cyan-500 disabled:opacity-50 text-white rounded"
              title="Refresh models"
            >
              {loading ? 'Refreshing...' : 'Refresh'}
            </button>
          </div>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {models.length > 0
            ? models.map((m, i) => (
            <ModelCard 
              key={m.uid ?? m.id ?? m.name ?? i}
              model={m} 
              onOpen={setActive} 
              />))
            : (
              <div className="col-span-full text-center text-gray-400">
                No models available
              </div>
            )}
        </div>
      </div>

      {active && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70" onClick={() => setActive(null)}>
          <div className="w-[90vw] max-w-5xl bg-black p-4" onClick={(e) => e.stopPropagation()} >
            <div className="flex justify-end mb-2">
              <button className="text-white" onClick={() => setActive(null)}>Close</button>
            </div>
           
            <div className="aspect-video">
              <iframe
                // title={active.name}
                src={active.embedUrl}
                frameBorder="0"
                allow="autoplay; fullscreen; vr"
                className="w-full h-full"
                loading="lazy"
              />
            </div>
            {/* Attribution */}
            <div className="mt-2 text-sm text-gray-400">
              Embedded from <a href={active.viewerUrl} target="_blank" rel="noopener noreferrer" className="text-cyan-400">Sketchfab</a>
              
            </div>
          </div>
        </div>
      )}
    </section>
  );
};

export default Gallery;