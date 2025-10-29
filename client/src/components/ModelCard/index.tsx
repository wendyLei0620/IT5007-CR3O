import React from 'react';

export default function ModelCard({ model, onOpen }: { model: any; onOpen: (m: any) => void }) {
  return (
    <div
      className="group relative overflow-hidden rounded-xl bg-gradient-to-br from-gray-800 to-gray-900 border border-gray-700 hover:border-cyan-400/50 transition-all duration-300 transform hover:scale-105 cursor-pointer"
      onClick={() => onOpen(model)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && onOpen(model)}
    >
      <div className="aspect-square flex items-center justify-center bg-gray-900">
        {model.thumbnailUrl ? (
          <img src={model.thumbnailUrl} alt={model.name} className="w-full h-full object-cover" />
        ) : (
          <div className="text-6xl">🎞️</div>
        )}
      </div>
      <div className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-black/70 to-transparent">
        <h3 className="text-sm font-semibold text-white truncate">{model.name}</h3>
      </div>
    </div>
  );
}