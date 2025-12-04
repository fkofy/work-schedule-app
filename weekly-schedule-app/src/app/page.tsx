"use client"; // react-dndやuseStateを使うため、Client Componentにする

import { useState } from 'react';
import { DndProvider } from 'react-dnd';
import { HTML5Backend } from 'react-dnd-html5-backend';
import { Header } from "@/components/header";
import { ScheduleGrid } from "@/components/schedule-grid";
import { WeekTabs } from "@/components/week-tabs";
import { WeeklySchedule } from '@/types'; // 型をインポート
import { CheckCircle2 } from "lucide-react";

// サンプルデータ
const initialSchedule: WeeklySchedule = {
  "月": [
    { id: '1', start: { hour: 9, minute: 0 }, end: { hour: 12, minute: 0 }, workType: 'office', note: '社内会議' },
    { id: '2', start: { hour: 13, minute: 0 }, end: { hour: 18, minute: 0 }, workType: 'outside', note: '〇〇商事訪問' },
  ],
  "火": [],
  "水": [
    { id: '3', start: { hour: 10, minute: 30 }, end: { hour: 15, minute: 0 }, workType: 'remote' },
  ],
  "木": [],
  "金": [],
};

export default function SchedulePage() {
  // 4週間分のデータを管理 (今は1週目のみ)
  const [schedules, setSchedules] = useState({ week1: initialSchedule });
  // 現在表示中の週を管理
  const [currentWeek, setCurrentWeek] = useState<'week1'>('week1');

  // スケジュールブロックがドロップされた時の処理
  const handleBlockDrop = (id: string, newDay: string, newStart: { hour: number, minute: number }) => {
    // TODO: この関数を実装する
    console.log(`Block ${id} dropped on ${newDay} at ${newStart.hour}:${newStart.minute}`);
  };

  const currentSchedule = schedules[currentWeek];

  return (
    <DndProvider backend={HTML5Backend}>
      <div className="bg-slate-50 min-h-screen font-sans">
        <Header />
        <main className="max-w-7xl mx-auto p-4 md:p-6">
          {/* (変更なし) ...週選択タブやサマリーなど... */}
          
          <div className="bg-white p-4 rounded-lg shadow-sm border border-slate-200">
            <ScheduleGrid
              schedule={currentSchedule}
              onBlockDrop={handleBlockDrop}
            />
          </div>
        </main>
      </div>
    </DndProvider>
  );
}