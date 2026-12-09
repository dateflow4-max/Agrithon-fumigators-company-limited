import React from 'react';

interface AgrithonLogoProps {
  size?: number;
  dark?: boolean;
}

export const AgrithonLogo: React.FC<AgrithonLogoProps> = ({ size = 34 }) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className="shrink-0"
    >
      {/* Big Bold Green 'A' Mark */}
      <path
        d="M20 3L36 37H27.8L24.5 29.4H15.5L12.2 37H4L20 3Z"
        fill="#16A34A"
      />
      <path
        d="M20 13.8L17.2 22.8H22.8L20 13.8Z"
        fill="#FFFFFF"
      />
    </svg>
  );
};
