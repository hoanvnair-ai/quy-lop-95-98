/**
 * MÁY CHỦ SỔ QUỸ LỚP — Google Apps Script
 * Dữ liệu lưu trong Google Sheet chứa đoạn mã này; ảnh chứng từ lưu trong Google Drive.
 *
 * BƯỚC DUY NHẤT CẦN SỬA: đổi mật khẩu quản trị ở dòng dưới đây
 * (dùng ít nhất 10 ký tự, không dùng lại mật khẩu email/ngân hàng).
 */
const MAT_KHAU_ADMIN = 'DOI-MAT-KHAU-NAY';

const TEN_QUY_MAC_DINH = 'Quỹ lớp Chuyên Toán Sư phạm 95-98';
const SHEET_GD = 'GiaoDich';
const SHEET_CD = 'CaiDat';
const TEN_THU_MUC = 'Quỹ lớp - Ảnh chứng từ';
const COT = ['id', 'ngay', 'loai', 'sotien', 'noidung', 'nguoi', 'ghichu', 'anh', 'taoluc', 'sualuc'];

/* ===== Chạy 1 lần trong trình soạn thảo để khởi tạo và cấp quyền ===== */
function khoiTao() {
  laySheetGD_();
  layCaiDat_();
  layThuMuc_();
  Logger.log('Đã khởi tạo xong. Bây giờ hãy Triển khai (Deploy) > Ứng dụng web.');
}

/* ===== Đọc dữ liệu (ai cũng xem được) ===== */
function doGet() {
  return json_({ ok: true, settings: layCaiDat_(), tx: docGiaoDich_() });
}

/* ===== Ghi dữ liệu (chỉ admin) ===== */
function doPost(e) {
  let req;
  try { req = JSON.parse(e.postData.contents); } catch (err) { return json_({ ok: false, error: 'Yêu cầu không hợp lệ' }); }

  if (!kiemTraMatKhau_(req.password)) return json_({ ok: false, error: 'Sai mật khẩu quản trị' });
  if (req.action === 'login') return json_({ ok: true });

  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    switch (req.action) {
      case 'upload': return json_({ ok: true, id: taiAnh_(req) });
      case 'save': luuGiaoDich_(req.tx); break;
      case 'delete': xoaGiaoDich_(req.id); break;
      case 'settings': luuCaiDat_(req.settings); break;
      default: return json_({ ok: false, error: 'Thao tác không hợp lệ' });
    }
    return json_({ ok: true, settings: layCaiDat_(), tx: docGiaoDich_() });
  } catch (err) {
    return json_({ ok: false, error: String(err.message || err) });
  } finally {
    lock.releaseLock();
  }
}

/* ===== Mật khẩu + chống dò mật khẩu (khoá 15 phút sau 8 lần sai) ===== */
function kiemTraMatKhau_(pw) {
  const cache = CacheService.getScriptCache();
  const sai = Number(cache.get('sai') || 0);
  if (sai >= 8) throw new Error('Nhập sai quá nhiều lần, vui lòng thử lại sau 15 phút');
  if (MAT_KHAU_ADMIN === 'DOI-MAT-KHAU-NAY') throw new Error('Chưa đổi mật khẩu quản trị trong Apps Script');
  const ok = typeof pw === 'string' && pw.length > 0 && pw === MAT_KHAU_ADMIN;
  if (!ok) cache.put('sai', String(sai + 1), 900);
  return ok;
}

/* ===== Giao dịch ===== */
function laySheetGD_() {
  const ss = SpreadsheetApp.getActive();
  let sh = ss.getSheetByName(SHEET_GD);
  if (!sh) {
    sh = ss.insertSheet(SHEET_GD);
    sh.getRange(1, 1, 1, COT.length).setValues([COT]).setFontWeight('bold');
    sh.getRange('A:H').setNumberFormat('@'); // giữ nguyên dạng chữ, tránh Sheets tự đổi ngày
    sh.setFrozenRows(1);
  }
  return sh;
}

function docGiaoDich_() {
  const sh = laySheetGD_();
  const n = sh.getLastRow() - 1;
  if (n < 1) return [];
  return sh.getRange(2, 1, n, COT.length).getDisplayValues()
    .filter(r => r[0])
    .map(r => ({
      id: r[0], date: r[1], type: r[2] === 'out' ? 'out' : 'in',
      amount: Number(String(r[3]).replace(/[^\d]/g, '')) || 0,
      title: r[4], person: r[5], note: r[6],
      images: r[7] ? r[7].split(',').filter(Boolean) : [],
      createdAt: Number(r[8]) || 0
    }));
}

function sach_(s, max) {
  s = String(s == null ? '' : s).slice(0, max);
  return /^[=+\-@]/.test(s) ? "'" + s : s; // chặn chèn công thức vào bảng tính
}

