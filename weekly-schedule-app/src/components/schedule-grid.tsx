import React, { useState, useRef, useEffect, memo, useCallback } from 'react';
import { useDrop } from 'react-dnd';
import { WeeklySchedule, Time, ScheduleBlock as TScheduleBlock } from '@/types';
import { TimeBlock } from './time-block';

const days = ["月", "火", "水", "木", "金"] as const;
const hours = Array.from({ length: 15 }, (_, i) => 7 + i);

const GRID_HEADER_HEIGHT = 50;
const GRID_HOUR_HEIGHT = 80;
const GRID_TIME_COL_WIDTH = 50;

const minutesToTime = (minutes: number): Time => ({ hour: Math.floor(minutes / 60), minute: minutes % 60 });
const timeToY = (hour: number, minute: number) => ((hour - 7) * GRID_HOUR_HEIGHT) + (minute / 60 * GRID_HOUR_HEIGHT) + GRID_HEADER_HEIGHT;
const getBlockHeight = (start: Time, end: Time) => {
  const startMinutes = start.hour * 60 + start.minute;
  const endMinutes = end.hour * 60 + end.minute;
  return (endMinutes - startMinutes) / 60 * GRID_HOUR_HEIGHT;
};

const GridBackground = memo(() => {
  return (
    <div className="absolute top-0 left-0 grid grid-cols-[auto_repeat(5,_1fr)] w-full pointer-events-none">
      <div style={{ height: `${GRID_HEADER_HEIGHT}px`, width: `${GRID_TIME_COL_WIDTH}px` }}></div>
      {days.map(day => <div key={day} className="text-center font-semibold text-slate-700 p-2 border-b-2 border-slate-200">{day}</div>)}
      {hours.map(hour => (
        <React.Fragment key={hour}>
          <div className="flex items-start justify-end pr-2 text-xs text-slate-400 -mt-2" style={{ height: `${GRID_HOUR_HEIGHT}px` }}>{hour}:00</div>
          {days.map(day => <div key={day} className="border-l border-slate-100 h-full"></div>)}
        </React.Fragment>
      ))}
    </div>
  );
});
GridBackground.displayName = 'GridBackground';

const BlockRenderer = memo(({ schedule, onBlockResize }: { schedule: WeeklySchedule; onBlockResize: (id: string, newStart: Time, newEnd: Time) => void; }) => {
  return (
    <>
      {Object.entries(schedule).map(([day, blocks], dayIndex) => (
        blocks.map(block => (
          <div
            key={block.id}
            className="absolute time-block-wrapper"
            style={{
              top: `${timeToY(block.start.hour, block.start.minute)}px`,
              left: `calc(${GRID_TIME_COL_WIDTH}px + ${dayIndex * 20}%)`,
              width: `calc(20% - 8px)`,
              height: `${getBlockHeight(block.start, block.end)}px`,
            }}
          >
            {/* ★★★ ここで onBlockResize を onResizeEnd として渡します ★★★ */}
            <TimeBlock block={block} onResizeEnd={onBlockResize} />
          </div>
        ))
      ))}
    </>
  );
});
BlockRenderer.displayName = 'BlockRenderer';

interface CreationDragState {
  startDayIndex: number;
  startMinutes: number;
  currentMinutes: number;
}
interface ScheduleGridProps {
  schedule: WeeklySchedule;
  onBlockDrop: (id: string, day: keyof WeeklySchedule, start: Time) => void;
  onBlockResize: (id: string, newStart: Time, newEnd: Time) => void;
  onBlockCreate: (day: keyof WeeklySchedule, start: Time, end: Time) => void;
}

