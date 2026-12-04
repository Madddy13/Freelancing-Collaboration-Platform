import React from 'react';

export default function Input({
  label,
  type = 'text',
  value,
  onChange,
  placeholder,
  required,
  icon,
  rightEl,
  error,
  style,
  className = '',
  rows,
  min,
  ...props
}) {
  const inputClassName = `w-full py-[11px] ${icon ? 'pl-[42px]' : 'pl-[14px]'} ${rightEl ? 'pr-[42px]' : 'pr-[14px]'} bg-[#0D0E15] border-[1.5px] ${error ? 'border-[#EF4444]' : 'border-[#2D2D3F]'} rounded-[10px] text-[#F9FAFB] text-[14px] font-sans outline-none focus:outline-none focus:ring-0 focus:border-[#7C3AED] focus:shadow-[0_0_0_3px_rgba(124,58,237,0.15)] transition-all duration-200 box-border ${rows ? 'resize-y' : 'resize-none'} ${className}`;

  const commonProps = {
    value,
    onChange,
    placeholder,
    required,
    className: inputClassName,
    style,
    min,
    ...props,
  };

  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label className="text-[12px] font-semibold text-[#9CA3AF] uppercase tracking-[0.5px]">
          {label}
        </label>
      )}
      <div className="relative flex items-center group">
        {icon && (
          <span className="absolute left-[14px] text-[#6B7280] group-focus-within:text-[#7C3AED] text-[16px] pointer-events-none transition-colors duration-200 leading-none">
            {icon}
          </span>
        )}
        {rows ? (
          <textarea type={type} rows={rows} {...commonProps} />
        ) : (
          <input type={type} {...commonProps} />
        )}
        {rightEl && (
          <div className="absolute right-[12px] text-[#6B7280]">{rightEl}</div>
        )}
      </div>
      {error && (
        <span className="text-[12px] text-[#EF4444]">{error}</span>
      )}
    </div>
  );
}

export function Select({ label, value, onChange, children, style, className = '' }) {
  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label className="text-[12px] font-semibold text-[#9CA3AF] uppercase tracking-[0.5px]">
          {label}
        </label>
      )}
      <select
        value={value}
        onChange={onChange}
        style={style}
        className={`w-full px-[14px] py-[11px] bg-[#0D0E15] border-[1.5px] border-[#2D2D3F] rounded-[10px] text-[#F9FAFB] text-[14px] font-sans outline-none focus:outline-none focus:ring-0 focus:border-[#7C3AED] focus:shadow-[0_0_0_3px_rgba(124,58,237,0.15)] transition-all duration-200 cursor-pointer ${className}`}
      >
        {children}
      </select>
    </div>
  );
}
