import React from 'react';

interface ZradxLogoProps {
  className?: string;
}

export const ZradxLogo: React.FC<ZradxLogoProps> = ({ className = "w-full h-full" }) => {
  return (
    <svg 
      viewBox="0 0 100 100" 
      className={className}
      fill="none" 
      xmlns="http://www.w3.org/2000/svg"
      id="zradx-svg-logo"
    >
      <defs>
        <linearGradient id="logoPurpleGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#d946ef" />
          <stop offset="50%" stopColor="#a855f7" />
          <stop offset="100%" stopColor="#6366f1" />
        </linearGradient>
        <linearGradient id="logoSilverGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="100%" stopColor="#94a3b8" />
        </linearGradient>
      </defs>
      <g strokeLinecap="round" strokeLinejoin="round">
        {/* Stylized sharp Z segment */}
        <path 
          d="M18 32H54L26 68H62" 
          stroke="url(#logoPurpleGrad)" 
          strokeWidth="11" 
          strokeMiterlimit="10"
        />
        {/* Stylized sharp X segment */}
        <path 
          d="M48 32L78 68M78 32L48 68" 
          stroke="url(#logoSilverGrad)" 
          strokeWidth="11" 
          strokeMiterlimit="10"
        />
      </g>
    </svg>
  );
};
