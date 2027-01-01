interface MinuetLogoProps {
  className?: string;
}

function ViolinFHolePath() {
  return (
    <g>
      {/* Classic violin f-hole: upper eye, graceful tapered S-stem, waist nicks, lower eye */}
      <path d="M24.8 14.2 C23.2 11.4, 19.6 11.8, 18.7 15.2 C17.7 18.9, 18.1 24.5, 17.5 31.2 L15.4 31.7 L17.3 32.8 C16.7 39.2, 16.0 44.6, 14.1 48.0 C12.9 50.1, 10.7 50.3, 9.8 48.7 C8.9 47.1, 9.7 45.0, 11.4 44.7 C12.7 44.5, 13.7 45.5, 13.6 46.8 C13.5 47.5, 13.0 48.0, 12.4 48.1 C13.4 48.2, 14.4 47.4, 14.8 46.1 C15.7 43.3, 15.8 38.2, 16.2 32.4 L19.6 31.5 L18.6 30.8 C19.1 24.2, 19.1 18.6, 20.3 15.6 C21.0 13.9, 22.6 13.6, 23.5 14.6 C22.8 14.7, 22.3 15.3, 22.4 16.1 C22.5 17.0, 23.4 17.6, 24.3 17.3 C25.3 17.0, 25.6 15.4, 24.8 14.2 Z" />
      {/* Upper eye */}
      <circle cx="24.0" cy="15.8" r="2.1" />
      {/* Lower eye */}
      <circle cx="11.4" cy="47.2" r="2.9" />
    </g>
  );
}

export function MinuetLogo({ className = "h-10 w-10" }: MinuetLogoProps) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="Minuet logo"
      className={className}
    >
      <defs>
        <linearGradient id="minuet-f-grad" x1="10" y1="10" x2="54" y2="54" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#34d399" />
          <stop offset="100%" stopColor="#10b981" />
        </linearGradient>
      </defs>
      <g fill="url(#minuet-f-grad)">
        {/* Left f-hole */}
        <ViolinFHolePath />
        {/* Right f-hole (exact horizontal mirror) */}
        <g transform="translate(64 0) scale(-1 1)">
          <ViolinFHolePath />
        </g>
      </g>
    </svg>
  );
}