function luuGiaoDich_(t) {
  if (!t) throw new Error('Thiếu dữ liệu');
  const amount = Math.round(Number(t.amount));
  if (!(amount > 0)) throw new Error('Số tiền không hợp lệ');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(t.date))) throw new Error('Ngày không hợp lệ');
  if (!String(t.title || '').trim()) throw new Error('Thiếu nội dung');
  const images = (Array.isArray(t.images) ? t.images : []).filter(id => /^[\w-]{10,}$/.test(id)).slice(0, 20);

  const sh = laySheetGD_();
  const ids = sh.getLastRow() > 1 ? sh.getRange(2, 1, sh.getLastRow() - 1, 1).getDisplayValues().map(r => r[0]) : [];
  const idx = t.id ? ids.indexOf(String(t.id)) : -1;
  const now = Date.now();

  if (idx >= 0) {
    const rowNum = idx + 2;
    const cu = sh.getRange(rowNum, 8).getDisplayValue().split(',').filter(Boolean);
    cu.filter(id => images.indexOf(id) < 0).forEach(boAnh_);
    const taoluc = sh.getRange(rowNum, 9).getDisplayValue();
    sh.getRange(rowNum, 1, 1, COT.length).setValues([[t.id, t.date, t.type === 'out' ? 'out' : 'in', String(amount),
      sach_(t.title, 160), sach_(t.person, 120), sach_(t.note, 1000), images.join(','), taoluc, String(now)]]);
  } else {
    const id = Utilities.getUuid().slice(0, 12);
    sh.appendRow([id, t.date, t.type === 'out' ? 'out' : 'in', String(amount),
      sach_(t.title, 160), sach_(t.person, 120), sach_(t.note, 1000), images.join(','), String(now), String(now)]);
  }
}

function xoaGiaoDich_(id) {
  const sh = laySheetGD_();
  if (sh.getLastRow() < 2) return;
  const ids = sh.getRange(2, 1, sh.getLastRow() - 1, 1).getDisplayValues().map(r => r[0]);
  const idx = ids.indexOf(String(id));
  if (idx < 0) return;
  sh.getRange(idx + 2, 8).getDisplayValue().split(',').filter(Boolean).forEach(boAnh_);
  sh.deleteRow(idx + 2);
}

/* ===== Cài đặt quỹ ===== */
function layCaiDat_() {
  const ss = SpreadsheetApp.getActive();
  let sh = ss.getSheetByName(SHEET_CD);
  if (!sh) {
    sh = ss.insertSheet(SHEET_CD);
    sh.getRange('A1:B3').setValues([['name', TEN_QUY_MAC_DINH], ['note', 'Sổ thu chi công khai'], ['opening', '0']]);
    sh.getRange('B:B').setNumberFormat('@');
  }
  const v = sh.getRange('A1:B3').getDisplayValues();
  const o = {};
  v.forEach(r => { o[r[0]] = r[1]; });
  return { name: o.name || TEN_QUY_MAC_DINH, note: o.note || '', opening: Number(String(o.opening).replace(/[^\d]/g, '')) || 0 };
}

function luuCaiDat_(s) {
  layCaiDat_();
  const sh = SpreadsheetApp.getActive().getSheetByName(SHEET_CD);
  sh.getRange('A1:B3').setValues([
    ['name', sach_(s.name || TEN_QUY_MAC_DINH, 80)],
    ['note', sach_(s.note, 160)],
    ['opening', String(Math.max(0, Math.round(Number(s.opening) || 0)))]
  ]);
}

/* ===== Ảnh chứng từ ===== */
function layThuMuc_() {
  const props = PropertiesService.getScriptProperties();
  const id = props.getProperty('folderId');
  if (id) { try { return DriveApp.getFolderById(id); } catch (e) {} }
  const f = DriveApp.createFolder(TEN_THU_MUC);
  props.setProperty('folderId', f.getId());
  return f;
}

function taiAnh_(req) {
  const mime = String(req.mime || 'image/jpeg');
  if (!/^image\/(jpeg|png|webp|gif)$/.test(mime)) throw new Error('Chỉ nhận ảnh JPG, PNG, WEBP, GIF');
  const bytes = Utilities.base64Decode(String(req.data || ''));
  if (bytes.length > 8 * 1024 * 1024) throw new Error('Ảnh quá lớn (tối đa 8 MB)');
  const ten = 'chungtu_' + Utilities.formatDate(new Date(), 'Asia/Ho_Chi_Minh', 'yyyyMMdd_HHmmss') + '.' + mime.split('/')[1];
  const file = layThuMuc_().createFile(Utilities.newBlob(bytes, mime, ten));
  file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
  return file.getId();
}

function boAnh_(id) {
  try { DriveApp.getFileById(id).setTrashed(true); } catch (e) {}
}

function json_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
