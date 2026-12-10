import { motion } from 'motion/react';
import { BookOpenText, Notebook, SquaresFour } from '@phosphor-icons/react';
import type { UiStyle } from '../../types/prompt';

interface StyleSwitcherProps {
  value: UiStyle;
  onChange: (style: UiStyle) => void;
}

const OPTIONS: { id: UiStyle; label: string; icon: 'journal' | 'bento' | 'editorial' }[] = [
  { id: 'journal', label: 'Sổ tay', icon: 'journal' },
  { id: 'bento', label: 'Bento', icon: 'bento' },
  { id: 'editorial', label: 'Tạp chí', icon: 'editorial' },
];

export function StyleSwitcher({ value, onChange }: StyleSwitcherProps) {
  return (
    <div
      className="inline-flex items-center p-1 rounded-full bg-[#F2ECE7] border border-[#E7DDD5]"
      role="tablist"
      aria-label="Chọn phong cách giao diện"
    >
      {OPTIONS.map((opt) => {
        const active = value === opt.id;
        return (
          <button
            key={opt.id}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(opt.id)}
            className={`relative px-1.5 sm:px-3 py-1 rounded-full text-[11px] sm:text-xs font-medium inline-flex items-center gap-1 sm:gap-1.5 transition cursor-pointer ${
              active ? 'text-[#2B2523]' : 'text-[#7A6F68] hover:text-[#2B2523]'
            }`}
          >
            {active && (
              <motion.span
                layoutId="uiStylePill"
                transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                className="absolute inset-0 rounded-full bg-white shadow-[0_1px_4px_rgba(43,37,35,0.08)]"
              />
            )}
            <span className="relative z-10 flex items-center gap-1.5">
              {opt.icon === 'journal' && (
                <Notebook size={14} weight={active ? 'fill' : 'regular'} className={active ? 'text-[#E11D48]' : ''} />
              )}
              {opt.icon === 'bento' && (
                <SquaresFour size={14} weight={active ? 'fill' : 'regular'} className={active ? 'text-[#D97706]' : ''} />
              )}
              {opt.icon === 'editorial' && (
                <BookOpenText size={14} weight={active ? 'fill' : 'regular'} className={active ? 'text-[#C2410C]' : ''} />
              )}
              <span>{opt.label}</span>
            </span>
          </button>
        );
      })}
    </div>
  );
}
