import React from 'react';

const colorMap = {
  purple: 'bg-[rgba(124,58,237,0.15)] text-[#A855F7] border-[rgba(124,58,237,0.3)]',
  blue:   'bg-[rgba(59,130,246,0.12)] text-[#60A5FA] border-[rgba(59,130,246,0.3)]',
  green:  'bg-[rgba(16,185,129,0.12)] text-[#34D399] border-[rgba(16,185,129,0.3)]',
  yellow: 'bg-[rgba(245,158,11,0.12)] text-[#FBBF24] border-[rgba(245,158,11,0.3)]',
  red:    'bg-[rgba(239,68,68,0.12)] text-[#F87171] border-[rgba(239,68,68,0.3)]',
  gray:   'bg-[rgba(107,114,128,0.15)] text-[#9CA3AF] border-[rgba(107,114,128,0.3)]',
  teal:   'bg-[rgba(20,184,166,0.12)] text-[#2DD4BF] border-[rgba(20,184,166,0.3)]',
};

export default function Badge({ children, color = 'purple', className = '', style }) {
  const colorClasses = colorMap[color] || colorMap.purple;
  const hasCustomFontSize = /\btext-(xs|sm|base|lg|xl|\[)/.test(className);
  return (
    <span
      className={`inline-flex items-center gap-1 px-2.5 py-[3px] rounded-full ${hasCustomFontSize ? '' : 'text-[11px]'} font-bold tracking-[0.3px] border whitespace-nowrap ${colorClasses} ${className}`}
      style={style}
    >
      {children}
    </span>
  );
}
