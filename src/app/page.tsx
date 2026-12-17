'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  BarChart3,
  BookOpen,
  CheckCircle2,
  Clock,
  Grid3X3,
  QrCode,
  Settings,
  Smartphone,
  Sparkles,
  UserCheck,
  Users,
} from 'lucide-react';
import { useAttendance } from '@/context/AttendanceContext';
import { SHIFT_LABELS } from '@/types/attendance';
import { formatLocalTime } from '@/data/mockStudents';

export default function HomePage() {
  const {
    hydrated,
    todayStr,
    settings,
    getStudentsByClass,
    getRecordsForSession,
    runDemoSimulation,
    updateSettings,
  } = useAttendance();

  const [nowTime, setNowTime] = useState('--:--:--');
  const [demoToast, setDemoToast] = useState<string | null>(null);

  useEffect(() => {
    const tick = () => setNowTime(formatLocalTime(new Date()));
    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, []);

  const classStudents = useMemo(
    () => getStudentsByClass(settings.selectedClass),
    [getStudentsByClass, settings.selectedClass]
  );

  const todayRecords = useMemo(
    () => getRecordsForSession(settings.selectedClass, todayStr, settings.selectedShift),
    [getRecordsForSession, settings.selectedClass, todayStr, settings.selectedShift]
  );

  const stats = useMemo(() => {
    const total = classStudents.length;
    const present = todayRecords.length;
    const onTime = todayRecords.filter((r) => r.status === 'on_time').length;
    const late = todayRecords.filter((r) => r.status === 'late').length;
    const phoneStored = todayRecords.filter((r) => r.phoneStored).length;
    const absent = Math.max(0, total - present);
    return { total, present, onTime, late, phoneStored, absent };
  }, [classStudents, todayRecords]);

  const handleQuickDemo = () => {
    const res = runDemoSimulation(10);
    if (res.created > 0) {
      setDemoToast(
        `Đã giả lập điểm danh ${res.created} học sinh lớp ${settings.selectedClass} (${res.onTime} đúng giờ, ${res.late} đi trễ).`
      );
    } else {
      setDemoToast(`Tất cả học sinh lớp ${settings.selectedClass} đã điểm danh ca này!`);
    }
    setTimeout(() => setDemoToast(null), 4500);
  };

  const modules = [
    {
      href: '/scan',
      title: '1. Trạm Quét QR Thông Minh',
      desc: 'Quét camera trực tiếp (Trước/Sau), chống quét lặp, phản hồi âm thanh Web Audio & chỉ định số ô tủ cất điện thoại.',
      icon: QrCode,
      accent: 'bg-[#1e3a8a] text-white',
      cta: 'Mở Trạm Quét',
      badge: `Chốt: ${settings.cutoffTimes[settings.selectedShift]}`,
    },
    {
      href: '/locker',
      title: '2. Sơ đồ Tủ Điện Thoại (60 Ô)',
      desc: 'Lưới tủ trực quan từ Ô 01 đến Ô 60 (sĩ số tới 60 học viên). Chạm trực tiếp từng ô để xác nhận đã cất điện thoại chỉ trong 10 giây.',
      icon: Grid3X3,
      accent: 'bg-teal-600 text-white',
      cta: 'Mở Sơ đồ Tủ',
      badge: `${stats.phoneStored}/${stats.total} đã cất máy`,
    },
    {
      href: '/students',
      title: '3. Danh sách & In Thẻ QR A4',
      desc: 'Quản lý danh sách học sinh, Import Excel/CSV, tạo mã QR tự động và in hàng loạt 8–12 thẻ/trang A4 có viền cắt.',
      icon: Users,
      accent: 'bg-slate-800 dark:bg-slate-700 text-white',
      cta: 'Quản lý & In Thẻ',
      badge: `${stats.total} học sinh`,
    },
    {
      href: '/reports',
      title: '4. Báo cáo & Google Sheets',
      desc: 'Biểu đồ chuyên cần Recharts, xuất file Excel (.xlsx) / CSV chuẩn UTF-8 và đồng bộ trực tiếp Google Sheets qua Webhook.',
      icon: BarChart3,
      accent: 'bg-emerald-700 text-white',
      cta: 'Xem Báo cáo',
      badge: settings.webhookUrl ? 'Webhook: Đã gắn' : 'LocalStorage',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Hero Banner */}
      <section className="relative overflow-hidden rounded-2xl bg-[#0f172a] text-white p-5 sm:p-8 shadow-md">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-teal-500/20 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-12 -bottom-20 h-60 w-60 rounded-full bg-blue-600/25 blur-3xl"
        />

        <div className="relative flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <div className="inline-flex flex-wrap items-center gap-2 text-xs font-medium text-teal-300">
              <span className="px-2.5 py-1 rounded-md bg-teal-500/15 border border-teal-400/30">
                DỰ ÁN STEM-STEAM • TT GDNN-GDTX THỦ ĐỨC
              </span>
              <span className="text-slate-400">Thầy Trương Minh Điệp</span>
            </div>

            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight leading-tight">
              Điểm danh QR tự động &amp; Quản lý tủ điện thoại lớp học
            </h1>

            <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
              Vận hành tức thì trên điện thoại và laptop — không cần máy chủ phức tạp. Quét thẻ học sinh trong 1 giây, tự động báo số ô cất điện thoại và đồng bộ thời gian thực về Google Sheets.
            </p>

            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <Link
                href="/scan"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-teal-500 hover:bg-teal-400 text-slate-950 font-bold text-sm transition-colors shadow-sm"
              >
                <QrCode className="w-4 h-4" />
                Bắt đầu Quét QR ngay
                <ArrowRight className="w-4 h-4" />
              </Link>

              <button
                type="button"
                onClick={handleQuickDemo}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-white font-semibold text-sm transition-colors"
              >
                <Sparkles className="w-4 h-4 text-amber-300" />
                Chế độ Demo Giả lập (10 lượt)
              </button>

              <Link
                href="/about"
                className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl text-slate-300 hover:text-white hover:bg-white/5 text-sm font-medium transition-colors"
              >
                <BookOpen className="w-4 h-4" />
                Hồ sơ STEM
              </Link>
            </div>
          </div>

          {/* Live Class & Shift Clock Widget */}
          <div className="bg-white/5 border border-white/10 rounded-xl p-4 sm:p-5 min-w-[250px] backdrop-blur-xs space-y-3">
            <div className="flex items-center justify-between text-xs text-slate-300">
              <span className="inline-flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-teal-400" />
                Giờ hệ thống
              </span>
              <span className="font-mono text-slate-400">{todayStr}</span>
            </div>

            <div className="font-mono text-3xl sm:text-4xl font-bold tracking-wider text-white">
              {nowTime}
            </div>

            <div className="flex items-center gap-1.5 pt-1">
              {(['morning', 'afternoon', 'evening'] as const).map((shift) => {
                const active = settings.selectedShift === shift;
                return (
                  <button
                    key={shift}
                    type="button"
                    onClick={() => updateSettings({ selectedShift: shift })}
                    className={`flex-1 py-1.5 px-2 rounded-lg text-xs font-semibold transition-colors ${
                      active
                        ? 'bg-teal-500 text-slate-950'
                        : 'bg-white/10 text-slate-300 hover:bg-white/15'
                    }`}
                  >
                    {SHIFT_LABELS[shift].short}
                  </button>
                );
              })}
            </div>

            <div className="text-xs text-slate-300 flex items-center justify-between gap-3 pt-1.5 border-t border-white/10">
              <span>Lớp đang chọn: <strong className="text-white">{settings.selectedClass}</strong></span>
              <span className="font-mono text-teal-300 shrink-0">
                Chốt {settings.cutoffTimes[settings.selectedShift]}
              </span>
            </div>
          </div>
        </div>
      </section>

      {demoToast && (
        <div className="rounded-xl border border-teal-200 dark:border-teal-800 bg-teal-50 dark:bg-teal-950/50 px-4 py-3 text-sm text-teal-900 dark:text-teal-200 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 font-medium">
            <Sparkles className="w-4 h-4 text-teal-600 dark:text-teal-400 shrink-0" />
            <span>{demoToast}</span>
          </div>
          <Link
            href="/locker"
            className="text-xs font-bold underline underline-offset-2 text-teal-700 dark:text-teal-300 shrink-0"
          >
            Xem Sơ đồ tủ →
          </Link>
        </div>
      )}

      {/* Quick Session KPI Strip */}
      <section aria-label="Thống kê nhanh hôm nay" className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
        <div className="rounded-xl bg-white dark:bg-[#111c33] border border-slate-200 dark:border-slate-800 p-4 shadow-2xs">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 text-xs font-medium">
            <span>Sĩ số lớp {settings.selectedClass}</span>
            <Users className="w-4 h-4 text-[#1e3a8a] dark:text-blue-400" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="font-mono text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
              {hydrated ? stats.total : '—'}
            </span>
            <span className="text-xs text-slate-500 dark:text-slate-400">học sinh</span>
          </div>
        </div>

        <div className="rounded-xl bg-white dark:bg-[#111c33] border border-slate-200 dark:border-slate-800 p-4 shadow-2xs">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 text-xs font-medium">
            <span>Đã có mặt</span>
            <UserCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="font-mono text-2xl sm:text-3xl font-bold text-emerald-600 dark:text-emerald-400">
              {hydrated ? stats.present : '—'}
            </span>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              ({stats.total > 0 ? Math.round((stats.present / stats.total) * 100) : 0}%)
            </span>
          </div>
        </div>

        <div className="rounded-xl bg-white dark:bg-[#111c33] border border-slate-200 dark:border-slate-800 p-4 shadow-2xs">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 text-xs font-medium">
            <span>Đúng giờ / Đi trễ</span>
            <CheckCircle2 className="w-4 h-4 text-teal-600 dark:text-teal-400" />
          </div>
          <div className="mt-2 flex items-baseline gap-2 font-mono">
            <span className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
              {hydrated ? stats.onTime : '—'}
            </span>
            <span className="text-slate-400">/</span>
            <span className="text-xl sm:text-2xl font-bold text-amber-600 dark:text-amber-400">
              {hydrated ? stats.late : '—'}
            </span>
          </div>
        </div>

        <div className="rounded-xl bg-white dark:bg-[#111c33] border border-slate-200 dark:border-slate-800 p-4 shadow-2xs">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 text-xs font-medium">
            <span>Đã cất điện thoại</span>
            <Smartphone className="w-4 h-4 text-teal-600 dark:text-teal-400" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="font-mono text-2xl sm:text-3xl font-bold text-teal-600 dark:text-teal-400">
              {hydrated ? stats.phoneStored : '—'}
            </span>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              / {stats.present} có mặt
            </span>
          </div>
        </div>
      </section>

      {/* 4 Core Module Navigation Cards */}
      <section aria-label="4 phân hệ chính" className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {modules.map((mod) => {
          const Icon = mod.icon;
          return (
            <Link
              key={mod.href}
              href={mod.href}
              className="group rounded-2xl bg-white dark:bg-[#111c33] border border-slate-200 dark:border-slate-800 p-5 sm:p-6 shadow-2xs hover:shadow-md hover:border-teal-500/50 dark:hover:border-teal-500/50 transition-all flex flex-col justify-between gap-4"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div className={`w-11 h-11 rounded-xl ${mod.accent} flex items-center justify-center shadow-xs`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-mono">
                    {mod.badge}
                  </span>
                </div>
                <div>
                  <h2 className="text-lg font-bold text-slate-900 dark:text-white group-hover:text-[#1e3a8a] dark:group-hover:text-teal-400 transition-colors">
                    {mod.title}
                  </h2>
                  <p className="mt-1 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                    {mod.desc}
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-slate-100 dark:border-slate-800/80 text-sm font-semibold text-[#1e3a8a] dark:text-teal-400">
                <span>{mod.cta}</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </div>
            </Link>
          );
        })}
      </section>

      {/* Quick Links to Settings & Ecosystem */}
      <section className="rounded-2xl bg-white dark:bg-[#111c33] border border-slate-200 dark:border-slate-800 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h3 className="font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Settings className="w-4 h-4 text-teal-600 dark:text-teal-400" />
            Kết nối Google Sheets miễn phí trong 3 bước (Zero-Config OAuth)
          </h3>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Dán URL Google Apps Script của lớp để tự động ghi nhận từng lượt quét mã QR vào trang tính Google Sheets riêng của giáo viên.
          </p>
        </div>
        <Link
          href="/settings"
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 dark:bg-teal-600 hover:bg-slate-800 dark:hover:bg-teal-500 text-white text-sm font-semibold shrink-0 transition-colors"
        >
          Cấu hình Webhook
          <ArrowRight className="w-4 h-4" />
        </Link>
      </section>
    </div>
  );
}
