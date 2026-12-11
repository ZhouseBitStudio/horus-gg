import { useEffect, useRef, useState } from 'react';
import { ArrowUpDown, Check, ChevronDown } from 'lucide-react';

export interface SortOption<T extends string = string> {
  value: T;
  label: string;
}

interface SortDropdownProps<T extends string = string> {
  value: T;
  options: SortOption<T>[];
  onChange: (value: T) => void;
  label?: string;
  accent?: string;
  ariaLabel?: string;
}

export function SortDropdown<T extends string = string>({
  value,
  options,
  onChange,
  label,
  accent = '#38bdf8',
  ariaLabel,
}: SortDropdownProps<T>) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const handlePointerDown = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  const activeOption = options.find((o) => o.value === value) || options[0];

  return (
    <div ref={rootRef} className="relative inline-block shrink-0">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={ariaLabel || label || 'Sort'}
        className="min-h-[40px] px-3.5 py-2 rounded-xl border flex items-center gap-2 text-xs font-bold cursor-pointer transition-colors"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: open ? accent : 'var(--border-strong)',
          color: 'var(--text-primary)',
        }}
      >
        <ArrowUpDown className="w-3.5 h-3.5 shrink-0" style={{ color: accent }} />
        {label && (
          <span className="font-semibold" style={{ color: 'var(--text-secondary)' }}>
            {label}
          </span>
        )}
        <span className="font-extrabold whitespace-nowrap">{activeOption?.label}</span>
        <ChevronDown
          className={`w-3.5 h-3.5 shrink-0 transition-transform duration-200 ${open ? 'rotate-180' : ''}`}
          style={{ color: 'var(--text-secondary)' }}
        />
      </button>

      {open && (
        <div
          role="listbox"
          className="absolute end-0 mt-2 min-w-[190px] rounded-xl border p-1.5 shadow-2xl z-50 animate-menu-enter"
          style={{
            backgroundColor: 'var(--bg-elevated)',
            borderColor: 'var(--border-strong)',
          }}
        >
          {options.map((opt) => {
            const isSelected = opt.value === value;
            return (
              <button
                key={opt.value}
                type="button"
                role="option"
                aria-selected={isSelected}
                onClick={() => {
                  onChange(opt.value);
                  setOpen(false);
                }}
                className="w-full px-3 py-2 rounded-lg text-start text-xs font-bold flex items-center justify-between gap-3 cursor-pointer transition-colors hover:bg-white/[0.06]"
                style={{
                  backgroundColor: isSelected ? 'var(--bg-muted)' : 'transparent',
                  color: isSelected ? accent : 'var(--text-primary)',
                }}
              >
                <span className="whitespace-nowrap">{opt.label}</span>
                {isSelected && <Check className="w-3.5 h-3.5 shrink-0" style={{ color: accent }} />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
