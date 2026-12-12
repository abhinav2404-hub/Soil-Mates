import React, { useState, useEffect } from 'react';

export interface SafeImageProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  fallback?: React.ReactNode;
  fallbackText?: string;
  fallbackClassName?: string;
}

export const SafeImage: React.FC<SafeImageProps> = ({
  src,
  alt,
  className = '',
  fallback,
  fallbackText,
  fallbackClassName = '',
  onError,
  ...rest
}) => {
  const [hasError, setHasError] = useState(!src);

  useEffect(() => {
    setHasError(!src);
  }, [src]);

  if (hasError || !src) {
    if (fallback) {
      return <>{fallback}</>;
    }
    return (
      <div
        role="img"
        aria-label={alt || 'Image'}
        className={`flex items-center justify-center bg-[#EBE6D5] text-[#183D2A] font-semibold select-none ${fallbackClassName || className}`}
      >
        <span className="text-xl leading-none">{fallbackText || '🌾'}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      className={className}
      onError={(e) => {
        setHasError(true);
        if (onError) onError(e);
      }}
      {...rest}
    />
  );
};
