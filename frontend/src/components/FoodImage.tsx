import { useState } from 'react';
import { FiImage } from 'react-icons/fi';

export function FoodImage({ src, alt }: { src: string; alt: string }) {
  const [failed, setFailed] = useState(false);
  return (
    <div className="relative aspect-[16/10] w-full overflow-hidden bg-blue-50">
      <div
        className="absolute inset-0 grid place-content-center gap-2 text-center text-sm text-blue-700"
        role={failed ? 'img' : undefined}
        aria-label={failed ? `${alt}: image unavailable` : undefined}
        aria-hidden={!failed}
      >
        <FiImage className="mx-auto h-8 w-8" aria-hidden="true" />
        <span>{failed ? 'Image unavailable' : 'CafeteriaX'}</span>
      </div>
      {!failed && (
        <img
          src={src}
          alt={alt}
          loading="lazy"
          className="relative h-full w-full object-cover"
          onError={() => setFailed(true)}
        />
      )}
    </div>
  );
}
