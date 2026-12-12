import React from 'react';

interface SoilMatesLogoProps {
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'hero';
  variant?: 'default' | 'light';
  className?: string;
}

const SIZE_MAP = {
  xs: 28,
  sm: 34,
  md: 44,
  lg: 56,
  hero: 72
};

/**
 * Original Soil Mates brand emblem:
 * Two joined cupping hands cradling rich dark soil and a vibrant three-leaf growing sprout.
 */
export const SoilMatesLogo: React.FC<SoilMatesLogoProps> = ({
  size = 'md',
  variant = 'default',
  className = ''
}) => {
  const px = SIZE_MAP[size];
  const bgBadge =
    variant === 'light'
      ? 'bg-white/15 border border-white/25'
      : 'bg-[#EAF4EC] dark:bg-[#1A3324] border border-[#C7DFCD] dark:border-[#2C523A]';

  return (
    <div
      className={`inline-flex items-center justify-center rounded-2xl shrink-0 shadow-xs ${bgBadge} ${className}`}
      style={{ width: px, height: px }}
      aria-label="Soil Mates logo"
    >
      <svg
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-[78%] h-[78%]"
        role="img"
        aria-hidden="true"
      >
        {/* Warm Harvest Sun Halo */}
        <circle
          cx="32"
          cy="25"
          r="15"
          fill={variant === 'light' ? 'rgba(217, 155, 54, 0.25)' : '#FBF2DE'}
        />

        {/* Center Sprout Stem */}
        <path
          d="M32 39V20"
          stroke={variant === 'light' ? '#8FD49E' : '#183D2A'}
          strokeWidth="3"
          strokeLinecap="round"
        />

        {/* Left Leaf */}
        <path
          d="M32 29C24 29 19 24 19 17C26 17 31 22 32 29Z"
          fill="#347A45"
          stroke={variant === 'light' ? '#D6F5DD' : '#183D2A'}
          strokeWidth="1.6"
          strokeLinejoin="round"
        />

        {/* Right Leaf */}
        <path
          d="M32 25C33 17 39 12 46 13C46 20 40 25 32 25Z"
          fill="#63B376"
          stroke={variant === 'light' ? '#D6F5DD' : '#183D2A'}
          strokeWidth="1.6"
          strokeLinejoin="round"
        />

        {/* Top Bud Leaf */}
        <path
          d="M32 20C30 14 31 9 32 8C33 9 34 14 32 20Z"
          fill="#D99B36"
        />

        {/* Rich Soil Mound */}
        <path
          d="M21 40C24 36.5 40 36.5 43 40C40 42 24 42 21 40Z"
          fill="#D99B36"
        />

        {/* Left Cupping Hand */}
        <path
          d="M11 35C11 33.5 13 32.5 15 33.5L23 39C25.5 40.7 28.5 42 32 42V48.5C26 48.5 20.5 46.5 15.5 42.5C12.5 40 11 37.5 11 35Z"
          fill={variant === 'light' ? '#F8F6EF' : '#183D2A'}
        />

        {/* Right Cupping Hand */}
        <path
          d="M53 35C53 33.5 51 32.5 49 33.5L41 39C38.5 40.7 35.5 42 32 42V48.5C38 48.5 43.5 46.5 48.5 42.5C51.5 40 53 37.5 53 35Z"
          fill={variant === 'light' ? '#E4AB4B' : '#24573B'}
        />

        {/* Joined Palm Clasp Accent */}
        <path
          d="M26 48.5C28.5 50.5 35.5 50.5 38 48.5"
          stroke="#D99B36"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
      </svg>
    </div>
  );
};
