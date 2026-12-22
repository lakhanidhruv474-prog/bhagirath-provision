import React from 'react';

const PALETTES = {
  atta: { bg: '#FEF3C7', primary: '#B45309', accent: '#F59E0B' },
  dal: { bg: '#FFEDD5', primary: '#C2410C', accent: '#FACC15' },
  rice: { bg: '#ECFCCB', primary: '#3F6212', accent: '#84CC16' },
  spices: { bg: '#FEE2E2', primary: '#B91C1C', accent: '#F97316' },
  whole_spices: { bg: '#FEF2F2', primary: '#991B1B', accent: '#EA580C' },
  masala: { bg: '#FFEDD5', primary: '#9A3412', accent: '#EA580C' },
  kitchen_masala: { bg: '#FEF3C7', primary: '#B45309', accent: '#DC2626' },
  tea: { bg: '#DCFCE7', primary: '#15803D', accent: '#78350F' },
  dairy: { bg: '#E0F2FE', primary: '#0369A1', accent: '#FDE047' },
  snacks: { bg: '#FCE7F3', primary: '#9D174D', accent: '#F59E0B' },
  dryfruits: { bg: '#F3E8FF', primary: '#6B21A8', accent: '#D97706' },
  home: { bg: '#E0E7FF', primary: '#3730A3', accent: '#10B981' },
  daily: { bg: '#DCFCE7', primary: '#14532D', accent: '#F59E0B' },
  jaggery: { bg: '#FEF3C7', primary: '#92400E', accent: '#D97706' },
  ghee: { bg: '#FFFBEB', primary: '#D97706', accent: '#F59E0B' },
  toothpaste: { bg: '#E0F2FE', primary: '#0284C7', accent: '#10B981' },
  soap_powder_liquid: { bg: '#E0E7FF', primary: '#3730A3', accent: '#10B981' },
  bath_shampoo: { bg: '#ECFDF5', primary: '#047857', accent: '#38BDF8' },
  popular: { bg: '#FEF3C7', primary: '#B45309', accent: '#F59E0B' },
};

export function ProductIllustration({ type = 'atta' }) {
  const palette = PALETTES[type] || PALETTES.atta;

  if (type === 'ghee') {
    return (
      <svg width="96" height="96" viewBox="0 0 96 96" fill="none" aria-hidden="true">
        <circle cx="48" cy="48" r="42" fill={palette.bg} />
        <rect x="33" y="28" width="30" height="46" rx="8" fill={palette.accent} stroke={palette.primary} strokeWidth="3" />
        <rect x="40" y="18" width="16" height="10" rx="3" fill={palette.primary} />
        <path d="M48 38C48 38 39 49 39 55C39 60 43 64 48 64C53 64 57 60 57 55C57 49 48 38 48 38Z" fill="#FFFBEB" />
      </svg>
    );
  }

  if (type === 'spices' || type === 'whole_spices' || type === 'masala' || type === 'kitchen_masala') {
    return (
      <svg width="96" height="96" viewBox="0 0 96 96" fill="none" aria-hidden="true">
        <circle cx="48" cy="48" r="42" fill={palette.bg} />
        <path d="M24 52H72C72 64 62 72 48 72C34 72 24 64 24 52Z" fill={palette.primary} />
        <path d="M32 52C36 40 44 34 48 34C52 34 60 40 64 52H32Z" fill={palette.accent} />
        <circle cx="44" cy="44" r="2.5" fill="#FEF3C7" />
        <circle cx="52" cy="46" r="2.5" fill="#FEF3C7" />
        <circle cx="48" cy="39" r="2" fill="#FEF3C7" />
      </svg>
    );
  }

  if (type === 'tea' || type === 'dairy') {
    return (
      <svg width="96" height="96" viewBox="0 0 96 96" fill="none" aria-hidden="true">
        <circle cx="48" cy="48" r="42" fill={palette.bg} />
        <rect x="28" y="34" width="36" height="34" rx="10" fill="#FFFFFF" stroke={palette.primary} strokeWidth="3" />
        <path d="M64 42H69C72.5 42 75 44.5 75 48C75 51.5 72.5 54 69 54H64" stroke={palette.primary} strokeWidth="3" />
        <path d="M38 24C38 20 42 20 42 24M48 22C48 18 52 18 52 22" stroke={palette.accent} strokeWidth="3" strokeLinecap="round" />
        <rect x="34" y="44" width="24" height="10" rx="4" fill={palette.accent} opacity="0.8" />
      </svg>
    );
  }

  if (type === 'snacks' || type === 'dryfruits') {
    return (
      <svg width="96" height="96" viewBox="0 0 96 96" fill="none" aria-hidden="true">
        <circle cx="48" cy="48" r="42" fill={palette.bg} />
        <circle cx="48" cy="50" r="22" fill={palette.accent} stroke={palette.primary} strokeWidth="3" />
        <circle cx="40" cy="45" r="3" fill={palette.primary} />
        <circle cx="54" cy="44" r="2.5" fill={palette.primary} />
        <circle cx="46" cy="56" r="3" fill={palette.primary} />
        <circle cx="56" cy="54" r="2.5" fill={palette.primary} />
      </svg>
    );
  }

  if (type === 'home' || type === 'toothpaste' || type === 'soap_powder_liquid' || type === 'bath_shampoo') {
    return (
      <svg width="96" height="96" viewBox="0 0 96 96" fill="none" aria-hidden="true">
        <circle cx="48" cy="48" r="42" fill={palette.bg} />
        <rect x="34" y="30" width="28" height="42" rx="7" fill="#FFFFFF" stroke={palette.primary} strokeWidth="3" />
        <path d="M44 22H52V30H44V22Z" fill={palette.primary} />
        <circle cx="48" cy="51" r="9" fill={palette.accent} opacity="0.85" />
        <path d="M68 28L70 33L75 35L70 37L68 42L66 37L61 35L66 33L68 28Z" fill={palette.accent} />
      </svg>
    );
  }

  return (
    <svg width="96" height="96" viewBox="0 0 96 96" fill="none" aria-hidden="true">
      <circle cx="48" cy="48" r="42" fill={palette.bg} />
      <path
        d="M32 30H64L69 68C69 72 65 75 61 75H35C31 75 27 72 27 68L32 30Z"
        fill="#FFFFFF"
        stroke={palette.primary}
        strokeWidth="3"
      />
      <path d="M36 22L48 28L60 22" stroke={palette.primary} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="48" cy="52" r="10" fill={palette.accent} opacity="0.85" />
      <path d="M48 45V59M43 49L48 53L53 49" stroke={palette.primary} strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  );
}
