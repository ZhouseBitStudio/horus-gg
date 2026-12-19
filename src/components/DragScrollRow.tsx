import React, { useRef } from 'react';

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
      data-horus-drag-row=""
      className={`max-w-full min-w-0 overflow-x-auto overscroll-x-contain no-scrollbar cursor-grab active:cursor-grabbing select-none ${className}`}
      style={{ touchAction: 'pan-x pan-y', ...style }}
      {...rest}
    >
      {children}
    </div>
  );
};
