// frontend/src/components/common/SweetCupWordmark.jsx
import React from 'react';

const PLUM = '#260C47';
const PINK = '#FA5A8C';

const SIZE_CONFIG = {
  hero: {
    theSize: 'clamp(1.18rem, 2.3vw, 1.72rem)',
    theMarginBottom: '-0.18em',
    theMarginLeft: '1.95em',
    sweetSize: 'clamp(3.15rem, 6.2vw, 4.65rem)',
    cupSize: 'clamp(1.95rem, 3.8vw, 2.85rem)',
    cupMarginTop: '-0.22em',
    cupMarginLeft: '0.45em',
    heartSize: '0.40em',
    taglineSize: 'clamp(0.88rem, 1.4vw, 1.08rem)',
    taglineGap: '7px',
    lineWidth: 'clamp(22px, 3vw, 36px)',
    taglineMarginTop: '6px'
  },
  navbar: {
    theSize: '0.68rem',
    theMarginBottom: '-0.22em',
    theMarginLeft: '1.9em',
    sweetSize: '1.46rem',
    cupSize: '0.94rem',
    cupMarginTop: '-0.22em',
    cupMarginLeft: '0.42em',
    heartSize: '0.42em',
    taglineSize: '0.62rem',
    taglineGap: '4px',
    lineWidth: '12px',
    taglineMarginTop: '2px'
  },
  footer: {
    theSize: '0.92rem',
    theMarginBottom: '-0.2em',
    theMarginLeft: '1.95em',
    sweetSize: '2.1rem',
    cupSize: '1.35rem',
    cupMarginTop: '-0.22em',
    cupMarginLeft: '0.45em',
    heartSize: '0.42em',
    taglineSize: '0.78rem',
    taglineGap: '6px',
    lineWidth: '20px',
    taglineMarginTop: '4px'
  }
};

function CupLetterP() {
  return (
    <svg
      viewBox="0 0 38 46"
      aria-hidden="true"
      style={{
        height: '0.93em',
        width: 'auto',
        display: 'inline-block',
        verticalAlign: '-0.23em',
        marginLeft: '0.02em',
        overflow: 'visible'
      }}
    >
      {/* Bold pink rounded lowercase 'p' with white heart cutout inside bowl */}
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        fill={PINK}
        d="M11 4 C14 3.5 16 4.8 16 7.2 C18.2 4.6 21.4 3.4 25.2 3.4 C32.6 3.4 37.5 8.8 37.5 16.5 C37.5 24.4 32.4 29.8 25.0 29.8 C21.5 29.8 18.6 28.6 16.4 26.5 L16.4 38.2 C16.4 41.2 14.5 43.2 11.2 43.8 C8.8 44.2 6.8 43.6 5.8 42.3 C8.2 41.4 9.2 39.8 9.2 37.2 L9.2 10.2 C9.2 7.2 8.2 5.4 6.4 4.8 C7.7 4.2 9.4 4.1 11 4 Z M24.2 10.8 C22.1 10.8 20.5 12.2 19.6 13.7 C18.7 12.2 17.1 10.8 15.0 10.8 C12.0 10.8 10.0 13.1 10.0 16.1 C10.0 20.4 15.4 23.8 19.6 26.6 C23.8 23.8 29.2 20.4 29.2 16.1 C29.2 13.1 27.2 10.8 24.2 10.8 Z"
      />
    </svg>
  );
}

