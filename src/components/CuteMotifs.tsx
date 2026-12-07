export function ScallopedWaveDivider({
  fill = '#FFF0F4',
  className = '',
}: {
  fill?: string;
  className?: string;
}) {
  return (
    <div className={`w-full overflow-hidden leading-none select-none ${className}`} aria-hidden="true">
      <svg
        viewBox="0 0 1200 32"
        preserveAspectRatio="none"
        className="w-full h-5 sm:h-7 block"
      >
        <path
          d="M0 32 L0 16 Q30 0 60 16 T120 16 T180 16 T240 16 T300 16 T360 16 T420 16 T480 16 T540 16 T600 16 T660 16 T720 16 T780 16 T840 16 T900 16 T960 16 T1020 16 T1080 16 T1140 16 T1200 16 L1200 32 Z"
          fill={fill}
        />
      </svg>
    </div>
  );
}

export function CuteRibbonBow({ className = 'w-8 h-6' }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 34" className={className} aria-hidden="true">
      <path
        d="M24 16 C15 6 4 6 5 16 C6 25 16 23 24 17 Z"
        fill="#F9B4C7"
        stroke="#D64572"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path
        d="M24 16 C33 6 44 6 43 16 C42 25 32 23 24 17 Z"
        fill="#F9B4C7"
        stroke="#D64572"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path
        d="M21 19 L14 31 L20 28 L23 20"
        fill="#FBD0DC"
        stroke="#D64572"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <path
        d="M27 19 L34 31 L28 28 L25 20"
        fill="#FBD0DC"
        stroke="#D64572"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <circle cx="24" cy="17" r="4.5" fill="#FFE680" stroke="#D64572" strokeWidth="2" />
    </svg>
  );
}

export function CuteSmilingDaisy({ className = 'w-8 h-8' }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
      <g fill="#FFFFFF" stroke="#E7A7BC" strokeWidth="1.5">
        <circle cx="20" cy="8" r="5.5" />
        <circle cx="30" cy="13" r="5.5" />
        <circle cx="31" cy="24" r="5.5" />
        <circle cx="22" cy="31" r="5.5" />
        <circle cx="11" cy="26" r="5.5" />
        <circle cx="10" cy="14" r="5.5" />
      </g>
      <circle cx="20" cy="20" r="8.5" fill="#FFE07D" stroke="#D98A1A" strokeWidth="1.5" />
      <circle cx="17.2" cy="18.8" r="1.1" fill="#3E2733" />
      <circle cx="22.8" cy="18.8" r="1.1" fill="#3E2733" />
      <path
        d="M17.5 22 Q20 24.5 22.5 22"
        fill="none"
        stroke="#3E2733"
        strokeWidth="1.3"
        strokeLinecap="round"
      />
      <circle cx="15.5" cy="21" r="1.2" fill="#F48FB1" opacity="0.7" />
      <circle cx="24.5" cy="21" r="1.2" fill="#F48FB1" opacity="0.7" />
    </svg>
  );
}

export function CuteCategoryCharm({
  categorySlug,
}: {
  categorySlug: 'fragrance' | 'pets' | 'beaded' | 'jewellery' | 'all';
}) {
  switch (categorySlug) {
    case 'fragrance':
      return (
        <svg viewBox="0 0 36 36" className="w-8 h-8 shrink-0" aria-hidden="true">
          <rect x="14" y="4" width="8" height="5" rx="2" fill="#F9B4C7" stroke="#D64572" strokeWidth="1.6" />
          <rect x="9" y="11" width="18" height="20" rx="7" fill="#FFE59D" stroke="#D98A1A" strokeWidth="1.6" />
          <rect x="12" y="16" width="12" height="10" rx="3" fill="#FFFFFF" stroke="#F4C5D4" strokeWidth="1.2" />
          <circle cx="18" cy="21" r="2" fill="#D64572" />
        </svg>
      );
    case 'pets':
      return (
        <svg viewBox="0 0 36 36" className="w-8 h-8 shrink-0" aria-hidden="true">
          <ellipse cx="18" cy="23" rx="7.5" ry="6" fill="#F9B4C7" stroke="#D64572" strokeWidth="1.6" />
          <circle cx="10" cy="15" r="3" fill="#FFE59D" stroke="#D98A1A" strokeWidth="1.5" />
          <circle cx="15.5" cy="11" r="3" fill="#FFE59D" stroke="#D98A1A" strokeWidth="1.5" />
          <circle cx="21.5" cy="11" r="3" fill="#FFE59D" stroke="#D98A1A" strokeWidth="1.5" />
          <circle cx="26.5" cy="15" r="3" fill="#FFE59D" stroke="#D98A1A" strokeWidth="1.5" />
        </svg>
      );
    case 'beaded':
      return (
        <svg viewBox="0 0 36 36" className="w-8 h-8 shrink-0" aria-hidden="true">
          <circle cx="18" cy="18" r="11" fill="none" stroke="#D64572" strokeWidth="1.5" strokeDasharray="3 2" />
          <circle cx="18" cy="7" r="4" fill="#FFE07D" stroke="#D98A1A" strokeWidth="1.4" />
          <circle cx="28" cy="14" r="3.8" fill="#F9B4C7" stroke="#D64572" strokeWidth="1.4" />
          <circle cx="25" cy="26" r="4" fill="#B5E3CE" stroke="#479C77" strokeWidth="1.4" />
          <circle cx="11" cy="26" r="4" fill="#C9E4F8" stroke="#5389B5" strokeWidth="1.4" />
          <circle cx="8" cy="14" r="3.8" fill="#FFFFFF" stroke="#D64572" strokeWidth="1.4" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 36 36" className="w-8 h-8 shrink-0" aria-hidden="true">
          <path
            d="M18 30 C9 23 6 14 11 10 C14.5 7.5 18 11 18 13 C18 11 21.5 7.5 25 10 C30 14 27 23 18 30 Z"
            fill="#EED9FF"
            stroke="#8B5CB5"
            strokeWidth="1.7"
          />
          <circle cx="27" cy="9" r="2.2" fill="#FFE07D" stroke="#D98A1A" strokeWidth="1.2" />
        </svg>
      );
  }
}
