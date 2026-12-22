import { useEffect, useId, useRef, useState } from 'react';
import { Check, ChevronDown } from 'lucide-react';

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
  accent = 'var(--amber-text)',
  ariaLabel,
}: SortDropdownProps<T>) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const listboxId = useId();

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

  // Lock background scroll while the mobile sheet is open.
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open]);

  const activeOption = options.find((o) => o.value === value) || options[0];
  const pick = (v: T) => {
    onChange(v);
    setOpen(false);
  };

  return (
    <div ref={rootRef} className="relative inline-block shrink-0">
      {/* Mobile: compact pill */}
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-label={`${ariaLabel || label || 'Sort by'}: ${activeOption?.label || ''}`}
        aria-controls={`${listboxId}-mobile`}
        className="sm:hidden min-h-11 ps-3 pe-2.5 rounded-full border flex items-center gap-1 text-[11.5px] font-semibold cursor-pointer transition-colors max-w-[168px]"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: open ? `${accent}66` : 'var(--border-subtle)',
          color: 'var(--text-primary)',
        }}
      >
        <span className="truncate">{activeOption?.label}</span>
        <ChevronDown
          className={`w-3 h-3 shrink-0 transition-transform duration-150 ${open ? 'rotate-180' : ''}`}
          style={{ color: 'var(--text-secondary)' }}
        />
      </button>

      {/* Desktop: dropdown trigger */}
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={`${ariaLabel || label || 'Sort by'}: ${activeOption?.label || ''}`}
        aria-controls={`${listboxId}-desktop`}
        className="hidden sm:flex min-h-11 px-3 rounded-md border items-center gap-2 text-[13px] cursor-pointer transition-colors hover:bg-white/[0.03]"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: open ? 'var(--border-strong)' : 'var(--border-subtle)',
          color: 'var(--text-primary)',
        }}
      >
        {label && (
          <span className="font-normal" style={{ color: 'var(--text-secondary)' }}>
            {label}
          </span>
        )}
        <span className="font-semibold whitespace-nowrap">{activeOption?.label}</span>
        <ChevronDown
          className={`w-3.5 h-3.5 shrink-0 transition-transform duration-150 ${open ? 'rotate-180' : ''}`}
          style={{ color: 'var(--text-secondary)' }}
        />
      </button>

      {/* Desktop dropdown panel */}
      {open && (
        <div
          id={`${listboxId}-desktop`}
          role="listbox"
          className="hidden sm:block absolute end-0 mt-1.5 min-w-[180px] rounded-md border p-1 shadow-xl z-50"
          style={{
            backgroundColor: 'var(--bg-elevated)',
            borderColor: 'var(--border-subtle)',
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
                onClick={() => pick(opt.value)}
                className="w-full min-h-11 px-2.5 py-2 rounded text-start text-[13px] flex items-center justify-between gap-3 cursor-pointer transition-colors hover:bg-white/[0.05]"
                style={{
                  backgroundColor: isSelected ? 'var(--bg-muted)' : 'transparent',
                  color: isSelected ? accent : 'var(--text-primary)',
                  fontWeight: isSelected ? 600 : 400,
                }}
              >
                <span className="whitespace-nowrap">{opt.label}</span>
                {isSelected && <Check className="w-3.5 h-3.5 shrink-0" style={{ color: accent }} />}
              </button>
            );
          })}
        </div>
      )}

      {/* Mobile bottom sheet */}
      {open && (
        <div className="sm:hidden fixed inset-0 z-[120]">
          <div
            className="absolute inset-0 bg-black/60"
            onClick={() => setOpen(false)}
            aria-hidden
          />
          <div
            role="dialog"
            aria-modal="true"
            aria-label={ariaLabel || label || 'Sort by'}
            className="absolute inset-x-0 bottom-0 rounded-t-lg border-t"
            style={{
              backgroundColor: 'var(--bg-elevated)',
              borderColor: 'var(--border-subtle)',
              paddingBottom: 'calc(env(safe-area-inset-bottom, 0px) + 10px)',
            }}
          >
            <div className="flex justify-center pt-2.5 pb-1">
              <span className="h-1 w-9 rounded-full" style={{ backgroundColor: 'var(--border-strong)' }} />
            </div>
            <div className="flex items-center justify-between px-4 pb-2">
              <span
                className="text-[11px] font-extrabold uppercase tracking-wide"
                style={{ color: 'var(--text-secondary)' }}
              >
                {label ? label.replace(/:\s*$/, '') : ariaLabel || 'Sort by'}
              </span>
            </div>
            <div id={`${listboxId}-mobile`} role="listbox" className="max-h-[60vh] overflow-y-auto px-2 pb-1">
              {options.map((opt) => {
                const isSelected = opt.value === value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    onClick={() => pick(opt.value)}
                    className="w-full min-h-[48px] px-3 rounded-lg flex items-center justify-between gap-3 text-start text-[13.5px] cursor-pointer"
                    style={{
                      backgroundColor: isSelected ? `${accent}14` : 'transparent',
                      color: isSelected ? accent : 'var(--text-primary)',
                      fontWeight: isSelected ? 700 : 500,
                    }}
                  >
                    <span>{opt.label}</span>
                    {isSelected && <Check className="w-4 h-4 shrink-0" style={{ color: accent }} />}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
