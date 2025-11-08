import { useState, useCallback, useEffect } from 'react';
import ModelCard from './ModelCard'; // 👈 绝对保留这一行！

// 定义模型数据结构，以便在 Gallery 和 ModelCard 中共享
export interface SketchfabModel {
  uid: string;
  name: string;
  embedUrl: string;
  viewerUrl: string;
  thumbnails: {
    images: Array<{
      url: string;
    }>;
  };
}

const Gallery = () => {
  const [models, setModels] = useState<SketchfabModel[]>([]);
  const [activeModel, setActiveModel] = useState<SketchfabModel | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadModels = useCallback(async (refresh = false) => {
    setLoading(true);
    setError(null);
    try {
      const url = `/api/models?count=9${refresh ? '&refresh=1' : ''}`;
      const resp = await fetch(url);

      if (!resp.ok) {
        throw new Error(`Backend error: ${resp.status}`);
      }
      
      const body = await resp.json();
      const items = body?.results ?? body?.models ?? body?.data ?? body ?? [];
      
      if (Array.isArray(items)) {
        setModels(items);
      } else {
        throw new Error("Invalid data format received from server.");
      }
    } catch (err: any) {
      setError(err.message);
      console.error('Failed to load models', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadModels();
  }, [loadModels]);


  const SkeletonCard = () => (
    <div className="group relative overflow-hidden rounded-xl bg-gradient-to-br from-gray-800 to-gray-900 border border-gray-700 animate-pulse">
      <div className="aspect-square bg-gray-700"></div>
      <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent">
        <div className="absolute bottom-0 left-0 right-0 p-6">
          <div className="h-6 bg-gray-700 rounded w-3/4 mb-2"></div>
          <div className="h-4 bg-gray-700 rounded w-1/2"></div>
        </div>
      </div>
    </div>
  );

  return (
    <section id="gallery" className="py-16 bg-black text-white">
      <div className="max-w-7xl mx-auto px-6">
        <div className="text-center mb-12">
          <h2 className="text-4xl font-bold mb-4 font-space-grotesk">
            Our Gallery
          </h2>
          <p className="text-gray-400 text-lg font-light font-space-grotesk">
            Discover the precision and quality of our 3D printing services
          </p>
        </div>

        {/* 条件渲染：加载、错误、成功 */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {loading ? (
            Array.from({ length: 6 }).map((_, i) => <SkeletonCard key={i} />)
          ) : error ? (
            <p className="col-span-3 text-center text-red-500 mt-4">Error: {error}</p>
          ) : (
            models.map((model) => (
              // 👇 使用你的 ModelCard 组件来渲染数据
              <ModelCard
                key={model.uid}
                model={model}
                onOpen={() => setActiveModel(model)}
              />
            ))
          )}
        </div>
      </div>

      {/* 模态框 */}
      {activeModel && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80"
          onClick={() => setActiveModel(null)}
        >
          <div
            className="w-[90vw] max-w-5xl bg-gray-900 border border-gray-700 rounded-xl p-4 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-between items-center mb-2">
              <h3 className="text-lg font-bold text-white font-space-grotesk truncate">{activeModel.name}</h3>
              <button className="text-gray-400 hover:text-white text-2xl" onClick={() => setActiveModel(null)}>
                &times;
              </button>
            </div>
            <div className="aspect-video bg-black rounded-lg overflow-hidden">
              <iframe
                title={activeModel.name}
                src={activeModel.embedUrl}
                frameBorder="0"
                allow="autoplay; fullscreen; vr"
                className="w-full h-full"
                loading="lazy"
              />
            </div>
            <div className="mt-2 text-sm text-gray-400">
              Model from{" "}
              <a
                href={activeModel.viewerUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-cyan-400 hover:underline"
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