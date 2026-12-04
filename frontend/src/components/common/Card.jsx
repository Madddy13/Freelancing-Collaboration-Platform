import React from 'react';

const PADDING_CLASSES = {
  '20px': 'p-5',
  '22px': 'p-[22px]',
  '24px': 'p-6',
  '60px': 'p-[60px]',
  '80px': 'p-20',
};

export default function Card({
  children,
  style,
  hover = true,
  glow = false,
  padding = '24px',
  className = '',
  onClick,
}) {
  const paddingClass = PADDING_CLASSES[padding] || '';
  const mergedStyle = !paddingClass || style ? { ...(!paddingClass ? { padding } : {}), ...style } : undefined;

  return (
    <div
      className={`bg-[#13141C] border rounded-[16px] relative transition-all duration-200 ease-[cubic-bezier(0.4,0,0.2,1)] ${
        glow
          ? 'border-[rgba(124,58,237,0.35)] shadow-[0_0_24px_rgba(124,58,237,0.1)]'
          : 'border-[#2D2D3F] shadow-[0_1px_3px_rgba(0,0,0,0.3)]'
      } ${onClick ? 'cursor-pointer' : 'cursor-default'} ${
        hover
          ? 'hover:-translate-y-0.5 hover:border-[rgba(124,58,237,0.4)] hover:shadow-[0_8px_32px_rgba(0,0,0,0.4),0_0_0_1px_rgba(124,58,237,0.15)]'
          : ''
      } ${paddingClass} ${className}`}
      style={mergedStyle}
      onClick={onClick}
    >
      {children}
    </div>
  );
}
