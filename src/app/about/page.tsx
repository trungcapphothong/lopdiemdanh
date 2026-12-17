'use client';

import React from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  Atom,
  Calculator,
  Cpu,
  ExternalLink,
  Grid3X3,
  Palette,
  QrCode,
  Wrench,
} from 'lucide-react';

const STEAM_PILLARS = [
  {
    letter: 'S',
    title: 'Science — Khoa học',
    desc: 'Phân tích hành vi tập trung học tập của học sinh khi tách biệt điện thoại thông minh trong giờ học; nghiên cứu quang học nhận diện mã QR dưới điều kiện ánh sáng lớp học.',
    icon: Atom,
    color: 'bg-blue-600',
  },
  {
    letter: 'T',
    title: 'Technology — Công nghệ',
    desc: 'Ứng dụng Web App PWA (Next.js, TypeScript, WebRTC Camera, Web Audio API), lưu trữ LocalStorage ngoại tuyến và tự động đồng bộ Google Sheets qua Apps Script Webhook.',
    icon: Cpu,
    color: 'bg-teal-600',
  },
  {
    letter: 'E',
    title: 'Engineering — Kỹ thuật',
    desc: 'Thiết kế hệ thống kết hợp phần cứng – phần mềm: Tủ quản lý điện thoại 50 ô đánh số cố định gắn đồng bộ với mã định danh thẻ QR của từng học sinh.',
    icon: Wrench,
    color: 'bg-[#1e3a8a]',
  },
  {
    letter: 'A',
    title: 'Arts — Nghệ thuật & UX',
    desc: 'Thiết kế thẻ QR khổ A4 thẩm mỹ, trực quan theo mã màu xanh – vàng – xám giúp giáo viên kiểm tra toàn lớp chỉ trong 10 giây; hỗ trợ Dark Mode bảo vệ mắt trên máy chiếu.',
    icon: Palette,
    color: 'bg-amber-600',
  },
  {
    letter: 'M',
    title: 'Mathematics — Toán học',
    desc: 'Thống kê xác suất chuyên cần theo ngày/tuần, tính tỉ lệ phần trăm đúng giờ/đi trễ/vắng mặt và trực quan hóa dữ liệu bằng biểu đồ tròn và biểu đồ cột.',
    icon: Calculator,
    color: 'bg-emerald-600',
  },
];

const STEM_STEPS = [
  {
    step: '01',
    title: 'Xác định vấn đề thực tiễn',
    detail:
      'Điểm danh thủ công tốn 5–10 phút mỗi tiết học và khó kiểm soát học sinh sử dụng điện thoại riêng trong giờ học.',
  },
  {
    step: '02',
    title: 'Nghiên cứu kiến thức nền',
    detail:
      'Tìm hiểu chuẩn mã hóa QR Code, API Camera trình duyệt (HTML5/WebRTC), đồng bộ dữ liệu đám mây không cần server và thiết kế tủ 50 ô tối ưu không gian lớp học.',
  },
  {
    step: '03',
    title: 'Đề xuất & Thiết kế giải pháp',
    detail:
      'Gắn chặt 2 thao tác thành 1 quy trình: Học sinh quét thẻ QR ở cửa lớp → Màn hình báo âm thanh + số ô tủ tương ứng → Cất điện thoại ngay vào ô tủ.',
  },
  {
    step: '04',
    title: 'Chế tạo, Lập trình & Thử nghiệm',
    detail:
      'Xây dựng ứng dụng web Lopdiemdanh.vercel.app, in thử nghiệm thẻ QR hàng loạt khổ A4 cho lớp 12A2 và 10A5, kiểm thử tốc độ quét & chống quét trùng.',
  },
  {
    step: '05',
    title: 'Trình bày, Đánh giá & Nhân rộng',
    detail:
      'Triển khai thực tế tại TT GDNN-GDTX THỦ ĐỨC, xuất báo cáo Excel/Google Sheets cho GVCN và chia sẻ mở trong hệ sinh thái giáo dục số thaydieppro.vercel.app.',
  },
];

