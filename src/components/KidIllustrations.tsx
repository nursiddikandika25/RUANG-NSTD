import React from 'react';
import { IllustrationId } from '../types/curriculum';

interface KidIllustrationProps {
  id: IllustrationId;
  className?: string;
  colorOverride?: string;
}

export const KidIllustration: React.FC<KidIllustrationProps> = ({
  id,
  className = 'w-12 h-12',
  colorOverride,
}) => {
  switch (id) {
    case 'apel':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          <path d="M32 16C25 14 14 17 14 31C14 45 23 55 32 54C41 55 50 45 50 31C50 17 39 14 32 16Z" fill={colorOverride || '#EF4444'} stroke="#7F1D1D" strokeWidth="2.5" />
          <path d="M32 16C32 10 35 7 38 6" stroke="#78350F" strokeWidth="3" strokeLinecap="round" />
          <path d="M33 12C39 8 46 10 47 15C41 17 36 16 33 12Z" fill="#22C55E" stroke="#14532D" strokeWidth="2" />
          <ellipse cx="23" cy="26" rx="3" ry="6" transform="rotate(-18 23 26)" fill="#FCA5A5" opacity="0.7" />
        </svg>
      );

    case 'ikan':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          <path d="M46 32L58 20V44L46 32Z" fill="#F97316" stroke="#7C2D12" strokeWidth="2.5" strokeLinejoin="round" />
          <ellipse cx="29" cy="32" rx="20" ry="13" fill={colorOverride || '#0EA5E9'} stroke="#0C4A6E" strokeWidth="2.5" />
          <path d="M26 19L33 11L36 20" fill="#FACC15" stroke="#713F12" strokeWidth="2" strokeLinejoin="round" />
          <circle cx="19" cy="29" r="3.5" fill="#FFFFFF" stroke="#0C4A6E" strokeWidth="2" />
          <circle cx="18.5" cy="29" r="1.5" fill="#0F172A" />
          <path d="M13 35C16 37 20 37 22 35" stroke="#0C4A6E" strokeWidth="2" strokeLinecap="round" />
          <path d="M30 25C33 29 33 35 30 39" stroke="#BAE6FD" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );

    case 'ular':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          <path
            d="M14 46C14 38 22 36 28 38C35 40 42 36 42 29C42 22 33 20 26 22C20 24 18 18 24 14C30 10 42 12 46 18"
            stroke="#16A34A"
            strokeWidth="10"
            strokeLinecap="round"
          />
          <circle cx="48" cy="19" r="8" fill="#22C55E" stroke="#14532D" strokeWidth="2.5" />
          <circle cx="50" cy="17" r="2" fill="#0F172A" />
          <path d="M56 21L62 20M59 20.5L62 23" stroke="#EF4444" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );

    case 'ember':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          <path d="M18 22C18 12 46 12 46 22" stroke="#475569" strokeWidth="3" strokeLinecap="round" />
          <path d="M15 22H49L44 54H20L15 22Z" fill={colorOverride || '#3B82F6'} stroke="#1E3A8A" strokeWidth="2.5" strokeLinejoin="round" />
          <ellipse cx="32" cy="22" rx="17" ry="4" fill="#93C5FD" stroke="#1E3A8A" strokeWidth="2.5" />
          <path d="M22 35H42" stroke="#DBEAFE" strokeWidth="3" strokeLinecap="round" />
        </svg>
      );

    case 'obat':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          <rect x="20" y="10" width="24" height="9" rx="3" fill="#F59E0B" stroke="#78350F" strokeWidth="2.5" />
          <rect x="16" y="19" width="32" height="35" rx="6" fill="#FFFFFF" stroke="#0F172A" strokeWidth="2.5" />
          <rect x="20" y="27" width="24" height="19" rx="3" fill="#ECFEFF" />
          <path d="M32 30V43M25.5 36.5H38.5" stroke="#EF4444" strokeWidth="4" strokeLinecap="round" />
        </svg>
      );

    case 'bola':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          <circle cx="32" cy="32" r="22" fill="#FFFFFF" stroke="#0F172A" strokeWidth="2.5" />
          <path d="M32 10V54M10 32H54" stroke="#CBD5E1" strokeWidth="2" />
          <polygon points="32,22 41,29 37,40 27,40 23,29" fill="#0F172A" />
          <path d="M22 14L27 22M42 14L37 22M12 30L23 29M52 30L41 29M22 50L27 40M42 50L37 40" stroke="#0F172A" strokeWidth="2.5" />
        </svg>
      );

    case 'buku':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          <path d="M12 16C12 13 15 11 19 11H50V49H19C15 49 12 47 12 44V16Z" fill="#3B82F6" stroke="#1E3A8A" strokeWidth="2.5" />
          <path d="M14 44C14 41.5 16.5 40 19 40H50V51H19C15.5 51 14 48.5 14 44Z" fill="#F8FAFC" stroke="#1E3A8A" strokeWidth="2.5" />
          <rect x="23" y="18" width="18" height="12" rx="2" fill="#FDE047" stroke="#854D0E" strokeWidth="2" />
        </svg>
      );

    case 'mata':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          <path d="M8 32C15 19 23 15 32 15C41 15 49 19 56 32C49 45 41 49 32 49C23 49 15 45 8 32Z" fill="#FFFFFF" stroke="#0F172A" strokeWidth="2.5" />
          <circle cx="32" cy="32" r="10" fill="#0EA5E9" stroke="#0C4A6E" strokeWidth="2" />
          <circle cx="32" cy="32" r="5" fill="#0F172A" />
          <circle cx="35" cy="29" r="2.2" fill="#FFFFFF" />
        </svg>
      );

    case 'kuda':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          <path d="M18 52V38C18 28 24 20 30 16L27 10L34 13L38 9L39 16C45 18 50 24 50 30C50 34 45 36 40 35C36 34 34 38 34 44V52H18Z" fill="#D97706" stroke="#78350F" strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M26 16C20 20 15 26 14 33" stroke="#78350F" strokeWidth="4" strokeLinecap="round" />
          <circle cx="38" cy="22" r="2" fill="#0F172A" />
          <circle cx="46" cy="29" r="1.5" fill="#78350F" />
        </svg>
      );

    case 'roti':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          <path d="M16 26C12 22 14 14 23 14H41C50 14 52 22 48 26V48C48 51 45 52 42 52H22C19 52 16 51 16 48V26Z" fill="#FDE68A" stroke="#92400E" strokeWidth="2.5" />
          <path d="M15 24C12 20 15 14 23 14H41C49 14 52 20 49 24" stroke="#B45309" strokeWidth="4" strokeLinecap="round" />
          <rect x="24" y="29" width="16" height="12" rx="3" fill="#FCA5A5" opacity="0.7" />
        </svg>
      );

    case 'balon':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          <ellipse cx="32" cy="25" rx="16" ry="19" fill={colorOverride || '#EC4899'} stroke="#831843" strokeWidth="2.5" />
          <polygon points="32,44 28,49 36,49" fill={colorOverride || '#EC4899'} stroke="#831843" strokeWidth="2" />
          <path d="M32 49C32 54 27 56 30 60" stroke="#475569" strokeWidth="2" strokeLinecap="round" />
          <ellipse cx="25" cy="18" rx="3" ry="6" transform="rotate(-20 25 18)" fill="#FBCFE8" opacity="0.8" />
        </svg>
      );

    case 'rumah':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          <polygon points="32,10 8,30 56,30" fill="#EF4444" stroke="#7F1D1D" strokeWidth="2.5" strokeLinejoin="round" />
          <rect x="14" y="30" width="36" height="24" fill="#FEF3C7" stroke="#78350F" strokeWidth="2.5" />
          <rect x="27" y="38" width="10" height="16" fill="#92400E" stroke="#451A03" strokeWidth="2" />
          <rect x="18" y="35" width="6" height="6" fill="#38BDF8" stroke="#0C4A6E" strokeWidth="1.5" />
          <rect x="40" y="35" width="6" height="6" fill="#38BDF8" stroke="#0C4A6E" strokeWidth="1.5" />
        </svg>
      );

    case 'mobil':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          <path d="M12 34L18 20H44L52 34H12Z" fill="#60A5FA" stroke="#1E3A8A" strokeWidth="2.5" strokeLinejoin="round" />
          <rect x="8" y="32" width="48" height="13" rx="5" fill={colorOverride || '#F97316'} stroke="#7C2D12" strokeWidth="2.5" />
          <circle cx="19" cy="46" r="6" fill="#1E293B" stroke="#0F172A" strokeWidth="2" />
          <circle cx="19" cy="46" r="2.5" fill="#E2E8F0" />
          <circle cx="45" cy="46" r="6" fill="#1E293B" stroke="#0F172A" strokeWidth="2" />
          <circle cx="45" cy="46" r="2.5" fill="#E2E8F0" />
        </svg>
      );

    case 'kasur':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          <path d="M10 22V50M54 30V50" stroke="#78350F" strokeWidth="3.5" strokeLinecap="round" />
          <rect x="10" y="32" width="44" height="12" rx="3" fill="#A78BFA" stroke="#4C1D95" strokeWidth="2.5" />
          <rect x="14" y="25" width="14" height="7" rx="3" fill="#FFFFFF" stroke="#4C1D95" strokeWidth="2" />
        </svg>
      );

    case 'bintang':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          <polygon
            points="32,8 39,23 56,25 43,36 47,53 32,45 17,53 21,36 8,25 25,23"
            fill={colorOverride || '#FACC15'}
            stroke="#854D0E"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
        </svg>
      );

    case 'bunga':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          <path d="M32 34V56" stroke="#16A34A" strokeWidth="3.5" strokeLinecap="round" />
          <circle cx="32" cy="16" r="7" fill="#F472B6" stroke="#831843" strokeWidth="2" />
          <circle cx="43" cy="24" r="7" fill="#F472B6" stroke="#831843" strokeWidth="2" />
          <circle cx="39" cy="36" r="7" fill="#F472B6" stroke="#831843" strokeWidth="2" />
          <circle cx="25" cy="36" r="7" fill="#F472B6" stroke="#831843" strokeWidth="2" />
          <circle cx="21" cy="24" r="7" fill="#F472B6" stroke="#831843" strokeWidth="2" />
          <circle cx="32" cy="27" r="7" fill="#FACC15" stroke="#854D0E" strokeWidth="2" />
        </svg>
      );

    case 'kupu':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          <ellipse cx="21" cy="24" rx="12" ry="10" fill="#38BDF8" stroke="#0C4A6E" strokeWidth="2.5" />
          <ellipse cx="43" cy="24" rx="12" ry="10" fill="#38BDF8" stroke="#0C4A6E" strokeWidth="2.5" />
          <ellipse cx="22" cy="40" rx="9" ry="8" fill="#A855F7" stroke="#581C87" strokeWidth="2.5" />
          <ellipse cx="42" cy="40" rx="9" ry="8" fill="#A855F7" stroke="#581C87" strokeWidth="2.5" />
          <rect x="29" y="18" width="6" height="28" rx="3" fill="#0F172A" />
          <path d="M30 18L25 11M34 18L39 11" stroke="#0F172A" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );

    case 'bebek':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          <path d="M14 38C14 30 22 28 28 30C30 22 33 14 41 14C47 14 50 18 49 24C49 28 45 30 46 36C47 45 40 50 28 50C18 50 14 45 14 38Z" fill="#FACC15" stroke="#854D0E" strokeWidth="2.5" />
          <path d="M49 21L57 22L50 26" fill="#F97316" stroke="#7C2D12" strokeWidth="2" strokeLinejoin="round" />
          <circle cx="42" cy="20" r="2" fill="#0F172A" />
        </svg>
      );

    case 'roket':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          <path d="M32 8C42 18 44 34 40 44H24C20 34 22 18 32 8Z" fill="#F8FAFC" stroke="#0F172A" strokeWidth="2.5" />
          <path d="M32 8C37 13 39 19 40 22H24C25 19 27 13 32 8Z" fill="#EF4444" stroke="#0F172A" strokeWidth="2" />
          <circle cx="32" cy="30" r="5" fill="#38BDF8" stroke="#0C4A6E" strokeWidth="2" />
          <path d="M23 36L14 45L24 44M41 36L50 45L40 44" fill="#EF4444" stroke="#7F1D1D" strokeWidth="2" strokeLinejoin="round" />
          <path d="M28 45L32 56L36 45" fill="#FACC15" stroke="#EA580C" strokeWidth="2" />
        </svg>
      );

    case 'permen':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          <polygon points="10,24 22,32 10,40" fill="#FB7185" stroke="#881337" strokeWidth="2.5" strokeLinejoin="round" />
          <polygon points="54,24 42,32 54,40" fill="#FB7185" stroke="#881337" strokeWidth="2.5" strokeLinejoin="round" />
          <circle cx="32" cy="32" r="13" fill="#F43F5E" stroke="#881337" strokeWidth="2.5" />
          <path d="M25 25L39 39M25 39L39 25" stroke="#FFE4E6" strokeWidth="3" strokeLinecap="round" />
        </svg>
      );

    case 'lingkaran':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          <circle cx="32" cy="32" r="22" fill={colorOverride || '#38BDF8'} stroke="#0F172A" strokeWidth="3" />
        </svg>
      );

    case 'segitiga':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          <polygon points="32,10 54,52 10,52" fill={colorOverride || '#FACC15'} stroke="#0F172A" strokeWidth="3" strokeLinejoin="round" />
        </svg>
      );

    case 'persegi':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          <rect x="12" y="12" width="40" height="40" rx="4" fill={colorOverride || '#4ADE80'} stroke="#0F172A" strokeWidth="3" />
        </svg>
      );

    case 'hati':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          <path d="M32 53C32 53 10 39 10 23C10 15 16 10 23 10C27.5 10 30.5 12.5 32 15.5C33.5 12.5 36.5 10 41 10C48 10 54 15 54 23C54 39 32 53 32 53Z" fill={colorOverride || '#FB7185'} stroke="#881337" strokeWidth="2.5" />
        </svg>
      );

    case 'jam':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          <circle cx="32" cy="32" r="22" fill="#FFFFFF" stroke="#0EA5E9" strokeWidth="4" />
          <circle cx="32" cy="32" r="2.5" fill="#0F172A" />
          <path d="M32 18V32L42 32" stroke="#0F172A" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );

    case 'koin':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          <circle cx="32" cy="32" r="21" fill="#FACC15" stroke="#854D0E" strokeWidth="2.5" />
          <circle cx="32" cy="32" r="15" fill="#FEF08A" stroke="#CA8A04" strokeWidth="2" />
          <text x="32" y="37" textAnchor="middle" fill="#854D0E" fontSize="14" fontWeight="800" fontFamily="Outfit, sans-serif">
            Rp
          </text>
        </svg>
      );

    case 'kucing':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          <polygon points="16,24 14,10 26,18" fill="#FB923C" stroke="#7C2D12" strokeWidth="2.5" strokeLinejoin="round" />
          <polygon points="48,24 50,10 38,18" fill="#FB923C" stroke="#7C2D12" strokeWidth="2.5" strokeLinejoin="round" />
          <circle cx="32" cy="34" r="18" fill="#FDBA74" stroke="#7C2D12" strokeWidth="2.5" />
          <circle cx="25" cy="31" r="2.5" fill="#0F172A" />
          <circle cx="39" cy="31" r="2.5" fill="#0F172A" />
          <polygon points="32,35 29,39 35,39" fill="#F43F5E" />
          <path d="M10 34H19M10 39H19M45 34H54M45 39H54" stroke="#7C2D12" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );

    case 'pensil':
    default:
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          <path d="M44 10L54 20L24 50L12 52L14 40L44 10Z" fill="#FACC15" stroke="#0F172A" strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M40 14L50 24" stroke="#FB7185" strokeWidth="4" />
          <path d="M12 52L17 47" stroke="#0F172A" strokeWidth="3" strokeLinecap="round" />
        </svg>
      );
  }
};

export const ItemRepeatGrid: React.FC<{
  illustration: IllustrationId;
  count: number;
  sizeClass?: string;
}> = ({ illustration, count, sizeClass = 'w-8 h-8' }) => {
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {Array.from({ length: count }).map((_, idx) => (
        <KidIllustration key={idx} id={illustration} className={sizeClass} />
      ))}
    </div>
  );
};
