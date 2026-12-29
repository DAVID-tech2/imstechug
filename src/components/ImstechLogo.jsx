import React from 'react';

export default function ImstechLogo({ light = true, size = 'md' }) {
  const iconSize = size === 'sm' ? 'w-9 h-9' : size === 'lg' ? 'w-14 h-14' : 'w-11 h-11';
  const textSize = size === 'sm' ? 'text-base' : size === 'lg' ? 'text-2xl' : 'text-lg';

  return (
    <span className="inline-flex items-center gap-2.5 select-none">
      <img
        src="/imstech-logo.jpg"
        alt="IMSTECH"
        className={`${iconSize} rounded-xl object-cover border border-white/10 shadow-sm shrink-0`}
      />
      <span className={`${textSize} font-extrabold tracking-tight leading-none`}>
        <span className={light ? 'text-white' : 'text-[#040E33]'}>ims</span>
        <span className="text-[#00C2FF]">tech</span>
      </span>
    </span>
  );
}
