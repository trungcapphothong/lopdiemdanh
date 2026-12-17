import type { AttendanceRecord, ClassGroup, SessionShift, Student } from '@/types/attendance';

export const DEFAULT_CLASSES: ClassGroup[] = [
  { code: '12A2', name: 'Lớp 12A2', lockerCount: 60, homeroom: 'Thầy Trương Minh Điệp' },
  { code: '10A5', name: 'Lớp 10A5', lockerCount: 60, homeroom: 'Thầy Trương Minh Điệp' },
  { code: '10A3', name: 'Lớp 10A3', lockerCount: 60 },
  { code: '11A4', name: 'Lớp 11A4', lockerCount: 60 },
  { code: '12T2', name: 'Lớp 12T2', lockerCount: 60 },
  { code: '12T3', name: 'Lớp 12T3', lockerCount: 60 },
];

const NAMES_12A2: string[] = [
  'Nguyễn Hoàng Minh Anh',
  'Trần Gia Bảo',
  'Lê Ngọc Bảo Châu',
  'Phạm Quốc Cường',
  'Huỳnh Tấn Dũng',
  'Võ Thị Mỹ Duyên',
  'Đặng Minh Đạt',
  'Bùi Thị Ngọc Hân',
  'Đỗ Quang Hiếu',
  'Hồ Thị Thanh Hoa',
  'Ngô Gia Huy',
  'Dương Khánh Hưng',
  'Lý Thiên Hương',
  'Vũ Anh Khoa',
  'Phan Trọng Khôi',
  'Trương Thị Lan Anh',
  'Nguyễn Hoàng Long',
  'Trần Thảo Linh',
  'Lê Đức Mạnh',
  'Phạm Nhật Minh',
  'Huỳnh Ngọc Bảo Ngân',
  'Võ Thành Nghĩa',
  'Đặng Thị Kim Ngọc',
  'Bùi Thảo Nguyên',
  'Đỗ Minh Nhật',
  'Hồ Ngọc Bảo Nhi',
  'Ngô Tấn Phát',
  'Dương Minh Phúc',
  'Lý Thị Mai Phương',
  'Vũ Hoàng Quân',
  'Phan Thị Như Quỳnh',
  'Trương Quốc Sĩ',
  'Nguyễn Thái Sơn',
  'Trần Minh Tài',
  'Lê Thanh Tâm',
  'Phạm Quốc Thắng',
  'Huỳnh Thị Thu Thảo',
  'Võ Chí Thiện',
  'Đặng Anh Thư',
  'Bùi Minh Tiến',
  'Đỗ Thị Cẩm Tiên',
  'Hồ Văn Toàn',
  'Ngô Bảo Trâm',
  'Dương Thị Huyền Trang',
  'Lý Quốc Trung',
  'Vũ Minh Tuấn',
  'Phan Thị Thanh Tuyền',
  'Trương Hoàng Việt',
  'Nguyễn Ngọc Tường Vy',
  'Trần Thị Hải Yến',
  'Lê Gia Hào',
  'Phạm Thị Bích Hằng',
  'Nguyễn Thanh Kiệt',
  'Trần Ngọc Khánh Linh',
  'Võ Hoàng Minh Nam',
  'Đặng Bảo Như',
  'Bùi Quốc Phong',
  'Đỗ Thị Mỹ Phượng',
  'Hồ Minh Quang',
  'Ngô Thị Thanh Trúc',
];

const NAMES_10A5: string[] = [
  'Nguyễn Bảo An',
  'Trần Ngọc Khánh An',
  'Lê Minh Anh',
  'Phạm Tuấn Anh',
  'Huỳnh Gia Bách',
  'Võ Ngọc Bảo',
  'Đặng Phương Chi',
  'Bùi Quang Duy',
  'Đỗ Khánh Duy',
  'Hồ Hải Đăng',
  'Ngô Minh Đức',
  'Dương Thảo Giang',
  'Lý Thị Thu Hà',
  'Vũ Gia Hân',
  'Phan Đức Hiếu',
  'Trương Quang Hoàng',
  'Nguyễn Quốc Huy',
  'Trần Nhật Huy',
  'Lê Minh Khang',
  'Phạm Gia Khiêm',
  'Huỳnh Tuấn Kiệt',
  'Võ Thị Ngọc Lan',
  'Đặng Hoàng Lâm',
  'Bùi Phương Linh',
  'Đỗ Bảo Long',
  'Hồ Thị Cẩm Ly',
  'Ngô Đức Minh',
  'Dương Trà My',
  'Lý Hoàng Nam',
  'Vũ Thị Thanh Ngân',
  'Phan Bảo Ngọc',
  'Trương Khôi Nguyên',
  'Nguyễn Yến Nhi',
  'Trần Gia Phát',
  'Lê Hoàng Phong',
  'Phạm Thiên Phú',
  'Huỳnh Hoàng Phúc',
  'Võ Minh Quân',
  'Đặng Diễm Quỳnh',
  'Bùi Hoàng Sang',
  'Đỗ Xuân Thành',
  'Hồ Phương Thảo',
  'Ngô Minh Thư',
  'Dương Quốc Thịnh',
  'Lý Bảo Trân',
  'Vũ Quang Trường',
  'Phan Anh Tú',
  'Trương Minh Tuấn',
  'Nguyễn Thảo Vy',
  'Trần Hoàng Yến',
  'Lê Bảo Châu',
  'Phạm Minh Hải',
  'Huỳnh Ngọc Hương',
  'Võ Gia Khánh',
  'Đặng Thanh Loan',
  'Bùi Nhật Nam',
  'Đỗ Ngọc Phương',
  'Hồ Quốc Thái',
  'Ngô Thảo Trinh',
  'Dương Anh Vũ',
];

