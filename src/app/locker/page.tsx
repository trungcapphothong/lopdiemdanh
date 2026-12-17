'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  AlertCircle,
  CheckCheck,
  CheckCircle2,
  Clock,
  QrCode,
  Search,
  Smartphone,
  Sparkles,
  UserX,
} from 'lucide-react';
import { useAttendance } from '@/context/AttendanceContext';
import type { AttendanceRecord, SessionShift, Student } from '@/types/attendance';
import { SHIFT_LABELS } from '@/types/attendance';

type LockerFilter = 'all' | 'stored' | 'not_stored' | 'late' | 'absent';

export default function LockerPage() {
  const {
    todayStr,
    classes,
    settings,
    getStudentsByClass,
    getRecordsForSession,
    updateSettings,
    togglePhoneStored,
    markAllPresentPhonesStored,
    runDemoSimulation,
  } = useAttendance();

  const [filter, setFilter] = useState<LockerFilter>('all');
  const [search, setSearch] = useState('');
  const [feedback, setFeedback] = useState<string | null>(null);

  const classStudents = useMemo(
    () => getStudentsByClass(settings.selectedClass),
    [getStudentsByClass, settings.selectedClass]
  );

  const sessionRecords = useMemo(
    () => getRecordsForSession(settings.selectedClass, todayStr, settings.selectedShift),
    [getRecordsForSession, settings.selectedClass, todayStr, settings.selectedShift]
  );

  const recordByStudentId = useMemo(() => {
    const map = new Map<string, AttendanceRecord>();
    sessionRecords.forEach((r) => map.set(r.studentId, r));
    return map;
  }, [sessionRecords]);

  const studentByLocker = useMemo(() => {
    const map = new Map<number, Student>();
    classStudents.forEach((s) => map.set(s.lockerNumber, s));
    return map;
  }, [classStudents]);

  const activeClassObj = classes.find((c) => c.code === settings.selectedClass);
  const slotCount = useMemo(() => {
    const maxLocker = classStudents.reduce((m, s) => Math.max(m, s.lockerNumber), 0);
    return Math.max(50, activeClassObj?.lockerCount ?? 50, maxLocker);
  }, [classStudents, activeClassObj]);

  const stats = useMemo(() => {
    const total = classStudents.length;
    const present = sessionRecords.length;
    const onTime = sessionRecords.filter((r) => r.status === 'on_time').length;
    const late = sessionRecords.filter((r) => r.status === 'late').length;
    const stored = sessionRecords.filter((r) => r.phoneStored).length;
    const notStoredPresent = sessionRecords.filter((r) => !r.phoneStored).length;
    const absent = Math.max(0, total - present);
    return { total, present, onTime, late, stored, notStoredPresent, absent };
  }, [classStudents, sessionRecords]);

  const slots = useMemo(() => {
    const q = search.trim().toLowerCase();
    const arr: Array<{ slot: number; student?: Student; record?: AttendanceRecord }> = [];

    for (let i = 1; i <= slotCount; i++) {
      const student = studentByLocker.get(i);
      const record = student ? recordByStudentId.get(student.id) : undefined;

      // Filter by search
      if (q) {
        const slotStr = String(i).padStart(2, '0');
        const matchesSlot = slotStr.includes(q) || String(i) === q;
        const matchesStudent =
          student &&
          (student.hoTen.toLowerCase().includes(q) ||
            student.maHS.toLowerCase().includes(q));
        if (!matchesSlot && !matchesStudent) continue;
      }

      // Filter by status
      if (filter === 'stored' && !(record && record.phoneStored)) continue;
      if (filter === 'not_stored' && !(record && !record.phoneStored)) continue;
      if (filter === 'late' && !(record && record.status === 'late')) continue;
      if (filter === 'absent' && (!student || Boolean(record))) continue;

      arr.push({ slot: i, student, record });
    }

    return arr;
  }, [slotCount, studentByLocker, recordByStudentId, filter, search]);

  const showQuickToast = (msg: string) => {
    setFeedback(msg);
    setTimeout(() => {
      setFeedback((prev) => (prev === msg ? null : prev));
    }, 3000);
  };

  const handleSlotClick = (student?: Student) => {
    if (!student) return;
    const updated = togglePhoneStored(student, todayStr, settings.selectedShift);
    showQuickToast(
      `Ô ${String(student.lockerNumber).padStart(2, '0')} (${student.hoTen}): ${
        updated.phoneStored ? 'Đã cất điện thoại' : 'Chưa cất điện thoại'
      }`
    );
  };

  const handleMarkAllStored = () => {
    const count = markAllPresentPhonesStored(
      settings.selectedClass,
      todayStr,
      settings.selectedShift
    );
    showQuickToast(
      count > 0
        ? `Đã xác nhận cất điện thoại cho ${count} học sinh đang có mặt.`
        : 'Tất cả học sinh có mặt đều đã được xác nhận cất điện thoại.'
    );
  };

  const handleDemo = () => {
    const res = runDemoSimulation(10);
    showQuickToast(
      res.created > 0
        ? `Đã giả lập ${res.created} học sinh vào sơ đồ tủ điện thoại!`
        : 'Tất cả học sinh lớp này đã điểm danh ca hôm nay.'
    );
  };

  const shortName = (fullName: string) => {
    const parts = fullName.trim().split(/\s+/);
    if (parts.length <= 2) return fullName;
    return `${parts[parts.length - 2]} ${parts[parts.length - 1]}`;
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Sơ đồ Tủ Quản lý Điện thoại ({slotCount} Ô)
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Nhấn trực tiếp vào từng ô tủ để bật/tắt trạng thái <strong>Đã cất điện thoại</strong> — kiểm tra cả lớp chỉ trong 10 giây.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleMarkAllStored}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-teal-600 hover:bg-teal-500 text-white font-bold text-xs sm:text-sm transition-colors"
          >
            <CheckCheck className="w-4 h-4" />
            Xác nhận đã cất tất cả
          </button>
          <button
            type="button"
            onClick={handleDemo}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs sm:text-sm transition-colors"
          >
            <Sparkles className="w-4 h-4" />
            Demo 10 lượt
          </button>
          <Link
            href="/scan"
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#111c33] text-slate-800 dark:text-slate-200 font-semibold text-xs sm:text-sm hover:bg-slate-50 dark:hover:bg-slate-800"
          >
            <QrCode className="w-4 h-4 text-[#1e3a8a] dark:text-teal-400" />
            Quét QR
          </Link>
        </div>
      </div>

      {/* Quick Summary Stats Strip */}
      <section className="rounded-2xl bg-[#0f172a] text-white p-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm">
            <div className="flex items-center gap-1.5">
              <span className="text-slate-400">Lớp:</span>
              <strong className="font-mono text-teal-300">{settings.selectedClass}</strong>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="text-slate-400">Sĩ số:</span>
              <strong className="font-mono text-white">{stats.total}</strong>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="text-slate-400">Đã có mặt:</span>
              <strong className="font-mono text-emerald-400">{stats.present}</strong>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="text-slate-400">Đúng giờ:</span>
              <strong className="font-mono text-emerald-300">{stats.onTime}</strong>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="text-slate-400">Đi trễ:</span>
              <strong className="font-mono text-amber-400">{stats.late}</strong>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="text-slate-400">Chưa cất máy:</span>
              <strong className="font-mono text-rose-400">{stats.notStoredPresent}</strong>
            </div>
          </div>

          <div className="flex items-center gap-1 bg-white/10 p-1 rounded-lg">
            {(['morning', 'afternoon', 'evening'] as SessionShift[]).map((shift) => (
              <button
                key={shift}
                type="button"
                onClick={() => updateSettings({ selectedShift: shift })}
                className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-colors ${
                  settings.selectedShift === shift
                    ? 'bg-teal-500 text-slate-950'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                {SHIFT_LABELS[shift].short}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Filter & Legend Bar */}
      <section className="rounded-2xl bg-white dark:bg-[#111c33] border border-slate-200 dark:border-slate-800 p-3.5 sm:p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {(
            [
              { key: 'all', label: `Tất cả (${slotCount})` },
              { key: 'stored', label: `Đã cất ĐT (${stats.stored})` },
              { key: 'not_stored', label: `Chưa cất máy (${stats.notStoredPresent})` },
              { key: 'late', label: `Đi trễ (${stats.late})` },
              { key: 'absent', label: `Chưa đến (${stats.absent})` },
            ] as const
          ).map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setFilter(tab.key)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                filter === tab.key
                  ? 'bg-[#1e3a8a] dark:bg-teal-600 text-white'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Legend */}
          <div className="flex items-center gap-3 text-[11px] font-medium text-slate-600 dark:text-slate-300">
            <span className="inline-flex items-center gap-1">
              <span className="w-3 h-3 rounded-xs bg-emerald-500" />
              Đúng giờ + Cất ĐT
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="w-3 h-3 rounded-xs bg-amber-400" />
              Đi trễ / Chưa cất
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="w-3 h-3 rounded-xs bg-slate-300 dark:bg-slate-700" />
              Chưa đến / Vắng
            </span>
          </div>

          <div className="relative min-w-[190px] flex-1 sm:flex-initial">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Tìm số ô hoặc tên HS..."
              className="w-full h-9 pl-8 pr-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-teal-500"
            />
          </div>
        </div>
      </section>

      {feedback && (
        <div className="rounded-xl bg-teal-50 dark:bg-teal-950/60 border border-teal-200 dark:border-teal-800 px-4 py-2.5 text-xs sm:text-sm font-semibold text-teal-900 dark:text-teal-200 flex items-center gap-2">
          <Smartphone className="w-4 h-4 text-teal-600 dark:text-teal-400 shrink-0" />
          <span>{feedback}</span>
        </div>
      )}

      {/* 50-Slot Visual Locker Grid */}
      <section aria-label="Lưới tủ điện thoại 50 ô">
        {slots.length === 0 ? (
          <div className="rounded-2xl bg-white dark:bg-[#111c33] border border-slate-200 dark:border-slate-800 p-10 text-center text-slate-500 dark:text-slate-400 text-sm">
            Không có ô tủ nào khớp với bộ lọc hiện tại.
          </div>
        ) : (
          <div className="grid grid-cols-3 xs:grid-cols-4 sm:grid-cols-5 md:grid-cols-6 lg:grid-cols-8 xl:grid-cols-10 gap-2.5">
            {slots.map(({ slot, student, record }) => {
              const slotLabel = String(slot).padStart(2, '0');
              const isPresent = Boolean(record);
              const isOnTimeStored = isPresent && record?.status === 'on_time' && record?.phoneStored;
              const isWarning = isPresent && (record?.status === 'late' || !record?.phoneStored);

              const cardStyle = !student
                ? 'bg-slate-100/70 dark:bg-slate-900/40 border-dashed border-slate-200 dark:border-slate-800 text-slate-400 cursor-default'
                : isOnTimeStored
                ? 'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-400 dark:border-emerald-700 text-emerald-950 dark:text-emerald-100 hover:bg-emerald-100 dark:hover:bg-emerald-900/60 shadow-xs'
                : isWarning
                ? 'bg-amber-50 dark:bg-amber-950/60 border-amber-400 dark:border-amber-700 text-amber-950 dark:text-amber-100 hover:bg-amber-100 dark:hover:bg-amber-900/60 shadow-xs'
                : 'bg-white dark:bg-[#111c33] border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:border-rose-300 dark:hover:border-slate-600';

              return (
                <button
                  key={slot}
                  type="button"
                  disabled={!student}
                  onClick={() => handleSlotClick(student)}
                  title={
                    student
                      ? `Ô ${slotLabel} - ${student.hoTen} (${student.maHS})${
                          record
                            ? ` | ${record.status === 'on_time' ? 'Đúng giờ' : 'Đi trễ'} lúc ${record.timeDisplay} | ${
                                record.phoneStored ? 'Đã cất ĐT' : 'Chưa cất ĐT'
                              }`
                            : ' | Chưa điểm danh (nhấn để điểm danh & cất ĐT)'
                        }`
                      : `Ô ${slotLabel} - Trống`
                  }
                  className={`group relative rounded-xl border p-2.5 text-left transition-all active:scale-[0.97] flex flex-col justify-between min-h-[96px] ${cardStyle}`}
                >
                  <div className="flex items-center justify-between gap-1">
                    <span
                      className={`font-mono text-sm font-extrabold ${
                        isOnTimeStored
                          ? 'text-emerald-700 dark:text-emerald-300'
                          : isWarning
                          ? 'text-amber-700 dark:text-amber-300'
                          : 'text-slate-500 dark:text-slate-400'
                      }`}
                    >
                      {slotLabel}
                    </span>

                    {student ? (
                      isOnTimeStored ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                      ) : isWarning ? (
                        record?.phoneStored ? (
                          <Clock className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
                        ) : (
                          <AlertCircle className="w-4 h-4 text-rose-500 shrink-0" />
                        )
                      ) : (
                        <UserX className="w-3.5 h-3.5 text-slate-300 dark:text-slate-600 shrink-0" />
                      )
                    ) : null}
                  </div>

                  <div className="my-1.5">
                    {student ? (
                      <div className="text-[11px] font-bold leading-snug line-clamp-2">
                        {shortName(student.hoTen)}
                      </div>
                    ) : (
                      <div className="text-[10px] italic opacity-60">Ô trống</div>
                    )}
                  </div>

                  {student && (
                    <div className="flex items-center justify-between gap-1 pt-1 border-t border-black/5 dark:border-white/10 text-[10px] font-semibold">
                      {record ? (
                        <>
                          <span className="inline-flex items-center gap-0.5 truncate">
                            <Smartphone className="w-3 h-3 shrink-0" />
                            {record.phoneStored ? 'Đã cất' : 'Chưa cất'}
                          </span>
                          <span className="font-mono opacity-75">
                            {record.timeDisplay.slice(0, 5)}
                          </span>
                        </>
                      ) : (
                        <span className="text-rose-500/80 dark:text-rose-400/70">Chưa đến</span>
                      )}
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
