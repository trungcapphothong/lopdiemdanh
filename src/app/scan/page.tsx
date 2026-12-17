'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import {
  AlertTriangle,
  Camera,
  CameraOff,
  CheckCircle2,
  Clock,
  Grid3X3,
  Plus,
  RefreshCw,
  Search,
  Smartphone,
  Sparkles,
  Trash2,
  UserCheck,
  X,
  XCircle,
} from 'lucide-react';
import { useAttendance } from '@/context/AttendanceContext';
import type { ScanOutcome, SessionShift, Student } from '@/types/attendance';
import { SHIFT_LABELS } from '@/types/attendance';
import { formatLocalTime } from '@/data/mockStudents';

type Html5QrcodeInstance = {
  start: (
    cameraIdOrConfig: string | { facingMode: string },
    configuration: { fps?: number; qrbox?: { width: number; height: number } | number; aspectRatio?: number },
    qrCodeSuccessCallback: (decodedText: string) => void,
    qrCodeErrorCallback?: (errorMessage: string) => void
  ) => Promise<null>;
  stop: () => Promise<void>;
  clear: () => void;
  isScanning?: boolean;
};

export default function ScanPage() {
  const {
    todayStr,
    classes,
    settings,
    getStudentsByClass,
    getRecordsForSession,
    updateSettings,
    addClass,
    processScan,
    togglePhoneStored,
    removeAttendanceRecord,
    runDemoSimulation,
  } = useAttendance();

  const [nowTime, setNowTime] = useState('--:--:--');
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraBusy, setCameraBusy] = useState(false);
  const [facingMode, setFacingMode] = useState<'environment' | 'user'>('environment');
  const [cameraError, setCameraError] = useState<string | null>(null);

  const [manualQuery, setManualQuery] = useState('');
  const [activeOutcome, setActiveOutcome] = useState<ScanOutcome | null>(null);
  const [showAddClass, setShowAddClass] = useState(false);
  const [newClassCode, setNewClassCode] = useState('');

  const scannerRef = useRef<Html5QrcodeInstance | null>(null);
  const popupTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const processScanRef = useRef(processScan);

  useEffect(() => {
    processScanRef.current = processScan;
  }, [processScan]);

  useEffect(() => {
    const tick = () => setNowTime(formatLocalTime(new Date()));
    tick();
    const t = setInterval(tick, 1000);
    return () => clearInterval(t);
  }, []);

  const classStudents = useMemo(
    () => getStudentsByClass(settings.selectedClass),
    [getStudentsByClass, settings.selectedClass]
  );

  const sessionRecords = useMemo(
    () => getRecordsForSession(settings.selectedClass, todayStr, settings.selectedShift),
    [getRecordsForSession, settings.selectedClass, todayStr, settings.selectedShift]
  );

  const checkedStudentIds = useMemo(
    () => new Set(sessionRecords.map((r) => r.studentId)),
    [sessionRecords]
  );

  const showOutcomePopup = useCallback((outcome: ScanOutcome) => {
    if (outcome.type === 'cooldown') return;
    setActiveOutcome(outcome);
    if (popupTimerRef.current) clearTimeout(popupTimerRef.current);
    popupTimerRef.current = setTimeout(() => {
      setActiveOutcome(null);
    }, 5000);
  }, []);

  const stopCamera = useCallback(async () => {
    const instance = scannerRef.current;
    if (!instance) {
      setCameraActive(false);
      return;
    }
    try {
      await instance.stop();
    } catch {
      // Ignore if already stopped
    }
    try {
      instance.clear();
    } catch {
      // Ignore clear error
    }
    scannerRef.current = null;
    setCameraActive(false);
  }, []);

  const startCamera = useCallback(
    async (mode: 'environment' | 'user') => {
      setCameraError(null);
      setCameraBusy(true);
      await stopCamera();

      try {
        const { Html5Qrcode } = await import('html5-qrcode');
        const qrReader = new Html5Qrcode('qr-reader') as unknown as Html5QrcodeInstance;
        scannerRef.current = qrReader;

        await qrReader.start(
          { facingMode: mode },
          {
            fps: 10,
            qrbox: { width: 240, height: 240 },
          },
          (decodedText: string) => {
            const outcome = processScanRef.current(decodedText);
            showOutcomePopup(outcome);
          },
          () => {
            // Normal frame without QR code
          }
        );

        setCameraActive(true);
      } catch (err) {
        scannerRef.current = null;
        setCameraActive(false);
        const msg = err instanceof Error ? err.message : String(err);
        if (msg.toLowerCase().includes('permission') || msg.toLowerCase().includes('notallowed')) {
          setCameraError(
            'Trình duyệt chưa được cấp quyền truy cập Camera. Vui lòng bật quyền Camera (trên HTTPS hoặc localhost) rồi nhấn "Bật Camera".'
          );
        } else if (msg.toLowerCase().includes('notfound') || msg.toLowerCase().includes('device')) {
          setCameraError(
            'Không tìm thấy thiết bị Camera trên máy này. Bạn có thể dùng ô "Nhập tay / Tìm nhanh" hoặc nút "Demo 10 lượt" bên dưới.'
          );
        } else {
          setCameraError(
            `Không thể khởi động Camera (${msg}). Hãy thử đổi Camera Trước/Sau hoặc dùng chế độ nhập tay.`
          );
        }
      } finally {
        setCameraBusy(false);
      }
    },
    [stopCamera, showOutcomePopup]
  );

  // Stop camera on unmount
  useEffect(() => {
    return () => {
      if (popupTimerRef.current) clearTimeout(popupTimerRef.current);
      if (scannerRef.current) {
        scannerRef.current.stop().catch(() => {});
        scannerRef.current = null;
      }
    };
  }, []);

  const handleSwitchCamera = async () => {
    const nextMode = facingMode === 'environment' ? 'user' : 'environment';
    setFacingMode(nextMode);
    if (cameraActive) {
      await startCamera(nextMode);
    }
  };

  const manualMatches = useMemo(() => {
    const q = manualQuery.trim().toLowerCase();
    if (!q) return [];
    return classStudents
      .filter(
        (s) =>
          String(s.stt) === q ||
          String(s.stt).padStart(2, '0') === q ||
          s.maHS.toLowerCase().includes(q) ||
          s.hoTen.toLowerCase().includes(q)
      )
      .sort((a, b) => {
        const aExact =
          String(a.stt) === q ||
          String(a.stt).padStart(2, '0') === q ||
          a.maHS.toLowerCase() === q
            ? 0
            : 1;
        const bExact =
          String(b.stt) === q ||
          String(b.stt).padStart(2, '0') === q ||
          b.maHS.toLowerCase() === q
            ? 0
            : 1;
        if (aExact !== bExact) return aExact - bExact;
        return a.stt - b.stt;
      })
      .slice(0, 6);
  }, [manualQuery, classStudents]);

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = manualQuery.trim();
    if (!q) return;

    if (manualMatches.length === 1) {
      const outcome = processScan(manualMatches[0].maHS, { manual: true });
      showOutcomePopup(outcome);
      setManualQuery('');
      return;
    }

    const outcome = processScan(q, { manual: true });
    showOutcomePopup(outcome);
    if (outcome.type !== 'not_found') {
      setManualQuery('');
    }
  };

  const handleManualPick = (student: Student) => {
    const outcome = processScan(student.maHS, { manual: true });
    showOutcomePopup(outcome);
    setManualQuery('');
  };

  const handleAddClassSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (addClass(newClassCode)) {
      setNewClassCode('');
      setShowAddClass(false);
    }
  };

  const handleDemo10 = () => {
    const res = runDemoSimulation(10);
    if (res.created > 0) {
      const latestStudent = classStudents.find((s) => !checkedStudentIds.has(s.id)) ?? classStudents[0];
      showOutcomePopup({
        type: 'on_time',
        message: `Giả lập thành công ${res.created} lượt quét (${res.onTime} đúng giờ, ${res.late} đi trễ)!`,
        student: latestStudent,
      });
    } else {
      showOutcomePopup({
        type: 'duplicate',
        message: `Lớp ${settings.selectedClass} đã đủ sĩ số điểm danh trong ca này.`,
      });
    }
  };

  const presentCount = sessionRecords.length;
  const onTimeCount = sessionRecords.filter((r) => r.status === 'on_time').length;
  const lateCount = sessionRecords.filter((r) => r.status === 'late').length;

  return (
    <div className="space-y-5">
      {/* Page Title & Quick Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Trạm Quét QR Thông Minh
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Quét thẻ học sinh bằng Camera trực tiếp — tự động phân loại Đúng giờ / Đi trễ &amp; báo số ô cất điện thoại.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleDemo10}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs sm:text-sm transition-colors shadow-xs"
          >
            <Sparkles className="w-4 h-4" />
            Demo 10 lượt
          </button>
          <Link
            href="/locker"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#111c33] hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-200 font-semibold text-xs sm:text-sm transition-colors"
          >
            <Grid3X3 className="w-4 h-4 text-teal-600 dark:text-teal-400" />
            Sơ đồ Tủ ĐT ({presentCount}/{classStudents.length})
          </Link>
        </div>
      </div>

      {/* Prominent Scan Result Popup Modal/Banner */}
      {activeOutcome && (
        <div
          role="status"
          aria-live="polite"
          className={`relative rounded-2xl border-2 p-4 sm:p-5 shadow-lg transition-all ${
            activeOutcome.type === 'on_time'
              ? 'bg-emerald-50 dark:bg-emerald-950/70 border-emerald-500 text-emerald-950 dark:text-emerald-50'
              : activeOutcome.type === 'late'
              ? 'bg-amber-50 dark:bg-amber-950/70 border-amber-500 text-amber-950 dark:text-amber-50'
              : activeOutcome.type === 'duplicate'
              ? 'bg-orange-50 dark:bg-orange-950/70 border-orange-500 text-orange-950 dark:text-orange-50'
              : 'bg-rose-50 dark:bg-rose-950/70 border-rose-500 text-rose-950 dark:text-rose-50'
          }`}
        >
          <button
            type="button"
            onClick={() => setActiveOutcome(null)}
            aria-label="Đóng thông báo"
            className="absolute top-3 right-3 p-1.5 rounded-lg hover:bg-black/10 dark:hover:bg-white/10 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>

          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pr-6">
            <div className="flex items-start gap-3.5">
              <div className="mt-0.5 shrink-0">
                {activeOutcome.type === 'on_time' && (
                  <CheckCircle2 className="w-9 h-9 text-emerald-600 dark:text-emerald-400" />
                )}
                {activeOutcome.type === 'late' && (
                  <Clock className="w-9 h-9 text-amber-600 dark:text-amber-400" />
                )}
                {activeOutcome.type === 'duplicate' && (
                  <AlertTriangle className="w-9 h-9 text-orange-600 dark:text-orange-400" />
                )}
                {activeOutcome.type === 'not_found' && (
                  <XCircle className="w-9 h-9 text-rose-600 dark:text-rose-400" />
                )}
              </div>

              <div className="space-y-1">
                <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider">
                  <span>
                    {activeOutcome.type === 'on_time'
                      ? 'ĐIỂM DANH ĐÚNG GIỜ'
                      : activeOutcome.type === 'late'
                      ? 'ĐIỂM DANH ĐI TRỄ'
                      : activeOutcome.type === 'duplicate'
                      ? 'ĐÃ ĐIỂM DANH TRƯỚC ĐÓ'
                      : 'KHÔNG NHẬN DIỆN ĐƯỢC MÃ'}
                  </span>
                  {activeOutcome.record && (
                    <span className="font-mono px-2 py-0.5 rounded bg-black/10 dark:bg-white/15">
                      {activeOutcome.record.timeDisplay}
                    </span>
                  )}
                </div>

                {activeOutcome.student ? (
                  <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight">
                    {activeOutcome.student.hoTen}
                  </h2>
                ) : null}

                <p className="text-sm opacity-90 font-medium">{activeOutcome.message}</p>

                {activeOutcome.student && (
                  <p className="text-xs opacity-75 font-mono">
                    Lớp {activeOutcome.student.lop} • Mã HS: {activeOutcome.student.maHS} • STT:{' '}
                    {String(activeOutcome.student.stt).padStart(2, '0')}
                  </p>
                )}
              </div>
            </div>

            {/* Highlighted Phone Locker Assignment Callout */}
            {activeOutcome.student && (
              <div className="flex items-center gap-3 rounded-xl bg-white/90 dark:bg-[#0f172a]/90 text-slate-900 dark:text-white px-4 py-3 border border-black/10 dark:border-white/15 shadow-sm shrink-0">
                <div className="w-12 h-12 rounded-xl bg-[#1e3a8a] dark:bg-teal-600 text-white flex flex-col items-center justify-center font-mono leading-none">
                  <span className="text-[10px] opacity-80">Ô</span>
                  <span className="text-xl font-extrabold">
                    {String(activeOutcome.student.lockerNumber).padStart(2, '0')}
                  </span>
                </div>
                <div>
                  <div className="text-xs font-medium text-slate-500 dark:text-slate-400 flex items-center gap-1">
                    <Smartphone className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400" />
                    Hướng dẫn cất thiết bị
                  </div>
                  <div className="text-sm sm:text-base font-extrabold text-[#1e3a8a] dark:text-teal-300">
                    Cất điện thoại vào Ô số {String(activeOutcome.student.lockerNumber).padStart(2, '0')}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Session Configuration Bar */}
      <section className="rounded-2xl bg-white dark:bg-[#111c33] border border-slate-200 dark:border-slate-800 p-4 shadow-2xs">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 items-end">
          {/* Class selector + Add class */}
          <div>
            <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">
              Lớp điểm danh
            </label>
            <div className="flex gap-1.5">
              <select
                value={settings.selectedClass}
                onChange={(e) => updateSettings({ selectedClass: e.target.value })}
                className="flex-1 h-10 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 text-sm font-bold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-teal-500"
              >
                {classes.map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.name}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={() => setShowAddClass((v) => !v)}
                title="Thêm lớp mới"
                className="h-10 w-10 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 flex items-center justify-center text-slate-700 dark:text-slate-200"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Shift selector */}
          <div>
            <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">
              Ca học
            </label>
            <div className="grid grid-cols-3 gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-800 h-10">
              {(['morning', 'afternoon', 'evening'] as SessionShift[]).map((shift) => (
                <button
                  key={shift}
                  type="button"
                  onClick={() => updateSettings({ selectedShift: shift })}
                  className={`rounded-md text-xs font-semibold transition-colors ${
                    settings.selectedShift === shift
                      ? 'bg-[#1e3a8a] dark:bg-teal-600 text-white shadow-2xs'
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {SHIFT_LABELS[shift].short}
                </button>
              ))}
            </div>
          </div>

          {/* Cutoff time */}
          <div>
            <label
              htmlFor="cutoff-time-input"
              className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1"
            >
              Giờ chốt đúng giờ ({SHIFT_LABELS[settings.selectedShift].short})
            </label>
            <input
              id="cutoff-time-input"
              type="time"
              step={1}
              value={settings.cutoffTimes[settings.selectedShift]}
              onChange={(e) => {
                const val = e.target.value.length === 5 ? `${e.target.value}:00` : e.target.value;
                updateSettings({
                  cutoffTimes: {
                    ...settings.cutoffTimes,
                    [settings.selectedShift]: val,
                  },
                });
              }}
              className="w-full h-10 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 font-mono text-sm font-semibold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-teal-500"
            />
          </div>

          {/* Cooldown anti-repeat */}
          <div>
            <label
              htmlFor="cooldown-select"
              className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1"
            >
              Chống quét lặp (Cooldown)
            </label>
            <select
              id="cooldown-select"
              value={settings.cooldownSeconds}
              onChange={(e) => updateSettings({ cooldownSeconds: Number(e.target.value) })}
              className="w-full h-10 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 text-sm font-medium text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-teal-500"
            >
              <option value={1}>1 giây (nhanh)</option>
              <option value={3}>3 giây (khuyến nghị)</option>
              <option value={5}>5 giây (an toàn)</option>
            </select>
          </div>

          {/* Live Clock & Auto-store phone */}
          <div className="flex flex-col justify-between h-10">
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-500 dark:text-slate-400">Hiện tại:</span>
              <span className="font-mono font-bold text-[#1e3a8a] dark:text-teal-400">
                {nowTime}
              </span>
            </div>
            <label className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-700 dark:text-slate-300 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={settings.autoStorePhoneOnScan}
                onChange={(e) => updateSettings({ autoStorePhoneOnScan: e.target.checked })}
                className="rounded border-slate-300 text-teal-600 focus:ring-teal-500"
              />
              Tự đánh dấu đã cất ĐT
            </label>
          </div>
        </div>

        {/* Inline Add Class Form */}
        {showAddClass && (
          <form
            onSubmit={handleAddClassSubmit}
            className="mt-3 pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center gap-2"
          >
            <input
              type="text"
              placeholder="Nhập mã lớp mới (VD: 11A2, 12A5...)"
              value={newClassCode}
              onChange={(e) => setNewClassCode(e.target.value)}
              className="h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
            />
            <button
              type="submit"
              className="h-9 px-3.5 rounded-lg bg-[#1e3a8a] dark:bg-teal-600 text-white text-xs font-bold hover:opacity-90"
            >
              Tạo lớp
            </button>
            <button
              type="button"
              onClick={() => setShowAddClass(false)}
              className="h-9 px-3 rounded-lg text-xs text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              Huỷ
            </button>
          </form>
        )}
      </section>

      {/* Main 2-Column Scanner Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left: Live Camera & Manual Fallback */}
        <div className="lg:col-span-7 space-y-4">
          {/* Camera Card */}
          <div className="rounded-2xl bg-white dark:bg-[#111c33] border border-slate-200 dark:border-slate-800 p-4 sm:p-5 shadow-2xs space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span
                  className={`h-2.5 w-2.5 rounded-full ${
                    cameraActive ? 'bg-emerald-500 animate-pulse' : 'bg-slate-300 dark:bg-slate-600'
                  }`}
                />
                <h2 className="font-bold text-slate-900 dark:text-white text-sm sm:text-base">
                  Camera Quét Mã QR ({facingMode === 'environment' ? 'Camera Sau' : 'Camera Trước'})
                </h2>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleSwitchCamera}
                  disabled={cameraBusy}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  Đổi Camera
                </button>

                {cameraActive ? (
                  <button
                    type="button"
                    onClick={stopCamera}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold transition-colors"
                  >
                    <CameraOff className="w-3.5 h-3.5" />
                    Tắt Camera
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => startCamera(facingMode)}
                    disabled={cameraBusy}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-teal-600 hover:bg-teal-500 text-white text-xs font-bold transition-colors"
                  >
                    <Camera className="w-3.5 h-3.5" />
                    {cameraBusy ? 'Đang mở...' : 'Bật Camera'}
                  </button>
                )}
              </div>
            </div>

            {/* Scanner Viewport */}
            <div className="relative overflow-hidden rounded-xl bg-slate-950 aspect-[4/3] sm:aspect-[16/10] flex items-center justify-center border border-slate-800">
              <div id="qr-reader" className="w-full h-full" />

              {!cameraActive && (
                <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center text-slate-300 space-y-3 bg-slate-950/90">
                  <div className="w-16 h-16 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center">
                    <Camera className="w-8 h-8 text-teal-400" />
                  </div>
                  <div className="space-y-1 max-w-sm">
                    <p className="font-semibold text-white">Camera đang ở chế độ chờ</p>
                    <p className="text-xs text-slate-400">
                      Nhấn <strong>&ldquo;Bật Camera&rdquo;</strong> để bắt đầu quét thẻ QR học sinh liên tục (hỗ trợ cả webcam laptop và điện thoại iOS/Android).
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => startCamera(facingMode)}
                    disabled={cameraBusy}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-teal-500 hover:bg-teal-400 text-slate-950 font-bold text-sm transition-colors"
                  >
                    <Camera className="w-4 h-4" />
                    {cameraBusy ? 'Đang kết nối Camera...' : 'Mở Camera Quét QR'}
                  </button>
                </div>
              )}

              {cameraActive && (
                <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                  <div className="relative w-52 h-52 sm:w-60 sm:h-60 border-2 border-teal-400/80 rounded-2xl shadow-[0_0_0_9999px_rgba(2,6,23,0.45)] overflow-hidden">
                    <div className="w-full h-0.5 bg-teal-400 shadow-[0_0_12px_#14b8a6] animate-scanline" />
                  </div>
                </div>
              )}
            </div>

            {cameraError && (
              <div className="rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 px-3.5 py-2.5 text-xs text-rose-800 dark:text-rose-200">
                {cameraError}
              </div>
            )}
          </div>

          {/* Manual Check-in Fallback */}
          <div className="rounded-2xl bg-white dark:bg-[#111c33] border border-slate-200 dark:border-slate-800 p-4 sm:p-5 shadow-2xs space-y-3">
            <div>
              <h2 className="font-bold text-slate-900 dark:text-white text-sm sm:text-base">
                Nhập tay / Tìm nhanh học sinh (khi thẻ QR mờ hoặc rách)
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Gõ STT (ví dụ: <code className="font-mono">12</code>), Mã HS (<code className="font-mono">{settings.selectedClass}01</code>), hoặc Tên học sinh rồi nhấn Enter.
              </p>
            </div>

            <form onSubmit={handleManualSubmit} className="flex gap-2">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={manualQuery}
                  onChange={(e) => setManualQuery(e.target.value)}
                  placeholder={`Tìm STT, Mã HS hoặc tên lớp ${settings.selectedClass}...`}
                  className="w-full h-11 pl-9 pr-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-teal-500"
                />
              </div>
              <button
                type="submit"
                className="h-11 px-4 rounded-xl bg-[#1e3a8a] dark:bg-teal-600 hover:opacity-90 text-white font-bold text-sm shrink-0 transition-opacity"
              >
                Điểm danh
              </button>
            </form>

            {manualMatches.length > 0 && (
              <div className="divide-y divide-slate-100 dark:divide-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 overflow-hidden">
                {manualMatches.map((s) => {
                  const done = checkedStudentIds.has(s.id);
                  return (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => handleManualPick(s)}
                      className="w-full px-3.5 py-2.5 flex items-center justify-between text-left bg-white dark:bg-slate-900/60 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="font-mono text-xs font-bold px-2 py-1 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200">
                          Ô {String(s.lockerNumber).padStart(2, '0')}
                        </span>
                        <div className="min-w-0">
                          <div className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                            {s.hoTen}
                          </div>
                          <div className="text-xs font-mono text-slate-500 dark:text-slate-400">
                            {s.maHS} • Lớp {s.lop}
                          </div>
                        </div>
                      </div>
                      <span
                        className={`text-xs font-bold px-2.5 py-1 rounded-full shrink-0 ${
                          done
                            ? 'bg-emerald-100 dark:bg-emerald-900/50 text-emerald-700 dark:text-emerald-300'
                            : 'bg-teal-600 text-white'
                        }`}
                      >
                        {done ? 'Đã điểm danh' : 'Chọn điểm danh'}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Right: Live Session Feed */}
        <div className="lg:col-span-5 rounded-2xl bg-white dark:bg-[#111c33] border border-slate-200 dark:border-slate-800 p-4 sm:p-5 shadow-2xs flex flex-col">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
            <div>
              <h2 className="font-bold text-slate-900 dark:text-white text-sm sm:text-base flex items-center gap-2">
                <UserCheck className="w-4 h-4 text-teal-600 dark:text-teal-400" />
                Lượt quét hôm nay — Lớp {settings.selectedClass}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {SHIFT_LABELS[settings.selectedShift].label} ({todayStr})
              </p>
            </div>
            <div className="flex items-center gap-1.5 font-mono text-xs">
              <span className="px-2 py-1 rounded-md bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-300 font-bold">
                {onTimeCount} đúng
              </span>
              <span className="px-2 py-1 rounded-md bg-amber-100 dark:bg-amber-900/40 text-amber-700 dark:text-amber-300 font-bold">
                {lateCount} trễ
              </span>
            </div>
          </div>

          <div className="flex-1 mt-3 space-y-2 max-h-[520px] overflow-y-auto pr-1">
            {sessionRecords.length === 0 ? (
              <div className="py-12 text-center space-y-2 text-slate-400">
                <UserCheck className="w-10 h-10 mx-auto opacity-40" />
                <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
                  Chưa có học sinh nào điểm danh trong ca này.
                </p>
                <p className="text-xs">
                  Bật Camera để quét thẻ QR hoặc nhấn <strong>Demo 10 lượt</strong> để xem thử.
                </p>
              </div>
            ) : (
              sessionRecords.map((rec) => {
                const studentObj = classStudents.find((s) => s.id === rec.studentId) ?? {
                  id: rec.studentId,
                  stt: rec.stt,
                  maHS: rec.maHS,
                  hoTen: rec.hoTen,
                  lop: rec.lop,
                  lockerNumber: rec.lockerNumber,
                };

                return (
                  <div
                    key={rec.id}
                    className="rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 p-3 flex items-center justify-between gap-2"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div
                        className={`w-10 h-10 rounded-lg font-mono text-xs font-extrabold flex flex-col items-center justify-center shrink-0 ${
                          rec.status === 'on_time'
                            ? 'bg-emerald-600 text-white'
                            : 'bg-amber-500 text-slate-950'
                        }`}
                      >
                        <span className="text-[9px] leading-none opacity-80">Ô</span>
                        <span>{String(rec.lockerNumber).padStart(2, '0')}</span>
                      </div>

                      <div className="min-w-0">
                        <div className="text-sm font-bold text-slate-900 dark:text-white truncate">
                          {rec.hoTen}
                        </div>
                        <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 font-mono">
                          <span>{rec.timeDisplay}</span>
                          <span>•</span>
                          <span
                            className={
                              rec.status === 'on_time'
                                ? 'text-emerald-600 dark:text-emerald-400 font-semibold'
                                : 'text-amber-600 dark:text-amber-400 font-semibold'
                            }
                          >
                            {rec.status === 'on_time' ? 'Đúng giờ' : 'Đi trễ'}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => togglePhoneStored(studentObj, todayStr, settings.selectedShift)}
                        title={rec.phoneStored ? 'Đã cất điện thoại (nhấn để đổi)' : 'Chưa cất điện thoại (nhấn để xác nhận)'}
                        className={`px-2 py-1 rounded-lg text-[11px] font-bold inline-flex items-center gap-1 transition-colors ${
                          rec.phoneStored
                            ? 'bg-teal-100 dark:bg-teal-900/50 text-teal-800 dark:text-teal-300'
                            : 'bg-amber-100 dark:bg-amber-900/50 text-amber-800 dark:text-amber-300'
                        }`}
                      >
                        <Smartphone className="w-3 h-3" />
                        {rec.phoneStored ? 'Đã cất' : 'Chưa cất'}
                      </button>

                      <button
                        type="button"
                        onClick={() => removeAttendanceRecord(rec.id)}
                        aria-label={`Xoá lượt điểm danh của ${rec.hoTen}`}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/50 transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
