import React from 'react';

export default function ImstechLogo({ light = true, size = 'md' }) {
  const iconSize = size === 'sm' ? 'w-8 h-8' : size === 'lg' ? 'w-11 h-11' : 'w-9 h-9';
  const textSize = size === 'sm' ? 'text-lg' : size === 'lg' ? 'text-2xl' : 'text-xl';

  return (
    <span className="inline-flex items-center gap-2.5 select-none">
      <svg
        viewBox="0 0 40 40"
        fill="none"
        className={`${iconSize} shrink-0`}
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="imstechGrad" x1="0" y1="0" x2="40" y2="40" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#00D2FF" />
            <stop offset="55%" stopColor="#0066FF" />
            <stop offset="100%" stopColor="#0038C2" />
          </linearGradient>
        </defs>
        <rect x="2" y="2" width="36" height="36" rx="10" fill="url(#imstechGrad)" />
        <path
          d="M10.5 28V13.5L20 22L29.5 13.5V28"
          stroke="#FFFFFF"
          strokeWidth="3.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <span
        className={`${textSize} font-extrabold tracking-tight leading-none ${
          light ? 'text-white' : 'text-[#040E33]'
        }`}
      >
        IMSTECH
      </span>
    </span>
  );
}
