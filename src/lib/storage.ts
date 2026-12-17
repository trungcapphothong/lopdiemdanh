import type {
  AppSettings,
  AttendanceRecord,
  ClassGroup,
  SessionShift,
  Student,
  SyncQueueItem,
} from '@/types/attendance';

const KEYS = {
  STUDENTS: 'lopdiemdanh_v1_students',
  CLASSES: 'lopdiemdanh_v1_classes',
  RECORDS: 'lopdiemdanh_v1_records',
  SETTINGS: 'lopdiemdanh_v1_settings',
  SYNC_QUEUE: 'lopdiemdanh_v1_sync_queue',
};

export function detectDefaultShift(): SessionShift {
  if (typeof window === 'undefined') return 'morning';
  const h = new Date().getHours();
  if (h < 12) return 'morning';
  if (h < 17) return 'afternoon';
  return 'evening';
}

export const DEFAULT_SETTINGS: AppSettings = {
  selectedClass: '12A2',
  selectedShift: 'morning',
  cutoffTimes: {
    morning: '07:15:00',
    afternoon: '13:15:00',
    evening: '18:15:00',
  },
  cooldownSeconds: 3,
  soundEnabled: true,
  autoStorePhoneOnScan: true,
  webhookUrl: '',
  darkMode: false,
  teacherName: 'Thầy Trương Minh Điệp',
  schoolName: 'TT GDNN-GDTX THỦ ĐỨC',
};

function safeRead<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function safeWrite<T>(key: string, value: T) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export const storage = {
  loadStudents: (fallback: Student[]) => safeRead<Student[]>(KEYS.STUDENTS, fallback),
  saveStudents: (data: Student[]) => safeWrite(KEYS.STUDENTS, data),

  loadClasses: (fallback: ClassGroup[]) => safeRead<ClassGroup[]>(KEYS.CLASSES, fallback),
  saveClasses: (data: ClassGroup[]) => safeWrite(KEYS.CLASSES, data),

  loadRecords: (fallback: AttendanceRecord[]) => safeRead<AttendanceRecord[]>(KEYS.RECORDS, fallback),
  saveRecords: (data: AttendanceRecord[]) => safeWrite(KEYS.RECORDS, data),

  loadSettings: () => {
    const stored = safeRead<Partial<AppSettings>>(KEYS.SETTINGS, {});
    return {
      ...DEFAULT_SETTINGS,
      ...stored,
      cutoffTimes: {
        ...DEFAULT_SETTINGS.cutoffTimes,
        ...(stored.cutoffTimes ?? {}),
      },
    } as AppSettings;
  },
  saveSettings: (data: AppSettings) => safeWrite(KEYS.SETTINGS, data),

  loadSyncQueue: () => safeRead<SyncQueueItem[]>(KEYS.SYNC_QUEUE, []),
  saveSyncQueue: (data: SyncQueueItem[]) => safeWrite(KEYS.SYNC_QUEUE, data),

  hasInitialized: () => {
    if (typeof window === 'undefined') return false;
    return window.localStorage.getItem(KEYS.STUDENTS) !== null;
  },

  clearAll: () => {
    if (typeof window === 'undefined') return;
    Object.values(KEYS).forEach((k) => window.localStorage.removeItem(k));
  },
};

/**
 * Gửi dữ liệu điểm danh sang Google Apps Script Web App.
 * Dùng Content-Type: text/plain;charset=utf-8 để tránh CORS preflight bị Google Apps Script chặn.
 */
export async function pushToGoogleSheets(
  webhookUrl: string,
  payload: unknown
): Promise<{ ok: boolean; error?: string }> {
  const url = webhookUrl.trim();
  if (!url) return { ok: false, error: 'Chưa cấu hình URL Google Apps Script' };

  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'text/plain;charset=utf-8',
      },
      body: JSON.stringify(payload),
    });

    if (res.ok) {
      return { ok: true };
    }
    return { ok: false, error: `HTTP ${res.status}` };
  } catch (err) {
    // Fallback mode no-cors when Apps Script redirects across domains without CORS headers
    try {
      await fetch(url, {
        method: 'POST',
        mode: 'no-cors',
        headers: {
          'Content-Type': 'text/plain;charset=utf-8',
        },
        body: JSON.stringify(payload),
      });
      return { ok: true };
    } catch {
      return {
        ok: false,
        error: err instanceof Error ? err.message : 'Không thể kết nối mạng',
      };
    }
  }
}
