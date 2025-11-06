// import React from 'react';

export default function ModelCard({ model, onOpen }: { model: any; onOpen: (m: any) => void }) {
  const thumb = model.thumbnailUrl ?? model.thumbnail_url ?? model.thumbnail ?? model.thumbnails?.[0]?.url ?? '';
  const name = model.name ?? model.title ?? 'Untitled';

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={() => onOpen(model)}
      onKeyDown={(e) => { if (e.key === 'Enter') onOpen(model); }}
      className="cursor-pointer"
      aria-label={name}
    >
      {thumb ? (
        <img src={thumb} alt={name} className="w-full h-40 object-cover rounded" loading="lazy" />
      ) : (
        <div className="w-full h-40 bg-gray-800 rounded" />
      )}
      <span className="sr-only">{name}</span>
    </div>
  );
}