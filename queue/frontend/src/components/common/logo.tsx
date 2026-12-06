import { useId } from "react";

export function Logo({ size = 36 }: { size?: number }) {
  const id = useId();
  return (
    <svg className="logo_mark" width={size} height={size} viewBox="0 0 64 64" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ffe08a" />
          <stop offset="1" stopColor="#e0a21b" />
        </linearGradient>
      </defs>
      <rect width="64" height="64" rx="16" fill={`url(#${id})`} />
      <rect x="26" y="9" width="12" height="7" rx="2.5" fill="#fff" />
      <path d="M25 16h14l5 9v26a4 4 0 0 1-4 4H24a4 4 0 0 1-4-4V25z" fill="#fff" />
      <rect x="20" y="31" width="24" height="12" fill="#e0a21b" fillOpacity="0.35" />
      <circle cx="32" cy="37" r="4" fill="#e0a21b" />
    </svg>
  );
}
