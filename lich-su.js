// Lịch sử tạo đề, lưu trong localStorage của trình duyệt.
(function (goc) {
  "use strict";
  const KHOA_LUU = "kho-de-toan-9-lich-su";
  const TOI_DA = 200;
  const laChu = (x) => typeof x === "string";
  const soSanh = (ma) => String(ma ?? "").trim().toLowerCase();
  const moiTruoc = (a, b) => Date.parse(b.luc) - Date.parse(a.luc);

  // Đủ các phần mà trang Tạo đề cần để dựng lại đề.
  const dungDang = (de) =>
    !!de && laChu(de.khoa) && de.khoa !== "" && laChu(de.luc) && !isNaN(Date.parse(de.luc)) &&
    laChu(de.ma) && laChu(de.ten) && !!de.cau && Array.isArray(de.vi_tri) &&
    de.vi_tri.every((v) => !!v && laChu(v.ma) && laChu(de.cau[v.ma]));

  // hong: nguyên văn chuỗi đang lưu nếu có phần không đọc được. Ném lỗi khi localStorage bị chặn.
  function docKho() {
    const chuoi = localStorage.getItem(KHOA_LUU);
    if (chuoi === null) return { ds: [], hong: "" };
    let tho = null;
    try { tho = JSON.parse(chuoi); } catch { /* Chuỗi hỏng: xử lý như không phải mảng. */ }
    if (!Array.isArray(tho)) return { ds: [], hong: chuoi };
    const ds = tho.filter(dungDang).sort(moiTruoc);
    return { ds, hong: ds.length < tho.length ? chuoi : "" };
  }

  function ghiKho(ds, hong) {
    if (hong) localStorage.setItem(KHOA_LUU + "-hong", hong); // Không chép được thì dừng, chưa ghi đè gì.
    localStorage.setItem(KHOA_LUU, JSON.stringify(ds));
  }

  function doc() {
    try { return docKho().ds; } catch { return []; }
  }

  function luu(de) {
    // Không dùng crypto.randomUUID vì trang có thể mở qua http.
    de.khoa ||= Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 10);
    de.luc ||= new Date().toISOString();
    if (!dungDang(de)) return false;
    try {
      const { ds, hong } = docKho();
      // Đề đang lưu luôn được giữ, kể cả khi nó cũ hơn mọi đề khác.
      const khac = ds.filter((x) => x.khoa !== de.khoa).slice(0, TOI_DA - 1);
      ghiKho([de, ...khac].sort(moiTruoc), hong);
      return true;
    } catch {
      return false;
    }
  }

  function xoa(khoa) {
    try {
      const { ds, hong } = docKho();
      const con = ds.filter((x) => x.khoa !== khoa);
      if (con.length === ds.length) return false;
      ghiKho(con, hong);
      return true;
    } catch {
      return false;
    }
  }

  const trungMa = (ma, khoa) => doc().some((x) => x.khoa !== khoa && soSanh(x.ma) === soSanh(ma));

  function maMoi(so) {
    const daCo = new Set(doc().map((x) => soSanh(x.ma)));
    let ma;
    so = so || 0;
    do ma = String(++so).padStart(3, "0"); while (daCo.has(ma));
    return { so, ma };
  }

  // Xuống dòng, tab thành khoảng trắng; ký tự điều khiển và ký tự ẩn khác thì bỏ.
  function chuanMa(chu) {
    const sach = String(chu ?? "").normalize("NFC").replace(/\s+/g, " ")
      .replace(/[\p{Cc}\p{Cf}]/gu, "").replace(/ +/g, " ").trim();
    return [...sach].slice(0, 20).join("").trim();
  }

  const xuat = { KHOA_LUU, TOI_DA, doc, luu, xoa, trungMa, maMoi, chuanMa };
  if (typeof module !== "undefined") module.exports = xuat;
  else goc.LICH_SU = xuat;
})(this);
