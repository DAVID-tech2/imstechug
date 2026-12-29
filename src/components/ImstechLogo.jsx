import React from 'react';

export default function ImstechLogo({ light = true, size = 'md' }) {
  const heightClass = size === 'sm' ? 'h-8' : size === 'lg' ? 'h-12' : 'h-9';
  const padClass = light ? 'bg-white px-2.5 py-1 rounded-xl shadow-sm' : '';

  return (
    <span className={`inline-flex items-center select-none ${padClass}`}>
      <img
        src="/imstech-logo.jpg"
        alt="IMSTECH"
        className={`${heightClass} w-auto object-contain rounded-lg`}
      />
    </span>
  );
}
