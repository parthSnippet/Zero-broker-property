import React, { useState } from 'react';
import { PropertyImage } from '../common/UIPrimitives';

interface PropertyGalleryProps {
  images: string[];
  title: string;
}

export const PropertyGallery: React.FC<PropertyGalleryProps> = ({ images, title }) => {
  const [activeImageIdx, setActiveImageIdx] = useState(0);

  return (
    <div className="bg-white border border-[#E5E7EB] rounded-xl p-3">
      <div className="aspect-[16/10] rounded-lg overflow-hidden bg-[#F7F7F5]">
        <PropertyImage
          key={activeImageIdx}
          src={images[activeImageIdx] || images[0]}
          alt={`${title} photo ${activeImageIdx + 1}`}
          className="w-full h-full animate-zbp-image-fade"
        />
      </div>
      {images.length > 1 && (
        <div className="mt-3 grid grid-cols-4 sm:grid-cols-6 gap-2.5">
          {images.map((img, i) => (
            <button
              key={`${img}-${i}`}
              type="button"
              onClick={() => setActiveImageIdx(i)}
              className={`aspect-[4/3] rounded-lg overflow-hidden border-2 transition-all duration-150 cursor-pointer ${
                activeImageIdx === i
                  ? 'border-[#F26522] scale-[1.02]'
                  : 'border-transparent opacity-75 hover:opacity-100 hover:scale-[1.02]'
              }`}
            >
              <PropertyImage src={img} alt={`Thumbnail ${i + 1}`} className="w-full h-full" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
