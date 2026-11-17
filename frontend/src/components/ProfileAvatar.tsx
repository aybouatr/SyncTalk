import { useEffect, useState } from "react";

type ProfileAvatarProps = {
  src?: string | null;
  alt: string;
  className?: string;
};

export function ProfileAvatar({ src, alt, className = "" }: ProfileAvatarProps) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  if (src && !failed) {
    return <img src={src} alt={alt} className={className} onError={() => setFailed(true)} />;
  }

  return (
    <span
      role="img"
      aria-label={alt}
      className={`flex items-center justify-center bg-indigo-100 text-indigo-400 ${className}`}
    >
      <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className="h-3/5 w-3/5">
        <path d="M12 12a5 5 0 1 0 0-10 5 5 0 0 0 0 10Zm0 2c-4.42 0-8 2.24-8 5v1a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-1c0-2.76-3.58-5-8-5Z" />
      </svg>
    </span>
  );
}