export default function AboutStemPage() {
  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Banner */}
      <section className="rounded-2xl bg-[#0f172a] text-white p-6 sm:p-8 shadow-md space-y-4">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md bg-teal-500/15 border border-teal-400/30 text-teal-300 text-xs font-bold tracking-wider uppercase">
          HỒ SƠ DỰ ÁN STEM-STEAM
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight leading-tight">
          Điểm danh tự động bằng mã QR &amp; Quản lý điện thoại trong giờ học
        </h1>
        <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-3xl">
          Sản phẩm chuyển đổi số lớp học thiết thực của <strong>Thầy Trương Minh Điệp</strong> —{' '}
          <strong>Trung tâm GDNN-GDTX Thủ Đức</strong>. Chi phí triển khai gần như 0 đồng, chạy ngay trên điện thoại hoặc máy tính lớp học, giúp xây dựng nề nếp kỷ luật tích cực và tập trung học tập.
        </p>

        <div className="flex flex-wrap items-center gap-3 pt-1">
          <a
            href="https://thaydieppro.vercel.app/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-teal-500 hover:bg-teal-400 text-slate-950 font-bold text-sm transition-colors"
          >
            Hệ sinh thái thaydieppro.vercel.app
            <ExternalLink className="w-4 h-4" />
          </a>
          <a
            href="https://montinhoc.vercel.app"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-white font-semibold text-sm transition-colors"
          >
            montinhoc.vercel.app
            <ExternalLink className="w-4 h-4" />
          </a>
        </div>
      </section>

      {/* S-T-E-A-M Breakdown */}
      <section className="space-y-3">
        <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white">
          Mô hình tích hợp 5 thành tố S-T-E-A-M
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {STEAM_PILLARS.map((item) => {
            const Icon = item.icon;
            return (
              <article
                key={item.letter}
                className="rounded-2xl bg-white dark:bg-[#111c33] border border-slate-200 dark:border-slate-800 p-5 shadow-2xs space-y-3"
              >
                <div className="flex items-center gap-3">
                  <div
                    className={`w-10 h-10 rounded-xl ${item.color} text-white flex items-center justify-center font-extrabold text-lg shadow-xs`}
                  >
                    {item.letter}
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Icon className="w-4 h-4 text-slate-400" />
                    <h3 className="font-bold text-slate-900 dark:text-white text-sm">
                      {item.title}
                    </h3>
                  </div>
                </div>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {item.desc}
                </p>
              </article>
            );
          })}
        </div>
      </section>

      {/* 5-Step Engineering Design Process */}
      <section className="rounded-2xl bg-white dark:bg-[#111c33] border border-slate-200 dark:border-slate-800 p-5 sm:p-6 shadow-2xs space-y-4">
        <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white">
          Tiến trình 5 bước thực hiện dự án STEM
        </h2>

        <div className="space-y-3">
          {STEM_STEPS.map((item) => (
            <div
              key={item.step}
              className="flex items-start gap-4 p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-100 dark:border-slate-800"
            >
              <div className="w-10 h-10 rounded-xl bg-[#1e3a8a] dark:bg-teal-600 text-white font-mono font-extrabold text-sm flex items-center justify-center shrink-0">
                {item.step}
              </div>
              <div>
                <h3 className="font-bold text-slate-900 dark:text-white text-sm sm:text-base">
                  {item.title}
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-0.5 leading-relaxed">
                  {item.detail}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* CTA back to live modules */}
      <section className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-teal-50 dark:bg-teal-950/40 border border-teal-200 dark:border-teal-800 p-5">
        <div>
          <h3 className="font-bold text-teal-950 dark:text-teal-100 text-base">
            Trải nghiệm trực tiếp sản phẩm ngay trên trình duyệt
          </h3>
          <p className="text-xs sm:text-sm text-teal-800 dark:text-teal-300">
            Mở Trạm Quét QR hoặc Sơ đồ Tủ 50 ô với dữ liệu mẫu 50 học sinh lớp 12A2 &amp; 10A5.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            href="/scan"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#1e3a8a] dark:bg-teal-600 text-white text-sm font-bold hover:opacity-90"
          >
            <QrCode className="w-4 h-4" />
            Trạm Quét QR
          </Link>
          <Link
            href="/locker"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white dark:bg-slate-800 border border-teal-200 dark:border-slate-700 text-slate-900 dark:text-white text-sm font-bold hover:bg-slate-50"
          >
            <Grid3X3 className="w-4 h-4 text-teal-600 dark:text-teal-400" />
            Sơ đồ Tủ 50 ô
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>
    </div>
  );
}
