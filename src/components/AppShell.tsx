'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  BarChart3,
  BookOpen,
  Cloud,
  CloudOff,
  Grid3X3,
  Home,
  Moon,
  QrCode,
  RefreshCw,
  Settings,
  Sun,
  Users,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useAttendance } from '@/context/AttendanceContext';
import { resolvePortalUrl } from '@/config/ecosystem';

const NAV_ITEMS = [
  { href: '/scan', label: 'Trạm Quét QR', shortLabel: 'Quét QR', icon: QrCode },
  { href: '/locker', label: 'Sơ đồ Tủ ĐT', shortLabel: 'Tủ ĐT', icon: Grid3X3 },
  { href: '/students', label: 'Danh sách & Thẻ QR', shortLabel: 'Thẻ QR', icon: Users },
  { href: '/reports', label: 'Báo cáo', shortLabel: 'Báo cáo', icon: BarChart3 },
  { href: '/settings', label: 'Cài đặt', shortLabel: 'Cài đặt', icon: Settings },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const {
    hydrated,
    isOnline,
    isSyncing,
    classes,
    settings,
    syncQueue,
    updateSettings,
    toggleDarkMode,
    syncQueueNow,
  } = useAttendance();

  const portal = hydrated
    ? resolvePortalUrl()
    : { url: 'https://thaydieppro.vercel.app/', label: 'thaydieppro.vercel.app', isLan: false };

  return (
    <div className="min-h-screen flex flex-col bg-[#f8fafc] dark:bg-[#0b1120] text-slate-900 dark:text-slate-100 transition-colors duration-200">
      {/* Top Educational Identity Bar + Main Nav */}
      <header className="no-print sticky top-0 z-40 border-b border-slate-200/80 dark:border-slate-800 bg-white/95 dark:bg-[#0f172a]/95 backdrop-blur-md">
        {/* Compact Brand Ribbon */}
        <div className="bg-[#0f172a] dark:bg-[#070c18] text-slate-200 border-b border-slate-800/80">
          <div className="max-w-7xl mx-auto px-3 sm:px-6 h-8 flex items-center justify-between text-[11px] sm:text-xs">
            <div className="flex items-center gap-2 truncate">
              <span className="inline-flex items-center gap-1.5 font-semibold text-teal-400">
                <span className="h-1.5 w-1.5 rounded-full bg-teal-400" />
                STEM-STEAM
              </span>
              <span className="text-slate-500">|</span>
              <span className="truncate text-slate-300">
                {settings.schoolName} — {settings.teacherName}
              </span>
            </div>
            <div className="hidden sm:flex items-center gap-3 shrink-0">
              <Link
                href="/about"
                className="inline-flex items-center gap-1 text-slate-300 hover:text-teal-300 transition-colors"
              >
                <BookOpen className="w-3.5 h-3.5" />
                Hồ sơ STEM
              </Link>
              <span className="text-slate-600">•</span>
              <a
                href={portal.url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-slate-300 hover:text-teal-300 transition-colors"
              >
                {portal.label}
              </a>
              <span className="text-slate-600">•</span>
              <a
                href="https://montinhoc.vercel.app"
                target="_blank"
                rel="noopener noreferrer"
                className="text-slate-300 hover:text-teal-300 transition-colors"
              >
                montinhoc.vercel.app
              </a>
            </div>
          </div>
        </div>

        {/* Main Header Bar */}
        <div className="max-w-7xl mx-auto px-3 sm:px-6 h-15 flex items-center justify-between gap-2">
          {/* Logo & Title */}
          <Link href="/" className="flex items-center gap-2.5 shrink-0 group">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#0f172a] via-[#1e3a8a] to-[#0d9488] flex items-center justify-center shadow-sm shrink-0 group-hover:scale-105 transition-transform">
              <QrCode className="w-5 h-5 text-white" />
            </div>
            <div className="leading-tight">
              <div className="flex items-center gap-1.5">
                <span className="font-bold text-sm sm:text-base tracking-tight text-slate-900 dark:text-white whitespace-nowrap">
                  Lopdiemdanh<span className="text-teal-600 dark:text-teal-400">.vercel.app</span>
                </span>
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 whitespace-nowrap hidden sm:block">
                Điểm danh QR &amp; Quản lý Điện thoại
              </p>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-1" aria-label="Điều hướng chính">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`inline-flex items-center gap-1.5 px-2.5 xl:px-3 py-2 rounded-lg text-xs xl:text-sm font-medium whitespace-nowrap transition-colors ${
                    active
                      ? 'bg-[#1e3a8a] text-white dark:bg-teal-600 dark:text-white shadow-xs'
                      : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/80 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {/* Right Quick Controls */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {/* Quick Class Picker */}
            {hydrated && (
              <label className="sr-only" htmlFor="header-class-select">
                Chọn lớp đang thao tác
              </label>
            )}
            <select
              id="header-class-select"
              value={settings.selectedClass}
              onChange={(e) => updateSettings({ selectedClass: e.target.value })}
              aria-label="Chọn lớp học"
              className="h-9 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-2.5 text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-teal-500"
            >
              {classes.map((c) => (
                <option key={c.code} value={c.code}>
                  Lớp {c.code}
                </option>
              ))}
            </select>

            {/* Sync Queue Indicator */}
            {syncQueue.length > 0 && (
              <button
                type="button"
                onClick={() => syncQueueNow()}
                disabled={isSyncing || !isOnline}
                title={`${syncQueue.length} bản ghi đang chờ đồng bộ Google Sheets`}
                className="inline-flex items-center gap-1 h-9 px-2.5 rounded-lg bg-amber-100 dark:bg-amber-900/40 text-amber-800 dark:text-amber-200 text-xs font-semibold hover:bg-amber-200 dark:hover:bg-amber-900/60 transition-colors"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
                <span>{syncQueue.length}</span>
              </button>
            )}

            {/* Online/Offline Pill (desktop/tablet) */}
            <span
              title={isOnline ? 'Đang trực tuyến' : 'Ngoại tuyến — Lưu cục bộ'}
              className={`hidden sm:inline-flex items-center gap-1 h-9 px-2.5 rounded-lg text-xs font-medium border ${
                isOnline
                  ? 'border-emerald-200 dark:border-emerald-800/60 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300'
                  : 'border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300'
              }`}
            >
              {isOnline ? <Cloud className="w-3.5 h-3.5" /> : <CloudOff className="w-3.5 h-3.5" />}
              <span className="hidden xl:inline">{isOnline ? 'Sẵn sàng' : 'Offline'}</span>
            </span>

            {/* Sound Toggle */}
            <button
              type="button"
              onClick={() => updateSettings({ soundEnabled: !settings.soundEnabled })}
              aria-label={settings.soundEnabled ? 'Tắt âm thanh quét' : 'Bật âm thanh quét'}
              title={settings.soundEnabled ? 'Âm thanh: Đang bật' : 'Âm thanh: Đang tắt'}
              className="w-9 h-9 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
            >
              {settings.soundEnabled ? (
                <Volume2 className="w-4 h-4 text-teal-600 dark:text-teal-400" />
              ) : (
                <VolumeX className="w-4 h-4 text-slate-400" />
              )}
            </button>

            {/* Dark Mode Toggle */}
            <button
              type="button"
              onClick={toggleDarkMode}
              aria-label="Chuyển đổi giao diện Sáng / Tối"
              title={settings.darkMode ? 'Chế độ tối' : 'Chế độ sáng'}
              className="w-9 h-9 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
            >
              {settings.darkMode ? (
                <Sun className="w-4 h-4 text-amber-400" />
              ) : (
                <Moon className="w-4 h-4 text-slate-600" />
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-3 sm:px-6 py-4 sm:py-6 pb-24 lg:pb-8">
        {children}
      </main>

      {/* Desktop Footer */}
      <footer className="no-print hidden lg:block border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0f172a] py-4">
        <div className="max-w-7xl mx-auto px-6 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500 dark:text-slate-400">
          <div>
            <strong className="text-slate-700 dark:text-slate-200">Lopdiemdanh.vercel.app</strong> — Dự án STEM-STEAM: Điểm danh QR &amp; Quản lý Điện thoại trong giờ học
          </div>
          <div className="flex items-center gap-4">
            <span>{settings.teacherName} ({settings.schoolName})</span>
            <Link href="/about" className="text-teal-600 dark:text-teal-400 hover:underline font-medium">
              Hồ sơ STEM
            </Link>
            <a
              href={portal.url}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-teal-600 dark:hover:text-teal-400"
            >
              {portal.label}
            </a>
            <a
              href="https://montinhoc.vercel.app"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-teal-600 dark:hover:text-teal-400"
            >
              montinhoc.vercel.app
            </a>
          </div>
        </div>
      </footer>

      {/* Mobile Bottom Navigation */}
      <nav
        aria-label="Điều hướng di động"
        className="no-print lg:hidden fixed bottom-0 inset-x-0 z-40 border-t border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-[#0f172a]/95 backdrop-blur-md pb-[env(safe-area-inset-bottom)]"
      >
        <div className="grid grid-cols-6 h-16">
          <Link
            href="/"
            className={`flex flex-col items-center justify-center gap-0.5 text-[10px] font-medium ${
              pathname === '/'
                ? 'text-[#1e3a8a] dark:text-teal-400'
                : 'text-slate-500 dark:text-slate-400'
            }`}
          >
            <Home className="w-5 h-5" />
            <span>Trang chủ</span>
          </Link>
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex flex-col items-center justify-center gap-0.5 text-[10px] font-medium ${
                  active
                    ? 'text-[#1e3a8a] dark:text-teal-400 font-semibold'
                    : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                <Icon className="w-5 h-5" />
                <span>{item.shortLabel}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
