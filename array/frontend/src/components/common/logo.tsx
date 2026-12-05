import { APP_NAME } from "@/config/app_config";

interface LogoProps { size?: number; name?: boolean; className?: string }

export function LogoMark({ size = 32 }: { size?: number }) {
  return (
    <svg className="logo_mark" width={size} height={size} viewBox="0 0 48 48" aria-hidden="true" focusable="false">
      <rect className="logo_bg" width="48" height="48" rx="12" />
      <path className="logo_drop" d="M24 9c6.5 7.4 10.5 12.6 10.5 17.5a10.5 10.5 0 0 1-21 0C13.5 21.600 17.500 16.400 24 9z" />
      <path className="logo_shine" d="M19 27a5.500 5.500 0 0 0 4 5" />
    </svg>
  );
}

export function Logo({ size = 32, name = true, className }: LogoProps) {
  const [first, ...rest] = APP_NAME.split(" ");
  return (
    <span className={`logo ${className ?? ""}`}>
      <LogoMark size={size} />
      {name && <span className="logo_name">{first} <span className="logo_accent">{rest.join(" ")}</span></span>}
    </span>
  );
}
