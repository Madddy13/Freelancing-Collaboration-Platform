import React from 'react';

const variants = {
  primary:
    'bg-[linear-gradient(135deg,#7C3AED,#6366F1)] text-[#F9FAFB] border-0 shadow-[0_4px_14px_rgba(124,58,237,0.35)] hover:enabled:bg-[linear-gradient(135deg,#6D28D9,#4F46E5)] hover:enabled:-translate-y-px hover:enabled:shadow-[0_8px_24px_rgba(124,58,237,0.5)]',
  secondary:
    'bg-[rgba(124,58,237,0.12)] text-[#A855F7] border border-[rgba(124,58,237,0.3)] hover:enabled:-translate-y-px hover:enabled:border-[#7C3AED]',
  ghost:
    'bg-transparent text-[#9CA3AF] border border-[#2D2D3F] hover:enabled:-translate-y-px hover:enabled:border-[#7C3AED]',
  danger:
    'bg-[rgba(239,68,68,0.12)] text-[#EF4444] border border-[rgba(239,68,68,0.25)] hover:enabled:-translate-y-px hover:enabled:border-[#7C3AED]',
  success:
    'bg-[rgba(16,185,129,0.12)] text-[#10B981] border border-[rgba(16,185,129,0.25)] hover:enabled:-translate-y-px hover:enabled:border-[#7C3AED]',
};

const sizeClasses = {
  sm: 'text-[12px] px-[14px] py-[7px]',
  md: 'text-[14px] px-5 py-2.5',
  lg: 'text-[16px] px-7 py-[14px]',
};

export default function Button({
  children,
  variant = 'primary',
  size = 'md',
  disabled = false,
  fullWidth = false,
  onClick,
  type = 'button',
  style,
  className = '',
  ...props
}) {
  return (
    <button
      type={type}
      disabled={disabled}
      onClick={onClick}
      style={style}
      className={`inline-flex items-center justify-center gap-2 font-sans font-semibold rounded-[10px] cursor-pointer disabled:cursor-not-allowed disabled:opacity-50 transition-all duration-200 ease-[cubic-bezier(0.4,0,0.2,1)] whitespace-nowrap ${fullWidth ? 'w-full' : 'w-auto'} ${sizeClasses[size] || sizeClasses.md} ${variants[variant] || variants.primary} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
