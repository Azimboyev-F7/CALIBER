import React, { useId } from 'react';
import { motion } from 'motion/react';

interface TabsProps<T extends string> {
  items: Array<{ id: T; label: React.ReactNode }>;
  value: T;
  onChange: (id: T) => void;
  label: string;
}

/** View switcher with a marker that slides to the chosen view. */
export function Tabs<T extends string>({ items, value, onChange, label }: TabsProps<T>) {
  const markerId = useId();
  return (
    <div role="group" aria-label={label} className="flex gap-6 overflow-x-auto border-b border-[var(--c-line)]">
      {items.map((item) => {
        const active = item.id === value;
        return (
          <button
            key={item.id}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(item.id)}
            className={`relative shrink-0 pb-3 pt-1 text-[15px] font-medium cursor-pointer transition-colors flex items-center gap-2 ${
              active ? 'text-white' : 'text-slate-400 hover:text-white'
            }`}
          >
            {item.label}
            {active && (
              <motion.span
                layoutId={markerId}
                className="absolute inset-x-0 bottom-0 h-[3px] rounded-full bg-[var(--c-accent)]"
                transition={{ type: 'spring', stiffness: 520, damping: 42 }}
              />
            )}
          </button>
        );
      })}
    </div>
  );
}
