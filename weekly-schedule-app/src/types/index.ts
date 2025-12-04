// 勤務種別の型 (要件定義書より)
export type WorkType = 'office' | 'outside' | 'remote' | 'break';

// 時間の型
export interface Time {
  hour: number;
  minute: number;
}

// 1つのスケジュールブロックの型
export interface ScheduleBlock {
  id: string; // 一意のID (例: UUID)
  start: Time;
  end: Time;
  workType: WorkType;
  note?: string;
}

// 1日のスケジュールデータ (曜日ごと)
export type DailySchedule = ScheduleBlock[];

// 1週間分のスケジュールデータ
export interface WeeklySchedule {
  "月": DailySchedule;
  "火": DailySchedule;
  "水": DailySchedule;
  "木": DailySchedule;
  "金": DailySchedule;
}