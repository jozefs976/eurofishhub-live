import React from 'react';

interface MoonSvgProps {
  phaseRatio: number; // 0 = new, 0.5 = full
  size?: number;
}

export const MoonSvg: React.FC<MoonSvgProps> = ({ phaseRatio, size = 44 }) => {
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

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      aria-hidden="true"
      className="shrink-0"
    >
      <circle cx={cx} cy={cy} r={r} fill="#1E2923" />
      <path d={path} fill="#F59E0B" />
      <circle cx={cx} cy={cy} r={r} fill="none" stroke="#DDE3DA" strokeWidth="1.5" />
    </svg>
  );
};
