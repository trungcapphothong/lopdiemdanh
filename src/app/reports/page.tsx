'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  Calendar,
  CheckCircle2,
  Cloud,
  CloudOff,
  Download,
  FileSpreadsheet,
  RotateCcw,
  Settings,
  Smartphone,
  Sparkles,
  Users,
} from 'lucide-react';
import { useAttendance } from '@/context/AttendanceContext';
import type { SessionShift } from '@/types/attendance';
import { SHIFT_LABELS } from '@/types/attendance';
import { formatLocalDate } from '@/data/mockStudents';
import { exportAttendanceCSV, exportAttendanceExcel } from '@/lib/exportExcel';

const PIE_COLORS = ['#10b981', '#f59e0b', '#94a3b8'];

export default function ReportsPage() {
  const {
    hydrated,
    todayStr,
    classes,
    records,
    settings,
    getStudentsByClass,
    getRecordsForSession,
    updateSettings,
    togglePhoneStored,
    runDemoSimulation,
    clearClassSessionRecords,
  } = useAttendance();

  const [pickedDate, setPickedDate] = useState<string | null>(null);
  const selectedDate = pickedDate ?? todayStr;
  const [toast, setToast] = useState<string | null>(null);

  const classStudents = useMemo(
    () => getStudentsByClass(settings.selectedClass),
    [getStudentsByClass, settings.selectedClass]
  );

  const sessionRecords = useMemo(
    () =>
      selectedDate
        ? getRecordsForSession(settings.selectedClass, selectedDate, settings.selectedShift)
        : [],
    [getRecordsForSession, settings.selectedClass, selectedDate, settings.selectedShift]
  );

  const recordMap = useMemo(() => {
    const map = new Map(sessionRecords.map((r) => [r.studentId, r]));
    return map;
  }, [sessionRecords]);

  const stats = useMemo(() => {
    const total = classStudents.length;
    const present = sessionRecords.length;
    const onTime = sessionRecords.filter((r) => r.status === 'on_time').length;
    const late = sessionRecords.filter((r) => r.status === 'late').length;
    const absent = Math.max(0, total - present);
    const phoneStored = sessionRecords.filter((r) => r.phoneStored).length;
    const attendanceRate = total > 0 ? Math.round((present / total) * 100) : 0;
    return { total, present, onTime, late, absent, phoneStored, attendanceRate };
  }, [classStudents, sessionRecords]);

  const pieData = useMemo(
    () => [
      { name: 'Đúng giờ', value: stats.onTime },
      { name: 'Đi trễ', value: stats.late },
      { name: 'Vắng mặt', value: stats.absent },
    ],
    [stats]
  );

  // 5-day attendance trend bar chart data
  const multiDayData = useMemo(() => {
    if (!selectedDate) return [];

    const days: Array<{
      dateLabel: string;
      fullDate: string;
      'Đúng giờ': number;
      'Đi trễ': number;
      'Vắng': number;
    }> = [];

    const baseDate = new Date(`${selectedDate}T00:00:00`);
    const total = classStudents.length;

    for (let offset = 4; offset >= 0; offset--) {
      const d = new Date(baseDate);
      d.setDate(baseDate.getDate() - offset);
      const iso = formatLocalDate(d);
      const dayRecs = records.filter(
        (r) =>
          r.lop === settings.selectedClass &&
          r.date === iso &&
          r.shift === settings.selectedShift
      );

      // If no shift-specific records for past seed days, fall back to any shift on that date
      const effectiveRecs =
        dayRecs.length > 0
          ? dayRecs
          : offset > 0
          ? records.filter((r) => r.lop === settings.selectedClass && r.date === iso)
          : [];

      const onTime = effectiveRecs.filter((r) => r.status === 'on_time').length;
      const late = effectiveRecs.filter((r) => r.status === 'late').length;
      const absent = Math.max(0, total - onTime - late);

      days.push({
        dateLabel: `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}`,
        fullDate: iso,
        'Đúng giờ': onTime,
        'Đi trễ': late,
        'Vắng': absent,
      });
    }

    return days;
  }, [selectedDate, records, settings.selectedClass, settings.selectedShift, classStudents.length]);

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast((prev) => (prev === msg ? null : prev)), 4000);
  };

  const handleDemo = () => {
    setPickedDate(null);
    const res = runDemoSimulation(10);
    notify(
      res.created > 0
        ? `Đã giả lập ${res.created} lượt điểm danh (${res.onTime} đúng giờ, ${res.late} đi trễ) cho lớp ${settings.selectedClass}!`
        : `Lớp ${settings.selectedClass} đã đủ sĩ số điểm danh trong ca hôm nay.`
    );
  };

  const handleExportXLSX = () => {
    exportAttendanceExcel({
      lop: settings.selectedClass,
      date: selectedDate,
      shift: settings.selectedShift,
      students: classStudents,
      records: sessionRecords,
    });
    notify(`Đã tải file DiemDanh_${settings.selectedClass}_${selectedDate}.xlsx`);
  };

  const handleExportCSV = () => {
    exportAttendanceCSV({
      lop: settings.selectedClass,
      date: selectedDate,
      shift: settings.selectedShift,
      students: classStudents,
      records: sessionRecords,
    });
    notify(`Đã tải file DiemDanh_${settings.selectedClass}_${selectedDate}.csv (UTF-8)`);
  };

  const handleClearToday = () => {
    clearClassSessionRecords(settings.selectedClass, selectedDate, settings.selectedShift);
    notify(`Đã xoá dữ liệu điểm danh lớp ${settings.selectedClass} ngày ${selectedDate}.`);
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Dashboard Báo cáo &amp; Thống kê Chuyên cần
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Theo dõi tỉ lệ Đúng giờ / Đi trễ / Vắng mặt, xuất file Excel/CSV chuẩn tiếng Việt và đồng bộ Google Sheets.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleDemo}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs sm:text-sm transition-colors"
          >
            <Sparkles className="w-4 h-4" />
            Demo Giả lập (10 lượt)
          </button>

          <Link
            href="/settings"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#111c33] hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-200 font-semibold text-xs sm:text-sm transition-colors"
          >
            <Settings className="w-4 h-4 text-teal-600 dark:text-teal-400" />
            Webhook Google Sheets
          </Link>
        </div>
      </div>

      {/* Filters & 1-Tap Export Bar */}
      <section className="rounded-2xl bg-white dark:bg-[#111c33] border border-slate-200 dark:border-slate-800 p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3 shadow-2xs">
        <div className="flex flex-wrap items-center gap-2.5">
          <select
            value={settings.selectedClass}
            onChange={(e) => updateSettings({ selectedClass: e.target.value })}
            aria-label="Chọn lớp báo cáo"
            className="h-10 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 text-sm font-bold text-slate-900 dark:text-white"
          >
            {classes.map((c) => (
              <option key={c.code} value={c.code}>
                {c.name}
              </option>
            ))}
          </select>

          <div className="relative">
            <Calendar className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setPickedDate(e.target.value || null)}
              aria-label="Chọn ngày báo cáo"
              className="h-10 pl-9 pr-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-mono text-sm font-semibold text-slate-900 dark:text-white"
            />
          </div>

          <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-800 h-10">
            {(['morning', 'afternoon', 'evening'] as SessionShift[]).map((shift) => (
              <button
                key={shift}
                type="button"
                onClick={() => updateSettings({ selectedShift: shift })}
                className={`px-3 py-1 rounded-lg text-xs font-semibold transition-colors ${
                  settings.selectedShift === shift
                    ? 'bg-[#1e3a8a] dark:bg-teal-600 text-white'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                {SHIFT_LABELS[shift].short}
              </button>
            ))}
          </div>
        </div>

        {/* 1-Tap Export Buttons */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleExportXLSX}
            className="inline-flex items-center gap-1.5 h-10 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs sm:text-sm transition-colors"
          >
            <FileSpreadsheet className="w-4 h-4" />
            Xuất Excel (.xlsx)
          </button>

          <button
            type="button"
            onClick={handleExportCSV}
            className="inline-flex items-center gap-1.5 h-10 px-3.5 rounded-xl bg-[#0f172a] dark:bg-slate-700 hover:opacity-90 text-white font-bold text-xs sm:text-sm transition-opacity"
          >
            <Download className="w-4 h-4" />
            Xuất CSV (UTF-8)
          </button>

          {sessionRecords.length > 0 && (
            <button
              type="button"
              onClick={handleClearToday}
              title="Xoá dữ liệu ca đang xem để test lại"
              className="inline-flex items-center gap-1.5 h-10 px-3 rounded-xl border border-rose-200 dark:border-rose-900 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 text-xs font-semibold transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Làm mới ca
            </button>
          )}
        </div>
      </section>

      {toast && (
        <div className="rounded-xl bg-teal-50 dark:bg-teal-950/60 border border-teal-200 dark:border-teal-800 px-4 py-2.5 text-sm font-semibold text-teal-900 dark:text-teal-200">
          {toast}
        </div>
      )}

      {/* KPI Row */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="rounded-2xl bg-white dark:bg-[#111c33] border border-slate-200 dark:border-slate-800 p-4 shadow-2xs">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500 dark:text-slate-400">
            <span>Tỉ lệ chuyên cần</span>
            <Users className="w-4 h-4 text-[#1e3a8a] dark:text-blue-400" />
          </div>
          <div className="mt-2 font-mono text-3xl font-extrabold text-slate-900 dark:text-white">
            {stats.attendanceRate}%
          </div>
          <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {stats.present}/{stats.total} học sinh có mặt
          </div>
        </div>

        <div className="rounded-2xl bg-white dark:bg-[#111c33] border border-slate-200 dark:border-slate-800 p-4 shadow-2xs">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500 dark:text-slate-400">
            <span>Điểm danh đúng giờ</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
          </div>
          <div className="mt-2 font-mono text-3xl font-extrabold text-emerald-600 dark:text-emerald-400">
            {stats.onTime}
          </div>
          <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Trước mốc {settings.cutoffTimes[settings.selectedShift]}
          </div>
        </div>

        <div className="rounded-2xl bg-white dark:bg-[#111c33] border border-slate-200 dark:border-slate-800 p-4 shadow-2xs">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500 dark:text-slate-400">
            <span>Đi trễ / Vắng mặt</span>
            <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
          </div>
          <div className="mt-2 font-mono text-3xl font-extrabold text-amber-600 dark:text-amber-400">
            {stats.late}{' '}
            <span className="text-lg font-bold text-slate-400">/ {stats.absent}</span>
          </div>
          <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {stats.late} đi trễ • {stats.absent} chưa điểm danh
          </div>
        </div>

        <div className="rounded-2xl bg-white dark:bg-[#111c33] border border-slate-200 dark:border-slate-800 p-4 shadow-2xs">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500 dark:text-slate-400">
            <span>Đã cất điện thoại</span>
            <Smartphone className="w-4 h-4 text-teal-600 dark:text-teal-400" />
          </div>
          <div className="mt-2 font-mono text-3xl font-extrabold text-teal-600 dark:text-teal-400">
            {stats.phoneStored}
          </div>
          <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {stats.present > 0
              ? `${Math.round((stats.phoneStored / stats.present) * 100)}% học sinh có mặt`
              : 'Chưa có dữ liệu ca này'}
          </div>
        </div>
      </section>

      {/* Recharts Visualizations */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Donut Chart */}
        <div className="lg:col-span-5 rounded-2xl bg-white dark:bg-[#111c33] border border-slate-200 dark:border-slate-800 p-5 shadow-2xs">
          <h2 className="font-bold text-slate-900 dark:text-white text-base">
            Tỉ lệ Đúng giờ / Đi trễ / Vắng mặt
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mb-3">
            Lớp {settings.selectedClass} • Ngày {selectedDate} ({SHIFT_LABELS[settings.selectedShift].label})
          </p>

          <div className="h-64 w-full">
            {hydrated ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="48%"
                    innerRadius={56}
                    outerRadius={86}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {pieData.map((entry, idx) => (
                      <Cell key={entry.name} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(value) => [`${value} học sinh`, 'Số lượng']}
                    contentStyle={{
                      borderRadius: '10px',
                      border: '1px solid #e2e8f0',
                      fontSize: '12px',
                    }}
                  />
                  <Legend verticalAlign="bottom" height={32} iconType="circle" />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-xs text-slate-400">
                Đang tải biểu đồ...
              </div>
            )}
          </div>
        </div>

        {/* 5-Day Bar Chart */}
        <div className="lg:col-span-7 rounded-2xl bg-white dark:bg-[#111c33] border border-slate-200 dark:border-slate-800 p-5 shadow-2xs">
          <h2 className="font-bold text-slate-900 dark:text-white text-base">
            Thống kê chuyên cần 5 ngày gần nhất
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mb-3">
            Biến động số lượng Đúng giờ, Đi trễ và Vắng mặt của lớp {settings.selectedClass}
          </p>

          <div className="h-64 w-full">
            {hydrated ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={multiDayData} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#94a3b8" opacity={0.25} />
                  <XAxis dataKey="dateLabel" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} allowDecimals={false} />
                  <Tooltip
                    contentStyle={{
                      borderRadius: '10px',
                      border: '1px solid #e2e8f0',
                      fontSize: '12px',
                    }}
                  />
                  <Legend iconType="circle" />
                  <Bar dataKey="Đúng giờ" stackId="a" fill="#10b981" radius={[0, 0, 0, 0]} />
                  <Bar dataKey="Đi trễ" stackId="a" fill="#f59e0b" radius={[0, 0, 0, 0]} />
                  <Bar dataKey="Vắng" stackId="a" fill="#94a3b8" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-xs text-slate-400">
                Đang tải biểu đồ...
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Detailed Attendance Table */}
      <section className="rounded-2xl bg-white dark:bg-[#111c33] border border-slate-200 dark:border-slate-800 overflow-hidden shadow-2xs">
        <div className="p-4 sm:p-5 border-b border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-bold text-slate-900 dark:text-white text-base">
              Bảng chi tiết điểm danh lớp {settings.selectedClass}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Hiển thị toàn bộ {classStudents.length} học sinh — có thể chạm trực tiếp cột Cất điện thoại để cập nhật.
            </p>
          </div>
          <span className="font-mono text-xs px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
            DiemDanh_{settings.selectedClass}_{selectedDate}
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-900/70 text-xs uppercase tracking-wider text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800">
                <th className="py-3 px-4 font-semibold">STT</th>
                <th className="py-3 px-4 font-semibold">Mã HS</th>
                <th className="py-3 px-4 font-semibold">Họ và Tên</th>
                <th className="py-3 px-4 font-semibold">Ô Tủ</th>
                <th className="py-3 px-4 font-semibold">Giờ quét</th>
                <th className="py-3 px-4 font-semibold">Trạng thái</th>
                <th className="py-3 px-4 font-semibold">Cất ĐT</th>
                <th className="py-3 px-4 font-semibold">Sheets</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {classStudents.map((s) => {
                const rec = recordMap.get(s.id);
                return (
                  <tr
                    key={s.id}
                    className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors"
                  >
                    <td className="py-2.5 px-4 font-mono text-xs text-slate-500">
                      {String(s.stt).padStart(2, '0')}
                    </td>
                    <td className="py-2.5 px-4 font-mono text-xs font-semibold text-slate-700 dark:text-slate-300">
                      {s.maHS}
                    </td>
                    <td className="py-2.5 px-4 font-semibold text-slate-900 dark:text-white">
                      {s.hoTen}
                    </td>
                    <td className="py-2.5 px-4 font-mono text-xs font-bold text-[#1e3a8a] dark:text-teal-400">
                      Ô {String(s.lockerNumber).padStart(2, '0')}
                    </td>
                    <td className="py-2.5 px-4 font-mono text-xs text-slate-600 dark:text-slate-300">
                      {rec ? rec.timeDisplay : '--:--:--'}
                    </td>
                    <td className="py-2.5 px-4">
                      {rec ? (
                        <span
                          className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-bold ${
                            rec.status === 'on_time'
                              ? 'bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-300'
                              : 'bg-amber-100 dark:bg-amber-900/40 text-amber-700 dark:text-amber-300'
                          }`}
                        >
                          {rec.status === 'on_time' ? 'Đúng giờ' : 'Đi trễ'}
                        </span>
                      ) : (
                        <span className="inline-flex px-2.5 py-0.5 rounded-full text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400">
                          Vắng mặt
                        </span>
                      )}
                    </td>
                    <td className="py-2.5 px-4">
                      <button
                        type="button"
                        onClick={() => togglePhoneStored(s, selectedDate, settings.selectedShift)}
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors ${
                          rec?.phoneStored
                            ? 'bg-teal-100 dark:bg-teal-900/50 text-teal-800 dark:text-teal-300'
                            : rec
                            ? 'bg-amber-100 dark:bg-amber-900/50 text-amber-800 dark:text-amber-300'
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 hover:bg-teal-50 dark:hover:bg-teal-950/40'
                        }`}
                      >
                        <Smartphone className="w-3 h-3" />
                        {rec ? (rec.phoneStored ? 'Đã cất' : 'Chưa cất') : 'Chấm nhanh'}
                      </button>
                    </td>
                    <td className="py-2.5 px-4">
                      {rec ? (
                        rec.synced ? (
                          <span
                            title="Đã đồng bộ / Lưu cục bộ"
                            className="inline-flex items-center gap-1 text-xs text-emerald-600 dark:text-emerald-400"
                          >
                            <Cloud className="w-3.5 h-3.5" />
                            OK
                          </span>
                        ) : (
                          <span
                            title="Đang chờ hàng đợi đồng bộ"
                            className="inline-flex items-center gap-1 text-xs text-amber-600 dark:text-amber-400"
                          >
                            <CloudOff className="w-3.5 h-3.5" />
                            Chờ
                          </span>
                        )
                      ) : (
                        <span className="text-xs text-slate-400">—</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
