import React, { useEffect, useState } from 'react';
import ModelCard from '../ModelCard';

const Gallery = () => {
  const [models, setModels] = useState<any[]>([]);
  const [active, setActive] = useState<any | null>(null);

  useEffect(() => {
    (async () => {
      try {
        // 使用绝对地址便于排查跨域/代理问题（开发时用 http://localhost:4000）
        const resp = await fetch('/api/models?count=12');
        const body = await resp.json();
        console.log('GET /api/models status:', resp.status, resp.statusText);
        console.log('GET /api/models body:', body);

        // 兼容多种后端返回结构
        const items = body?.models ?? body?.data ?? body ?? [];
        if (Array.isArray(items)) {
          setModels(items);
        } else {
          console.warn('Unexpected models payload shape, items:', items);
        }
      } catch (err) {
        console.error('load models failed', err);
      }
    })();
  }, []);

  return (
    <section className="py-20 bg-black text-white">
      <div className="max-w-7xl mx-auto px-6">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-bold mb-4">
            <span className="bg-gradient-to-r from-cyan-400 to-purple-500 bg-clip-text text-transparent">
              Our Gallery
            </span>
          </h2>
          <p className="text-gray-400 text-lg">
            Discover the precision and quality of our 3D printing services
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {models.length > 0
            ? models.map((m, i) => <ModelCard key={m.uid ?? i} model={m} onOpen={setActive} />)
            : (
              <div className="col-span-full text-center text-gray-400">
                No models available
              </div>
            )}
        </div>
      </div>

      {active && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70" onClick={() => setActive(null)}>
          <div className="w-[90vw] max-w-5xl bg-black p-4" onClick={(e) => e.stopPropagation()}>
            <div className="flex justify-between items-center mb-2">
              <h3 className="text-white font-semibold">{active.name}</h3>
              <button className="text-white" onClick={() => setActive(null)}>Close</button>
            </div>
            <div className="aspect-video">
              <iframe
                title={active.name}
                src={active.embedUrl}
                frameBorder="0"
                allow="autoplay; fullscreen; vr"
                className="w-full h-full"
                loading="lazy"
              />
            </div>
          </div>
        </div>
      )}
    </section>
  );
};

export default Gallery;