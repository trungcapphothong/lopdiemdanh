# Lopdiemdanh.vercel.app — Điểm danh QR & Quản lý Tủ Điện Thoại (STEM-STEAM)

> **Dự án STEM-STEAM:** Điểm danh tự động bằng mã QR & Quản lý tủ điện thoại 50 ô trong giờ học  
> **Tác giả:** Thầy Trương Minh Điệp — **TT GDNN-GDTX THỦ ĐỨC**  
> **Hệ sinh thái giáo dục số:** [thaydieppro.vercel.app](https://thaydieppro.vercel.app/) • [montinhoc.vercel.app](https://montinhoc.vercel.app)

---

## 1. Tính năng nổi bật

- **Phân hệ 1 — Trạm Quét QR Thông Minh (`/scan`):**
  - Quét mã QR trực tiếp bằng webcam laptop hoặc camera Trước/Sau điện thoại (iOS/Android trên HTTPS) với `html5-qrcode`.
  - Chống quét lặp (`cooldown 1s / 3s / 5s`) và chống điểm danh trùng trong cùng ca học.
  - Phản hồi âm thanh bằng **Web Audio API** (không cần file MP3 ngoài): Bíp cao (đúng giờ), Bíp trầm (đi trễ), Cảnh báo (quét trùng).
  - Popup nổi bật hiển thị tên học sinh, trạng thái và **số ô tủ cất điện thoại tương ứng** (ví dụ: *"Cất điện thoại vào Ô số 12"*).
  - Nhập tay / tìm nhanh theo STT, Mã HS hoặc tên khi thẻ bị mờ/rách.
- **Phân hệ 2 — Sơ đồ Tủ Điện Thoại 50 Ô (`/locker`):**
  - Hiển thị trực quan 50 ô (tự giãn theo sĩ số lớp) với mã màu Xanh lá / Vàng / Xám-Đỏ.
  - Nhấn trực tiếp từng ô để bật/tắt trạng thái **Đã cất điện thoại** — kiểm tra cả lớp chỉ trong 10 giây.
- **Phân hệ 3 — Quản lý Lớp & In Thẻ QR Hàng Loạt (`/students`):**
  - Nạp sẵn dữ liệu mẫu đầy đủ 50 học sinh cho lớp **12A2** và **10A5** (cùng các lớp `10A3`, `11A4`, `12T2`, `12T3`).
  - Import danh sách học sinh từ Excel/CSV (`.xlsx`, `.xls`, `.csv` với các cột `STT`, `MaHS`, `HoTen`, `Lop`) + tải file mẫu Excel.
  - Tải thẻ QR từng học sinh dạng PNG và **In toàn bộ thẻ QR khổ A4** (`8` hoặc `12 thẻ/trang`, có viền đứt nét để cắt dán).
- **Phân hệ 4 — Dashboard Báo cáo & Tích hợp Google Sheets (`/reports` & `/settings`):**
  - Biểu đồ tròn & biểu đồ cột 5 ngày bằng `Recharts`.
  - Xuất báo cáo 1 chạm: `DiemDanh_<Lop>_<Ngay>.xlsx` và `.csv` (UTF-8-BOM không lỗi font tiếng Việt).
  - Chế độ **Demo Giả lập (10 lượt)** phục vụ trình diễn hội thi STEM.
  - **Đồng bộ Google Sheets qua Webhook (Zero-Config OAuth)** kèm hàng đợi ngoại tuyến tự động gửi bù khi có mạng.
- **Hồ sơ STEM (`/about`) & PWA:**
  - Tích hợp sẵn hồ sơ mô hình S-T-E-A-M & tiến trình 5 bước.
  - Hỗ trợ **Dark Mode** mượt mà và cài lên màn hình chính điện thoại (`manifest.json`).

---

## 2. Chạy thử cục bộ (Local Development)

```bash
npm install
npm run dev
```

Mở trình duyệt tại `http://localhost:3000`.

Kiểm tra build sản phẩm (Production):

```bash
npx tsc --noEmit
npm run lint
npm run build
npm run start
```

---

## 3. Hướng dẫn Triển khai lên Vercel (`Lopdiemdanh.vercel.app`)

1. Đẩy mã nguồn lên GitHub (ví dụ repository `trungcapphothong/lopdiemdanh`).
2. Truy cập [vercel.com/new](https://vercel.com/new) → **Import Git Repository** → chọn repository vừa tạo.
3. Giữ nguyên cấu hình mặc định của **Next.js**:
   - **Framework Preset:** `Next.js`
   - **Build Command:** `npm run build`
   - **Output Directory:** `.next`
4. Nhấn **Deploy**. Vercel sẽ tự động cấp HTTPS (bắt buộc để Camera điện thoại hoạt động).
5. Vào **Project Settings → Domains** → đặt tên miền `lopdiemdanh.vercel.app` (hoặc tên miền tùy chỉnh).

> `vercel.json` đã được cấu hình sẵn vùng máy chủ Singapore (`sin1`) cho tốc độ truy cập nhanh nhất tại Việt Nam cùng header `Permissions-Policy: camera=(self)`.

---

## 4. Hướng dẫn kết nối Google Sheets trong 3 bước (Zero-Config OAuth)

1. **Bước 1:** Tạo một file **Google Sheets** mới cho lớp → vào menu **Tiện ích mở rộng (Extensions) → Apps Script**.
2. **Bước 2:** Mở trang `/settings` trong ứng dụng → nhấn nút **"Copy mã Google Apps Script mẫu"** → dán vào trình soạn thảo Apps Script → nhấn **Triển khai (Deploy) → Tùy chọn triển khai mới → Ứng dụng web (Web app)** → tại mục *Người có quyền truy cập* chọn **Bất kỳ ai (Anyone)** → nhấn **Triển khai**.
3. **Bước 3:** Sao chép đường dẫn kết thúc bằng `/exec` → dán vào ô **URL Google Apps Script Web App** trong mục `/settings` → nhấn **Lưu URL** & **Kiểm tra kết nối**.

Từ lúc này, mỗi lượt quét mã QR sẽ tự động ghi thêm một dòng đầy đủ vào sheet `DiemDanh`. Nếu lớp mất Wi-Fi/4G, dữ liệu vẫn lưu an toàn trong trình duyệt và tự đồng bộ lại ngay khi có mạng.

---

## 5. Cấu trúc thư mục chính

```text
src/
├── app/
│   ├── layout.tsx          # RootLayout, Font Be Vietnam Pro, PWA metadata
│   ├── globals.css         # Tailwind v4 tokens, Dark Mode, @media print A4
│   ├── page.tsx            # Trang chủ & Tổng quan nhanh
│   ├── scan/page.tsx       # Phân hệ 1: Trạm Quét QR Thông Minh
│   ├── locker/page.tsx     # Phân hệ 2: Sơ đồ Tủ Điện Thoại 50 ô
│   ├── students/page.tsx   # Phân hệ 3: Danh sách, Import Excel & In Thẻ QR A4
│   ├── reports/page.tsx    # Phân hệ 4: Biểu đồ Recharts & Xuất Excel/CSV
│   ├── settings/page.tsx   # Cài đặt & Google Sheets Webhook (Apps Script)
│   └── about/page.tsx      # Hồ sơ mô hình STEM-STEAM & Tiến trình 5 bước
├── components/
│   └── AppShell.tsx        # Header nhận diện thương hiệu & Mobile Bottom Nav
├── context/
│   └── AttendanceContext.tsx # State tập trung, LocalStorage & Offline Sync Queue
├── data/
│   └── mockStudents.ts     # Dữ liệu mẫu 50 HS lớp 12A2, 10A5 & lịch sử 4 ngày
├── lib/
│   ├── qr.ts               # Mã hóa & giải mã thẻ QR (LOP|STT|MA_HS|HO_TEN)
│   ├── sound.ts            # Âm thanh phản hồi Web Audio API
│   ├── storage.ts          # LocalStorage wrapper & Google Sheets Webhook push
│   ├── exportExcel.ts      # Xuất Excel (.xlsx), CSV UTF-8 BOM & Import Excel
│   └── appsScriptTemplate.ts # Mã nguồn Google Apps Script sẵn sàng triển khai
└── types/
    └── attendance.ts       # Định nghĩa TypeScript interfaces
```
