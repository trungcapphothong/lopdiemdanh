'use client';

import React, { useMemo, useRef, useState } from 'react';
import { QRCodeCanvas, QRCodeSVG } from 'qrcode.react';
import {
  Download,
  FileSpreadsheet,
  Plus,
  Printer,
  Scissors,
  Search,
  Trash2,
  Upload,
  UserPlus,
  X,
} from 'lucide-react';
import { useAttendance } from '@/context/AttendanceContext';
import type { Student } from '@/types/attendance';
import { encodeStudentQR } from '@/lib/qr';
import {
  downloadStudentTemplateExcel,
  parseStudentImportFile,
} from '@/lib/exportExcel';

export default function StudentsPage() {
  const {
    classes,
    settings,
    getStudentsByClass,
    updateSettings,
    addClass,
    addStudent,
    deleteStudent,
    importStudents,
  } = useAttendance();

  const [search, setSearch] = useState('');
  const [cardsPerPage, setCardsPerPage] = useState<8 | 12>(12);
  const [showAddStudent, setShowAddStudent] = useState(false);
  const [showAddClass, setShowAddClass] = useState(false);
  const [replaceOnImport, setReplaceOnImport] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  // New class form
  const [newClassCode, setNewClassCode] = useState('');

  // New student form
  const [newHoTen, setNewHoTen] = useState('');
  const [newMaHS, setNewMaHS] = useState('');
  const [newStt, setNewStt] = useState('');

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const classStudents = useMemo(
    () => getStudentsByClass(settings.selectedClass),
    [getStudentsByClass, settings.selectedClass]
  );

  const filteredStudents = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return classStudents;
    return classStudents.filter(
      (s) =>
        s.hoTen.toLowerCase().includes(q) ||
        s.maHS.toLowerCase().includes(q) ||
        String(s.stt) === q ||
        String(s.stt).padStart(2, '0').includes(q)
    );
  }, [classStudents, search]);

  const notify = (msg: string) => {
    setStatusMessage(msg);
    setTimeout(() => {
      setStatusMessage((prev) => (prev === msg ? null : prev));
    }, 4500);
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const parsed = await parseStudentImportFile(file, settings.selectedClass);
      if (parsed.length === 0) {
        notify('Không đọc được dòng học sinh nào. Hãy kiểm tra cột STT, MaHS, HoTen, Lop.');
      } else {
        const res = importStudents(parsed, replaceOnImport);
        const firstLop = parsed[0]?.lop;
        if (firstLop) updateSettings({ selectedClass: firstLop });
        notify(
          `Import thành công ${parsed.length} học sinh (Thêm mới: ${res.added}, Cập nhật: ${res.updated}).`
        );
      }
    } catch (err) {
      notify(
        `Lỗi đọc file: ${err instanceof Error ? err.message : 'Vui lòng dùng file .xlsx hoặc .csv chuẩn'}`
      );
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleAddStudentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const hoTen = newHoTen.trim();
    if (!hoTen) return;

    const nextStt =
      Number(newStt) > 0
        ? Number(newStt)
        : classStudents.reduce((m, s) => Math.max(m, s.stt), 0) + 1;

    const maHS =
      newMaHS.trim().toUpperCase() ||
      `${settings.selectedClass}${String(nextStt).padStart(2, '0')}`;

    addStudent({
      stt: nextStt,
      maHS,
      hoTen,
      lop: settings.selectedClass,
      lockerNumber: nextStt,
    });

    setNewHoTen('');
    setNewMaHS('');
    setNewStt('');
    setShowAddStudent(false);
    notify(`Đã thêm học sinh ${hoTen} (Ô tủ ${String(nextStt).padStart(2, '0')}).`);
  };

  const handleAddClassSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (addClass(newClassCode)) {
      notify(`Đã tạo lớp ${newClassCode.trim().toUpperCase()}.`);
      setNewClassCode('');
      setShowAddClass(false);
    }
  };

  const handleDownloadCardPNG = (student: Student) => {
    const qrCanvas = document.getElementById(
      `qr-canvas-${student.id}`
    ) as HTMLCanvasElement | null;
    if (!qrCanvas) return;

    // Compose a crisp printable card PNG (420 x 560)
    const canvas = document.createElement('canvas');
    canvas.width = 420;
    canvas.height = 560;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // White card background
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Header navy bar
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, canvas.width, 84);

    // Teal accent strip
    ctx.fillStyle = '#0d9488';
    ctx.fillRect(0, 84, canvas.width, 6);

    // School title
    ctx.fillStyle = '#5eead4';
    ctx.font = 'bold 13px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(settings.schoolName.toUpperCase(), canvas.width / 2, 32);

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 18px sans-serif';
    ctx.fillText('THẺ ĐIỂM DANH QR - TỦ ĐT', canvas.width / 2, 62);

    // Draw QR code centered
    const qrSize = 240;
    ctx.drawImage(qrCanvas, (canvas.width - qrSize) / 2, 114, qrSize, qrSize);

    // Student Name
    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 22px sans-serif';
    ctx.fillText(student.hoTen, canvas.width / 2, 396);

    // Class & Code
    ctx.fillStyle = '#475569';
    ctx.font = '600 16px monospace';
    ctx.fillText(
      `LỚP ${student.lop}  •  MÃ HS: ${student.maHS}`,
      canvas.width / 2,
      430
    );

    // Locker Pill
    ctx.fillStyle = '#1e3a8a';
    ctx.beginPath();
    ctx.roundRect(75, 456, 270, 56, 12);
    ctx.fill();

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 22px monospace';
    ctx.fillText(
      `Ô TỦ ĐIỆN THOẠI: ${String(student.lockerNumber).padStart(2, '0')}`,
      canvas.width / 2,
      492
    );

    // Footer domain
    ctx.fillStyle = '#94a3b8';
    ctx.font = '12px sans-serif';
    ctx.fillText('Lopdiemdanh.vercel.app • Dự án STEM-STEAM', canvas.width / 2, 540);

    const url = canvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = url;
    a.download = `TheQR_${student.lop}_STT${String(student.stt).padStart(2, '0')}_${student.maHS}.png`;
    a.click();
  };

  const handlePrintA4 = () => {
    window.print();
  };

  return (
    <div className="space-y-5">
      {/* Interactive Screen UI (hidden when printing) */}
      <div className="no-print space-y-5">
        {/* Page Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              Quản lý Lớp học &amp; In Thẻ QR Hàng Loạt
            </h1>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Quản lý danh sách học sinh, Import Excel/CSV và in hàng loạt thẻ QR khổ A4 có đường cắt đứt nét.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={cardsPerPage}
              onChange={(e) => setCardsPerPage(Number(e.target.value) as 8 | 12)}
              aria-label="Số thẻ trên mỗi trang A4"
              className="h-10 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#111c33] px-3 text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-200"
            >
              <option value={8}>Khổ A4: 8 thẻ / trang (lớn)</option>
              <option value={12}>Khổ A4: 12 thẻ / trang (tiết kiệm)</option>
            </select>

            <button
              type="button"
              onClick={handlePrintA4}
              disabled={filteredStudents.length === 0}
              className="inline-flex items-center gap-2 h-10 px-4 rounded-xl bg-[#1e3a8a] dark:bg-teal-600 hover:opacity-90 disabled:opacity-50 text-white font-bold text-xs sm:text-sm transition-opacity shadow-xs"
            >
              <Printer className="w-4 h-4" />
              In toàn bộ thẻ QR ({filteredStudents.length})
            </button>
          </div>
        </div>

        {/* Class Tabs + Import & Add Controls */}
        <section className="rounded-2xl bg-white dark:bg-[#111c33] border border-slate-200 dark:border-slate-800 p-4 space-y-4 shadow-2xs">
          {/* Class Pills */}
          <div className="flex flex-wrap items-center gap-2">
            {classes.map((c) => {
              const active = settings.selectedClass === c.code;
              const count = getStudentsByClass(c.code).length;
              return (
                <button
                  key={c.code}
                  type="button"
                  onClick={() => updateSettings({ selectedClass: c.code })}
                  className={`px-3 py-1.5 rounded-xl text-xs sm:text-sm font-bold transition-colors inline-flex items-center gap-1.5 ${
                    active
                      ? 'bg-[#0f172a] dark:bg-teal-600 text-white shadow-xs'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                  }`}
                >
                  <span>{c.code}</span>
                  <span
                    className={`font-mono text-[11px] px-1.5 py-0.5 rounded-md ${
                      active
                        ? 'bg-white/20 text-white'
                        : 'bg-white dark:bg-slate-900 text-slate-500 dark:text-slate-400'
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}

            <button
              type="button"
              onClick={() => setShowAddClass((v) => !v)}
              className="px-3 py-1.5 rounded-xl border border-dashed border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:border-teal-500 hover:text-teal-600 dark:hover:text-teal-400 inline-flex items-center gap-1"
            >
              <Plus className="w-3.5 h-3.5" />
              Thêm lớp mới
            </button>
          </div>

          {showAddClass && (
            <form
              onSubmit={handleAddClassSubmit}
              className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100 dark:border-slate-800"
            >
              <input
                type="text"
                placeholder="Mã lớp mới (VD: 11A6, 12A1)..."
                value={newClassCode}
                onChange={(e) => setNewClassCode(e.target.value)}
                className="h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
              />
              <button
                type="submit"
                className="h-9 px-3.5 rounded-lg bg-teal-600 text-white text-xs font-bold hover:bg-teal-500"
              >
                Tạo lớp
              </button>
              <button
                type="button"
                onClick={() => setShowAddClass(false)}
                className="h-9 px-2.5 text-xs text-slate-500"
              >
                Huỷ
              </button>
            </form>
          )}

          {/* Toolbar: Search, Import Excel, Template, Add Student */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pt-3 border-t border-slate-100 dark:border-slate-800">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={`Tìm học sinh lớp ${settings.selectedClass} theo STT, Mã HS hoặc Tên...`}
                className="w-full h-10 pl-9 pr-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-teal-500"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <input
                ref={fileInputRef}
                type="file"
                accept=".xlsx,.xls,.csv"
                onChange={handleImportFile}
                className="hidden"
              />

              <label className="inline-flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-300 cursor-pointer select-none mr-1">
                <input
                  type="checkbox"
                  checked={replaceOnImport}
                  onChange={(e) => setReplaceOnImport(e.target.checked)}
                  className="rounded border-slate-300 text-teal-600 focus:ring-teal-500"
                />
                Ghi đè lớp khi Import
              </label>

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition-colors"
              >
                <Upload className="w-3.5 h-3.5" />
                Import Excel / CSV
              </button>

              <button
                type="button"
                onClick={() => downloadStudentTemplateExcel(settings.selectedClass)}
                className="inline-flex items-center gap-1.5 h-9 px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-semibold transition-colors"
              >
                <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                File mẫu Excel
              </button>

              <button
                type="button"
                onClick={() => setShowAddStudent((v) => !v)}
                className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-xl bg-slate-900 dark:bg-slate-700 hover:opacity-90 text-white text-xs font-bold transition-opacity"
              >
                <UserPlus className="w-3.5 h-3.5" />
                Thêm học sinh
              </button>
            </div>
          </div>

          {/* Add Student Inline Form */}
          {showAddStudent && (
            <form
              onSubmit={handleAddStudentSubmit}
              className="rounded-xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 p-4 grid grid-cols-1 sm:grid-cols-4 gap-3 items-end"
            >
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  Họ và Tên học sinh *
                </label>
                <input
                  type="text"
                  required
                  value={newHoTen}
                  onChange={(e) => setNewHoTen(e.target.value)}
                  placeholder="VD: Nguyễn Hoàng Gia Huy"
                  className="w-full h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  STT / Số ô tủ
                </label>
                <input
                  type="number"
                  min={1}
                  value={newStt}
                  onChange={(e) => setNewStt(e.target.value)}
                  placeholder="Tự động tăng"
                  className="w-full h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-teal-500"
                />
              </div>
              <div className="flex gap-2">
                <div className="flex-1">
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                    Mã HS
                  </label>
                  <input
                    type="text"
                    value={newMaHS}
                    onChange={(e) => setNewMaHS(e.target.value)}
                    placeholder="Tự động"
                    className="w-full h-9 px-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-teal-500"
                  />
                </div>
                <button
                  type="submit"
                  className="h-9 px-3.5 rounded-lg bg-teal-600 hover:bg-teal-500 text-white text-xs font-bold shrink-0 self-end"
                >
                  Lưu
                </button>
                <button
                  type="button"
                  onClick={() => setShowAddStudent(false)}
                  aria-label="Đóng"
                  className="h-9 w-9 rounded-lg border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-500 self-end"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </form>
          )}
        </section>

        {statusMessage && (
          <div className="rounded-xl bg-teal-50 dark:bg-teal-950/60 border border-teal-200 dark:border-teal-800 px-4 py-2.5 text-sm font-semibold text-teal-900 dark:text-teal-200">
            {statusMessage}
          </div>
        )}

        {/* QR Cards Grid (Screen View) */}
        <section aria-label="Danh sách thẻ QR học sinh">
          {filteredStudents.length === 0 ? (
            <div className="rounded-2xl bg-white dark:bg-[#111c33] border border-slate-200 dark:border-slate-800 p-10 text-center space-y-2">
              <p className="text-slate-600 dark:text-slate-300 font-semibold">
                Chưa có học sinh nào trong lớp {settings.selectedClass}.
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Nhấn <strong>Import Excel / CSV</strong> hoặc <strong>Thêm học sinh</strong> để tạo thẻ QR tự động.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {filteredStudents.map((student) => {
                const qrValue = encodeStudentQR(student);
                const lockerStr = String(student.lockerNumber).padStart(2, '0');

                return (
                  <article
                    key={student.id}
                    className="rounded-2xl bg-white dark:bg-[#111c33] border border-slate-200 dark:border-slate-800 p-4 shadow-2xs hover:shadow-md transition-shadow flex flex-col justify-between gap-3"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span className="inline-flex items-center px-2.5 py-1 rounded-lg bg-[#1e3a8a] dark:bg-teal-600 text-white font-mono text-xs font-extrabold">
                        Ô TỦ {lockerStr}
                      </span>
                      <span className="font-mono text-xs font-semibold text-slate-500 dark:text-slate-400">
                        {student.maHS}
                      </span>
                    </div>

                    <div className="flex flex-col items-center py-2">
                      <div className="p-2.5 rounded-xl bg-white border border-slate-200 shadow-2xs">
                        <QRCodeCanvas
                          id={`qr-canvas-${student.id}`}
                          value={qrValue}
                          size={136}
                          level="M"
                          includeMargin={false}
                        />
                      </div>
                      <h3 className="mt-3 text-sm font-extrabold text-slate-900 dark:text-white text-center leading-snug">
                        {student.hoTen}
                      </h3>
                      <p className="text-[11px] font-mono text-slate-500 dark:text-slate-400 mt-0.5">
                        Lớp {student.lop} • STT {String(student.stt).padStart(2, '0')}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                      <button
                        type="button"
                        onClick={() => handleDownloadCardPNG(student)}
                        className="flex-1 inline-flex items-center justify-center gap-1.5 h-8 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-teal-600 hover:text-white text-slate-700 dark:text-slate-200 text-xs font-semibold transition-colors"
                      >
                        <Download className="w-3.5 h-3.5" />
                        Tải thẻ PNG
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteStudent(student.id)}
                        aria-label={`Xoá ${student.hoTen}`}
                        className="h-8 w-8 rounded-lg border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-400 hover:text-rose-600 hover:border-rose-300 transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </div>

      {/* Dedicated A4 Print Layout (visible ONLY when printing) */}
      <section className="hidden print-only" aria-label="Bản in thẻ QR khổ A4">
        <div className="mb-3 pb-2 border-b border-slate-300 flex items-center justify-between text-xs text-slate-700">
          <div>
            <strong>{settings.schoolName}</strong> — THẺ ĐIỂM DANH QR &amp; TỦ ĐIỆN THOẠI LỚP{' '}
            <strong>{settings.selectedClass}</strong> ({filteredStudents.length} học sinh)
          </div>
          <div className="inline-flex items-center gap-1 text-slate-500">
            <Scissors className="w-3.5 h-3.5" />
            Cắt theo đường viền đứt nét
          </div>
        </div>

        <div
          className={`grid gap-2.5 ${
            cardsPerPage === 8 ? 'grid-cols-2' : 'grid-cols-3'
          }`}
        >
          {filteredStudents.map((student) => {
            const qrValue = encodeStudentQR(student);
            const lockerStr = String(student.lockerNumber).padStart(2, '0');

            return (
              <div
                key={`print-${student.id}`}
                className={`qr-print-card border-2 border-dashed border-slate-400 rounded-xl bg-white text-slate-900 flex flex-col items-center justify-between ${
                  cardsPerPage === 8 ? 'p-4' : 'p-2.5'
                }`}
              >
                <div className="w-full text-center border-b border-slate-200 pb-1.5">
                  <div className="text-[9px] font-bold uppercase tracking-wider text-slate-500">
                    {settings.schoolName}
                  </div>
                  <div className="text-[11px] font-extrabold text-[#1e3a8a]">
                    THẺ ĐIỂM DANH QR • LỚP {student.lop}
                  </div>
                </div>

                <div className="my-2">
                  <QRCodeSVG
                    value={qrValue}
                    size={cardsPerPage === 8 ? 132 : 96}
                    level="M"
                  />
                </div>

                <div className="w-full text-center space-y-1">
                  <div
                    className={`font-extrabold text-slate-900 leading-tight ${
                      cardsPerPage === 8 ? 'text-sm' : 'text-xs'
                    }`}
                  >
                    {student.hoTen}
                  </div>
                  <div className="flex items-center justify-center gap-2 font-mono text-[10px]">
                    <span className="text-slate-600">{student.maHS}</span>
                    <span className="px-2 py-0.5 rounded bg-[#0f172a] text-white font-bold">
                      Ô TỦ ĐT: {lockerStr}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
