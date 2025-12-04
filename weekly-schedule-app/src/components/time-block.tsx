// src/components/time-block.tsx
import { useDrag } from 'react-dnd';
import { ScheduleBlock, Time } from '@/types';
import { ResizeHandle } from './resize-handle';

const GRID_HOUR_HEIGHT = 80;

interface TimeBlockProps {
  block: ScheduleBlock;
  onResizeEnd: (id: string, newStart: Time, newEnd: Time) => void;
}

const typeColors = {
  office: { bg: 'bg-blue-100', border: 'border-blue-400', text: 'text-blue-800' },
  outside: { bg: 'bg-green-100', border: 'border-green-400', text: 'text-green-800' },
  remote: { bg: 'bg-purple-100', border: 'border-purple-400', text: 'text-purple-800' },
  break: { bg: 'bg-gray-100', border: 'border-gray-400', text: 'text-gray-800' },
};

const minutesToTime = (minutes: number): Time => ({ hour: Math.floor(minutes / 60), minute: minutes % 60 });
const timeToMinutes = (time: Time): number => time.hour * 60 + time.minute;

export function TimeBlock({ block, onResizeEnd }: TimeBlockProps) {
  const [{ isDragging }, drag] = useDrag(() => ({
    type: 'SCHEDULE_BLOCK',
    item: { id: block.id },
    collect: (monitor) => ({ isDragging: !!monitor.isDragging() }),
  }));

  const handleResize = (yDiff: number, handleType: 'top' | 'bottom') => {
    const minuteDiff = Math.round(yDiff / (GRID_HOUR_HEIGHT / 60) / 15) * 15;
    let newStartMinutes = timeToMinutes(block.start);
    let newEndMinutes = timeToMinutes(block.end);
    if (handleType === 'top') newStartMinutes += minuteDiff;
    else newEndMinutes += minuteDiff;
    if (newStartMinutes >= newEndMinutes) {
      if (handleType === 'top') newStartMinutes = newEndMinutes - 15;
      else newEndMinutes = newStartMinutes + 15;
    }
    onResizeEnd(block.id, minutesToTime(newStartMinutes), minutesToTime(newEndMinutes));
  };

  const colors = typeColors[block.workType];

  return (
    <div ref={drag} className={`relative w-full h-full ${colors.bg} ${colors.border} border rounded-lg p-2 flex flex-col overflow-hidden cursor-move`} style={{ opacity: isDragging ? 0.5 : 1 }}>
      <ResizeHandle blockId={block.id} handleType="top" onResizeEnd={(y) => handleResize(y, 'top')} />
      <ResizeHandle blockId={block.id} handleType="bottom" onResizeEnd={(y) => handleResize(y, 'bottom')} />
      <p className={`font-semibold ${colors.text} text-sm truncate`}>{block.note || block.workType}</p>
    </div>
  );
}