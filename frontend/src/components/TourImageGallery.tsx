'use client';

import { useState } from 'react';
import Image from 'next/image';

interface TourImage {
  id: string;
  image_url: string;
  caption?: string;
  sort_order: number;
}

interface TourImageGalleryProps {
  heroImage: string;
  tourName: string;
  images: TourImage[];
}

export default function TourImageGallery({ heroImage, tourName, images }: TourImageGalleryProps) {
  // Build full list: hero first, then gallery images (deduplicated)
  const allImages = [
    { id: 'hero', image_url: heroImage, caption: tourName, sort_order: 0 },
    ...images
      .filter((img) => img.image_url !== heroImage)
      .sort((a, b) => a.sort_order - b.sort_order),
  ];

  const [activeIndex, setActiveIndex] = useState(0);
  const [liked, setLiked] = useState(false);

  const activeImage = allImages[activeIndex]?.image_url || heroImage;

  async function handleShare() {
    const shareData = {
      title: tourName,
      text: `Check out ${tourName} on Ticket2Escape!`,
      url: typeof window !== 'undefined' ? window.location.href : '',
    };

    if (typeof navigator !== 'undefined' && navigator.share) {
      try {
        await navigator.share(shareData);
      } catch {
        // User cancelled or not supported
      }
    } else {
      // Fallback: copy URL to clipboard
      await navigator.clipboard.writeText(shareData.url);
      alert('Link copied to clipboard!');
    }
  }

  return (
    <div className="space-y-3">
      {/* Main image */}
      <div className="relative aspect-[16/9] rounded-xl overflow-hidden bg-gray-200">
        <Image
          src={activeImage}
          alt={allImages[activeIndex]?.caption || tourName}
          fill
          className="object-cover"
          priority
          sizes="(max-width: 768px) 100vw, 60vw"
        />

        {/* Like & Share buttons */}
        <div className="absolute top-4 right-4 flex gap-2">
          <button
            onClick={() => setLiked(!liked)}
            className="flex items-center justify-center w-10 h-10 rounded-full bg-white/80 backdrop-blur-sm hover:bg-white transition shadow"
            aria-label="Like"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill={liked ? 'currentColor' : 'none'}
              stroke="currentColor"
              strokeWidth={2}
              className={`w-5 h-5 ${liked ? 'text-red-500' : 'text-gray-700'}`}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z"
              />
            </svg>
          </button>
          <button
            onClick={handleShare}
            className="flex items-center justify-center w-10 h-10 rounded-full bg-white/80 backdrop-blur-sm hover:bg-white transition shadow"
            aria-label="Share"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={2}
              stroke="currentColor"
              className="w-5 h-5 text-gray-700"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M7.217 10.907a2.25 2.25 0 100 2.186m0-2.186c.18.324.283.696.283 1.093s-.103.77-.283 1.093m0-2.186l9.566-5.314m-9.566 7.5l9.566 5.314m0 0a2.25 2.25 0 103.935 0m-3.935 0a2.25 2.25 0 10-3.935 0m3.935-12.814a2.25 2.25 0 103.935 0m-3.935 0a2.25 2.25 0 10-3.935 0"
              />
            </svg>
          </button>
        </div>

        {/* Image counter */}
        {allImages.length > 1 && (
          <div className="absolute bottom-4 left-4 bg-black/60 text-white text-xs px-2 py-1 rounded">
            {activeIndex + 1} / {allImages.length}
          </div>
        )}
      </div>

      {/* Thumbnail strip */}
      {allImages.length > 1 && (
        <div className="flex gap-2 overflow-x-auto pb-1">
          {allImages.map((img, index) => (
            <button
              key={img.id}
              onClick={() => setActiveIndex(index)}
              className={`relative w-20 h-14 rounded-lg overflow-hidden shrink-0 border-2 transition ${
                index === activeIndex
                  ? 'border-primary-600 ring-1 ring-primary-600'
                  : 'border-transparent opacity-70 hover:opacity-100'
              }`}
            >
              <Image
                src={img.image_url}
                alt={img.caption || `Image ${index + 1}`}
                fill
                className="object-cover"
                sizes="80px"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
