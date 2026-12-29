import React, { memo, useEffect, useMemo, useState } from 'react';
import { Sparkles } from 'lucide-react';
import { DEFAULT_CARD_SIZES, getResponsiveMacroMedia } from '../utils/responsiveMedia';

interface ResilientImageProps {
  src: string;
  alt: string;
  title?: string;
  width?: number;
  height?: number;
  itemProp?: string;
  className?: string;
  fallbackTitle?: string;
  fallbackGradient?: string;
  priority?: boolean;
  eager?: boolean;
  sizes?: string;
  hoverZoom?: boolean;
}

export const ResilientImage: React.FC<ResilientImageProps> = memo(({
  src,
  alt,
  title,
  width = 480,
  height = 480,
  itemProp = 'image',
  className = 'w-full h-full object-cover',
  fallbackTitle = 'GentleBubble by AR',
  fallbackGradient = 'from-[#F3EAE8] via-[#FAF7F5] to-[#EBDAD7]',
  priority = false,
  eager = false,
  sizes = DEFAULT_CARD_SIZES,
  hoverZoom = false,
}) => {
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    setHasError(false);
  }, [src]);

  const responsiveMedia = useMemo(
    () => getResponsiveMacroMedia(src, sizes),
    [src, sizes],
  );

  if (hasError || !src) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`w-full h-full flex flex-col items-center justify-center bg-gradient-to-br ${fallbackGradient} text-[#725D63] p-6 text-center`}
      >
        <Sparkles className="w-6 h-6 mb-2 text-[#9E3B57]" strokeWidth={1.5} aria-hidden="true" />
        <span className="font-serif text-lg text-[#2A1C20]">{fallbackTitle}</span>
      </div>
    );
  }

  const combinedClassName = hoverZoom
    ? `${className} motion-safe:transition-transform motion-safe:duration-500 motion-safe:ease-out motion-safe:group-hover:scale-[1.06] motion-reduce:transition-none motion-reduce:transform-none`
    : className;

  const isEager = priority || eager;

  const imgElement = (
    <img
      src={src}
      alt={alt}
      title={title ?? alt}
      width={width}
      height={height}
      itemProp={itemProp}
      loading={isEager ? 'eager' : 'lazy'}
      decoding="async"
      fetchPriority={priority ? 'high' : eager ? 'auto' : 'low'}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={combinedClassName}
    />
  );

  if (!responsiveMedia) {
    return imgElement;
  }

  return (
    <picture className="block w-full h-full">
      <source
        type="image/avif"
        srcSet={responsiveMedia.avifSrcSet}
        sizes={responsiveMedia.sizes}
      />
      <source
        type="image/webp"
        srcSet={responsiveMedia.webpSrcSet}
        sizes={responsiveMedia.sizes}
      />
      {imgElement}
    </picture>
  );
});

ResilientImage.displayName = 'ResilientImage';
