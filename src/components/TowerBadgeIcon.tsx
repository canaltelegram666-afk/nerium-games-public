import React from 'react';
import type { TowerId } from '../types/game';

export const TowerBadgeIcon: React.FC<{ type: TowerId; className?: string }> = ({
  type,
  className = 'h-9 w-9',
}) => {
  if (type === 'elf') {
    return (
      <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
        <circle cx="24" cy="24" r="22" fill="#065f46" stroke="#34d399" strokeWidth="2.5" />
        <path d="M12 22 L24 6 L36 22 Z" fill="#10b981" stroke="#064e3b" strokeWidth="2" />
        <circle cx="24" cy="26" r="10" fill="#d97706" stroke="#78350f" strokeWidth="2" />
        <circle cx="20.5" cy="25" r="1.8" fill="#0f172a" />
        <circle cx="27.5" cy="25" r="1.8" fill="#0f172a" />
        <path d="M18 22 L22 23.5 M30 22 L26 23.5" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" />
        <path d="M35 15 Q41 24 35 33" fill="none" stroke="#fbbf24" strokeWidth="2.5" strokeLinecap="round" />
      </svg>
    );
  }
  if (type === 'dog') {
    return (
      <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
        <circle cx="24" cy="24" r="22" fill="#78350f" stroke="#fbbf24" strokeWidth="2.5" />
        <ellipse cx="13" cy="24" rx="4" ry="8" fill="#92400e" />
        <ellipse cx="35" cy="24" rx="4" ry="8" fill="#92400e" />
        <circle cx="24" cy="25" r="11" fill="#d97706" stroke="#451a03" strokeWidth="2" />
        <circle cx="20" cy="23" r="1.8" fill="#0f172a" />
        <circle cx="28" cy="23" r="1.8" fill="#0f172a" />
        <ellipse cx="24" cy="27" rx="3" ry="2" fill="#0f172a" />
        <rect x="17" y="34" width="14" height="4" rx="2" fill="#ef4444" />
      </svg>
    );
  }
  if (type === 'trap') {
    return (
      <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
        <circle cx="24" cy="24" r="22" fill="#881337" stroke="#fb7185" strokeWidth="2.5" />
        <rect x="12" y="14" width="24" height="20" rx="5" fill="#e11d48" stroke="#ffe4e6" strokeWidth="2" />
        <polygon points="24,16 26.5,21.5 32.5,22 28,26 29.5,32 24,29 18.5,32 20,26 15.5,22 21.5,21.5" fill="#fde047" />
      </svg>
    );
  }
  if (type === 'snowman') {
    return (
      <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
        <circle cx="24" cy="24" r="22" fill="#0c4a6e" stroke="#38bdf8" strokeWidth="2.5" />
        <circle cx="24" cy="31" r="9" fill="#f0f9ff" stroke="#0284c7" strokeWidth="1.8" />
        <circle cx="24" cy="20" r="7.5" fill="#f0f9ff" stroke="#0284c7" strokeWidth="1.8" />
        <path d="M16 16 L24 5 L32 16 Z" fill="#0ea5e9" />
        <circle cx="21.5" cy="19" r="1.4" fill="#0f172a" />
        <circle cx="26.5" cy="19" r="1.4" fill="#0f172a" />
        <polygon points="24,21 30,22 24,23" fill="#f97316" />
      </svg>
    );
  }
  if (type === 'bell') {
    return (
      <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
        <circle cx="24" cy="24" r="22" fill="#78350f" stroke="#fcd34d" strokeWidth="2.5" />
        <path d="M13 32 Q14 14 24 12 Q34 14 35 32 Z" fill="#f59e0b" stroke="#fef3c7" strokeWidth="2" />
        <circle cx="24" cy="34" r="3.5" fill="#fde047" />
        <circle cx="24" cy="11" r="3" fill="#ef4444" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
      <circle cx="24" cy="24" r="22" fill="#581c87" stroke="#c084fc" strokeWidth="2.5" />
      <polygon points="24,8 34,20 30,36 18,36 14,20" fill="#a855f7" stroke="#f3e8ff" strokeWidth="2" />
      <polygon points="24,14 26.5,20 32.5,20.5 28,24.5 29.5,30.5 24,27 18.5,30.5 20,24.5 15.5,20.5 21.5,20" fill="#fde047" />
    </svg>
  );
};
