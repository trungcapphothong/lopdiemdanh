import * as XLSX from 'xlsx';
import type { AttendanceRecord, SessionShift, Student } from '@/types/attendance';
import { SHIFT_LABELS } from '@/types/attendance';

interface ExportOptions {
  lop: string;
  date: string;
  shift: SessionShift;
  students: Student[];
  records: AttendanceRecord[];
}

function buildRows({ lop, date, shift, students, records }: ExportOptions) {
  const recordByStudent = new Map<string, AttendanceRecord>();
  records.forEach((r) => recordByStudent.set(r.studentId, r));

  const shiftLabel = SHIFT_LABELS[shift].label;
  const sortedStudents = [...students].sort((a, b) => a.stt - b.stt);

  return sortedStudents.map((s) => {
    const rec = recordByStudent.get(s.id);
    return {
      STT: s.stt,
      'Mã HS': s.maHS,
      'Họ và Tên': s.hoTen,
      Lớp: lop,
      'Ô Tủ ĐT': `Ô ${String(s.lockerNumber).padStart(2, '0')}`,
      Ngày: date,
      'Ca học': shiftLabel,
      'Giờ điểm danh': rec ? rec.timeDisplay : '--:--:--',
      'Trạng thái': rec ? (rec.status === 'on_time' ? 'Đúng giờ' : 'Đi trễ') : 'Vắng mặt',
      'Cất điện thoại': rec ? (rec.phoneStored ? 'Đã cất máy' : 'Chưa cất máy') : 'Không áp dụng',
      'Ghi chú': rec?.note ?? '',
    };
  });
}

export function exportAttendanceExcel(opts: ExportOptions) {
  const rows = buildRows(opts);
  const ws = XLSX.utils.json_to_sheet(rows);
  ws['!cols'] = [
    { wch: 6 },
    { wch: 12 },
    { wch: 26 },
    { wch: 9 },
    { wch: 10 },
    { wch: 13 },
    { wch: 12 },
    { wch: 15 },
    { wch: 13 },
    { wch: 16 },
    { wch: 20 },
  ];

  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, `DiemDanh_${opts.lop}`);
  const filename = `DiemDanh_${opts.lop}_${opts.date}.xlsx`;
  XLSX.writeFile(wb, filename);
}

export function exportAttendanceCSV(opts: ExportOptions) {
  const rows = buildRows(opts);
  if (rows.length === 0) return;

  const headers = Object.keys(rows[0]);
  const escapeCSV = (val: unknown) => {
    const str = String(val ?? '');
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const lines = [
    headers.map(escapeCSV).join(','),
    ...rows.map((row) =>
      headers.map((h) => escapeCSV((row as Record<string, unknown>)[h])).join(',')
    ),
  ];

  // UTF-8 BOM for proper Vietnamese characters in Microsoft Excel
  const csvContent = '\uFEFF' + lines.join('\r\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `DiemDanh_${opts.lop}_${opts.date}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function downloadStudentTemplateExcel(defaultClass = '12A2') {
  const sampleRows = [
    { STT: 1, MaHS: `${defaultClass}01`, HoTen: 'Nguyễn Minh Anh', Lop: defaultClass },
    { STT: 2, MaHS: `${defaultClass}02`, HoTen: 'Trần Gia Bảo', Lop: defaultClass },
    { STT: 3, MaHS: `${defaultClass}03`, HoTen: 'Lê Hoàng Gia Hân', Lop: defaultClass },
  ];
  const ws = XLSX.utils.json_to_sheet(sampleRows);
  ws['!cols'] = [{ wch: 8 }, { wch: 14 }, { wch: 28 }, { wch: 10 }];
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'DanhSachHS');
  XLSX.writeFile(wb, `Mau_DanhSach_HS_${defaultClass}.xlsx`);
}

function normalizeHeader(h: string): string {
  return h
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/[^a-z0-9]/g, '');
}

export async function parseStudentImportFile(
  file: File,
  fallbackClass: string
): Promise<Student[]> {
  const buffer = await file.arrayBuffer();
  const wb = XLSX.read(buffer, { type: 'array' });
  const firstSheet = wb.SheetNames[0];
  if (!firstSheet) return [];

  const ws = wb.Sheets[firstSheet];
  const rawRows = XLSX.utils.sheet_to_json<Record<string, unknown>>(ws, { defval: '' });

  const parsed: Student[] = [];
  rawRows.forEach((row, idx) => {
    const map: Record<string, string> = {};
    Object.entries(row).forEach(([k, v]) => {
      map[normalizeHeader(k)] = String(v ?? '').trim();
    });

    const hoTen =
      map.hoten || map.hovaten || map.ten || map.tenhs || map.tenhocsinh || map.name || '';
    if (!hoTen) return;

    const lop = (map.lop || map.tenlop || map.class || fallbackClass).toUpperCase();
    const sttRaw = Number(map.stt || map.so || map.sothutu);
    const stt = !Number.isNaN(sttRaw) && sttRaw > 0 ? sttRaw : idx + 1;
    const maHS =
      (map.mahs || map.mahocsinh || map.ma || map.id || `${lop}${String(stt).padStart(2, '0')}`).toUpperCase();

    parsed.push({
      id: `${lop}-${maHS}`,
      stt,
      maHS,
      hoTen,
      lop,
      lockerNumber: stt,
    });
  });

  return parsed;
}
