import React from 'react';

const WIDTH_CLASSES = {
  '100%': 'w-full',
  '65%':  'w-[65%]',
  '60%':  'w-[60%]',
  '55%':  'w-[55%]',
  '50%':  'w-1/2',
  '40%':  'w-[40%]',
  '35%':  'w-[35%]',
  '25%':  'w-1/4',
  '120px':'w-[120px]',
  '100px':'w-[100px]',
  '90px': 'w-[90px]',
  '80px': 'w-20',
  '48px': 'w-12',
  '44px': 'w-11',
};

const HEIGHT_CLASSES = {
  '90px': 'h-[90px]',
  '48px': 'h-12',
  '44px': 'h-11',
  '32px': 'h-8',
  '28px': 'h-7',
  '22px': 'h-[22px]',
  '16px': 'h-4',
  '14px': 'h-3.5',
  '13px': 'h-[13px]',
  '12px': 'h-3',
  '11px': 'h-[11px]',
};

const RADIUS_CLASSES = {
  '8px':  'rounded-[8px]',
  '20px': 'rounded-[20px]',
  '50%':  'rounded-full',
};

export function SkeletonBlock({ width = '100%', height = '16px', radius = '8px', className = '', style }) {
  const wClass = WIDTH_CLASSES[width] || '';
  const hClass = HEIGHT_CLASSES[height] || '';
  const rClass = RADIUS_CLASSES[radius] || '';
  const fallbackStyle =
    !wClass || !hClass || !rClass || style
      ? {
          ...(!wClass ? { width } : {}),
          ...(!hClass ? { height } : {}),
          ...(!rClass ? { borderRadius: radius } : {}),
          ...style,
        }
      : undefined;

  return (
    <div
      className={`bg-[linear-gradient(90deg,#f1f5f9_25%,#e2e8f0_50%,#f1f5f9_75%)] bg-[length:600px_100%] animate-[shimmer_1.4s_ease-in-out_infinite] ${wClass} ${hClass} ${rClass} ${className}`}
      style={fallbackStyle}
    />
  );
}

export function SkeletonText({ lines = 3, lastWidth = '60%' }) {
  return (
    <div className="flex flex-col gap-2.5">
      {Array.from({ length: lines }).map((_, i) => (
        <SkeletonBlock
          key={i}
          height="14px"
          width={i === lines - 1 ? lastWidth : '100%'}
        />
      ))}
    </div>
  );
}

export function SkeletonAvatar({ size = 48 }) {
  return (
    <SkeletonBlock
      width={`${size}px`}
      height={`${size}px`}
      radius="50%"
      className="shrink-0"
    />
  );
}

export function SkeletonCard() {
  return (
    <div className="bg-white rounded-[14px] p-5 shadow-[0_1px_3px_rgba(0,0,0,0.06)] flex flex-col gap-3.5">
      <div className="flex items-center gap-3">
        <SkeletonAvatar size={44} />
        <div className="flex-1 flex flex-col gap-2">
          <SkeletonBlock height="16px" width="55%" />
          <SkeletonBlock height="12px" width="35%" />
        </div>
      </div>
      <SkeletonText lines={3} />
      <div className="flex gap-2 mt-1">
        <SkeletonBlock height="32px" width="100px" radius="20px" />
        <SkeletonBlock height="32px" width="80px" radius="20px" />
      </div>
    </div>
  );
}

export function SkeletonStats() {
  return (
    <div className="grid grid-cols-[repeat(auto-fill,minmax(200px,1fr))] gap-4">
      {[1,2,3,4].map(i => (
        <div
          key={i}
          className="bg-white rounded-[14px] p-5 shadow-[0_1px_3px_rgba(0,0,0,0.06)] flex flex-col gap-2.5"
        >
          <SkeletonBlock height="13px" width="50%" />
          <SkeletonBlock height="32px" width="40%" />
          <SkeletonBlock height="11px" width="65%" />
        </div>
      ))}
    </div>
  );
}

export function SkeletonProfile() {
  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center gap-5">
        <SkeletonAvatar size={90} />
        <div className="flex-1 flex flex-col gap-2.5">
          <SkeletonBlock height="22px" width="40%" />
          <SkeletonBlock height="14px" width="25%" />
          <SkeletonBlock height="28px" width="120px" radius="20px" />
        </div>
      </div>
      <SkeletonText lines={4} />
    </div>
  );
}