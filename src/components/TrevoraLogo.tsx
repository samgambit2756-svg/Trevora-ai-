interface TrevoraLogoProps {
  className?: string;
  size?: number;
}

export function TrevoraLogo({ className = '', size = 24 }: TrevoraLogoProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="trevoraPrismGrad" x1="3" y1="4" x2="29" y2="28" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#60A5FA" />
          <stop offset="55%" stopColor="#3B82F6" />
          <stop offset="100%" stopColor="#8B5CF6" />
        </linearGradient>
      </defs>
      <rect x="2.5" y="2.5" width="27" height="27" rx="7" stroke="url(#trevoraPrismGrad)" strokeWidth="1.5" strokeOpacity="0.55" />
      <path
        d="M8.5 10.5H23.5M16 10.5V22.5"
        stroke="url(#trevoraPrismGrad)"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M11 16L16 22.5L21 16"
        stroke="#A78BFA"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeOpacity="0.7"
      />
    </svg>
  );
}
