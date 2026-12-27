import React from 'react';

interface ZoodexIconProps {
  name: string;
  alt?: string;
  className?: string;
  style?: React.CSSProperties;
}

/**
 * Renders Zoodex's exact reference SVG icons bundled locally in /zoodex-assets/svg/,
 * with automatic fallback to cdn.zoodex.ir if needed.
 */
export const ZoodexIcon: React.FC<ZoodexIconProps> = ({
  name,
  alt = '',
  className = 'h-6 w-6',
  style,
}) => {
  const file = name.endsWith('.svg') ? name : `${name}.svg`;
  return (
    <img
      src={`/zoodex-assets/svg/${file}`}
      alt={alt}
      className={className}
      style={style}
      onError={(e) => {
        const img = e.currentTarget;
        if (!img.dataset.fallbackTried) {
          img.dataset.fallbackTried = '1';
          img.src = `https://cdn.zoodex.ir/front-public/s3/svg/${file}`;
        }
      }}
    />
  );
};

interface ZoodexMaskIconProps {
  name: string;
  color?: string;
  className?: string;
  size?: number | string;
}

/**
 * Exact equivalent of Zoodex's `.u-icon-mask` using CSS mask over local Zoodex SVGs.
 */
export const ZoodexMaskIcon: React.FC<ZoodexMaskIconProps> = ({
  name,
  color = 'currentColor',
  className = '',
  size = '1.2rem',
}) => {
  const file = name.endsWith('.svg') ? name : `${name}.svg`;
  const url = `url("/zoodex-assets/svg/${file}")`;
  return (
    <span
      aria-hidden="true"
      className={`inline-block shrink-0 ${className}`}
      style={{
        width: size,
        height: size,
        backgroundColor: color,
        WebkitMaskImage: url,
        maskImage: url,
        WebkitMaskRepeat: 'no-repeat',
        maskRepeat: 'no-repeat',
        WebkitMaskPosition: 'center',
        maskPosition: 'center',
        WebkitMaskSize: 'contain',
        maskSize: 'contain',
      }}
    />
  );
};

export const ZoodexAssetImg: React.FC<{
  file: string;
  alt?: string;
  className?: string;
}> = ({ file, alt = '', className = '' }) => (
  <img src={`/zoodex-assets/img/${file}`} alt={alt} className={className} />
);
