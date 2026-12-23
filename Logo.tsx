import React from 'react';

interface LogoProps {
  size?: 'sm' | 'md' | 'lg';
  light?: boolean;
}

export const Logo: React.FC<LogoProps> = ({ size = 'md', light = false }) => {
  const iconDim = size === 'sm' ? 28 : size === 'lg' ? 42 : 34;
  const textClass = size === 'sm' ? 'text-lg' : size === 'lg' ? 'text-2xl' : 'text-xl';

  return (
    <span className="inline-flex items-center gap-2.5 select-none">
      <svg
        width={iconDim}
        height={iconDim}
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="shrink-0"
      >
        <defs>
          <linearGradient id="ub-grad" x1="0" y1="0" x2="40" y2="40" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#0E1733" />
            <stop offset="52%" stopColor="#2563EB" />
            <stop offset="100%" stopColor="#7C3AED" />
          </linearGradient>
        </defs>
        <rect width="40" height="40" rx="11" fill="url(#ub-grad)" />
        <path
          d="M8.5 26C11.2 16.5 28.8 16.5 31.5 26"
          stroke="white"
          strokeWidth="2.8"
          strokeLinecap="round"
        />
        <path
          d="M8.5 26.5H31.5"
          stroke="#BFDBFE"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        <circle cx="13" cy="14" r="2.4" fill="#60A5FA" />
        <circle cx="27" cy="14" r="2.4" fill="#DDD6FE" />
        <circle cx="20" cy="11.5" r="2.2" fill="white" />
      </svg>
      <span className={`font-display font-extrabold tracking-tight ${textClass} ${light ? 'text-white' : 'text-[#0E1733]'}`}>
        Uni<span className={light ? 'text-blue-400' : 'text-blue-600'}>Bridge</span>
      </span>
    </span>
  );
};
