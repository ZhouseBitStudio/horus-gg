import React, { useCallback, useEffect, useRef, useState } from 'react';

interface DragScrollRowProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
}

/**
 * Horizontal scroll container supporting mouse click-and-drag and mouse-wheel scrolling
 * without triggering accidental clicks after dragging.
 */
export const DragScrollRow: React.FC<DragScrollRowProps> = ({
  children,
  className = '',
  style,
  ...rest
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const dragState = useRef<{
    active: boolean;
    moved: boolean;
    startX: number;
    startScroll: number;
  }>({ active: false, moved: false, startX: 0, startScroll: 0 });
  const suppressClickUntil = useRef(0);
  const [canScrollStart, setCanScrollStart] = useState(false);
  const [canScrollEnd, setCanScrollEnd] = useState(false);
  const lastActiveRef = useRef<Element | null>(null);

  // Fade the edge that still hides content (see index.css), so a cut-off
  // tab/filter reads as scrollable. RTL scrollLeft is negative in Chromium,
  // hence Math.abs for the distance from the start edge.
  const updateEdges = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    const pos = Math.abs(el.scrollLeft);
    setCanScrollStart(max > 4 && pos > 4);
    setCanScrollEnd(max > 4 && pos < max - 4);
  }, []);

  useEffect(() => {
    updateEdges();
    const el = ref.current;
    if (!el) return;
    const observer = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(updateEdges) : null;
    observer?.observe(el);
    window.addEventListener('resize', updateEdges);
    // Keep the active tab/filter visible instead of clipped off-strip.
    const active = el.querySelector<HTMLElement>('[data-active="true"], [aria-selected="true"]');
    if (active && active !== lastActiveRef.current) {
      lastActiveRef.current = active;
      active.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    }
    const raf = window.requestAnimationFrame(updateEdges);
    return () => {
      observer?.disconnect();
      window.removeEventListener('resize', updateEdges);
      window.cancelAnimationFrame(raf);
    };
  }, [children, updateEdges]);

  const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    const el = ref.current;
    if (!el || el.scrollWidth <= el.clientWidth) return;
    dragState.current = {
      active: true,
      moved: false,
      startX: e.pageX,
      startScroll: el.scrollLeft,
    };

    const onMove = (ev: MouseEvent) => {
      if (!dragState.current.active || !ref.current) return;
      const dx = ev.pageX - dragState.current.startX;
      if (Math.abs(dx) > 4) {
        dragState.current.moved = true;
      }
      if (dragState.current.moved) {
        ev.preventDefault();
        ref.current.scrollLeft = dragState.current.startScroll - dx;
      }
    };

    const onUp = () => {
      if (dragState.current.moved) {
        suppressClickUntil.current = Date.now() + 80;
      }
      dragState.current.active = false;
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
    };

    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
  };

  const handleClickCapture = (e: React.MouseEvent<HTMLDivElement>) => {
    if (Date.now() < suppressClickUntil.current) {
      e.preventDefault();
      e.stopPropagation();
    }
  };

  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    const el = ref.current;
    if (!el || el.scrollWidth <= el.clientWidth) return;
    if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
      el.scrollLeft += e.deltaY;
      e.preventDefault();
    }
  };

  return (
    <div
      ref={ref}
      onMouseDown={handleMouseDown}
      onClickCapture={handleClickCapture}
      onWheel={handleWheel}
      onScroll={updateEdges}
      onFocusCapture={(e) => {
        (e.target as HTMLElement).scrollIntoView?.({ block: 'nearest', inline: 'nearest' });
      }}
      data-horus-drag-row=""
      data-can-scroll-start={canScrollStart ? 'true' : 'false'}
      data-can-scroll-end={canScrollEnd ? 'true' : 'false'}
      className={`overflow-x-auto no-scrollbar cursor-grab active:cursor-grabbing select-none ${className}`}
      style={{ touchAction: 'pan-x pan-y', ...style }}
      {...rest}
    >
      {children}
    </div>
  );
};
