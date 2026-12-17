'use client';

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import type {
  AppSettings,
  AttendanceRecord,
  ClassGroup,
  ScanOutcome,
  SessionShift,
  Student,
  SyncQueueItem,
} from '@/types/attendance';
import {
  createInitialStudents,
  createSeedHistoricalRecords,
  DEFAULT_CLASSES,
  formatLocalDate,
  formatLocalTime,
} from '@/data/mockStudents';
import {
  DEFAULT_SETTINGS,
  detectDefaultShift,
  pushToGoogleSheets,
  storage,
} from '@/lib/storage';
import { findStudentFromQR } from '@/lib/qr';
import {
  playDuplicateBeep,
  playErrorBeep,
  playLateBeep,
  playLockerToggleBeep,
  playOnTimeBeep,
} from '@/lib/sound';

interface AttendanceContextValue {
  hydrated: boolean;
  isOnline: boolean;
  isSyncing: boolean;
  todayStr: string;
  classes: ClassGroup[];
  students: Student[];
  records: AttendanceRecord[];
  settings: AppSettings;
  syncQueue: SyncQueueItem[];

  // Derived helpers
  getStudentsByClass: (lop: string) => Student[];
  getRecordsForSession: (lop: string, date: string, shift: SessionShift) => AttendanceRecord[];

  // Settings & theme
  updateSettings: (partial: Partial<AppSettings>) => void;
  toggleDarkMode: () => void;

  // Classes & students
  addClass: (code: string, lockerCount?: number, homeroom?: string) => boolean;
  addStudent: (student: Omit<Student, 'id'>) => void;
  deleteStudent: (studentId: string) => void;
  importStudents: (incoming: Student[], replaceClass?: boolean) => { added: number; updated: number };

  // Scanning & attendance
  processScan: (rawText: string, options?: { forceDate?: string; forceShift?: SessionShift; manual?: boolean }) => ScanOutcome;
  togglePhoneStored: (student: Student, date?: string, shift?: SessionShift) => AttendanceRecord;
  markAllPresentPhonesStored: (lop: string, date?: string, shift?: SessionShift) => number;
  removeAttendanceRecord: (recordId: string) => void;
  clearClassSessionRecords: (lop: string, date?: string, shift?: SessionShift) => void;

  // Demo & sync
  runDemoSimulation: (count?: number) => { created: number; onTime: number; late: number };
  syncQueueNow: () => Promise<{ synced: number; failed: number }>;
  testWebhookConnection: (url: string) => Promise<{ ok: boolean; error?: string }>;
  resetAllDemoData: () => void;
}

const AttendanceContext = createContext<AttendanceContextValue | null>(null);

function compareTimeToCutoff(timeHHMMSS: string, cutoffHHMMSS: string): 'on_time' | 'late' {
  const norm = (t: string) => {
    const parts = t.split(':').map((p) => Number(p) || 0);
    return (parts[0] ?? 0) * 3600 + (parts[1] ?? 0) * 60 + (parts[2] ?? 0);
  };
  return norm(timeHHMMSS) <= norm(cutoffHHMMSS) ? 'on_time' : 'late';
}

