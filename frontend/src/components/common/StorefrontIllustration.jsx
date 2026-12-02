// frontend/src/components/common/StorefrontIllustration.jsx
import React from 'react';

const PLUM = '#260C47';
const PINK = '#FA5A8C';

function SvgCupWordmark({ centerX, topY, scale = 1 }) {
  return (
    <g transform={`translate(${centerX}, ${topY}) scale(${scale})`}>
      {/* "The" */}
      <text
        x="-8"
        y="12"
        textAnchor="middle"
        fill={PLUM}
        fontFamily="'Playfair Display', Georgia, serif"
        fontWeight="700"
        fontSize="13.5"
        letterSpacing="-0.3"
      >
        The
      </text>

      {/* Pink fill inside second 'e' of Sweet */}
      <ellipse cx="21" cy="25.8" rx="4.4" ry="2.8" fill={PINK} />

      {/* "Sweet" */}
      <text
        x="0"
        y="37"
        textAnchor="middle"
        fill={PLUM}
        fontFamily="'Berkshire Swash', 'Playfair Display', Georgia, serif"
        fontWeight="400"
        fontSize="31"
        letterSpacing="-0.7"
      >
        Sweet
      </text>

      {/* Tilted pink outline heart above 't' */}
      <g transform="translate(38, 1) rotate(15)">
        <path
          d="M7 12.2 C7 12.2 1.2 8.2 1.2 4.3 C1.2 2.3 2.8 0.9 4.6 0.9 C5.7 0.9 6.6 1.5 7 2.4 C7.4 1.5 8.3 0.9 9.4 0.9 C11.2 0.9 12.8 2.3 12.8 4.3 C12.8 8.2 7 12.2 7 12.2 Z"
          fill="none"
          stroke={PINK}
          strokeWidth="1.7"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>

      {/* "cu" */}
      <text
        x="3.5"
        y="53.5"
        textAnchor="end"
        fill={PINK}
        fontFamily="'Fredoka', 'Quicksand', sans-serif"
        fontWeight="700"
        fontSize="20.5"
        letterSpacing="0.2"
      >
        cu
      </text>

      {/* Bold pink 'p' with white heart cutout */}
      <g transform="translate(4.5, 40.1) scale(0.45)">
        <path
          fillRule="evenodd"
          clipRule="evenodd"
          fill={PINK}
          d="M11 4 C14 3.5 16 4.8 16 7.2 C18.2 4.6 21.4 3.4 25.2 3.4 C32.6 3.4 37.5 8.8 37.5 16.5 C37.5 24.4 32.4 29.8 25.0 29.8 C21.5 29.8 18.6 28.6 16.4 26.5 L16.4 38.2 C16.4 41.2 14.5 43.2 11.2 43.8 C8.8 44.2 6.8 43.6 5.8 42.3 C8.2 41.4 9.2 39.8 9.2 37.2 L9.2 10.2 C9.2 7.2 8.2 5.4 6.4 4.8 C7.7 4.2 9.4 4.1 11 4 Z M24.2 10.8 C22.1 10.8 20.5 12.2 19.6 13.7 C18.7 12.2 17.1 10.8 15.0 10.8 C12.0 10.8 10.0 13.1 10.0 16.1 C10.0 20.4 15.4 23.8 19.6 26.6 C23.8 23.8 29.2 20.4 29.2 16.1 C29.2 13.1 27.2 10.8 24.2 10.8 Z"
        />
      </g>

      {/* Tagline row: ♥ — Cute things, sweet feelings — ♥ */}
      <g transform="translate(0, 67)">
        <path
          transform="translate(-59, -5.5) scale(0.32)"
          d="M12 20.5 C12 20.5 2 13.8 2 7.2 C2 4.1 4.5 1.8 7.4 1.8 C9.3 1.8 11 2.8 12 4.3 C13 2.8 14.7 1.8 16.6 1.8 C19.5 1.8 22 4.1 22 7.2 C22 13.8 12 20.5 12 20.5 Z"
          fill={PINK}
        />
        <line x1="-50" y1="-2" x2="-40" y2="-2" stroke={PLUM} strokeWidth="0.9" strokeLinecap="round" opacity="0.85" />
        <text
          x="0"
          y="0.5"
          textAnchor="middle"
          fill={PLUM}
          fontFamily="'Dancing Script', 'Berkshire Swash', cursive"
          fontWeight="700"
          fontSize="8.8"
          letterSpacing="0.1"
        >
          Cute things, sweet feelings
        </text>
        <line x1="40" y1="-2" x2="50" y2="-2" stroke={PLUM} strokeWidth="0.9" strokeLinecap="round" opacity="0.85" />
        <path
          transform="translate(51.5, -5.5) scale(0.32)"
          d="M12 20.5 C12 20.5 2 13.8 2 7.2 C2 4.1 4.5 1.8 7.4 1.8 C9.3 1.8 11 2.8 12 4.3 C13 2.8 14.7 1.8 16.6 1.8 C19.5 1.8 22 4.1 22 7.2 C22 13.8 12 20.5 12 20.5 Z"
          fill={PINK}
        />
      </g>
    </g>
  );
}

