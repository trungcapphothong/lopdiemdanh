export const GOOGLE_APPS_SCRIPT_TEMPLATE = `/**
 * GOOGLE APPS SCRIPT - DỰ ÁN STEM: ĐIỂM DANH QR & QUẢN LÝ ĐIỆN THOẠI
 * Lopdiemdanh.vercel.app | Thầy Trương Minh Điệp - TT GDNN-GDTX THỦ ĐỨC
 *
 * HƯỚNG DẪN 3 BƯỚC:
 * 1. Mở Google Sheets -> Tiện ích mở rộng -> Apps Script -> Dán toàn bộ mã này.
 * 2. Nhấn Triển khai (Deploy) -> Tùy chọn triển khai mới -> Ứng dụng web (Web app).
 * 3. Quyền truy cập: Chọn "Bất kỳ ai" (Anyone) -> Sao chép URL dán vào mục Cài đặt của ứng dụng.
 */

const SHEET_NAME = 'DiemDanh';

function getOrCreateSheet() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(SHEET_NAME);
  if (!sheet) {
    sheet = ss.insertSheet(SHEET_NAME);
    const headers = [
      'Thời gian đồng bộ',
      'Ngày',
      'Ca học',
      'Lớp',
      'STT',
      'Mã HS',
      'Họ và Tên',
      'Ô Tủ Điện Thoại',
      'Giờ điểm danh',
      'Trạng thái',
      'Đã cất điện thoại',
      'Ghi chú',
      'Record ID'
    ];
    sheet.appendRow(headers);
    sheet.getRange(1, 1, 1, headers.length)
      .setFontWeight('bold')
      .setBackground('#1e3a8a')
      .setFontColor('#ffffff');
    sheet.setFrozenRows(1);
  }
  return sheet;
}

function formatShift(shift) {
  if (shift === 'morning') return 'Sáng';
  if (shift === 'afternoon') return 'Chiều';
  if (shift === 'evening') return 'Tối';
  return shift || '';
}

function doPost(e) {
  try {
    const raw = e && e.postData && e.postData.contents ? e.postData.contents : '{}';
    const data = JSON.parse(raw);

    if (data.action === 'ping') {
      return ContentService.createTextOutput(
        JSON.stringify({ ok: true, message: 'Kết nối thành công tới Google Sheets!' })
      ).setMimeType(ContentService.MimeType.JSON);
    }

    const sheet = getOrCreateSheet();
    const records = Array.isArray(data.records) ? data.records : [data];
    const nowStr = Utilities.formatDate(new Date(), 'Asia/Ho_Chi_Minh', 'yyyy-MM-dd HH:mm:ss');

    records.forEach(function(r) {
      if (!r || !r.maHS) return;
      sheet.appendRow([
        nowStr,
        r.date || '',
        formatShift(r.shift),
        r.lop || '',
        r.stt || '',
        r.maHS || '',
        r.hoTen || '',
        r.lockerNumber ? 'Ô ' + String(r.lockerNumber).padStart(2, '0') : '',
        r.timeDisplay || '',
        r.status === 'on_time' ? 'Đúng giờ' : 'Đi trễ',
        r.phoneStored ? 'Đã cất máy' : 'Chưa cất máy',
        r.note || '',
        r.id || ''
      ]);
    });

    return ContentService.createTextOutput(
      JSON.stringify({ ok: true, count: records.length })
    ).setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService.createTextOutput(
      JSON.stringify({ ok: false, error: String(err) })
    ).setMimeType(ContentService.MimeType.JSON);
  }
}

function doGet() {
  return ContentService.createTextOutput(
    JSON.stringify({
      ok: true,
      app: 'Lopdiemdanh.vercel.app',
      author: 'Thầy Trương Minh Điệp - TT GDNN-GDTX THỦ ĐỨC'
    })
  ).setMimeType(ContentService.MimeType.JSON);
}
`;