function OutlineHeart({ size }) {
  return (
    <svg
      viewBox="0 0 32 30"
      aria-hidden="true"
      style={{
        width: size,
        height: size,
        position: 'absolute',
        top: '-0.34em',
        right: '-0.38em',
        transform: 'rotate(16deg)',
        pointerEvents: 'none'
      }}
    >
      <path
        d="M16 26.5 C16 26.5 4 18.5 4 10.2 C4 6.2 7.2 3.2 11 3.2 C13.4 3.2 15.2 4.5 16 6.2 C16.8 4.5 18.6 3.2 21 3.2 C24.8 3.2 28 6.2 28 10.2 C28 18.5 16 26.5 16 26.5 Z"
        fill="none"
        stroke={PINK}
        strokeWidth="3.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function SmallHeart({ size = '0.85em', color = PINK }) {
  return (
    <svg
      viewBox="0 0 24 22"
      aria-hidden="true"
      style={{
        width: size,
        height: size,
        flexShrink: 0,
        display: 'inline-block'
      }}
    >
      <path
        d="M12 20.5 C12 20.5 2 13.8 2 7.2 C2 4.1 4.5 1.8 7.4 1.8 C9.3 1.8 11 2.8 12 4.3 C13 2.8 14.7 1.8 16.6 1.8 C19.5 1.8 22 4.1 22 7.2 C22 13.8 12 20.5 12 20.5 Z"
        fill={color}
      />
    </svg>
  );
}

export function SweetCupWordmark({
  size = 'hero',
  showTagline = true,
  className = '',
  style = {}
}) {
  const cfg = SIZE_CONFIG[size] || SIZE_CONFIG.hero;

  return (
    <span
      className={`sweet-cup-wordmark ${className}`}
      style={{
        display: 'inline-flex',
        flexDirection: 'column',
        alignItems: 'center',
        lineHeight: 1,
        userSelect: 'none',
        ...style
      }}
    >
      {/* Top word: The */}
      <span
        style={{
          fontFamily: "'Playfair Display', Georgia, serif",
          fontWeight: 700,
          fontSize: cfg.theSize,
          color: PLUM,
          letterSpacing: '-0.02em',
          alignSelf: 'flex-start',
          marginLeft: cfg.theMarginLeft,
          marginBottom: cfg.theMarginBottom,
          position: 'relative',
          zIndex: 2
        }}
      >
        The
      </span>

      {/* Middle word: Sweet (curly serif, pink counter in 2nd 'e', pink heart above 't') */}
      <span
        style={{
          fontFamily: "'Berkshire Swash', 'Playfair Display', Georgia, serif",
          fontWeight: 400,
          fontSize: cfg.sweetSize,
          color: PLUM,
          letterSpacing: '-0.025em',
          lineHeight: 0.95,
          position: 'relative',
          display: 'inline-block',
          zIndex: 1
        }}
      >
        Swe
        <span style={{ position: 'relative', display: 'inline-block' }}>
          <span
            aria-hidden="true"
            style={{
              position: 'absolute',
              top: '0.38em',
              left: '0.11em',
              width: '0.28em',
              height: '0.17em',
              borderRadius: '50%',
              backgroundColor: PINK,
              zIndex: 0
            }}
          />
          <span style={{ position: 'relative', zIndex: 1 }}>e</span>
        </span>
        <span style={{ position: 'relative', display: 'inline-block' }}>
          t
          <OutlineHeart size={cfg.heartSize} />
        </span>
      </span>

      {/* Bottom word: cup (bold pink, heart cutout inside 'p') */}
      <span
        style={{
          fontFamily: "'Fredoka', 'Quicksand', sans-serif",
          fontWeight: 700,
          fontSize: cfg.cupSize,
          color: PINK,
          letterSpacing: '0.01em',
          lineHeight: 0.95,
          alignSelf: 'center',
          marginTop: cfg.cupMarginTop,
          marginLeft: cfg.cupMarginLeft,
          display: 'inline-flex',
          alignItems: 'baseline',
          position: 'relative',
          zIndex: 2
        }}
      >
        <span>cu</span>
        <CupLetterP />
      </span>

      {/* Tagline row: ♥ — Cute things, sweet feelings — ♥ */}
      {showTagline && (
        <span
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: cfg.taglineGap,
            marginTop: cfg.taglineMarginTop,
            color: PLUM,
            whiteSpace: 'nowrap'
          }}
        >
          <SmallHeart size={cfg.taglineSize} />
          <span
            aria-hidden="true"
            style={{
              width: cfg.lineWidth,
              height: '1.5px',
              backgroundColor: PLUM,
              opacity: 0.85,
              borderRadius: '2px'
            }}
          />
          <span
            style={{
              fontFamily: "'Dancing Script', 'Berkshire Swash', cursive",
              fontWeight: 700,
              fontSize: cfg.taglineSize,
              color: PLUM,
              letterSpacing: '0.01em'
            }}
          >
            Cute things, sweet feelings
          </span>
          <span
            aria-hidden="true"
            style={{
              width: cfg.lineWidth,
              height: '1.5px',
              backgroundColor: PLUM,
              opacity: 0.85,
              borderRadius: '2px'
            }}
          />
          <SmallHeart size={cfg.taglineSize} />
        </span>
      )}
    </span>
  );
}

export function SweetCupInline({ light = false, style = {} }) {
  const primaryColor = light ? '#FFFFFF' : PLUM;
  const accentColor = light ? '#FFE4EC' : PINK;

  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'baseline',
        gap: '0.2em',
        lineHeight: 1.05,
        verticalAlign: 'baseline',
        ...style
      }}
    >
      <span
        style={{
          fontFamily: "'Playfair Display', Georgia, serif",
          fontWeight: 700,
          fontSize: '0.88em',
          color: primaryColor
        }}
      >
        The
      </span>
      <span
        style={{
          fontFamily: "'Berkshire Swash', 'Playfair Display', Georgia, serif",
          fontWeight: 400,
          fontSize: '1.08em',
          color: primaryColor,
          letterSpacing: '-0.02em'
        }}
      >
        Swe
        <span style={{ position: 'relative', display: 'inline-block' }}>
          {!light && (
            <span
              aria-hidden="true"
              style={{
                position: 'absolute',
                top: '0.38em',
                left: '0.11em',
                width: '0.28em',
                height: '0.17em',
                borderRadius: '50%',
                backgroundColor: PINK,
                zIndex: 0
              }}
            />
          )}
          <span style={{ position: 'relative', zIndex: 1 }}>e</span>
        </span>
        t
      </span>
      <span
        style={{
          fontFamily: "'Fredoka', 'Quicksand', sans-serif",
          fontWeight: 700,
          fontSize: '1.02em',
          color: accentColor,
          display: 'inline-flex',
          alignItems: 'baseline',
          position: 'relative'
        }}
      >
        <span>cu</span>
        {light ? (
          <span>p</span>
        ) : (
          <CupLetterP />
        )}
        <SmallHeart
          size="0.48em"
          color={accentColor}
        />
      </span>
    </span>
  );
}

export default SweetCupWordmark;