export default function StorefrontIllustration() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 500 400"
      role="img"
      aria-label="The Sweet Cup Boutique Storefront"
      style={{
        width: '100%',
        maxWidth: '680px',
        maxHeight: 'calc(100vh - 140px)',
        height: 'auto',
        display: 'block',
        borderRadius: 'var(--radius-xl)'
      }}
    >
      <defs>
        <linearGradient id="tscBgPastel" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FFF0F5" />
          <stop offset="100%" stopColor="#FFE4E1" />
        </linearGradient>
        <filter id="tscSoftShadow" x="-10%" y="-10%" width="120%" height="120%">
          <feDropShadow dx="0" dy="8" stdDeviation="12" floodColor="#FF4081" floodOpacity="0.12" />
        </filter>
        <clipPath id="tscRightOpenClip">
          <rect x="294" y="150" width="120" height="194" rx="12" />
        </clipPath>
      </defs>

      {/* Background Pastel Card */}
      <rect x="20" y="20" width="460" height="360" rx="30" fill="url(#tscBgPastel)" />

      {/* Boutique Storefront Wall */}
      <rect x="70" y="110" width="360" height="240" rx="16" fill="#FFFFFF" filter="url(#tscSoftShadow)" />

      {/* Awning (Striped Roof) */}
      <g>
        <path d="M50 110 L450 110 L430 70 L70 70 Z" fill="#FFB6C1" />
        <polygon points="100,70 125,70 115,110 85,110" fill="#FFFFFF" />
        <polygon points="160,70 185,70 180,110 150,110" fill="#FFFFFF" />
        <polygon points="220,70 245,70 245,110 215,110" fill="#FFFFFF" />
        <polygon points="280,70 305,70 310,110 280,110" fill="#FFFFFF" />
        <polygon points="340,70 365,70 375,110 345,110" fill="#FFFFFF" />
        <path
          d="M50 110 Q65 125 80 110 Q95 125 110 110 Q125 125 140 110 Q155 125 170 110 Q185 125 200 110 Q215 125 230 110 Q245 125 260 110 Q275 125 290 110 Q305 125 320 110 Q335 125 350 110 Q365 125 380 110 Q395 125 410 110 Q425 125 440 110 L450 110"
          fill="#FF8DA1"
          stroke="#FF6B8B"
          strokeWidth="2"
        />
      </g>

      {/* Store Header Signboard: Crisp Vector Wordmark */}
      <rect x="172" y="18" width="156" height="86" rx="14" fill="#FFFFFF" stroke="#FF8DA1" strokeWidth="3" filter="url(#tscSoftShadow)" />
      <SvgCupWordmark centerX={250} topY={24} scale={1.06} />

      {/* Left Side Box: Crisp Mascot + Vector Wordmark */}
      <rect x="78" y="190" width="204" height="110" rx="14" fill="#FFFFFF" stroke="#FFB6C1" strokeWidth="2.5" />
      <image
        x="84"
        y="201"
        width="84"
        height="84"
        preserveAspectRatio="xMidYMid meet"
        href="/cup-mascot.png"
      />
      <SvgCupWordmark centerX={222} topY={214} scale={0.86} />

      {/* Right Side Box: OPEN Poster */}
      <rect x="292" y="148" width="124" height="198" rx="14" fill="#FFF5F7" stroke="#FFB6C1" strokeWidth="3" />
      <image
        x="294"
        y="150"
        width="120"
        height="194"
        preserveAspectRatio="xMidYMid meet"
        clipPath="url(#tscRightOpenClip)"
        href="/open-poster.jpg"
      />

      {/* Sparkles & Stars */}
      <path d="M60 85 L62 90 L67 92 L62 94 L60 99 L58 94 L53 92 L58 90 Z" fill="#FFD700" />
      <path d="M430 140 L432 144 L436 145 L432 147 L430 151 L428 147 L424 145 L428 144 Z" fill="#FFD700" />
      <path d="M250 135 L251 138 L254 139 L251 140 L250 143 L249 140 L246 139 L249 138 Z" fill="#FF80AB" />
    </svg>
  );
}
