/**
 * ToyBoy — an original 2D cartoon mascot drawn with SVG and animated with CSS.
 * (A toy-style 2D illustration, not a real 3D model.)
 *
 * pose: idle | smile | walk | run | wave | drag | wipe | heart |
 *       think | point | jump | celebrate
 */
export default function ToyBoy({ pose = 'idle', size = 120, flip = false, className = '', variant = 'boy' }) {
  return (
    <div
      className={`toy toy--${pose} toy--${variant} ${className}`}
      style={{ '--toy-size': `${size}px`, transform: flip ? 'scaleX(-1)' : undefined }}
      aria-hidden="true"
    >
      <svg viewBox="0 0 140 200" focusable="false">
        <ellipse className="toy-shadow" cx="70" cy="190" rx="32" ry="6" />
        <g className="toy-all">
          <g className="leg leg-l">
            <rect x="52" y="138" width="14" height="38" rx="7" fill="#7d8be0" />
            <ellipse cx="60" cy="180" rx="13" ry="7" fill="#fff" stroke="#c9cdf5" strokeWidth="2" />
            <rect x="47" y="183" width="26" height="4" rx="2" fill="#ffb3c7" />
          </g>
          <g className="leg leg-r">
            <rect x="74" y="138" width="14" height="38" rx="7" fill="#7d8be0" />
            <ellipse cx="82" cy="180" rx="13" ry="7" fill="#fff" stroke="#c9cdf5" strokeWidth="2" />
            <rect x="69" y="183" width="26" height="4" rx="2" fill="#ffb3c7" />
          </g>
          <rect x="40" y="86" width="60" height="62" rx="24" fill="#c7b8ff" />
          <rect x="55" y="120" width="30" height="16" rx="8" fill="#d9ceff" />
          <path d="M52 88 q18 14 36 0" fill="none" stroke="#b3a1f5" strokeWidth="6" strokeLinecap="round" />
          <path d="M64 100 v10 M76 100 v10" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" />
          <g className="toy-head">
            {variant === 'girl' && <><ellipse cx="35" cy="79" rx="12" ry="28" fill="#624077"/><ellipse cx="105" cy="79" rx="12" ry="28" fill="#624077"/></>}
            <circle cx="36" cy="62" r="6" fill="#ffd9c2" />
            <circle cx="104" cy="62" r="6" fill="#ffd9c2" />
            <circle cx="70" cy="60" r="34" fill="#ffe3d0" />
            <path d="M35 58 C32 28 56 18 72 23 C92 20 108 34 105 58 C96 46 82 42 70 44 C58 42 44 46 35 58Z" fill="#5d4378" />
            {variant === 'girl' && <path d="M39 39 Q69 -1 103 39 Q81 25 70 31 Q52 25 39 39Z" fill="#624077"/>}
            <path d="M63 25 C60 12 76 9 81 21 C77 19 69 19 63 25Z" fill="#5d4378" />
            <circle cx="50" cy="72" r="6" fill="#ffb8c6" opacity="../.6" />
            <circle cx="90" cy="72" r="6" fill="#ffb8c6" opacity="../.6" />
            <g className="eye eye-l">
              <ellipse cx="56" cy="62" rx="7" ry="9" fill="#2b2a4a" />
              <circle cx="58.5" cy="58.5" r="3" fill="#fff" />
              <circle cx="54" cy="66" r="1.4" fill="#fff" />
            </g>
            <g className="eye eye-r">
              <ellipse cx="84" cy="62" rx="7" ry="9" fill="#2b2a4a" />
              <circle cx="86.5" cy="58.5" r="3" fill="#fff" />
              <circle cx="82" cy="66" r="1.4" fill="#fff" />
            </g>
            <path className="brow" d="M48 49 q8-5 14 0 M78 49 q8-5 14 0" fill="none" stroke="#5d4378" strokeWidth="2.5" strokeLinecap="round" />
            <path className="mouth-smile" d="M61 76 q9 10 18 0" fill="none" stroke="#2b2a4a" strokeWidth="2.6" strokeLinecap="round" />
            <ellipse className="mouth-effort" cx="70" cy="79" rx="5" ry="4" fill="#7a3b4f" />
          </g>
          <g className="arm arm-l">
            <rect x="35" y="94" width="13" height="46" rx="6.5" fill="#c7b8ff" />
            <circle cx="41.5" cy="142" r="7.5" fill="#ffd9c2" />
          </g>
          <g className="arm arm-r">
            <rect x="92" y="94" width="13" height="46" rx="6.5" fill="#c7b8ff" />
            <circle cx="98.5" cy="142" r="7.5" fill="#ffd9c2" />
          </g>
          <path className="heart-sign" d="M70 132 C56 122 58 110 70 115 C82 110 84 122 70 132Z" fill="#ff5a7a" />
        </g>
      </svg>
    </div>
  );
}
