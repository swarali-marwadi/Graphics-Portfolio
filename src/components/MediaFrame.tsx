import { useState } from 'react';
import { ImageOff } from 'lucide-react';

interface MediaFrameProps {
  src: string;
  alt: string;
  title: string;
  className?: string;
  imgClassName?: string;
}

/**
 * Resilient media wrapper obeying the Zero-Broken-Image Policy:
 * renders an understated archival typographic fallback if an image fails to load.
 */
export function MediaFrame({
  src,
  alt,
  title,
  className = '',
  imgClassName = '',
}: MediaFrameProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center gap-3 p-8 text-center ${className}`}
        style={{
          background:
            'linear-gradient(145deg, var(--color-surface-subtle) 0%, var(--color-surface) 100%)',
          color: 'var(--color-muted)',
        }}
      >
        <ImageOff className="h-5 w-5 opacity-60" aria-hidden="true" />
        <p className="font-serif-editorial text-base" style={{ color: 'var(--color-ink)' }}>
          {title}
        </p>
      </div>
    );
  }

  return (
    <div
      className={`overflow-hidden ${className}`}
      style={{
        backgroundColor: 'var(--color-surface-subtle)',
        borderColor: 'var(--color-rule)',
      }}
    >
      <img
        src={src}
        alt={alt}
        referrerPolicy="no-referrer"
        loading="lazy"
        onError={() => setFailed(true)}
        className={`h-full w-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${imgClassName}`}
      />
    </div>
  );
}
