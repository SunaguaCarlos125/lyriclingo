interface MinuetLogoProps {
  className?: string;
}

export function MinuetLogo({ className = "h-9 w-9" }: MinuetLogoProps) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="Minuet logo"
      className={className}
    >
      <defs>
        <linearGradient
          id="minuet-emerald"
          x1="18"
          y1="8"
          x2="46"
          y2="56"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#6ee7b7" />
          <stop offset="50%" stopColor="#10b981" />
          <stop offset="100%" stopColor="#059669" />
        </linearGradient>
        <filter id="minuet-glow" x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow
            dx="0"
            dy="2"
            stdDeviation="2.5"
            floodColor="#10b981"
            floodOpacity="0.45"
          />
        </filter>
      </defs>
      <g fill="url(#minuet-emerald)" filter="url(#minuet-glow)">
        {/* Single bold, sculpted violin f-hole */}
        <path d="M41.2 13.0 C39.0 8.8, 33.6 9.2, 31.6 14.8 C29.8 19.6, 29.5 25.4, 29.1 30.6 L25.8 31.9 L29.0 33.1 C28.5 39.4, 27.6 45.6, 25.3 49.4 C24.2 51.2, 22.8 51.8, 21.6 51.0 C23.2 54.8, 28.8 54.8, 31.2 49.2 C33.2 44.6, 33.9 38.8, 34.5 33.2 L38.0 31.9 L34.7 30.7 C35.2 24.6, 35.7 19.0, 37.4 15.3 C38.4 13.3, 39.9 12.8, 41.2 13.0 Z" />
        {/* Upper eye */}
        <circle cx="41.8" cy="15.8" r="3.5" />
        {/* Lower eye */}
        <circle cx="21.4" cy="48.4" r="4.2" />
      </g>
    </svg>
  );
}
