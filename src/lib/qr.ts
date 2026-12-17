import type { Student } from '@/types/attendance';

/**
 * Format chuẩn QR học sinh: LOP|STT|MA_HS|HO_TEN
 * Gọn nhẹ, quét cực nhanh ngay cả trên camera độ phân giải thấp.
 */
export function encodeStudentQR(student: Student): string {
  const sttStr = String(student.stt).padStart(2, '0');
  return `${student.lop}|${sttStr}|${student.maHS}|${student.hoTen}`;
}

export interface ParsedQRData {
  lop?: string;
  stt?: number;
  maHS?: string;
  hoTen?: string;
  raw: string;
}

/**
 * Giải mã chuỗi QR hỗ trợ cả 3 định dạng:
 * 1. LOP|STT|MA_HS|HO_TEN
 * 2. JSON ngắn gọn: {"lop":"12A2","stt":1,"maHS":"12A201","hoTen":"..."}
 * 3. Mã HS đơn lẻ: "12A201"
 */
export function parseStudentQR(rawText: string): ParsedQRData {
  const trimmed = rawText.trim();
  if (!trimmed) return { raw: '' };

  // JSON format
  if (trimmed.startsWith('{') && trimmed.endsWith('}')) {
    try {
      const obj = JSON.parse(trimmed) as Record<string, unknown>;
      return {
        lop: typeof obj.lop === 'string' ? obj.lop.trim() : undefined,
        stt: obj.stt !== undefined ? Number(obj.stt) : undefined,
        maHS: typeof obj.maHS === 'string' ? obj.maHS.trim() : undefined,
        hoTen: typeof obj.hoTen === 'string' ? obj.hoTen.trim() : undefined,
        raw: trimmed,
      };
    } catch {
      // fall through
    }
  }

  // Pipe format: LOP|STT|MA_HS|HO_TEN
  if (trimmed.includes('|')) {
    const parts = trimmed.split('|').map((p) => p.trim());
    if (parts.length >= 3) {
      return {
        lop: parts[0] || undefined,
        stt: parts[1] ? Number(parts[1]) : undefined,
        maHS: parts[2] || undefined,
        hoTen: parts[3] || undefined,
        raw: trimmed,
      };
    }
  }

  // Plain student code
  return {
    maHS: trimmed,
    raw: trimmed,
  };
}

export function findStudentFromQR(
  rawText: string,
  students: Student[],
  preferredClass?: string
): Student | undefined {
  const parsed = parseStudentQR(rawText);
  if (!parsed.raw) return undefined;

  // 1. Exact match by maHS (case-insensitive)
  if (parsed.maHS) {
    const codeUpper = parsed.maHS.toUpperCase();
    const byCode = students.find((s) => s.maHS.toUpperCase() === codeUpper);
    if (byCode) return byCode;
  }

  // 2. Match by lop + stt
  if (parsed.lop && parsed.stt && !Number.isNaN(parsed.stt)) {
    const lopUpper = parsed.lop.toUpperCase();
    const byLopStt = students.find(
      (s) => s.lop.toUpperCase() === lopUpper && s.stt === parsed.stt
    );
    if (byLopStt) return byLopStt;
  }

  // 3. Fallback: preferredClass + numeric STT
  if (preferredClass && /^\d+$/.test(parsed.raw)) {
    const sttNum = Number(parsed.raw);
    const byStt = students.find(
      (s) => s.lop === preferredClass && s.stt === sttNum
    );
    if (byStt) return byStt;
  }

  return undefined;
}
