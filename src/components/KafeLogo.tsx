import React from 'react';

export interface KafeLogoProps {
  variant?: 'horizontal' | 'full' | 'mark' | 'avatar';
  theme?: 'dark' | 'light';
  className?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
}

const MARK_SIZES = {
  sm: 32,
  md: 40,
  lg: 54,
  xl: 72,
};

export const KafeMark: React.FC<{
  size?: number;
  theme?: 'dark' | 'light';
  className?: string;
}> = ({ size = 40, theme = 'dark', className = '' }) => {
  const strokePrimary = theme === 'dark' ? '#DFA566' : '#2B1C13';
  const strokeLeaf = theme === 'dark' ? '#8CA46B' : '#4E6137';
  const accentFill = theme === 'dark' ? '#C98A4B' : '#9E4229';

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Aro fino sutil de enquadramento (remete à xícara vista de cima) */}
      <circle
        cx="32"
        cy="34"
        r="24"
        stroke={strokePrimary}
        strokeOpacity="0.22"
        strokeWidth="1.2"
        strokeDasharray="3 3"
      />

      {/* Contorno orgânico do grão 100% Arábica inclinado */}
      <path
        d="M23.5 50.5C15.8 46.2 13.6 35.8 18.4 26.2C23.2 16.6 33.4 12.1 40.9 16.4C48.4 20.7 50.3 31.4 45.4 41.0C40.5 50.6 31.2 54.8 23.5 50.5Z"
        stroke={strokePrimary}
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Fenda central em "S" que ascende em fio de vapor aromático */}
      <path
        d="M24.2 49.8C29.4 44.2 27.6 37.2 31.8 32.0C35.8 27.0 34.4 20.2 39.8 15.8C42.2 13.8 44.8 10.6 43.2 7.2"
        stroke={strokePrimary}
        strokeWidth="2.2"
        strokeLinecap="round"
      />

      {/* Folha botânica verde-oliva brotando do topo do grão (herança do logo original) */}
      <path
        d="M36.5 16.8C37.2 10.5 43.4 6.2 51.2 7.2C50.4 14.8 44.2 19.2 36.5 16.8Z"
        stroke={strokeLeaf}
        strokeWidth="2.1"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M37.5 16.2C41.2 13.5 45.2 10.8 49.2 8.4"
        stroke={strokeLeaf}
        strokeWidth="1.4"
        strokeLinecap="round"
      />

      {/* Fruto cereja / ponto focal dourado-terracota */}
      <circle cx="48.5" cy="19.5" r="2.3" fill={accentFill} />
    </svg>
  );
};

export const KafeLogo: React.FC<KafeLogoProps> = ({
  variant = 'horizontal',
  theme = 'dark',
  className = '',
  size = 'md',
}) => {
  const titleColor = theme === 'dark' ? 'text-[#F7F2E8]' : 'text-[#1E140E]';
  const accentColor = theme === 'dark' ? 'text-[#DFA566]' : 'text-[#9E4229]';
  const subtitleColor = theme === 'dark' ? 'text-[#C98A4B]/90' : 'text-[#4E6137]';

  if (variant === 'mark') {
    return <KafeMark size={MARK_SIZES[size]} theme={theme} className={className} />;
  }

  if (variant === 'avatar') {
    const dim = size === 'xl' ? 120 : size === 'lg' ? 88 : 64;
    return (
      <div
        className={`inline-flex flex-col items-center justify-center rounded-full border border-[#C98A4B]/45 bg-[#140D09] shadow-xl ${className}`}
        style={{ width: dim, height: dim }}
      >
        <KafeMark size={Math.round(dim * 0.56)} theme="dark" />
        <span className="font-serif text-xs font-semibold tracking-wide text-[#F7F2E8] -mt-1">
          Kaf<span className="text-[#DFA566]">é</span>
        </span>
      </div>
    );
  }

  if (variant === 'full') {
    return (
      <div className={`inline-flex flex-col items-center text-center ${className}`}>
        <KafeMark size={MARK_SIZES[size]} theme={theme} />
        <div className="mt-2 leading-none">
          <span
            className={`font-serif font-semibold tracking-tight ${titleColor} ${
              size === 'xl' ? 'text-5xl' : size === 'lg' ? 'text-4xl' : 'text-3xl'
            }`}
          >
            Kaf<span className={accentColor}>é</span>
          </span>
        </div>
        <span
          className={`mt-1.5 text-[10px] font-semibold uppercase tracking-[0.26em] ${subtitleColor}`}
        >
          Café Artesanal · Heliodora-MG
        </span>
      </div>
    );
  }

  // horizontal
  return (
    <div className={`inline-flex items-center gap-3 ${className}`}>
      <KafeMark size={MARK_SIZES[size]} theme={theme} />
      <div className="flex flex-col leading-none">
        <span
          className={`font-serif font-semibold tracking-tight ${titleColor} ${
            size === 'lg' ? 'text-3xl' : size === 'sm' ? 'text-xl' : 'text-2xl'
          }`}
        >
          Kaf<span className={accentColor}>é</span>
        </span>
        <span
          className={`mt-0.5 text-[9px] font-semibold uppercase tracking-[0.22em] ${subtitleColor}`}
        >
          Café Artesanal
        </span>
      </div>
    </div>
  );
};
