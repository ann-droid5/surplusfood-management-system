export default function BiteBoxLogo({ size = 44, variant = 'light' }) {
  const isDarkBg = variant === 'dark';

  return (
    <span className={`bitebox-logo-mark ${isDarkBg ? 'is-dark-bg' : ''}`}>
      <svg
        width={size}
        height={size}
        viewBox="0 0 84 84"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        {/* Soft ground shadow */}
        <ellipse
          cx="45"
          cy="74"
          rx="23"
          ry="3.4"
          fill="#B87945"
          fillOpacity="0.32"
        />

        {/* Wiggle motion lines at top-left */}
        <path
          d="M14 25C15.5 17.5 21 12.5 28 11"
          stroke="#4B2E23"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        <path
          d="M19.5 27.5C20.8 21.8 24.8 18 30 16.8"
          stroke="#4B2E23"
          strokeWidth="2.2"
          strokeLinecap="round"
        />

        {/* Left 3/4 side gusset panel */}
        <path
          d="M27.5 25L19.5 63.5C19 66.5 21 69 24.5 69.2L33.5 70V25H27.5Z"
          fill="#B87945"
          stroke="#4B2E23"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
        {/* Side bag fold crease & bottom triangle */}
        <path
          d="M26.5 29L25.5 56.5"
          stroke="#6B422F"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
        <path
          d="M21 67.5L25.8 57.5L30.8 69"
          stroke="#4B2E23"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Front panel of takeaway paper bag */}
        <path
          d="M33.5 25H64.5L68 63.2C68.3 66.8 65.8 69.5 62.2 69.6L35.5 70C32.2 70 30.8 67.4 31.3 64L33.5 25Z"
          fill="#F2E5D5"
          stroke="#4B2E23"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />

        {/* Subtle cream inner highlight on front face */}
        <path
          d="M36 31H61.5L64.2 63.5C64.4 65.5 63 66.8 61 66.8H36.5"
          stroke="#FFF8EF"
          strokeWidth="2"
          strokeLinecap="round"
          strokeOpacity="0.85"
        />

        {/* Top folded bag lip */}
        <path
          d="M26.5 22.5C26.5 18.8 29.4 16.5 33.2 16.5H59.8C63.6 16.5 66 18.8 66 22.5L65.5 27.2C52 29.2 38.5 29.2 26.2 26.8L26.5 22.5Z"
          fill="#FFF8EF"
          stroke="#4B2E23"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
        <path
          d="M27.2 24.5C39 26.2 52 26.2 64.8 24.5"
          stroke="#B87945"
          strokeWidth="2.2"
          strokeLinecap="round"
        />

        {/* Cute eyes */}
        <circle cx="42" cy="41" r="3.4" fill="#4B2E23" />
        <circle cx="40.9" cy="39.8" r="1.15" fill="#FFF8EF" />
        <circle cx="57" cy="41" r="3.4" fill="#4B2E23" />
        <circle cx="55.9" cy="39.8" r="1.15" fill="#FFF8EF" />

        {/* Warm caramel cheeks */}
        <ellipse
          cx="37.5"
          cy="45.8"
          rx="2.9"
          ry="1.6"
          fill="#B87945"
          fillOpacity="0.55"
        />
        <ellipse
          cx="61.5"
          cy="45.8"
          rx="2.9"
          ry="1.6"
          fill="#B87945"
          fillOpacity="0.55"
        />

        {/* Happy smiling mouth */}
        <path
          d="M45.5 44.2C48.2 44.9 50.8 44.9 53.5 44.2C53.5 48.2 51.8 50.4 49.5 50.4C47.2 50.4 45.5 48.2 45.5 44.2Z"
          fill="#4B2E23"
        />
        <path
          d="M47 48.4C48.3 47 50.7 47 52 48.4C51.2 49.6 50.3 50.1 49.5 50.1C48.7 50.1 47.8 49.6 47 48.4Z"
          fill="#B87945"
        />

        {/* Crossed spoon & fork on bag front */}
        <g stroke="#4B2E23" strokeLinecap="round" strokeLinejoin="round">
          {/* Spoon (bottom-left to top-right) */}
          <line x1="43" y1="64" x2="53.8" y2="55.2" strokeWidth="2.1" />
          <ellipse
            cx="55.3"
            cy="53.9"
            rx="2.3"
            ry="3.1"
            transform="rotate(42 55.3 53.9)"
            fill="#4B2E23"
            strokeWidth="1.2"
          />
          {/* Fork (bottom-right to top-left) */}
          <line x1="56" y1="64" x2="45.8" y2="55.6" strokeWidth="2.1" />
          <path
            d="M42.6 52.8L45.3 55.1M44.1 51.5L46.4 53.5M41.3 54.3L43.7 56.3"
            strokeWidth="1.7"
          />
        </g>
      </svg>
    </span>
  );
}
