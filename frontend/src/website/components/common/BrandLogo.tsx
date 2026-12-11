import React from 'react';

interface BrandLogoProps {
  theme?: 'dark' | 'light';
  size?: 'sm' | 'md';
}

export const BrandLogo: React.FC<BrandLogoProps> = ({ theme = 'light', size = 'md' }) => {
  const isDarkBg = theme === 'dark';

  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <img
        src="/images/zulu-icon.png"
        alt="Zulu Technologies"
        className={`${size === 'sm' ? 'h-8 w-8' : 'h-9 w-9'} object-contain shrink-0`}
      />
      <div className="flex flex-col leading-none">
        <span
          className={`${
            size === 'sm' ? 'text-lg' : 'text-[21px]'
          } font-bold tracking-[0.04em] leading-none transition-colors ${
            isDarkBg ? 'text-white' : 'text-zulu-navy'
          }`}
        >
          ZULU
        </span>
        <span
          className={`${
            size === 'sm' ? 'text-[8.5px]' : 'text-[9.5px]'
          } font-semibold tracking-[0.24em] leading-none mt-1 transition-colors ${
            isDarkBg ? 'text-gray-300' : 'text-zulu-body'
          }`}
        >
          TECHNOLOGIES
        </span>
      </div>
    </div>
  );
};