const NAMES_EXTRA_SAMPLE: string[] = [
  'Nguyễn Văn An',
  'Trần Thị Bích',
  'Lê Minh Chiến',
  'Phạm Ngọc Diệp',
  'Huỳnh Tấn Đạt',
  'Võ Hoàng Giang',
  'Đặng Thị Hồng',
  'Bùi Quốc Khánh',
  'Đỗ Thanh Lâm',
  'Hồ Thị Ngọc Mai',
];

function buildRoster(lop: string, names: string[]): Student[] {
  return names.map((hoTen, index) => {
    const stt = index + 1;
    const maHS = `${lop}${String(stt).padStart(2, '0')}`;
    return {
      id: `${lop}-${maHS}`,
      stt,
      maHS,
      hoTen,
      lop,
      lockerNumber: stt,
    };
  });
}

export function createInitialStudents(): Student[] {
  return [
    ...buildRoster('12A2', NAMES_12A2),
    ...buildRoster('10A5', NAMES_10A5),
    ...buildRoster('10A3', NAMES_EXTRA_SAMPLE),
    ...buildRoster('11A4', NAMES_EXTRA_SAMPLE),
    ...buildRoster('12T2', NAMES_EXTRA_SAMPLE),
    ...buildRoster('12T3', NAMES_EXTRA_SAMPLE),
  ];
}

export function formatLocalDate(d: Date): string {
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

export function formatLocalTime(d: Date): string {
  const hh = String(d.getHours()).padStart(2, '0');
  const mm = String(d.getMinutes()).padStart(2, '0');
  const ss = String(d.getSeconds()).padStart(2, '0');
  return `${hh}:${mm}:${ss}`;
}

/**
 * Tạo dữ liệu lịch sử 4 ngày trước cho lớp 12A2 & 10A5 để biểu đồ thống kê
 * chuyên cần nhiều ngày hoạt động sinh động ngay từ lần mở đầu tiên.
 */
export function createSeedHistoricalRecords(students: Student[]): AttendanceRecord[] {
  const records: AttendanceRecord[] = [];
  const today = new Date();
  const classesToSeed = ['12A2', '10A5'];
  const shift: SessionShift = 'morning';

  // Deterministic pseudo-random helper so SSR/CSR or resets stay predictable
  let seed = 202612;
  const nextRand = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };

  for (let daysAgo = 4; daysAgo >= 1; daysAgo--) {
    const d = new Date(today);
    d.setDate(today.getDate() - daysAgo);
    const dateStr = formatLocalDate(d);

    classesToSeed.forEach((lop) => {
      const roster = students.filter((s) => s.lop === lop);
      roster.forEach((s) => {
        const r = nextRand();
        // ~6% absent, ~10% late, ~84% on_time
        if (r < 0.06) return;
        const isLate = r >= 0.06 && r < 0.16;
        const minutes = isLate
          ? 16 + Math.floor(nextRand() * 18)
          : Math.floor(nextRand() * 14);
        const seconds = Math.floor(nextRand() * 59);
        const timeDisplay = `07:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
        const phoneStored = nextRand() > 0.05;

        records.push({
          id: `seed-${dateStr}-${shift}-${s.id}`,
          date: dateStr,
          shift,
          lop,
          studentId: s.id,
          stt: s.stt,
          maHS: s.maHS,
          hoTen: s.hoTen,
          lockerNumber: s.lockerNumber,
          timestamp: `${dateStr}T${timeDisplay}`,
          timeDisplay,
          status: isLate ? 'late' : 'on_time',
          phoneStored,
          synced: true,
        });
      });
    });
  }

  return records;
}
