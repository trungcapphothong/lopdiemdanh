'use client';

import React, { useState } from 'react';
import {
  Check,
  Cloud,
  Copy,
  Database,
  Link2,
  Moon,
  RefreshCw,
  RotateCcw,
  ShieldCheck,
  Sun,
  Volume2,
  Wifi,
} from 'lucide-react';
import { useAttendance } from '@/context/AttendanceContext';
import { GOOGLE_APPS_SCRIPT_TEMPLATE } from '@/lib/appsScriptTemplate';

export default function SettingsPage() {
  const {
    isOnline,
    isSyncing,
    settings,
    syncQueue,
    updateSettings,
    toggleDarkMode,
    syncQueueNow,
    testWebhookConnection,
    resetAllDemoData,
  } = useAttendance();

  const [webhookInput, setWebhookInput] = useState(settings.webhookUrl);
  const [testing, setTesting] = useState(false);
  const [webhookMsg, setWebhookMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [copiedScript, setCopiedScript] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  const handleSaveWebhook = (e: React.FormEvent) => {
    e.preventDefault();
    updateSettings({ webhookUrl: webhookInput.trim() });
    setWebhookMsg({
      ok: true,
      text: webhookInput.trim()
        ? 'Đã lưu URL Google Apps Script Web App. Mọi lượt quét mới sẽ tự động đồng bộ!'
        : 'Đã tắt đồng bộ Google Sheets (chuyển về chế độ lưu trữ cục bộ LocalStorage).',
    });
  };

  const handleTestWebhook = async () => {
    const url = webhookInput.trim();
    if (!url) {
      setWebhookMsg({ ok: false, text: 'Vui lòng dán URL Google Apps Script trước khi kiểm tra.' });
      return;
    }
    setTesting(true);
    setWebhookMsg(null);
    updateSettings({ webhookUrl: url });
    const res = await testWebhookConnection(url);
    setTesting(false);
    setWebhookMsg(
      res.ok
        ? { ok: true, text: 'Đã gửi tín hiệu kiểm tra thành công tới Google Apps Script!' }
        : { ok: false, text: `Chưa kết nối được: ${res.error ?? 'Kiểm tra lại quyền Anyone khi Deploy'}` }
    );
  };

  const handleCopyScript = async () => {
    try {
      await navigator.clipboard.writeText(GOOGLE_APPS_SCRIPT_TEMPLATE);
      setCopiedScript(true);
      setTimeout(() => setCopiedScript(false), 3000);
    } catch {
      setCopiedScript(false);
    }
  };

  const handleManualSync = async () => {
    const res = await syncQueueNow();
    setWebhookMsg({
      ok: res.failed === 0,
      text:
        res.synced > 0
          ? `Đã đồng bộ thành công ${res.synced} bản ghi từ hàng đợi lên Google Sheets!`
          : 'Không thể đồng bộ lúc này — vui lòng kiểm tra mạng hoặc URL Webhook.',
    });
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Header */}
      <div>
        <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
          Cài đặt Hệ thống &amp; Tích hợp Google Sheets
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Cấu hình giờ chốt ca học, âm thanh phản hồi và kết nối trực tiếp Google Sheets bằng Webhook (Zero-Config OAuth).
        </p>
      </div>

      {/* Section 1: Google Sheets Webhook Integration */}
      <section className="rounded-2xl bg-white dark:bg-[#111c33] border border-slate-200 dark:border-slate-800 p-5 sm:p-6 shadow-2xs space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1">
            <h2 className="text-lg font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
              <Cloud className="w-5 h-5 text-teal-600 dark:text-teal-400" />
              Đồng bộ thời gian thực lên Google Sheets (Webhook)
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Không cần đăng nhập OAuth phức tạp. Dữ liệu mỗi lượt quét QR được gửi thẳng về Google Sheets của giáo viên; khi mất mạng sẽ tự lưu vào hàng đợi cục bộ và gửi bù ngay khi có mạng.
            </p>
          </div>

          <span
            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold ${
              settings.webhookUrl
                ? 'bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-300'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
            }`}
          >
            <Wifi className="w-3.5 h-3.5" />
            {settings.webhookUrl ? 'Webhook: Đã kích hoạt' : 'Đang dùng LocalStorage'}
          </span>
        </div>

        <form onSubmit={handleSaveWebhook} className="space-y-3">
          <label
            htmlFor="webhook-url-input"
            className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400"
          >
            URL Google Apps Script Web App
          </label>
          <div className="flex flex-col sm:flex-row gap-2">
            <div className="relative flex-1">
              <Link2 className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                id="webhook-url-input"
                type="url"
                value={webhookInput}
                onChange={(e) => setWebhookInput(e.target.value)}
                placeholder="https://script.google.com/macros/s/.../exec"
                className="w-full h-11 pl-9 pr-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-mono text-xs sm:text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-teal-500"
              />
            </div>
            <button
              type="submit"
              className="h-11 px-4 rounded-xl bg-[#1e3a8a] dark:bg-teal-600 hover:opacity-90 text-white font-bold text-sm shrink-0"
            >
              Lưu URL
            </button>
            <button
              type="button"
              onClick={handleTestWebhook}
              disabled={testing}
              className="h-11 px-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 font-semibold text-sm shrink-0"
            >
              {testing ? 'Đang kiểm tra...' : 'Kiểm tra kết nối'}
            </button>
          </div>
        </form>

        {webhookMsg && (
          <div
            className={`rounded-xl px-4 py-3 text-sm font-medium border ${
              webhookMsg.ok
                ? 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200'
                : 'bg-rose-50 dark:bg-rose-950/50 border-rose-200 dark:border-rose-800 text-rose-800 dark:text-rose-200'
            }`}
          >
            {webhookMsg.text}
          </div>
        )}

        {/* Offline Sync Queue Status */}
        <div className="rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 p-4 flex flex-wrap items-center justify-between gap-3">
          <div className="text-sm">
            <span className="font-bold text-slate-800 dark:text-slate-100">
              Hàng đợi đồng bộ ngoại tuyến:
            </span>{' '}
            <span className="font-mono font-bold text-teal-600 dark:text-teal-400">
              {syncQueue.length} bản ghi
            </span>
            <span className="text-xs text-slate-500 dark:text-slate-400 ml-2">
              ({isOnline ? 'Trạng thái mạng: Trực tuyến' : 'Đang mất mạng — lưu an toàn cục bộ'})
            </span>
          </div>

          <button
            type="button"
            onClick={handleManualSync}
            disabled={isSyncing || syncQueue.length === 0 || !settings.webhookUrl}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-teal-600 hover:bg-teal-500 disabled:opacity-50 text-white text-xs font-bold transition-colors"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
            Đồng bộ ngay
          </button>
        </div>

        {/* 3-Step Guide + Copyable Apps Script Template */}
        <div className="space-y-3 pt-2 border-t border-slate-100 dark:border-slate-800">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-bold text-slate-900 dark:text-white text-sm">
              Hướng dẫn 3 bước kết nối Google Sheets (chỉ mất 2 phút)
            </h3>
            <button
              type="button"
              onClick={handleCopyScript}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#0f172a] dark:bg-teal-600 hover:opacity-90 text-white text-xs font-bold transition-opacity"
            >
              {copiedScript ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-400 dark:text-white" />
                  Đã sao chép mã Apps Script!
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  Copy mã Google Apps Script mẫu
                </>
              )}
            </button>
          </div>

          <ol className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs text-slate-600 dark:text-slate-300">
            <li className="rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 p-3.5">
              <div className="font-bold text-[#1e3a8a] dark:text-teal-400 mb-1">
                Bước 1: Tạo file Google Sheets
              </div>
              Mở Google Sheets mới cho lớp, chọn <strong>Tiện ích mở rộng (Extensions) → Apps Script</strong>, xoá mã mặc định và dán mã mẫu bên dưới vào.
            </li>
            <li className="rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 p-3.5">
              <div className="font-bold text-[#1e3a8a] dark:text-teal-400 mb-1">
                Bước 2: Triển khai Web App
              </div>
              Nhấn <strong>Triển khai (Deploy) → Tùy chọn triển khai mới → Ứng dụng web</strong>. Mục Quyền truy cập chọn <strong>Bất kỳ ai (Anyone)</strong>.
            </li>
            <li className="rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 p-3.5">
              <div className="font-bold text-[#1e3a8a] dark:text-teal-400 mb-1">
                Bước 3: Dán URL &amp; Quét QR
              </div>
              Sao chép URL dạng <code className="font-mono">/exec</code> dán vào ô phía trên rồi nhấn <strong>Lưu URL</strong>. Sheet <code className="font-mono">DiemDanh</code> sẽ tự tạo cột tiêu đề!
            </li>
          </ol>

          <pre className="rounded-xl bg-[#0f172a] text-slate-200 p-4 text-[11px] sm:text-xs font-mono overflow-x-auto max-h-64 border border-slate-800 leading-relaxed">
            <code>{GOOGLE_APPS_SCRIPT_TEMPLATE}</code>
          </pre>
        </div>
      </section>

      {/* Section 2: General & Schedule Settings */}
      <section className="rounded-2xl bg-white dark:bg-[#111c33] border border-slate-200 dark:border-slate-800 p-5 sm:p-6 shadow-2xs space-y-5">
        <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
          Cấu hình Ca học, Đơn vị &amp; Giao diện
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">
              Tên đơn vị / Trung tâm / Trường
            </label>
            <input
              type="text"
              value={settings.schoolName}
              onChange={(e) => updateSettings({ schoolName: e.target.value })}
              className="w-full h-10 px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm font-medium text-slate-900 dark:text-white"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">
              Giáo viên phụ trách
            </label>
            <input
              type="text"
              value={settings.teacherName}
              onChange={(e) => updateSettings({ teacherName: e.target.value })}
              className="w-full h-10 px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm font-medium text-slate-900 dark:text-white"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">
              Giờ chốt Buổi Sáng
            </label>
            <input
              type="time"
              step={1}
              value={settings.cutoffTimes.morning}
              onChange={(e) =>
                updateSettings({
                  cutoffTimes: {
                    ...settings.cutoffTimes,
                    morning: e.target.value.length === 5 ? `${e.target.value}:00` : e.target.value,
                  },
                })
              }
              className="w-full h-10 px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-mono text-sm font-semibold"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">
              Giờ chốt Buổi Chiều
            </label>
            <input
              type="time"
              step={1}
              value={settings.cutoffTimes.afternoon}
              onChange={(e) =>
                updateSettings({
                  cutoffTimes: {
                    ...settings.cutoffTimes,
                    afternoon: e.target.value.length === 5 ? `${e.target.value}:00` : e.target.value,
                  },
                })
              }
              className="w-full h-10 px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-mono text-sm font-semibold"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">
              Giờ chốt Buổi Tối
            </label>
            <input
              type="time"
              step={1}
              value={settings.cutoffTimes.evening}
              onChange={(e) =>
                updateSettings({
                  cutoffTimes: {
                    ...settings.cutoffTimes,
                    evening: e.target.value.length === 5 ? `${e.target.value}:00` : e.target.value,
                  },
                })
              }
              className="w-full h-10 px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-mono text-sm font-semibold"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
          <button
            type="button"
            onClick={() => updateSettings({ soundEnabled: !settings.soundEnabled })}
            className="rounded-xl border border-slate-200 dark:border-slate-700 p-3.5 flex items-center justify-between hover:bg-slate-50 dark:hover:bg-slate-800/70 transition-colors"
          >
            <div className="flex items-center gap-2.5 text-left">
              <Volume2 className="w-4 h-4 text-teal-600 dark:text-teal-400" />
              <div>
                <div className="text-sm font-bold text-slate-900 dark:text-white">
                  Âm thanh phản hồi (Web Audio)
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  Bíp cao (đúng giờ), trầm (đi trễ), cảnh báo (trùng)
                </div>
              </div>
            </div>
            <span
              className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                settings.soundEnabled
                  ? 'bg-emerald-100 dark:bg-emerald-900/50 text-emerald-700 dark:text-emerald-300'
                  : 'bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300'
              }`}
            >
              {settings.soundEnabled ? 'BẬT' : 'TẮT'}
            </span>
          </button>

          <button
            type="button"
            onClick={toggleDarkMode}
            className="rounded-xl border border-slate-200 dark:border-slate-700 p-3.5 flex items-center justify-between hover:bg-slate-50 dark:hover:bg-slate-800/70 transition-colors"
          >
            <div className="flex items-center gap-2.5 text-left">
              {settings.darkMode ? (
                <Moon className="w-4 h-4 text-teal-400" />
              ) : (
                <Sun className="w-4 h-4 text-amber-500" />
              )}
              <div>
                <div className="text-sm font-bold text-slate-900 dark:text-white">
                  Chế độ giao diện (Dark Mode)
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  Tối ưu hiển thị máy chiếu &amp; phòng học tối
                </div>
              </div>
            </div>
            <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200">
              {settings.darkMode ? 'TỐI' : 'SÁNG'}
            </span>
          </button>
        </div>
      </section>

      {/* Section 3: Privacy & Reset */}
      <section className="rounded-2xl bg-white dark:bg-[#111c33] border border-slate-200 dark:border-slate-800 p-5 sm:p-6 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h3 className="font-bold text-slate-900 dark:text-white flex items-center gap-2 text-sm sm:text-base">
            <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            Bảo mật, Quyền riêng tư &amp; Khôi phục dữ liệu mẫu
          </h3>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
            Ứng dụng không lưu mật khẩu, không hardcode API key. Toàn bộ dữ liệu học sinh nằm ngay tại trình duyệt (LocalStorage) hoặc Google Sheets riêng của giáo viên.
          </p>
        </div>

        <div className="shrink-0">
          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-rose-200 dark:border-rose-900 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 text-xs font-bold transition-colors"
            >
              <Database className="w-4 h-4" />
              Khôi phục dữ liệu mẫu gốc
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  resetAllDemoData();
                  setWebhookInput('');
                  setConfirmReset(false);
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Xác nhận xoá &amp; nạp lại mẫu
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="px-3 py-2 text-xs font-semibold text-slate-500"
              >
                Huỷ
              </button>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