export function AttendanceProvider({ children }: { children: React.ReactNode }) {
  const [hydrated, setHydrated] = useState(false);
  const [isOnline, setIsOnline] = useState(true);
  const [isSyncing, setIsSyncing] = useState(false);
  const [todayStr, setTodayStr] = useState('');

  const [classes, setClasses] = useState<ClassGroup[]>(DEFAULT_CLASSES);
  const [students, setStudents] = useState<Student[]>([]);
  const [records, setRecords] = useState<AttendanceRecord[]>([]);
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);
  const [syncQueue, setSyncQueue] = useState<SyncQueueItem[]>([]);

  // Anti-repeat cooldown tracker per student/raw code
  const lastScanTimestampsRef = useRef<Map<string, number>>(new Map());

  // Initial client hydration from LocalStorage
  useEffect(() => {
    let cancelled = false;

    queueMicrotask(() => {
      if (cancelled) return;
      setTodayStr(formatLocalDate(new Date()));
      setIsOnline(typeof navigator !== 'undefined' ? navigator.onLine : true);

      const initialized = storage.hasInitialized();
      const loadedSettings = storage.loadSettings();

      if (!initialized) {
        const initialStudents = createInitialStudents();
        const seedHistory = createSeedHistoricalRecords(initialStudents);
        const initialSettings: AppSettings = {
          ...DEFAULT_SETTINGS,
          selectedShift: detectDefaultShift(),
        };

        setClasses(DEFAULT_CLASSES);
        setStudents(initialStudents);
        setRecords(seedHistory);
        setSettings(initialSettings);
        setSyncQueue([]);

        storage.saveClasses(DEFAULT_CLASSES);
        storage.saveStudents(initialStudents);
        storage.saveRecords(seedHistory);
        storage.saveSettings(initialSettings);
        storage.saveSyncQueue([]);
      } else {
        setClasses(storage.loadClasses(DEFAULT_CLASSES));
        setStudents(storage.loadStudents(createInitialStudents()));
        setRecords(storage.loadRecords([]));
        setSettings(loadedSettings);
        setSyncQueue(storage.loadSyncQueue());
      }

      setHydrated(true);
    });

    return () => {
      cancelled = true;
    };
  }, []);

  // Apply Dark Mode class on <html>
  useEffect(() => {
    if (!hydrated) return;
    const root = document.documentElement;
    if (settings.darkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [settings.darkMode, hydrated]);

  // Persist changes to LocalStorage after hydration
  useEffect(() => {
    if (hydrated) storage.saveClasses(classes);
  }, [classes, hydrated]);

  useEffect(() => {
    if (hydrated) storage.saveStudents(students);
  }, [students, hydrated]);

  useEffect(() => {
    if (hydrated) storage.saveRecords(records);
  }, [records, hydrated]);

  useEffect(() => {
    if (hydrated) storage.saveSettings(settings);
  }, [settings, hydrated]);

  useEffect(() => {
    if (hydrated) storage.saveSyncQueue(syncQueue);
  }, [syncQueue, hydrated]);

  // Listen to browser online/offline events
  useEffect(() => {
    const onOnline = () => setIsOnline(true);
    const onOffline = () => setIsOnline(false);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  const updateSettings = useCallback((partial: Partial<AppSettings>) => {
    setSettings((prev) => ({
      ...prev,
      ...partial,
      cutoffTimes: {
        ...prev.cutoffTimes,
        ...(partial.cutoffTimes ?? {}),
      },
    }));
  }, []);

  const toggleDarkMode = useCallback(() => {
    setSettings((prev) => ({ ...prev, darkMode: !prev.darkMode }));
  }, []);

  const getStudentsByClass = useCallback(
    (lop: string) =>
      students
        .filter((s) => s.lop === lop)
        .sort((a, b) => a.stt - b.stt),
    [students]
  );

  const getRecordsForSession = useCallback(
    (lop: string, date: string, shift: SessionShift) =>
      records
        .filter((r) => r.lop === lop && r.date === date && r.shift === shift)
        .sort((a, b) => b.timestamp.localeCompare(a.timestamp)),
    [records]
  );

  const enqueueAndPushRecord = useCallback(
    (record: AttendanceRecord) => {
      const url = settings.webhookUrl.trim();
      if (!url) return;

      const queueItem: SyncQueueItem = {
        id: `q-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        recordId: record.id,
        payload: record,
        createdAt: new Date().toISOString(),
        retries: 0,
      };

      if (typeof navigator !== 'undefined' && !navigator.onLine) {
        setSyncQueue((prev) => [...prev, queueItem]);
        return;
      }

      pushToGoogleSheets(url, record).then((res) => {
        if (res.ok) {
          setRecords((prev) =>
            prev.map((r) => (r.id === record.id ? { ...r, synced: true } : r))
          );
        } else {
          setSyncQueue((prev) => [
            ...prev,
            { ...queueItem, retries: 1, lastError: res.error },
          ]);
        }
      });
    },
    [settings.webhookUrl]
  );

  const syncQueueNow = useCallback(async () => {
    const url = settings.webhookUrl.trim();
    if (!url || syncQueue.length === 0) return { synced: 0, failed: 0 };
    setIsSyncing(true);

    try {
      const payloads = syncQueue.map((q) => q.payload);
      const res = await pushToGoogleSheets(url, { records: payloads });

      if (res.ok) {
        const syncedRecordIds = new Set(syncQueue.map((q) => q.recordId));
        setRecords((prev) =>
          prev.map((r) => (syncedRecordIds.has(r.id) ? { ...r, synced: true } : r))
        );
        const count = syncQueue.length;
        setSyncQueue([]);
        return { synced: count, failed: 0 };
      } else {
        setSyncQueue((prev) =>
          prev.map((q) => ({
            ...q,
            retries: q.retries + 1,
            lastError: res.error,
          }))
        );
        return { synced: 0, failed: syncQueue.length };
      }
    } finally {
      setIsSyncing(false);
    }
  }, [settings.webhookUrl, syncQueue]);

  // Auto-flush queue when browser reconnects to network
  useEffect(() => {
    const handleReconnect = () => {
      if (hydrated && settings.webhookUrl.trim() && syncQueue.length > 0 && !isSyncing) {
        void syncQueueNow();
      }
    };
    window.addEventListener('online', handleReconnect);
    return () => window.removeEventListener('online', handleReconnect);
  }, [hydrated, settings.webhookUrl, syncQueue.length, isSyncing, syncQueueNow]);

  const testWebhookConnection = useCallback(async (url: string) => {
    return pushToGoogleSheets(url, {
      action: 'ping',
      timestamp: new Date().toISOString(),
    });
  }, []);

  const addClass = useCallback(
    (rawCode: string, lockerCount = 50, homeroom?: string) => {
      const code = rawCode.trim().toUpperCase();
      if (!code) return false;
      if (classes.some((c) => c.code.toUpperCase() === code)) return false;

      setClasses((prev) => [
        ...prev,
        { code, name: `Lớp ${code}`, lockerCount, homeroom },
      ]);
      setSettings((prev) => ({ ...prev, selectedClass: code }));
      return true;
    },
    [classes]
  );

  const addStudent = useCallback((studentData: Omit<Student, 'id'>) => {
    const lop = studentData.lop.trim().toUpperCase();
    const maHS = studentData.maHS.trim().toUpperCase();
    const newStudent: Student = {
      ...studentData,
      lop,
      maHS,
      id: `${lop}-${maHS}-${Date.now().toString(36)}`,
    };

    setStudents((prev) => [...prev, newStudent]);
    setClasses((prev) => {
      if (prev.some((c) => c.code === lop)) return prev;
      return [...prev, { code: lop, name: `Lớp ${lop}`, lockerCount: 50 }];
    });
  }, []);

  const deleteStudent = useCallback((studentId: string) => {
    setStudents((prev) => prev.filter((s) => s.id !== studentId));
  }, []);

  const importStudents = useCallback(
    (incoming: Student[], replaceClass = false) => {
      let added = 0;
      let updated = 0;
      const affectedClasses = new Set(incoming.map((s) => s.lop));

      setStudents((prev) => {
        const base = replaceClass
          ? prev.filter((s) => !affectedClasses.has(s.lop))
          : [...prev];

        const byCode = new Map(base.map((s) => [s.maHS.toUpperCase(), s]));

        incoming.forEach((item) => {
          const key = item.maHS.toUpperCase();
          if (byCode.has(key)) {
            byCode.set(key, { ...byCode.get(key)!, ...item });
            updated++;
          } else {
            byCode.set(key, item);
            added++;
          }
        });

        return Array.from(byCode.values());
      });

      setClasses((prev) => {
        const existingCodes = new Set(prev.map((c) => c.code));
        const newClasses = [...prev];
        affectedClasses.forEach((code) => {
          if (!existingCodes.has(code)) {
            const count = incoming.filter((s) => s.lop === code).length;
            newClasses.push({
              code,
              name: `Lớp ${code}`,
              lockerCount: Math.max(50, count),
            });
          }
        });
        return newClasses;
      });

      return { added, updated };
    },
    []
  );

  const processScan = useCallback(
    (
      rawText: string,
      options?: { forceDate?: string; forceShift?: SessionShift; manual?: boolean }
    ): ScanOutcome => {
      const trimmed = rawText.trim();
      const nowMs = Date.now();

      // Anti-repeat cooldown check (skip for manual check-in)
      if (!options?.manual) {
        const lastMs = lastScanTimestampsRef.current.get(trimmed);
        if (lastMs && nowMs - lastMs < settings.cooldownSeconds * 1000) {
          return {
            type: 'cooldown',
            message: 'Đang chờ hết thời gian chống quét lặp...',
            rawCode: trimmed,
          };
        }
        lastScanTimestampsRef.current.set(trimmed, nowMs);
      }

      const student = findStudentFromQR(trimmed, students, settings.selectedClass);
      if (!student) {
        if (settings.soundEnabled) playErrorBeep();
        return {
          type: 'not_found',
          message: `Không tìm thấy học sinh cho mã "${trimmed}"`,
          rawCode: trimmed,
        };
      }

      const now = new Date();
      const date = options?.forceDate ?? formatLocalDate(now);
      const shift = options?.forceShift ?? settings.selectedShift;
      const timeDisplay = formatLocalTime(now);

      // Check duplicate for same student + date + shift
      const existing = records.find(
        (r) => r.studentId === student.id && r.date === date && r.shift === shift
      );

      if (existing) {
        if (settings.soundEnabled) playDuplicateBeep();
        return {
          type: 'duplicate',
          message: `${student.hoTen} đã điểm danh lúc ${existing.timeDisplay}`,
          student,
          record: existing,
          rawCode: trimmed,
        };
      }

      const cutoff = settings.cutoffTimes[shift];
      const status = compareTimeToCutoff(timeDisplay, cutoff);

      const newRecord: AttendanceRecord = {
        id: `rec-${date}-${shift}-${student.id}-${nowMs}`,
        date,
        shift,
        lop: student.lop,
        studentId: student.id,
        stt: student.stt,
        maHS: student.maHS,
        hoTen: student.hoTen,
        lockerNumber: student.lockerNumber,
        timestamp: now.toISOString(),
        timeDisplay,
        status,
        phoneStored: settings.autoStorePhoneOnScan,
        synced: !settings.webhookUrl.trim(),
      };

      setRecords((prev) => [newRecord, ...prev]);

      // Automatically switch selectedClass if scanned student belongs to another class
      if (student.lop !== settings.selectedClass) {
        setSettings((prev) => ({ ...prev, selectedClass: student.lop }));
      }

      if (settings.soundEnabled) {
        if (status === 'on_time') playOnTimeBeep();
        else playLateBeep();
      }

      enqueueAndPushRecord(newRecord);

      return {
        type: status,
        message:
          status === 'on_time'
            ? 'Điểm danh đúng giờ thành công!'
            : `Điểm danh đi trễ (sau ${cutoff})`,
        student,
        record: newRecord,
        rawCode: trimmed,
      };
    },
    [students, records, settings, enqueueAndPushRecord]
  );

  const togglePhoneStored = useCallback(
    (student: Student, date?: string, shift?: SessionShift): AttendanceRecord => {
      const targetDate = date ?? formatLocalDate(new Date());
      const targetShift = shift ?? settings.selectedShift;
      const existing = records.find(
        (r) => r.studentId === student.id && r.date === targetDate && r.shift === targetShift
      );

      if (existing) {
        const nextStored = !existing.phoneStored;
        const updated: AttendanceRecord = {
          ...existing,
          phoneStored: nextStored,
          synced: !settings.webhookUrl.trim(),
        };
        setRecords((prev) => prev.map((r) => (r.id === existing.id ? updated : r)));
        if (settings.soundEnabled) playLockerToggleBeep(nextStored);
        enqueueAndPushRecord(updated);
        return updated;
      }

      // If student was not checked in yet, tapping their locker checks them in + marks phone stored
      const now = new Date();
      const timeDisplay = formatLocalTime(now);
      const status = compareTimeToCutoff(timeDisplay, settings.cutoffTimes[targetShift]);
      const created: AttendanceRecord = {
        id: `rec-${targetDate}-${targetShift}-${student.id}-${Date.now()}`,
        date: targetDate,
        shift: targetShift,
        lop: student.lop,
        studentId: student.id,
        stt: student.stt,
        maHS: student.maHS,
        hoTen: student.hoTen,
        lockerNumber: student.lockerNumber,
        timestamp: now.toISOString(),
        timeDisplay,
        status,
        phoneStored: true,
        note: 'Điểm danh nhanh tại Sơ đồ tủ',
        synced: !settings.webhookUrl.trim(),
      };

      setRecords((prev) => [created, ...prev]);
      if (settings.soundEnabled) playLockerToggleBeep(true);
      enqueueAndPushRecord(created);
      return created;
    },
    [records, settings, enqueueAndPushRecord]
  );

  const markAllPresentPhonesStored = useCallback(
    (lop: string, date?: string, shift?: SessionShift) => {
      const targetDate = date ?? formatLocalDate(new Date());
      const targetShift = shift ?? settings.selectedShift;
      let count = 0;

      setRecords((prev) =>
        prev.map((r) => {
          if (r.lop === lop && r.date === targetDate && r.shift === targetShift && !r.phoneStored) {
            count++;
            return { ...r, phoneStored: true };
          }
          return r;
        })
      );

      if (count > 0 && settings.soundEnabled) playOnTimeBeep();
      return count;
    },
    [settings.selectedShift, settings.soundEnabled]
  );

  const removeAttendanceRecord = useCallback((recordId: string) => {
    setRecords((prev) => prev.filter((r) => r.id !== recordId));
  }, []);

  const clearClassSessionRecords = useCallback(
    (lop: string, date?: string, shift?: SessionShift) => {
      const targetDate = date ?? formatLocalDate(new Date());
      const targetShift = shift ?? settings.selectedShift;
      setRecords((prev) =>
        prev.filter(
          (r) => !(r.lop === lop && r.date === targetDate && r.shift === targetShift)
        )
      );
    },
    [settings.selectedShift]
  );

  const runDemoSimulation = useCallback(
    (count = 10) => {
      const targetDate = formatLocalDate(new Date());
      const targetShift = settings.selectedShift;
      const roster = students
        .filter((s) => s.lop === settings.selectedClass)
        .sort((a, b) => a.stt - b.stt);

      const alreadyChecked = new Set(
        records
          .filter(
            (r) =>
              r.lop === settings.selectedClass &&
              r.date === targetDate &&
              r.shift === targetShift
          )
          .map((r) => r.studentId)
      );

      const candidates = roster.filter((s) => !alreadyChecked.has(s.id)).slice(0, count);
      if (candidates.length === 0) {
        return { created: 0, onTime: 0, late: 0 };
      }

      const cutoff = settings.cutoffTimes[targetShift];
      const [cH, cM] = cutoff.split(':').map((n) => Number(n) || 0);

      let onTime = 0;
      let late = 0;
      const newRecs: AttendanceRecord[] = candidates.map((s, idx) => {
        const isLate = idx >= Math.max(1, Math.floor(candidates.length * 0.7));
        if (isLate) late++;
        else onTime++;

        const minuteOffset = isLate ? 2 + (idx % 12) : -(12 - (idx % 10));
        const totalMin = Math.max(0, cH * 60 + cM + minuteOffset);
        const hh = Math.floor(totalMin / 60) % 24;
        const mm = totalMin % 60;
        const ss = (idx * 7 + 13) % 60;
        const timeDisplay = `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}:${String(ss).padStart(2, '0')}`;

        // 1-2 simulated students forgot to store phone yet to showcase amber inspection state
        const phoneStored = idx !== candidates.length - 1;

        return {
          id: `demo-${targetDate}-${targetShift}-${s.id}-${Date.now()}-${idx}`,
          date: targetDate,
          shift: targetShift,
          lop: s.lop,
          studentId: s.id,
          stt: s.stt,
          maHS: s.maHS,
          hoTen: s.hoTen,
          lockerNumber: s.lockerNumber,
          timestamp: new Date(Date.now() - (candidates.length - idx) * 1500).toISOString(),
          timeDisplay,
          status: isLate ? 'late' : 'on_time',
          phoneStored,
          note: 'Demo giả lập STEM',
          synced: !settings.webhookUrl.trim(),
        };
      });

      setRecords((prev) => [...newRecs.reverse(), ...prev]);
      if (settings.soundEnabled) playOnTimeBeep();

      if (settings.webhookUrl.trim()) {
        newRecs.forEach((rec) => enqueueAndPushRecord(rec));
      }

      return { created: newRecs.length, onTime, late };
    },
    [students, records, settings, enqueueAndPushRecord]
  );

  const resetAllDemoData = useCallback(() => {
    storage.clearAll();
    const initialStudents = createInitialStudents();
    const seedHistory = createSeedHistoricalRecords(initialStudents);
    const freshSettings: AppSettings = {
      ...DEFAULT_SETTINGS,
      selectedShift: detectDefaultShift(),
    };

    setClasses(DEFAULT_CLASSES);
    setStudents(initialStudents);
    setRecords(seedHistory);
    setSettings(freshSettings);
    setSyncQueue([]);

    storage.saveClasses(DEFAULT_CLASSES);
    storage.saveStudents(initialStudents);
    storage.saveRecords(seedHistory);
    storage.saveSettings(freshSettings);
    storage.saveSyncQueue([]);
  }, []);

  const value = useMemo<AttendanceContextValue>(
    () => ({
      hydrated,
      isOnline,
      isSyncing,
      todayStr,
      classes,
      students,
      records,
      settings,
      syncQueue,
      getStudentsByClass,
      getRecordsForSession,
      updateSettings,
      toggleDarkMode,
      addClass,
      addStudent,
      deleteStudent,
      importStudents,
      processScan,
      togglePhoneStored,
      markAllPresentPhonesStored,
      removeAttendanceRecord,
      clearClassSessionRecords,
      runDemoSimulation,
      syncQueueNow,
      testWebhookConnection,
      resetAllDemoData,
    }),
    [
      hydrated,
      isOnline,
      isSyncing,
      todayStr,
      classes,
      students,
      records,
      settings,
      syncQueue,
      getStudentsByClass,
      getRecordsForSession,
      updateSettings,
      toggleDarkMode,
      addClass,
      addStudent,
      deleteStudent,
      importStudents,
      processScan,
      togglePhoneStored,
      markAllPresentPhonesStored,
      removeAttendanceRecord,
      clearClassSessionRecords,
      runDemoSimulation,
      syncQueueNow,
      testWebhookConnection,
      resetAllDemoData,
    ]
  );

  return (
    <AttendanceContext.Provider value={value}>
      {children}
    </AttendanceContext.Provider>
  );
}

export function useAttendance() {
  const ctx = useContext(AttendanceContext);
  if (!ctx) {
    throw new Error('useAttendance must be used within AttendanceProvider');
  }
  return ctx;
}
