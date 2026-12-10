import React from 'react';

interface DottedTraceTextProps {
  text: string;
  color?: string;
  size?: 'sm' | 'md' | 'lg';
}

/**
 * Renders letters, numbers, syllables, and short words using ONLY crisp small dots
 * for preschool tracing practice on paper and interactive canvas.
 */
export const DottedTraceText: React.FC<DottedTraceTextProps> = ({
  text,
  color = '#64748b',
  size = 'md',
}) => {
  const clean = text.trim();
  const len = clean.length;

  // Dynamically size font & viewBox width so single letters and multi-letter words fit cleanly
  const viewWidth = Math.max(76, len * 26 + 18);
  const viewHeight = 56;
  const fontSize =
    size === 'lg'
      ? len <= 2
        ? 44
        : len <= 5
        ? 30
        : 22
      : size === 'sm'
      ? len <= 2
        ? 32
        : len <= 5
        ? 22
        : 16
      : len <= 2
      ? 38
      : len <= 5
      ? 26
      : 19;

  return (
    <svg
      viewBox={`0 0 ${viewWidth} ${viewHeight}`}
      className="w-full h-full max-h-full select-none overflow-visible"
      role="img"
      aria-label={`Tebalkan titik-titik ${clean}`}
    >
      <text
        x="50%"
        y="54%"
        textAnchor="middle"
        dominantBaseline="central"
        fill="none"
        stroke={color}
        strokeWidth={len > 5 ? 1.8 : 2.2}
        strokeDasharray="0.1 4.2"
        strokeLinecap="round"
        strokeLinejoin="round"
        fontFamily="Outfit, Plus Jakarta Sans, sans-serif"
        fontWeight="700"
        fontSize={fontSize}
        letterSpacing={len > 1 ? '2' : '0'}
      >
        {clean}
      </text>
    </svg>
  );
};
