// src/components/resize-handle.tsx
import { useDrag } from 'react-dnd';

interface ResizeHandleProps {
  blockId: string;
  handleType: 'top' | 'bottom';
  onResizeEnd: (yDiff: number) => void;
}

export function ResizeHandle({ blockId, handleType, onResizeEnd }: ResizeHandleProps) {
  const [, drag] = useDrag(() => ({
    type: `RESIZE_HANDLE_${handleType.toUpperCase()}`,
    item: { id: blockId },
    end: (_, monitor) => {
      const offset = monitor.getDifferenceFromInitialOffset();
      if (offset) onResizeEnd(offset.y);
    },
  }), [blockId, onResizeEnd]);

  return (
    <div ref={drag} className={`absolute left-0 w-full h-2 ${handleType === 'top' ? 'cursor-n-resize' : 'cursor-s-resize'} z-10`} style={{ top: handleType === 'top' ? '-4px' : undefined, bottom: handleType === 'bottom' ? '-4px' : undefined }}>
      <div className="mx-auto w-1/3 h-1 bg-white border border-slate-400 rounded-full" />
    </div>
  );
}