export function ScheduleGrid({ schedule, onBlockDrop, onBlockResize, onBlockCreate }: ScheduleGridProps) {
  const gridRef = useRef<HTMLDivElement>(null);
  const [creationDrag, setCreationDrag] = useState<CreationDragState | null>(null);

  const [, drop] = useDrop(() => ({
    accept: 'SCHEDULE_BLOCK',
    drop: (item: { id: string }, monitor) => {
      if (!gridRef.current) return;
      const delta = monitor.getClientOffset();
      const gridRect = gridRef.current.getBoundingClientRect();
      const x = delta.x - gridRect.left - GRID_TIME_COL_WIDTH;
      const y = delta.y - gridRect.top - GRID_HEADER_HEIGHT;
      if (x < 0 || y < 0) return;
      const dayIndex = Math.max(0, Math.min(4, Math.floor(x / ((gridRect.width - GRID_TIME_COL_WIDTH) / 5))));
      const day = days[dayIndex];
      const totalMinutes = Math.round(y / (GRID_HOUR_HEIGHT / 60)) + (7 * 60);
      const snappedMinutes = Math.round(totalMinutes / 15) * 15;
      const { hour, minute } = minutesToTime(snappedMinutes);
      onBlockDrop(item.id, day, { hour, minute });
    },
  }), [onBlockDrop]);

  const handleCreateEnd = useCallback((dragState: CreationDragState) => {
    const { startDayIndex, startMinutes, currentMinutes } = dragState;
    if (Math.abs(currentMinutes - startMinutes) < 15) {
      return;
    }
    const finalStartMinutes = Math.min(startMinutes, currentMinutes);
    const finalEndMinutes = Math.max(startMinutes, currentMinutes);
    const day = days[startDayIndex];
    onBlockCreate(day, minutesToTime(finalStartMinutes), minutesToTime(finalEndMinutes));
  }, [onBlockCreate]);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!creationDrag || !gridRef.current) return;
      const gridRect = gridRef.current.getBoundingClientRect();
      const y = e.clientY - gridRect.top - GRID_HEADER_HEIGHT;
      const rawMinutes = (y / GRID_HOUR_HEIGHT) * 60 + (7 * 60);
      const currentMinutes = Math.max(7 * 60, Math.min(21 * 60, Math.round(rawMinutes / 15) * 15));
      setCreationDrag(prev => prev ? { ...prev, currentMinutes } : null);
    };

    const handleMouseUp = () => {
      if (creationDrag) {
        handleCreateEnd(creationDrag);
        setCreationDrag(null);
      }
    };
    if (creationDrag) {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);
    }
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [creationDrag, handleCreateEnd]);

  const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('.time-block-wrapper')) return;
    if (!gridRef.current) return;
    const gridRect = gridRef.current.getBoundingClientRect();
    const x = e.clientX - gridRect.left - GRID_TIME_COL_WIDTH;
    const y = e.clientY - gridRect.top - GRID_HEADER_HEIGHT;
    if (x < 0 || y < 0) return;
    const startDayIndex = Math.floor(x / ((gridRect.width - GRID_TIME_COL_WIDTH) / 5));
    const rawMinutes = (y / GRID_HOUR_HEIGHT) * 60 + (7 * 60);
    const startMinutes = Math.round(rawMinutes / 15) * 15;
    setCreationDrag({ startDayIndex, startMinutes, currentMinutes: startMinutes });
  };

  const renderCreationPreview = () => {
    if (!creationDrag) return null;
    const { startDayIndex, startMinutes, currentMinutes } = creationDrag;
    const topMinutes = Math.min(startMinutes, currentMinutes);
    const bottomMinutes = Math.max(startMinutes, currentMinutes);
    const top = timeToY(0, topMinutes - 7 * 60);
    const height = timeToY(0, bottomMinutes - 7 * 60) - top;
    return <div className="absolute bg-yellow-100 border-2 border-dashed border-yellow-500 rounded-lg pointer-events-none" style={{ top: `${top}px`, left: `calc(${GRID_TIME_COL_WIDTH}px + ${startDayIndex * 20}%)`, width: `calc(20% - 8px)`, height: `${height}px`, zIndex: 20 }} />;
  };

  return (
    <div ref={gridRef} className="relative" style={{ minWidth: '800px', height: `${GRID_HEADER_HEIGHT + GRID_HOUR_HEIGHT * 15}px` }}>
      <GridBackground />
      <div ref={drop} className="absolute top-0 left-0 w-full h-full" onMouseDown={handleMouseDown}>
        <BlockRenderer schedule={schedule} onBlockResize={onBlockResize} />
        {renderCreationPreview()}
      </div>
    </div>
  );
}