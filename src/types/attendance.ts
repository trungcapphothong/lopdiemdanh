export type SessionShift = 'morning' | 'afternoon' | 'evening';

export type AttendanceStatus = 'on_time' | 'late';

export interface Student {
  id: string;
  stt: number;
  maHS: string;
  hoTen: string;
  lop: string;
  lockerNumber: number;
}

export interface ClassGroup {
  code: string;
  name: string;
  lockerCount: number;
  homeroom?: string;
}

export interface AttendanceRecord {
  id: string;
  date: string; // YYYY-MM-DD (local time)
  shift: SessionShift;
  lop: string;
  studentId: string;
  stt: number;
  maHS: string;
  hoTen: string;
  lockerNumber: number;
  timestamp: string; // ISO
  timeDisplay: string; // HH:mm:ss
  status: AttendanceStatus;
  phoneStored: boolean;
  note?: string;
  synced: boolean;
}

export interface SyncQueueItem {
  id: string;
  recordId: string;
  payload: AttendanceRecord;
  createdAt: string;
  retries: number;
  lastError?: string;
}

export interface CutoffTimes {
  morning: string; // HH:mm:ss
  afternoon: string; // HH:mm:ss
  evening: string; // HH:mm:ss
}

export interface AppSettings {
  selectedClass: string;
  selectedShift: SessionShift;
  cutoffTimes: CutoffTimes;
  cooldownSeconds: number;
  soundEnabled: boolean;
  autoStorePhoneOnScan: boolean;
  webhookUrl: string;
  darkMode: boolean;
  teacherName: string;
  schoolName: string;
}

export interface ScanOutcome {
  type: 'on_time' | 'late' | 'duplicate' | 'not_found' | 'cooldown';
  message: string;
  student?: Student;
  record?: AttendanceRecord;
  rawCode?: string;
}

export const SHIFT_LABELS: Record<SessionShift, { label: string; short: string; defaultCutoff: string }> = {
  morning: { label: 'Buổi sáng', short: 'Sáng', defaultCutoff: '07:15:00' },
  afternoon: { label: 'Buổi chiều', short: 'Chiều', defaultCutoff: '13:15:00' },
  evening: { label: 'Buổi tối', short: 'Tối', defaultCutoff: '18:15:00' },
};
