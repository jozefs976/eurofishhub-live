import React, { useId } from 'react';

interface MoonSvgProps {
  phaseRatio: number; // 0 = new, 0.5 = full
  size?: number;
}

export const MoonSvg: React.FC<MoonSvgProps> = ({ phaseRatio, size = 44 }) => {
  const uid = useId().replace(/:/g, '');
  const r = 18;
  const cx = 24;
  const cy = 24;
  const angle = phaseRatio * 2 * Math.PI;
  const rx = Math.abs(Math.cos(angle)) * r;
  const isWaxing = phaseRatio <= 0.5;
  const sweepTerminator = phaseRatio <= 0.25 || phaseRatio >= 0.75 ? 0 : 1;

  // Build lit path accurately for waxing vs waning
  const path = isWaxing
    ? `M ${cx} ${cy - r} A ${r} ${r} 0 0 1 ${cx} ${cy + r} A ${rx} ${r} 0 0 ${sweepTerminator} ${cx} ${cy - r} Z`
    : `M ${cx} ${cy - r} A ${r} ${r} 0 0 0 ${cx} ${cy + r} A ${rx} ${r} 0 0 ${sweepTerminator === 0 ? 1 : 0} ${cx} ${cy - r} Z`;

  const darkGradId = `moon-dark-${uid}`;
  const litGradId = `moon-lit-${uid}`;
  const clipId = `moon-clip-${uid}`;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      aria-hidden="true"
      className="shrink-0"
    >
      <defs>
        <radialGradient id={darkGradId} cx="35%" cy="30%" r="75%">
          <stop offset="0%" stopColor="#2B3D34" />
          <stop offset="100%" stopColor="#141E19" />
        </radialGradient>
        <radialGradient id={litGradId} cx="38%" cy="32%" r="72%">
          <stop offset="0%" stopColor="#FEF3C7" />
          <stop offset="55%" stopColor="#FBBF24" />
          <stop offset="100%" stopColor="#D97706" />
        </radialGradient>
        <clipPath id={clipId}>
          <circle cx={cx} cy={cy} r={r} />
        </clipPath>
      </defs>

      {/* Subtle outer ring */}
      <circle cx={cx} cy={cy} r={r + 2} fill="#134E3A" fillOpacity="0.06" />

      <g clipPath={`url(#${clipId})`}>
        {/* Dark earthshine hemisphere */}
        <circle cx={cx} cy={cy} r={r} fill={`url(#${darkGradId})`} />
        {/* Illuminated lunar phase */}
        <path d={path} fill={`url(#${litGradId})`} />
        {/* Subtle lunar maria texture */}
        <circle cx="19" cy="19" r="3.4" fill="#141E19" fillOpacity="0.1" />
        <circle cx="29" cy="26" r="4.2" fill="#141E19" fillOpacity="0.08" />
        <circle cx="23" cy="31" r="2.2" fill="#141E19" fillOpacity="0.09" />
      </g>

      <circle cx={cx} cy={cy} r={r} fill="none" stroke="#CBD5CD" strokeWidth="1.25" />
    </svg>
  );
};

