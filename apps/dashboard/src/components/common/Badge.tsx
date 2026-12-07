import React from 'react';

export interface BadgeProps {
  label: string;
  variant?: 'blue' | 'green' | 'orange' | 'purple' | 'gray' | 'red';
  className?: string;
}

const VARIANT_STYLES: Record<string, string> = {
  blue: 'bg-blue-500/10 text-blue-500 dark:text-blue-400 border-blue-500/20',
  green: 'bg-emerald-500/10 text-emerald-500 dark:text-emerald-400 border-emerald-500/20',
  orange: 'bg-amber-500/10 text-amber-500 dark:text-amber-400 border-amber-500/20',
  red: 'bg-rose-500/10 text-rose-500 dark:text-rose-400 border-rose-500/20',
  purple: 'bg-purple-500/10 text-purple-500 dark:text-purple-400 border-purple-500/20',
  gray: 'bg-slate-500/10 text-slate-500 dark:text-slate-400 border-slate-500/20',
};

export const Badge: React.FC<BadgeProps> = ({
  label,
  variant = 'blue',
  className = '',
}) => {
  const currentVariant = VARIANT_STYLES[variant] || VARIANT_STYLES.blue;

  return (
    <span
      title={label}
      className={`inline-flex items-center px-2.5 py-0.5 rounded-lg text-[11px] font-medium border whitespace-nowrap shrink-0 max-w-[180px] truncate ${currentVariant} ${className}`}
    >
      <span className="truncate">{label}</span>
    </span>
  );
};
