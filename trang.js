"use strict";
const { nhom: NHOM, cau_truc: CAU_TRUC, thu_tu_de: THU_TU_GOC, moi_them: MOI_THEM_GOC, cac_de: CAC_DE, cac_cau: CAC_CAU } = window.KHO;
const THU_TU_DE = THU_TU_GOC || Object.keys(CAC_DE);
// Đề thực sự vừa thêm vào kho gần đây (không xếp theo tháng đăng của đề gốc trên toanmath).
const DE_MOI_THEM = (MOI_THEM_GOC || ["20030", "20945", "19964", "19958", "19956"]).filter((i) => CAC_DE[i]);
const MOI_TRANG = 10;
const MUC_DO = { nhan_biet: "Nhận biết", thong_hieu: "Thông hiểu", van_dung: "Vận dụng", van_dung_cao: "Vận dụng cao" };
const TEN_DANG = Object.fromEntries(NHOM.flatMap((n) => n.dang.map((d) => [d.ma, d.ten])));
const THEO_ID = new Map(GHEP.moRong(CAC_CAU).map((c) => [c.id, c]));
const CHINH = document.getElementById("noi-dung");
const loc = { ki: "", muc: "", tim: "" };
// Trình duyệt giữ index.html cũ thì có thể thiếu các phần này: chỉ ẩn tính năng tương ứng.
const { LICH_SU: SO_DE, BO_DE, TUONG_TU } = window;

/* ---------- Biểu tượng: Lucide, giấy phép ISC (lucide.dev/license) ---------- */
const ICON = {
  thong_ke: '<path d="M3 3v16a2 2 0 0 0 2 2h16"/><path d="M18 17V9"/><path d="M13 17V5"/><path d="M8 17v-3"/>',
  xac_suat: '<rect width="12" height="12" x="2" y="10" rx="2" ry="2"/><path d="m17.92 14 3.5-3.5a2.24 2.24 0 0 0 0-3l-5-4.92a2.24 2.24 0 0 0-3 0L10 6"/><path d="M6 18h.01"/><path d="M10 14h.01"/><path d="M15 6h.01"/><path d="M18 9h.01"/>',
  can_thuc: '<path d="M3 12h3.28a1 1 0 0 1 .948.684l2.298 7.934a.5.5 0 0 0 .96-.044L13.82 4.771A1 1 0 0 1 14.792 4H21"/>',
  phan_thuc: '<circle cx="12" cy="6" r="1"/><line x1="5" x2="19" y1="12" y2="12"/><circle cx="12" cy="18" r="1"/>',
  phuong_trinh: '<line x1="5" x2="19" y1="9" y2="9"/><line x1="5" x2="19" y1="15" y2="15"/>',
  he_phuong_trinh: '<path d="M8 3H7a2 2 0 0 0-2 2v5a2 2 0 0 1-2 2 2 2 0 0 1 2 2v5c0 1.1.9 2 2 2h1"/><path d="M16 21h1a2 2 0 0 0 2-2v-5c0-1.1.9-2 2-2a2 2 0 0 1-2-2V5a2 2 0 0 0-2-2h-1"/>',
  thuc_te: '<rect width="8" height="4" x="8" y="2" rx="1" ry="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><path d="M12 11h4"/><path d="M12 16h4"/><path d="M8 11h.01"/><path d="M8 16h.01"/>',
  ham_so: '<path d="M3 3v16a2 2 0 0 0 2 2h16"/><path d="M7 16c.5-2 1.5-7 4-7 2 0 2 3 4 3 2.5 0 4.5-5 5-7"/>',
  hinh_thuc_te: '<ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M3 5v14a9 3 0 0 0 18 0V5"/>',
  tam_giac_vuong: '<path d="M22 18a2 2 0 0 1-2 2H3c-1.1 0-1.3-.6-.4-1.3L20.4 4.3c.9-.7 1.6-.4 1.6.7Z"/>',
  tam_giac: '<path d="M13.73 4a2 2 0 0 0-3.46 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/>',
  duong_tron: '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="1"/>',
  van_dung_cao: '<path d="m8 3 4 8 5-5 5 15H2L8 3z"/>',
  tao: '<path d="M4 22h14a2 2 0 0 0 2-2V7l-5-5H6a2 2 0 0 0-2 2v4"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="M3 15h6"/><path d="M6 12v6"/>',
  de: '<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="M10 9H8"/><path d="M16 13H8"/><path d="M16 17H8"/>',
  phieu: '<path d="m3 17 2 2 4-4"/><path d="m3 7 2 2 4-4"/><path d="M13 6h8"/><path d="M13 12h8"/><path d="M13 18h8"/>',
  in: '<path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><path d="M6 9V3a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v6"/><rect x="6" y="14" width="12" height="8" rx="1"/>',
  dap_an: '<path d="M4 22h14a2 2 0 0 0 2-2V7l-5-5H6a2 2 0 0 0-2 2v4"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="m3 15 2 2 4-4"/>',
  sua: '<path d="M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z"/><path d="m15 5 4 4"/>',
  doi: '<path d="m18 14 4 4-4 4"/><path d="m18 2 4 4-4 4"/><path d="M2 18h1.973a4 4 0 0 0 3.3-1.7l5.454-8.6a4 4 0 0 1 3.3-1.7H22"/><path d="M2 6h1.972a4 4 0 0 1 3.6 2.2"/><path d="M22 18h-6.041a4 4 0 0 1-3.3-1.8l-.359-.45"/>',
  so: '<line x1="4" x2="20" y1="9" y2="9"/><line x1="4" x2="20" y1="15" y2="15"/><line x1="10" x2="8" y1="3" y2="21"/><line x1="16" x2="14" y1="3" y2="21"/>',
  goc: '<path d="M9 14 4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 5.5 5.5a5.5 5.5 0 0 1-5.5 5.5H11"/>',
  xoa: '<path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/><line x1="10" x2="10" y1="11" y2="17"/><line x1="14" x2="14" y1="11" y2="17"/>',
  mo: '<path d="m6 14 1.5-2.9A2 2 0 0 1 9.24 10H20a2 2 0 0 1 1.94 2.5l-1.54 6a2 2 0 0 1-1.95 1.5H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h3.9a2 2 0 0 1 1.69.9l.81 1.2a2 2 0 0 0 1.67.9H18a2 2 0 0 1 2 2v2"/>',
  lich_su: '<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/><path d="M12 7v5l4 2"/>',
  tim: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
  ngoai: '<path d="M15 3h6v6"/><path d="M10 14 21 3"/><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>',
  truoc: '<path d="m15 18-6-6 6-6"/>',
  sau: '<path d="m9 18 6-6-6-6"/>',
  them: '<line x1="15" x2="15" y1="12" y2="18"/><line x1="12" x2="18" y1="15" y2="15"/><rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/>',
  luu: '<path d="M20 6 9 17l-5-5"/>',
  huy: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
  canh_bao: '<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"/><path d="M12 9v4"/><path d="M12 17h.01"/>',
};
const bt = (ten) => (ICON[ten] ? `<svg class="bt" viewBox="0 0 24 24" aria-hidden="true">${ICON[ten]}</svg>` : "");

/* ---------- Chữ và công thức ---------- */
const thoat = (s) => s.replace(/[&<>"]/g, (k) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[k]);
const nhomCua = (y) => y.dang_bai.split(".")[0];
const boDau = (s) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/gi, "d").toLowerCase();
const soDiem = (d) => (d % 1 ? String(d).replace(".", ",") : `${d},0`);
const RE_DIEM = /\s*\[\d+(?:[.,]\d+)?\]\s*$/;

const CACHE_KATEX = new Map();
const katexNhanh = (x) => {
  let ra = CACHE_KATEX.get(x);
  if (ra === undefined) {
    ra = katex.renderToString(x, { throwOnError: false });
    if (CACHE_KATEX.size < 2500) CACHE_KATEX.set(x, ra);
  }
  return ra;
};
function vanBan(chu, giuDiem = true) {
  const ct = [];
  // Cất công thức đi trước, để dấu * và | bên trong không bị hiểu nhầm.
  const cat = chu.replace(/\$([^$]*)\$/g, (_, x) => {
    ct.push(katexNhanh(x));
    return `\u0001${ct.length - 1}\u0001`;
  });
  const dong = (s) =>
    thoat(s)
      .replace(/\*\*(.+?)\*\*/g, "<b>$1</b>")
      .replace(/\*([^*\s](?:[^*]*[^*\s])?)\*/g, "<i>$1</i>")
      .replace(/\u0001(\d+)\u0001/g, (_, i) => ct[i]);
  const ra = [];
  let bang = [];
  const dongBang = () => {
    const hang = bang.filter((h) => !/^\|[\s:|-]+\|$/.test(h)).map((h) => h.replace(/^\||\|$/g, "").split("|"));
    if (hang.length)
      ra.push(`<div class="bang"><table>${hang.map((h) => `<tr>${h.map((o) => `<td>${dong(o.trim())}</td>`).join("")}</tr>`).join("")}</table></div>`);
    bang = [];
  };
  for (let d of cat.split("\n")) {
    d = d.trim();
    if (d.length > 1 && d.startsWith("|") && d.endsWith("|")) { bang.push(d); continue; }
    dongBang();
    if (!d) continue;
    const buoc = d.match(RE_DIEM);
    if (buoc) d = d.slice(0, buoc.index);
    ra.push(`<p>${dong(d)}${buoc && giuDiem ? ` <span class="buoc">${buoc[0].trim()}</span>` : ""}</p>`);
  }
  dongBang();
  return ra.join("");
}
const hinh = (ds, lazy = true) => (ds || []).map((h) => `<img class="hinh" src="hinh/${encodeURI(h)}" alt="Hình vẽ của câu hỏi"${lazy ? ' loading="lazy"' : ' decoding="async"'}>`).join("");
// Nhãn "a)" nằm cùng dòng với đoạn đầu.
const kemNhan = (nhan, than) => (!nhan ? than : than.startsWith("<p>") ? `<p>${nhan} ${than.slice(3)}` : `<p>${nhan}</p>${than}`);

// Bấm vào hình để phóng to xem rõ nét và tên điểm.
document.addEventListener("click", (e) => {
  const img = e.target.closest?.("img.hinh");
  if (!img) return;
  let hop = document.getElementById("phong-hinh");
  if (!hop) {
    hop = document.createElement("dialog");
    hop.id = "phong-hinh";
    hop.className = "hop-hinh";
    hop.innerHTML = `<button type="button" class="dong-hinh" aria-label="Đóng hình">${bt("huy")}</button><img alt="Hình vẽ phóng to">`;
    hop.addEventListener("click", (ev) => { if (ev.target === hop || ev.target.closest(".dong-hinh")) hop.close(); });
    document.body.append(hop);
  }
  hop.querySelector("img").src = img.currentSrc || img.src;
  hop.showModal();
});

/* ---------- Một câu hỏi ---------- */
const laAI = (c) => c.nguon === "ai_giai" || c.nguon === "ai_toanmath";
const tenDe = (c) => (CAC_DE[c.de_id] ? `${CAC_DE[c.de_id].truong} ${CAC_DE[c.de_id].nam_hoc}` : "Đề tuyển sinh vào 10 Hà Nội 2025");

// Bốn vạch tăng dần cho bốn mức độ.
const THU_MUC = Object.keys(MUC_DO);
const nhanMuc = (m) => (MUC_DO[m] ? `<span class="muc" data-muc="${THU_MUC.indexOf(m) + 1}"><i></i><i></i><i></i><i></i>${MUC_DO[m]}</span>` : "");

function theCau(c, cacY = c.cac_y, coTenDe = true) {
  const nhan = (y) => (y.ky_hieu ? `<b>${thoat(y.ky_hieu)})</b>` : "");
  const rieng = (lay) => [...new Set(cacY.map(lay))].filter(Boolean);
  const the = [...rieng((y) => TEN_DANG[y.dang_bai]).map((t) => `<span>${thoat(t)}</span>`), ...rieng((y) => y.muc_do).map(nhanMuc), ...rieng((y) => y.hoc_ki).map((k) => `<span>Học kì ${k}</span>`)];
  const con = c.cac_y.length - cacY.length;
  const ten = CAC_DE[c.de_id] && coTenDe ? `<a href="#/de/${c.de_id}">${thoat(tenDe(c))}</a>` : coTenDe ? thoat(tenDe(c)) : "";
  return `<article class="cau">
    <h3>${ten}${ten ? " · " : ""}Câu ${thoat(c.vi_tri)}</h3>
    ${vanBan(c.de_bai || "")}${hinh(c.hinh)}
    ${cacY.map((y) => kemNhan(nhan(y), vanBan(y.noi_dung || "")) + hinh(y.hinh)).join("")}
    <p class="the">${the.join("")}</p>
    ${con ? `<p class="phu">Câu này còn ${con} ý thuộc dạng khác.</p>` : ""}
    <details data-id="${thoat(c.id)}" data-y="${cacY.map((y) => c.cac_y.indexOf(y)).join()}"><summary>${bt("sau")}Xem đáp án${laAI(c) ? ' <span class="ai">AI giải</span>' : ""}</summary><div class="dap-an"></div></details>
  </article>`;
}
// Đáp án chỉ dựng khi mở, để trang nhẹ trên điện thoại.
document.addEventListener("toggle", (e) => {
  const d = e.target;
  if (!d.matches?.("details[data-id]") || !d.open || d.dataset.xong) return;
  d.dataset.xong = 1;
  const c = THEO_ID.get(d.dataset.id);
  const dsY = d.dataset.y.split(",").map((i) => c.cac_y[i]);
  const nhieuY = dsY.length > 1;
  d.querySelector(".dap-an").innerHTML = dsY.map((y) => {
    const nhan = y.ky_hieu ? `<b>${thoat(y.ky_hieu)})</b>` : "";
    const anh = hinh(y.hinh_dap_an);
    const loi = vanBan(y.dap_an || "Chưa có đáp án.");
    if (anh) return `<div class="y-da${nhieuY ? " nhieu-y" : ""}">${nhan ? `<p class="nhan-da">${nhan}</p>` : ""}<div class="khung-hinh-da">${anh}</div>${loi}</div>`;
    return nhieuY ? `<div class="y-da nhieu-y">${kemNhan(nhan, loi)}</div>` : kemNhan(nhan, loi);
  }).join("");
}, true);

/* ---------- Trang: câu hỏi theo dạng ---------- */
const demNhom = {}, demDang = {};
for (const c of CAC_CAU) {
  for (const n of new Set(c.cac_y.map(nhomCua))) demNhom[n] = (demNhom[n] || 0) + 1;
  for (const d of new Set(c.cac_y.map((y) => y.dang_bai))) demDang[d] = (demDang[d] || 0) + 1;
}
// Gạch nối, gạch dài coi như khoảng trắng: "2025-2026" cũng là "2025 2026".
const tuTim = (chu) => boDau(chu).split(/[\s\-\u2010-\u2015\u2212]+/).filter(Boolean);
const chuTim = new Map();
const chuCua = (c) => {
  if (!chuTim.has(c.id)) chuTim.set(c.id, boDau([c.de_bai || "", ...c.cac_y.map((y) => y.noi_dung || ""), tenDe(c)].join(" ")));
  return chuTim.get(c.id);
};

function cacTrang(tong, dang, duong) {
  if (tong < 2) return "";
  const so = [...new Set([1, dang - 1, dang, dang + 1, tong])].filter((i) => i >= 1 && i <= tong).sort((a, b) => a - b);
  let ra = dang > 1 ? `<a href="${duong(dang - 1)}" aria-label="Trang trước">${bt("truoc")}</a>` : "";
  so.forEach((i, k) => {
    if (k && i - so[k - 1] > 1) ra += "<span>…</span>";
    ra += i === dang ? `<b aria-current="page">${i}</b>` : `<a href="${duong(i)}">${i}</a>`;
  });
  return `<nav class="so-trang" aria-label="Trang">${ra}${dang < tong ? `<a href="${duong(dang + 1)}" aria-label="Trang sau">${bt("sau")}</a>` : ""}</nav>`;
}
const oChon = (ten, nhan, ds, gt) =>
  `<label>${nhan}<select data-loc="${ten}">${ds.map(([v, t]) => `<option value="${v}"${v === gt ? " selected" : ""}>${t}</option>`).join("")}</select></label>`;

function trangDang([maNhom, maDang, so]) {
  const n = NHOM.find((x) => x.ma === maNhom) || NHOM[0];
  const dang = n.dang.some((d) => d.ma === maDang) ? maDang : "";
  const duong = (d, t = 1) => `#/dang/${n.ma}/${d || "tat-ca"}${t > 1 ? `/${t}` : ""}`;
  CHINH.innerHTML = `<div class="hai-cot">
    <nav class="nhom" aria-label="Nhóm dạng bài">${NHOM.filter((x) => demNhom[x.ma]).map((x) => `<a href="#/dang/${x.ma}"${x === n ? ' aria-current="page"' : ""}>${bt(x.ma)}<span>${thoat(x.ten)}</span> <small>${soDep(demNhom[x.ma])}</small></a>`).join("")}</nav>
    <section>
      <div class="dau-muc"><h1>${thoat(n.ten)}</h1>
      ${BO_DE && n.dang.length ? `<a class="nut-phu" id="luyen-dang" href="#/tao-de">${bt("phieu")}Tạo phiếu luyện ${dang ? "dạng" : "nhóm"} này</a>` : ""}</div>
      ${n.dang.length > 1 ? `<div class="dang">${[{ ma: "", ten: "Tất cả" }, ...n.dang].filter((d) => !d.ma || demDang[d.ma]).map((d) => `<a href="${duong(d.ma)}"${d.ma === dang ? ' aria-current="true"' : ""}>${thoat(d.ten)} <small>${d.ma ? demDang[d.ma] : demNhom[n.ma]}</small></a>`).join("")}</div>` : ""}
      <div class="loc">
        ${oChon("ki", "Học kì", [["", "Tất cả"], ["1", "Học kì 1"], ["2", "Học kì 2"]], loc.ki)}
        ${oChon("muc", "Mức độ", [["", "Tất cả"], ...Object.entries(MUC_DO)], loc.muc)}
        <label class="rong">Tìm trong đề bài<input type="search" data-loc="tim" value="${thoat(loc.tim)}" placeholder="Ví dụ: ca nô, Nghĩa Tân"></label>
      </div>
      <div id="ds"></div>
    </section></div>`;
  veDanhSach(n, dang, +so || 1, (t) => duong(dang, t));
  let henTim = 0;
  for (const o of CHINH.querySelectorAll("[data-loc]")) {
    o.addEventListener("input", () => {
      loc[o.dataset.loc] = o.value;
      clearTimeout(henTim);
      if (o.type === "search") henTim = setTimeout(() => veDanhSach(n, dang, 1, (t) => duong(dang, t)), 90);
      else veDanhSach(n, dang, 1, (t) => duong(dang, t));
    });
  }
  const luyen = document.getElementById("luyen-dang");
  if (luyen) luyen.onclick = () => {
    nho.kieu = "phieu";
    nho.phieu = { ...nho.phieu, nhom: n.ma, dang: dang ? [dang] : [], muc: loc.muc ? [loc.muc] : [], ki: +loc.ki || 0 };
    luuNho();
  };
  CHINH.querySelector(".nhom [aria-current]")?.scrollIntoView({ block: "nearest", inline: "center" });
}
function veDanhSach(n, dang, trang, duong) {
  const tu = tuTim(loc.tim);
  const hien = [];
  for (const c of CAC_CAU) {
    const cacY = c.cac_y.filter((y) => (dang ? y.dang_bai === dang : nhomCua(y) === n.ma) && (!loc.ki || y.hoc_ki === +loc.ki) && (!loc.muc || y.muc_do === loc.muc));
    if (cacY.length && tu.every((t) => chuCua(c).includes(t))) hien.push([c, cacY]);
  }
  const tong = Math.max(1, Math.ceil(hien.length / MOI_TRANG));
  trang = Math.min(Math.max(1, trang), tong);
  const dau = (trang - 1) * MOI_TRANG;
  document.getElementById("ds").innerHTML = hien.length
    ? `<p class="phu">${soDep(hien.length)} câu, đang xem câu ${dau + 1} đến ${Math.min(dau + MOI_TRANG, hien.length)}.</p>
       <div class="ds-cau">${hien.slice(dau, dau + MOI_TRANG).map(([c, y]) => theCau(c, y)).join("")}</div>${cacTrang(tong, trang, duong)}`
    : '<p class="trong">Không có câu nào khớp. Thử bỏ bớt điều kiện lọc.</p>';
}

/* ---------- Trang: tạo đề ---------- */
const NHO = "kho-de-toan-9";
const laPhieu = (de) => de.loai === "phieu";
const laDoiTuong = (x) => !!x && typeof x === "object" && !Array.isArray(x);
const laChu = (x) => typeof x === "string";
const laDsChu = (x) => Array.isArray(x) && x.every(laChu);
const chiChu = (x) => (Array.isArray(x) ? x.filter(laChu) : []);
// Dữ liệu đã lưu có thể hỏng hoặc sai kiểu. Đề không dựng lại được thì trả về null; phần phụ sai thì bỏ riêng phần đó.
function sachDe(de) {
  if (!laDoiTuong(de) || !laChu(de.ma) || !laChu(de.ten) || !laDoiTuong(de.cau) || !Array.isArray(de.vi_tri) || !de.vi_tri.length) return null;
  const phieu = laPhieu(de);
  const coDiem = (v) => Number.isFinite(v.diem) && (v.y == null || Array.isArray(v.y)) && (v.cach_giai == null || laDsChu(v.cach_giai)) &&
    (v.y?.length ? v.y.every((y) => laDoiTuong(y) && Number.isFinite(y.diem) && laDsChu(y.dang)) : laDsChu(v.dang));
  if (!de.vi_tri.every((v) => laDoiTuong(v) && laChu(v.ma) && laChu(de.cau[v.ma]) && (phieu || coDiem(v)))) return null;
  const ra = { ...de };
  if (phieu) {
    const tc = de.tieu_chi;
    if (!laDsChu(tc?.dang) || !laDsChu(tc.mucDo)) ra.tieu_chi = { dang: chiChu(tc?.dang), mucDo: chiChu(tc?.mucDo), hocKi: +tc?.hocKi || 0 };
  } else {
    if (!laChu(de.khuon)) ra.khuon = "";
    if (!Number.isFinite(de.thoi_gian)) ra.thoi_gian = 90;
  }
  if (de.nguonDe != null && !laDsChu(de.nguonDe)) ra.nguonDe = null;
  if ("sua" in de) ra.sua = laDoiTuong(de.sua) ? Object.fromEntries(Object.entries(de.sua).filter(([, x]) => laDoiTuong(x) && (x.de_bai == null || laChu(x.de_bai)) && [x.noi_dung, x.dap_an].every((y) => y == null || laDsChu(y)))) : {};
  if ("lech" in de) ra.lech = Array.isArray(de.lech) ? de.lech.filter((x) => laDoiTuong(x) && laChu(x.ma) && laChu(x.li_do)) : [];
  for (const k of ["khoa", "bo", "luc"]) if (k in de && (!laChu(de[k]) || (k === "luc" && isNaN(Date.parse(de.luc))))) delete ra[k];
  return ra;
}
const nho = (() => {
  let tho;
  try { tho = JSON.parse(localStorage.getItem(NHO)); } catch { /* Hỏng thì coi như chưa có gì. */ }
  const ra = laDoiTuong(tho) ? { ...tho } : {};
  ra.daDung = Object.fromEntries(Object.entries(laDoiTuong(ra.daDung) ? ra.daDung : {}).filter(([, n]) => Number.isFinite(n)));
  if (!(Number.isSafeInteger(ra.so) && ra.so >= 0)) delete ra.so;
  if (!laChu(ra.khuon)) delete ra.khuon;
  ra.chonDe = chiChu(ra.chonDe);
  const p = laDoiTuong(ra.phieu) ? ra.phieu : {};
  ra.phieu = { ...p, dang: chiChu(p.dang), muc: chiChu(p.muc), ki: [1, 2].includes(p.ki) ? p.ki : 0 };
  ra.de = sachDe(ra.de);
  if (!ra.de) { delete ra.de; delete ra.chuaLuu; }
  return ra;
})();
// Mọi đề trong lịch sử, mới nhất đứng đầu.
const docSo = () => SO_DE.doc().map(sachDe).filter(Boolean);
const luuNho = () => { try { localStorage.setItem(NHO, JSON.stringify(nho)); } catch { /* Trình duyệt chặn lưu thì vẫn dùng được, chỉ không nhớ. */ } };
// luu gán khoa và ngày giờ vào nho.de, nên phải ghi nho sau đó.
const luuDe = () => { if (SO_DE) nho.chuaLuu = !SO_DE.luu(nho.de); luuNho(); };
const KHUON_DE = THU_TU_DE.filter((id) => GHEP.khuonTuDe(CAC_CAU, id));
const DS_NGUON = (() => {
  const dem = new Map();
  for (const c of CAC_CAU) dem.set(c.de_id, (dem.get(c.de_id) || 0) + 1);
  return [...dem.entries()].map(([id, soCau]) => {
    const d = CAC_DE[id];
    const ten = d ? d.tieu_de : "Đề tuyển sinh vào 10 Hà Nội 2025";
    return { id, ten, soCau, tim: boDau(d ? `${d.truong} ${d.tieu_de}` : ten) };
  });
})();
const SO_CAU_DE = new Map(DS_NGUON.map((d) => [d.id, d.soCau]));
let timNguon = "";
let dangSuaMa = "";
let moDapAn = false;
const TOI_DA_MA = 20, TOI_DA_TEN = 100;
const tenHien = (de) => (laPhieu(de) ? de.ten : de.ten.toUpperCase());
const khoTheo = (nguonDe) => (nguonDe ? CAC_CAU.filter((c) => nguonDe.includes(c.de_id)) : CAC_CAU);
// Kho được cập nhật thì câu của đề cũ có thể không còn, hoặc không còn chia được điểm như trước.
const cauHong = (de) => de.vi_tri.filter((v) => {
  const c = THEO_ID.get(de.cau[v.ma]);
  return !c || (!laPhieu(de) && GHEP.chiaDiem(v, c)?.length !== c.cac_y.length);
}).map((v) => v.ma);

function banCau(de, ma, cau) {
  const s = de.sua?.[ma];
  const n = cau.cac_y.length;
  const deGoc = n === 1 ? [cau.de_bai || "", cau.cac_y[0].noi_dung || ""].filter(Boolean).join("\n") : cau.de_bai || "";
  if (!s) {
    return {
      daSua: false,
      tuongTu: false,
      soMoi: false,
      de_bai: deGoc,
      cac_y: cau.cac_y.map((y) => ({ ...y, noi_dung: n === 1 ? "" : y.noi_dung || "", dap_an: y.dap_an || "" })),
    };
  }
  return {
    daSua: true,
    tuongTu: !!s.tuong_tu,
    soMoi: !!(s.tuong_tu || s.tu_ban_doi_so), // Sửa tay trên bản đổi số thì số liệu vẫn khác đề gốc.
    de_bai: s.de_bai ?? deGoc,
    cac_y: cau.cac_y.map((y, i) => ({
      ...y,
      noi_dung: n === 1 ? "" : (s.noi_dung?.[i] ?? y.noi_dung ?? ""),
      dap_an: s.dap_an?.[i] ?? y.dap_an ?? "",
    })),
  };
}

function taoDe(khuon) {
  const deId = khuon.startsWith("de:") ? khuon.slice(3) : "";
  const ct = deId
    ? { ten: "Đề luyện tập Toán 9", thoi_gian: phutLam(CAC_DE[deId]), vi_tri: GHEP.khuonTuDe(CAC_CAU, deId) }
    : CAU_TRUC.find((x) => x.ma === khuon);
  const chonDe = nho.cheDo === "chon" ? nho.chonDe.filter((id) => SO_CAU_DE.has(id)) : null;
  if (chonDe && !chonDe.length) throw new Error("Hãy chọn ít nhất một đề.");
  const kho = khoTheo(chonDe);
  const tranh = deId ? kho.filter((c) => c.de_id === deId).map((c) => c.id) : [];
  const chon = GHEP.ghep(ct.vi_tri, kho, { daDung: nho.daDung, tranh });
  nho.khuon = khuon;
  dangSuaMa = "";
  nho.de = { khuon, ma: maTiep(), ten: ct.ten, thoi_gian: ct.thoi_gian, vi_tri: ct.vi_tri, nguonDe: chonDe, cau: {} };
  for (const v of ct.vi_tri) ghiCau(v.ma, chon[v.ma].id);
  luuDe();
}
function maTiep() {
  const { so, ma } = SO_DE ? SO_DE.maMoi(nho.so || 0) : { so: (nho.so || 0) + 1, ma: String((nho.so || 0) + 1).padStart(3, "0") };
  nho.so = so;
  return ma;
}
function ghiCau(ma, id, de = nho.de) {
  de.cau[ma] = id;
  nho.daDung[GHEP.idGoc(id)] = (nho.daDung[GHEP.idGoc(id)] || 0) + 1;
}
function doiCau(ma) {
  const de = nho.de;
  let id;
  if (laPhieu(de)) {
    [id] = BO_DE.phieu({ kho: CAC_CAU, ...de.tieu_chi, soCau: 1, daDung: nho.daDung, tranh: Object.values(de.cau), rng: Math.random }).ids;
    if (!id) throw new Error("Kho không còn câu khác đúng dạng này.");
  } else if (de.bo && SO_DE && BO_DE) {
    // Trong bộ nhiều mã: lấy câu tương đương với mã đầu, không trùng câu của mã nào.
    const cungBo = cacMaCungBo(de);
    const dau = cungBo[0].khoa === de.khoa ? de : cungBo[0];
    const tranh = [de, ...cungBo].flatMap((x) => Object.values(x.cau));
    id = BO_DE.nhieuMa({
      viTri: de.vi_tri.filter((v) => v.ma === ma), cauGoc: { [ma]: dau.cau[ma] }, kho: khoTheo(de.nguonDe), soThem: 1,
      daDung: nho.daDung, tranh: [...cauCuaKhuon(de.khuon), ...tranh], rng: Math.random,
    }).cac_de[0].cau[ma];
    if (tranh.includes(id)) throw new Error(`Kho không còn câu khác tương đương cho câu ${ma}.`);
  } else {
    const giu = { ...de.cau };
    delete giu[ma];
    id = GHEP.ghep(de.vi_tri, khoTheo(de.nguonDe), { daDung: nho.daDung, giu, tranh: [de.cau[ma]] })[ma].id;
  }
  if (de.sua) delete de.sua[ma];
  if (dangSuaMa === ma) dangSuaMa = "";
  ghiCau(ma, id);
  luuDe();
  tinhLaiLech(de.bo);
}
function doiSo(ma) {
  const cu = nho.de.sua?.[ma];
  if (cu && !cu.tuong_tu && !confirm("Câu này đang có phần sửa tay. Thay bằng bản đổi số?")) return;
  let moi = null;
  // Số lấy ngẫu nhiên nên có thể trùng bản đang có: thử lại vài lần.
  for (let lan = 0; lan < 8; lan++) {
    const x = TUONG_TU.tao(THEO_ID.get(nho.de.cau[ma]), Math.random);
    if (!x) continue;
    moi = x;
    if (!cu || x.de_bai !== cu.de_bai || x.noi_dung.join("\n") !== cu.noi_dung?.join("\n")) break;
  }
  if (!moi) throw new Error(`Chưa đổi được số cho câu ${ma}. Hãy thử lại hoặc bấm Đổi câu.`);
  (nho.de.sua ||= {})[ma] = { de_bai: moi.de_bai, noi_dung: moi.noi_dung, dap_an: moi.dap_an, tuong_tu: true };
  if (dangSuaMa === ma) dangSuaMa = "";
  luuDe();
}

/* Phiếu luyện theo dạng */
const NHOM_LUYEN = NHOM.filter((n) => n.dang.length && demNhom[n.ma]);
function tieuChiPhieu() {
  const p = nho.phieu;
  const nhom = NHOM_LUYEN.find((n) => n.ma === p.nhom) || NHOM_LUYEN[0];
  const chon = nhom.dang.filter((d) => p.dang.includes(d.ma));
  return {
    nhom, chon, soCau: [5, 10, 15, 20].includes(p.so) ? p.so : 10,
    loc: { dang: (chon.length ? chon : nhom.dang).map((d) => d.ma), mucDo: Object.keys(MUC_DO).filter((m) => p.muc.includes(m)), hocKi: p.ki },
  };
}
function taoPhieu() {
  const { nhom, chon, soCau, loc: tieu_chi } = tieuChiPhieu();
  const { ids, thieu } = BO_DE.phieu({ kho: CAC_CAU, ...tieu_chi, soCau, daDung: nho.daDung, tranh: [], rng: Math.random });
  if (!ids.length) throw new Error("Không có câu nào khớp. Hãy chọn thêm dạng hoặc mức độ.");
  dangSuaMa = "";
  const ten = `Phiếu luyện: ${chon.length ? chon.map((d) => d.ten).join(", ") : nhom.ten}`;
  nho.de = { loai: "phieu", ma: maTiep(), ten: ten.length > TOI_DA_TEN ? `${ten.slice(0, TOI_DA_TEN - 1)}…` : ten, tieu_chi, vi_tri: ids.map((_, i) => ({ ma: String(i + 1) })), cau: {} };
  ids.forEach((id, i) => ghiCau(String(i + 1), id));
  luuDe();
  return thieu > 0 ? `Kho chỉ có ${ids.length} câu khớp, thiếu ${thieu} câu so với số đã chọn.` : "";
}

/* Nhiều mã đề */
// Các mã cùng bộ, theo thứ tự tạo.
function cacMaCungBo(de, ds = docSo()) {
  const bo = de.bo ? ds.filter((x) => x.bo === de.bo).reverse() : [];
  return bo.length ? bo : [de];
}
const cauCuaKhuon = (khuon) => (khuon.startsWith("de:") ? CAC_CAU.filter((c) => c.de_id === khuon.slice(3)).map((c) => c.id) : []);
// Một câu lệch câu của mã đầu ở đâu, nói cùng cách với bo-de.js. Rỗng là tương đương.
function lechMaDau(id, idDau) {
  const a = THEO_ID.get(id), b = THEO_ID.get(idDau);
  if (!a || !b) return "không so được với câu của mã đầu";
  if (GHEP.idGoc(id) === GHEP.idGoc(idDau)) return "dùng chung câu với mã đầu";
  const co = (khac) => a.cac_y.some((y, i) => b.cac_y[i] && khac(y, b.cac_y[i]));
  const bac = (y) => Object.keys(MUC_DO).indexOf(y.muc_do);
  return [
    a.cac_y.length !== b.cac_y.length && "khác số ý",
    co((x, y) => nhomCua(x) !== nhomCua(y)) ? "khác dạng bài" : co((x, y) => x.dang_bai !== y.dang_bai) && "khác dạng con trong cùng nhóm",
    co((x, y) => Math.abs(bac(x) - bac(y)) > 1) ? "khác mức độ" : co((x, y) => x.muc_do !== y.muc_do) && "khác mức độ một bậc",
  ].filter(Boolean).join(", ");
}
// Đổi câu hay xóa một mã xong thì so lại cả bộ với mã đầu, chỉ lưu mã có ghi chú thay đổi.
function tinhLaiLech(bo) {
  if (!bo || !SO_DE) return;
  const ds = docSo().filter((x) => x.bo === bo).reverse().map((x) => (x.khoa === nho.de?.khoa ? nho.de : x));
  ds.forEach((de, i) => {
    const lech = i ? de.vi_tri.map((v) => ({ ma: v.ma, li_do: lechMaDau(de.cau[v.ma], ds[0].cau[v.ma]) })).filter((x) => x.li_do) : [];
    if (JSON.stringify(lech) === JSON.stringify(de.lech || [])) return;
    de.lech = lech;
    if (de === nho.de) luuDe(); else SO_DE.luu(de);
  });
}
function maNoiTiep(ma, daCo) {
  const [, dau, duoi] = ma.match(/^(.*?)(\d*)$/);
  const truoc = duoi ? dau : `${dau}-`;
  for (let so = BigInt(duoi || 1) + 1n; ; so++) {
    const chu = String(so).padStart(duoi.length, "0");
    const moi = truoc.slice(0, TOI_DA_MA - chu.length) + chu;
    if (!daCo.has(moi.toLowerCase())) { daCo.add(moi.toLowerCase()); return moi; }
  }
}
function taoThemMa(tongSo) {
  const ds = docSo();
  const cungBo = cacMaCungBo(nho.de, ds);
  // Thêm vào bộ đã có thì vẫn so với mã đầu của bộ, dù đang mở mã khác.
  const goc = cungBo[0].khoa === nho.de.khoa || cauHong(cungBo[0]).length ? nho.de : cungBo[0];
  const { cac_de } = BO_DE.nhieuMa({
    viTri: goc.vi_tri, cauGoc: goc.cau, kho: khoTheo(goc.nguonDe), soThem: tongSo - cungBo.length, daDung: nho.daDung,
    tranh: [...cauCuaKhuon(goc.khuon), ...cungBo.filter((x) => x.khoa !== goc.khoa).flatMap((x) => Object.values(x.cau))], rng: Math.random,
  });
  const daCo = new Set([goc, ...ds].map((x) => x.ma.trim().toLowerCase()));
  const luc = Date.now();
  goc.bo ||= goc.khoa;
  let ma = goc.ma, xong = 0;
  for (const { cau, lech } of cac_de) {
    ma = maNoiTiep(ma, daCo);
    const de = { khuon: goc.khuon, ma, ten: goc.ten, thoi_gian: goc.thoi_gian, vi_tri: goc.vi_tri, nguonDe: goc.nguonDe, cau: {}, bo: goc.bo, lech, luc: new Date(luc + xong).toISOString() };
    for (const v of goc.vi_tri) {
      if (cau[v.ma] === goc.cau[v.ma] && goc.sua?.[v.ma]) (de.sua ||= {})[v.ma] = structuredClone(goc.sua[v.ma]);
      de.cau[v.ma] = cau[v.ma];
    }
    if (!SO_DE.luu(de)) break;
    for (const v of goc.vi_tri) ghiCau(v.ma, cau[v.ma], de);
    xong++;
  }
  if (goc !== nho.de) SO_DE.luu(goc);
  luuDe(); // Lưu mã thứ nhất sau cùng, để nó không bị đẩy khỏi lịch sử khi đã đầy.
  return xong < cac_de.length ? `Trình duyệt không lưu thêm được, mới tạo được ${xong} trên ${cac_de.length} mã.` : "";
}
function dungDe(de, suaDuoc = true) {
  const phieu = laPhieu(de);
  const bai = new Map();
  for (const v of de.vi_tri) {
    const [so, ...con] = v.ma.split(".");
    if (!bai.has(so)) bai.set(so, []);
    const cau = THEO_ID.get(de.cau[v.ma]);
    bai.get(so).push({ v, phan: con.join("."), cau, diem: phieu ? null : GHEP.chiaDiem(v, cau) });
  }
  const nhanY = (phan, i, n) => (n === 1 ? "" : phan || phieu ? `${String.fromCharCode(97 + i)})` : `${i + 1})`);
  const dau = (trai, hoTen = "") => `<div class="dau-de"><p><b>${trai}</b><br>Mã đề: <span data-hien="ma">${thoat(de.ma)}</span></p><p><b data-hien="ten">${thoat(tenHien(de))}</b><br>Môn: TOÁN${phieu ? "" : `<br>Thời gian làm bài: ${de.thoi_gian} phút`}</p></div>${hoTen}`;
  const tieuDe = (so, ds) => `<h3>Câu ${thoat(so)}${phieu ? "" : ` <i>(${soDiem(ds.reduce((a, x) => a + x.v.diem, 0))} điểm)</i>`}</h3>`;
  const formSua = (v, phan, ban) => {
    const n = ban.cac_y.length;
    const oY = n === 1
      ? `<label>Đề bài<textarea name="de_bai" rows="4">${thoat(ban.de_bai)}</textarea></label>
         <label>Đáp án<textarea name="da_0" rows="5">${thoat(ban.cac_y[0].dap_an)}</textarea></label>`
      : `<label>Đề bài chung<textarea name="de_bai" rows="3">${thoat(ban.de_bai)}</textarea></label>
         ${ban.cac_y.map((y, i) => `<div class="sua-y"><b>Ý ${thoat(nhanY(phan, i, n))}</b>
           <label>Nội dung ý<textarea name="y_${i}" rows="2">${thoat(y.noi_dung)}</textarea></label>
           <label>Đáp án ý<textarea name="da_${i}" rows="4">${thoat(y.dap_an)}</textarea></label></div>`).join("")}`;
    return `<form class="sua-cau" data-form-sua="${thoat(v.ma)}">
      <p class="phu">Chỉnh sửa chỉ lưu trên bản nháp đề này để in/lưu PDF, không đổi ngân hàng gốc. Công thức viết trong <code>$...$</code>.</p>
      ${oY}
      <div class="sua-nut">
        <button type="submit" class="chinh">${bt("luu")}Lưu sửa</button>
        <button type="button" data-huy-sua>${bt("huy")}Hủy</button>
      </div>
    </form>`;
  };
  let hs = phieu ? dau("PHIẾU LUYỆN TẬP", '<p class="ho-ten">Họ và tên: <span></span></p>') : dau("ĐỀ LUYỆN TẬP");
  let da = dau(phieu ? "ĐÁP ÁN PHIẾU LUYỆN TẬP" : "ĐÁP ÁN – THANG ĐIỂM");
  for (const [so, ds] of bai) {
    hs += tieuDe(so, ds);
    da += tieuDe(so, ds);
    for (const { v, phan, cau, diem } of ds) {
      const ban = banCau(de, v.ma, cau);
      const n = ban.cac_y.length;
      const than = vanBan([ban.de_bai, n === 1 ? ban.cac_y[0].noi_dung : ""].join("\n"));
      const dangSua = suaDuoc && dangSuaMa === v.ma;
      hs += `<div class="phan">${suaDuoc ? `<span class="hanh-dong-cau">
          ${ban.daSua ? `<span class="nhan-sua">${ban.tuongTu ? "Đã đổi số" : "Đã sửa nháp"}</span>
          <button type="button" class="doi" data-khoi-phuc="${thoat(v.ma)}" aria-label="Khôi phục gốc câu ${thoat(v.ma)}">${bt("goc")}Khôi phục gốc</button>` : ""}
          <button type="button" class="doi" data-sua="${thoat(v.ma)}" aria-label="Sửa câu ${thoat(v.ma)}">${dangSua ? `${bt("huy")}Đóng` : `${bt("sua")}Sửa`}</button>
          ${phieu && !BO_DE ? "" : `<button type="button" class="doi" data-doi="${thoat(v.ma)}" aria-label="Đổi câu ${thoat(v.ma)}">${bt("doi")}Đổi câu</button>`}
          ${TUONG_TU?.duoc(cau) ? `<button type="button" class="doi" data-doi-so="${thoat(v.ma)}" aria-label="Đổi số câu ${thoat(v.ma)}">${bt("so")}Đổi số</button>` : ""}
        </span>` : ""}
        ${kemNhan(phan ? `<b>${thoat(phan)})</b>` : "", than)}${hinh(cau.hinh, false)}
        ${ban.cac_y.map((y, i) => (n > 1 ? kemNhan(nhanY(phan, i, n), vanBan(y.noi_dung)) : "") + hinh(y.hinh, false)).join("")}
        ${dangSua ? formSua(v, phan, ban) : ""}</div>`;
      const giu = !phieu && cau.cac_y.every((y, i) => y.diem !== null && Math.abs(y.diem - diem[i]) < 1e-6);
      da += ban.cac_y.map((y, i) => {
        const nhan = [phan ? `${phan})` : "", nhanY(phan, i, n)].filter(Boolean).join(" ");
        const dau = [nhan && `<b>${thoat(nhan)}</b>`, phieu ? "" : `<i>(${soDiem(diem[i])} điểm)</i>`].filter(Boolean).join(" ");
        const anh = hinh(y.hinh_dap_an, false);
        const loi = vanBan(y.dap_an || "Chưa có đáp án.", giu);
        return anh ? `<div class="y-da">${dau ? `<p class="nhan-da">${dau}</p>` : ""}<div class="khung-hinh-da">${anh}</div>${loi}</div>` : kemNhan(dau, loi);
      }).join("") + `<p class="nguon">${ban.soMoi ? "Dựa theo" : "Nguồn:"} ${thoat(tenDe(cau))}, câu ${thoat(cau.vi_tri)}${ban.tuongTu ? "; số liệu đã đổi, đáp án do máy tính và kiểm tra lại" : ban.soMoi ? "; số liệu đã đổi so với đề gốc, đáp án đã sửa nháp" : `${laAI(cau) ? "; lời giải do AI" : ""}${ban.daSua ? "; đã sửa nháp" : ""}`}.</p>`;
    }
  }
  return [`${hs}<p class="het">----- HẾT -----</p>`, da];
}
const demCau = (de) => new Set(de.vi_tri.map((v) => v.ma.split(".")[0])).size;
const ngayGio = (luc) => new Date(luc).toLocaleString("vi-VN", { hour: "2-digit", minute: "2-digit", day: "2-digit", month: "2-digit", year: "numeric" });

function veLichSu() {
  const khung = document.getElementById("lich-su");
  if (!khung) return;
  // Đề có từ trước khi web có lịch sử, hoặc lần trước chưa lưu được. Khóa cố định để hai tab không đưa vào hai lần.
  if (nho.de && (nho.chuaLuu || !nho.de.khoa)) {
    nho.de.khoa ||= `cu-${nho.so || 0}`;
    luuDe();
  }
  const cuon = khung.querySelector("ul")?.scrollTop || 0;
  const doc = docSo();
  // Các mã cùng bộ đứng liền nhau, ở chỗ của mã mới nhất.
  const ds = [...new Set(doc.flatMap((de) => cacMaCungBo(de, doc)))];
  khung.innerHTML = `<h2>${bt("lich_su")}Lịch sử tạo đề${ds.length ? ` <small>${ds.length}</small>` : ""}</h2>
    ${ds.length ? `<ul>${ds.map((de, i) => {
      const dangMo = de.khoa === nho.de?.khoa, hong = cauHong(de), soMa = cacMaCungBo(de, doc).length;
      const hien = (ten) => (dangMo ? ` data-hien-ls="${ten}"` : "");
      return `<li class="${soMa > 1 ? "cung-bo" : ""}${soMa > 1 && ds[i - 1]?.bo !== de.bo ? " dau-bo" : ""}"${dangMo ? ' aria-current="true"' : ""}>
        <div><p><b id="ls-ma-${i}"${hien("ma")}>${thoat(de.ma)}</b> <span${hien("ten")} title="${thoat(de.ten)}">${thoat(de.ten)}</span></p>
          <small>${ngayGio(de.luc)} · ${demCau(de)} câu${soMa > 1 ? ` · Bộ ${soMa} mã` : ""}${dangMo ? ' <span class="nhan-sua">Đang mở</span>' : ""}</small>
          ${hong.length ? `<small class="hong">Không mở được: câu ${thoat(hong.join(", "))} không còn trong kho hoặc đã thay đổi.</small>` : ""}</div>
        <button type="button" class="doi" id="ls-mo-${i}" data-mo-de="${i}" aria-labelledby="ls-mo-${i} ls-ma-${i}" aria-label="Mở" title="Mở"${hong.length ? " disabled" : ""}>${bt("mo")}</button>
        <button type="button" class="doi" id="ls-xoa-${i}" data-xoa-de="${i}" aria-labelledby="ls-xoa-${i} ls-ma-${i}" aria-label="Xóa" title="Xóa">${bt("xoa")}</button></li>`;
    }).join("")}</ul>` : '<p class="phu">Chưa có đề nào. Đề bạn tạo sẽ tự lưu ở đây.</p>'}
    <p class="phu">Chỉ lưu trên trình duyệt này, giữ tối đa ${SO_DE.TOI_DA} đề gần nhất.</p>`;
  if (ds.length) khung.querySelector("ul").scrollTop = cuon;
  for (const b of khung.querySelectorAll("[data-mo-de]")) b.onclick = () => {
    if (moDe(ds[b.dataset.moDe].khoa)) document.getElementById("de-dang-mo")?.scrollIntoView();
  };
  for (const b of khung.querySelectorAll("[data-xoa-de]")) b.onclick = () => xoaDe(ds[b.dataset.xoaDe]);
  veNhac();
}
// Nhắc trùng mã và báo chưa lưu được, ngay dưới ô mã đề.
function veNhac() {
  const nhac = document.getElementById("nhac-ma");
  if (!nhac || !SO_DE) return;
  nhac.textContent = SO_DE.trungMa(nho.de.ma, nho.de.khoa) ? "Mã này đã dùng cho một đề khác." : "Sửa xong bấm Enter là đổi trên đề.";
  document.getElementById("loi-luu").textContent = nho.chuaLuu ? "Đề này chưa lưu được vào lịch sử. Bạn vẫn dùng và in được bình thường." : "";
}
const dangGoDo = () => [...CHINH.querySelectorAll("[data-form-sua] textarea")].some((o) => o.value !== o.defaultValue);
// Hỏi trước khi rời khung Sửa còn chữ chưa lưu; đồng ý bỏ thì đóng khung.
function duocBoDo() {
  if (!dangGoDo()) return true;
  if (!confirm("Phần đang sửa chưa bấm Lưu sửa. Bỏ phần đó?")) return false;
  dangSuaMa = "";
  return true;
}
// Trả về true khi đề đó đang hiện trên trang.
function moDe(khoa) {
  // Đề đang mở mà còn phần chưa lưu thì giữ nguyên, không nạp đè bản cũ.
  if (khoa === nho.de?.khoa && (dangSuaMa || nho.chuaLuu)) return true;
  if (!duocBoDo()) return false;
  const de = docSo().find((x) => x.khoa === khoa);
  if (de) {
    nho.de = de;
    nho.chuaLuu = false;
    dangSuaMa = "";
    luuNho();
  }
  trangTaoDe(null, de ? "" : "Đề này không còn trong lịch sử.");
  return !!de;
}
function xoaDe(de) {
  const veLai = de.khoa === nho.de?.khoa || (de.bo && de.bo === nho.de?.bo);
  if (!confirm(`Xóa đề ${de.ma} (${de.ten}) khỏi lịch sử? Xóa rồi không lấy lại được.${veLai && dangGoDo() ? " Phần đang sửa chưa lưu cũng sẽ mất." : ""}`)) return;
  // Trả về false cả khi tab khác đã xóa trước: khi đó coi như xong.
  if (!SO_DE.xoa(de.khoa) && SO_DE.doc().some((x) => x.khoa === de.khoa)) { document.getElementById("bao").textContent = "Chưa xóa được đề này. Hãy thử lại."; return; }
  tinhLaiLech(de.bo);
  if (!veLai) { giuTieuDiem(veLichSu); return; }
  if (de.khoa === nho.de.khoa) {
    delete nho.de;
    nho.chuaLuu = false;
    dangSuaMa = "";
    luuNho();
  }
  const y = scrollY;
  trangTaoDe();
  scrollTo(0, y);
}
// Đổi mã, đổi tên: chỉ thay chữ tại chỗ, để cú bấm vào nút khác ngay sau khi gõ không bị mất.
function ganDoiTen(o, khoa, sach) {
  o.onchange = () => {
    const moi = sach(o.value) || nho.de[khoa];
    o.value = moi;
    if (moi === nho.de[khoa]) return;
    nho.de[khoa] = moi;
    luuDe();
    for (const e of CHINH.querySelectorAll(`[data-hien="${khoa}"]`)) e.textContent = khoa === "ten" ? tenHien(nho.de) : moi;
    const trongLs = CHINH.querySelector(`[data-hien-ls="${khoa}"]`);
    if (trongLs && !nho.chuaLuu) { trongLs.textContent = moi; if (khoa === "ten") trongLs.title = moi; veNhac(); } else if (SO_DE) veLichSu();
  };
}
const gonMotDong = (chu) => chu.replace(/\s+/g, " ").trim();
const sachMa = (chu) => (SO_DE ? SO_DE.chuanMa(chu) : gonMotDong(chu).slice(0, TOI_DA_MA));
const sachTen = (chu) => gonMotDong(chu).slice(0, TOI_DA_TEN).trim();

function khungBoDe(de) {
  if (!SO_DE || laPhieu(de)) return "";
  const cungBo = cacMaCungBo(de);
  const chonSo = BO_DE ? [2, 3, 4, 6, 8].filter((n) => n > cungBo.length) : [];
  return `${cungBo.length > 1 ? `<div class="bo-de khong-in"><div class="cac-ma" role="group" aria-label="Các mã trong bộ đề"><span class="phu">Mã trong bộ:</span>${cungBo.map((x) => {
      const mo = x.khoa === de.khoa;
      return `<button type="button" data-ma-bo="${thoat(x.khoa)}"${mo ? ' aria-current="true" data-hien="ma"' : cauHong(x).length ? ' disabled title="Có câu không còn trong kho"' : ""}>${thoat(x.ma)}</button>`;
    }).join("")}</div>
      <button type="button" data-in-bo="de">${bt("in")}In cả bộ</button><button type="button" data-in-bo="da">${bt("dap_an")}In đáp án cả bộ</button></div>` : ""}
    ${chonSo.length ? `<div class="loc them-ma"><label>Tạo thêm mã đề tương đương<select id="so-ma">${chonSo.map((n) => `<option value="${n}">Tổng cộng ${n} mã</option>`).join("")}</select></label><button type="button" id="tao-ma">${bt("them")}Tạo thêm mã</button></div>` : ""}
    ${de.lech?.length ? `<div class="lech khong-in"><b>${bt("canh_bao")}Chưa hoàn toàn tương đương với mã đầu:</b><ul>${de.lech.map((x) => `<li>Câu ${thoat(x.ma)}: ${thoat(x.li_do)}</li>`).join("")}</ul></div>` : ""}`;
}
function vePhieu() {
  const khung = document.getElementById("chon-phieu");
  const { nhom, chon, soCau, loc: tc } = tieuChiPhieu();
  const co = BO_DE.demPhieu({ kho: CAC_CAU, ...tc });
  const o = (ten, ma, chu, tich) => `<label><input type="checkbox" name="${ten}" value="${ma}"${tich ? " checked" : ""}> ${thoat(chu)}</label>`;
  const lua = (ds, gt) => ds.map(([v, t]) => `<option value="${v}"${v === gt ? " selected" : ""}>${thoat(t)}</option>`).join("");
  khung.innerHTML = `<div class="loc">
      <label class="rong">Nhóm<select name="nhom">${lua(NHOM_LUYEN.map((n) => [n.ma, n.ten]), nhom.ma)}</select></label>
      <label>Học kì<select name="ki">${lua([[0, "Tất cả"], [1, "Học kì 1"], [2, "Học kì 2"]], tc.hocKi)}</select></label>
      <label>Số câu<select name="so">${lua([5, 10, 15, 20].map((n) => [n, `${n} câu`]), soCau)}</select></label></div>
    <fieldset><legend>Dạng <small>(không chọn là lấy cả nhóm)</small></legend>${nhom.dang.filter((d) => demDang[d.ma]).map((d) => o("dang", d.ma, d.ten, chon.includes(d))).join("")}</fieldset>
    <fieldset><legend>Mức độ <small>(không chọn là lấy tất cả)</small></legend>${Object.entries(MUC_DO).map(([m, t]) => o("muc", m, t, tc.mucDo.includes(m))).join("")}</fieldset>
    <p class="phu" role="status">Kho có ${co} câu khớp${co && co < soCau ? `, ít hơn ${soCau} câu đã chọn` : ""}. Câu nhiều ý có thể kèm ý thuộc dạng khác.</p>
    <button type="button" class="chinh" id="tao-phieu"${co ? "" : " disabled"}>${bt("phieu")}Tạo phiếu mới</button>`;
  const tich = (ten) => [...khung.querySelectorAll(`[name="${ten}"]:checked`)].map((x) => x.value);
  khung.onchange = (e) => {
    const { name, value } = e.target;
    const gt = (ten) => khung.querySelector(`[name="${ten}"]`).value;
    nho.phieu = { nhom: gt("nhom"), dang: name === "nhom" ? [] : tich("dang"), muc: tich("muc"), ki: +gt("ki"), so: +gt("so") };
    luuNho();
    vePhieu();
    khung.querySelector(e.target.type === "checkbox" ? `[name="${name}"][value="${value}"]` : `[name="${name}"]`)?.focus({ preventScroll: true });
  };
  document.getElementById("tao-phieu").onclick = () => taoVaGiuNut("tao-phieu", taoPhieu);
}
const thu = (viec) => { let loi = ""; try { loi = viec() || ""; } catch (e) { loi = e.message; } trangTaoDe(null, loi); };
const thuTaiCho = (viec) => { const y = scrollY; thu(viec); scrollTo(0, y); };
// Lịch sử dài thêm một dòng: cuộn bù để nút vừa bấm đứng yên dưới con trỏ.
function taoVaGiuNut(id, viec) {
  if (!duocBoDo()) return;
  const cho = () => document.getElementById(id).getBoundingClientRect().top;
  const cu = cho();
  thu(viec);
  document.querySelector("#lich-su ul")?.scrollTo(0, 0);
  scrollBy(0, cho() - cu);
}

// Vẽ lại làm mất nút đang đứng: trả bàn phím về đúng nút đó, không còn thì về nút gần nghĩa nhất.
function giuTieuDiem(ve) {
  const e = document.activeElement;
  if (!document.getElementById("tao") || e === CHINH || !CHINH.contains(e)) { ve(); return; }
  const tim = [], ma = e.dataset.doi || e.dataset.doiSo || e.dataset.sua || e.dataset.khoiPhuc || e.closest("[data-form-sua]")?.dataset.formSua;
  if (e.id && !e.id.startsWith("ls-")) tim.push(`#${e.id}`);
  if (e.matches("[type=radio], [type=checkbox]")) tim.push(`[name="${e.name}"][value="${CSS.escape(e.value)}"]`);
  for (const k of ["data-doi", "data-doi-so", "data-ma-bo", "data-in", "data-in-bo"]) if (e.hasAttribute(k)) tim.push(`[${k}="${CSS.escape(e.getAttribute(k))}"]`);
  if (ma) tim.push(`[data-sua="${CSS.escape(ma)}"]`);
  if (e.dataset.moDe) tim.push("#lich-su [aria-current] [data-mo-de]");
  if (e.dataset.xoaDe) tim.push(`[data-xoa-de="${e.dataset.xoaDe}"]`, "#lich-su li:last-child [data-xoa-de]");
  tim.push("[data-ma-bo][aria-current]", "#tao", "#tao-phieu");
  ve();
  if (document.activeElement !== document.body) return;
  for (const q of tim) {
    const nut = CHINH.querySelector(q);
    if (nut && !nut.disabled && nut.getClientRects().length) { nut.focus({ preventScroll: true }); return; }
  }
}
const trangTaoDe = (_, bao) => giuTieuDiem(() => veTaoDe(bao));
function veTaoDe(bao = "") {
  const khuon = nho.khuon || nho.de?.khuon || "vao-10";
  const kieuPhieu = !!BO_DE && nho.kieu === "phieu";
  const cuonLs = document.querySelector("#lich-su ul")?.scrollTop || 0;
  const cheDo = nho.cheDo === "chon" ? "chon" : "tat_ca";
  const chon = (v, t) => `<option value="${v}"${v === khuon ? " selected" : ""}>${thoat(t)}</option>`;
  let phan = "";
  if (nho.de && !cauHong(nho.de).length) {
    const [hs, da] = dungDe(nho.de);
    const chuDe = laPhieu(nho.de) ? "phiếu" : "đề";
    const ghiNguon = nho.de.nguonDe?.length ? `<p class="phu khong-in">Trộn từ ${nho.de.nguonDe.length} đề đã chọn.</p>` : "";
    phan = `<div class="dieu-khien"><div class="nut" id="de-dang-mo"><button class="chinh" data-in="de">${bt("in")}In ${chuDe} hoặc lưu PDF</button><button data-in="da">${bt("dap_an")}In đáp án</button></div>
      <div class="loc"><label>Mã đề<input id="ma-de" value="${thoat(nho.de.ma)}" maxlength="${TOI_DA_MA}" autocomplete="off" aria-describedby="nhac-ma"></label>
        <label class="rong">Tên đề<input id="ten-de" value="${thoat(nho.de.ten)}" maxlength="${TOI_DA_TEN}" autocomplete="off"></label></div>
      <p class="phu khong-in" id="nhac-ma" role="status"></p><p class="loi" id="loi-luu" role="alert"></p>
      ${khungBoDe(nho.de)}${ghiNguon}</div><div class="to" id="to-de">${hs}</div>
      <details class="xem-da"${moDapAn ? " open" : ""}><summary>${bt("sau")}Xem đáp án của ${chuDe} này</summary><div class="to" id="to-da">${da}</div></details>`;
  }
  CHINH.innerHTML = `<section class="mot-cot ban-lam"><h1>Tạo đề</h1>
    <p class="loi" id="bao" role="alert">${thoat(bao)}</p>
    <div class="o-chon khong-in">
    ${BO_DE ? `<div class="nguon-che-do kieu-de" role="radiogroup" aria-label="Kiểu đề">
      <label><input type="radio" name="kieu" value="de"${kieuPhieu ? "" : " checked"}>${bt("de")}Đề thi</label>
      <label><input type="radio" name="kieu" value="phieu"${kieuPhieu ? " checked" : ""}>${bt("phieu")}Phiếu luyện</label>
    </div>` : ""}
    <div class="chon-de khong-in" id="chon-phieu"${kieuPhieu ? "" : " hidden"}></div>
    <div id="chon-de-thi"${kieuPhieu ? " hidden" : ""}>
    <div class="loc"><label class="rong">Loại đề<select id="khuon">
      <optgroup label="Theo cấu trúc">${CAU_TRUC.map((c) => chon(c.ma, c.ten)).join("")}</optgroup>
      <optgroup label="Giống khuôn một đề thật">${KHUON_DE.map((id) => chon(`de:${id}`, CAC_DE[id].tieu_de)).join("")}</optgroup>
    </select></label></div>
    <p class="ten-o">Lấy câu từ</p>
    <div class="nguon-che-do" role="radiogroup" aria-label="Nguồn câu hỏi">
      <label><input type="radio" name="che-do" value="tat_ca"${cheDo === "tat_ca" ? " checked" : ""}> Cả kho (${DS_NGUON.length} đề)</label>
      <label><input type="radio" name="che-do" value="chon"${cheDo === "chon" ? " checked" : ""}> Chọn một số đề</label>
    </div>
    <div class="chon-de" id="chon-de"${cheDo === "chon" ? "" : " hidden"}>
      <div class="chon-dau">
        <input type="search" id="tim-nguon" value="${thoat(timNguon)}" placeholder="Tìm theo trường, tháng, năm học...">
        <button type="button" id="chon-loc">Chọn các đề đang hiện</button>
        <button type="button" id="bo-chon">Bỏ chọn hết</button>
      </div>
      <p class="phu" id="tom-tat-nguon"></p>
      <div class="ds-chon" id="ds-chon"></div>
    </div>
    <button class="chinh" id="tao">${bt("tao")}Tạo đề mới</button></div>
    </div>
    <div class="o-de">${phan || `<p class="trong">${kieuPhieu ? "Chọn dạng rồi bấm Tạo phiếu mới. Mỗi lần bấm ra một phiếu khác." : "Chọn loại đề rồi bấm Tạo đề mới. Mỗi lần bấm ra một đề khác."}</p>`}</div>
    ${SO_DE ? '<section class="lich-su khong-in" id="lich-su" aria-label="Lịch sử tạo đề"></section>' : ""}</section>`;
  const tapChon = () => new Set(nho.chonDe.filter((id) => SO_CAU_DE.has(id)));
  const dangLoc = () => {
    const tu = tuTim(timNguon);
    return DS_NGUON.filter((d) => tu.every((t) => d.tim.includes(t)));
  };
  const veNguon = () => {
    const daChon = tapChon();
    const soCau = [...daChon].reduce((a, id) => a + (SO_CAU_DE.get(id) || 0), 0);
    document.getElementById("tom-tat-nguon").textContent = daChon.size
      ? `Đã chọn ${daChon.size} đề (${soCau} câu dùng được).`
      : "Chưa chọn đề nào. Hãy tích chọn ít nhất một đề bên dưới.";
    const ds = dangLoc();
    const nutLoc = document.getElementById("chon-loc");
    nutLoc.textContent = timNguon.trim() ? `Chọn ${ds.length} đề đang hiện` : "Chọn tất cả";
    nutLoc.disabled = !ds.length;
    document.getElementById("bo-chon").disabled = !daChon.size;
    document.getElementById("ds-chon").innerHTML = ds.length
      ? ds.map((d) => `<label><input type="checkbox" value="${thoat(d.id)}"${daChon.has(d.id) ? " checked" : ""}><span>${thoat(d.ten)} <small>(${d.soCau} câu)</small></span></label>`).join("")
      : '<p class="phu">Không tìm thấy đề nào khớp.</p>';
  };
  veNguon();
  const oKhuon = document.getElementById("khuon");
  oKhuon.onchange = () => { nho.khuon = oKhuon.value; luuNho(); };
  for (const r of CHINH.querySelectorAll('input[name="che-do"]')) {
    r.onchange = () => {
      nho.cheDo = r.value;
      document.getElementById("chon-de").hidden = r.value !== "chon";
      luuNho();
    };
  }
  let henNguon = 0;
  document.getElementById("tim-nguon").oninput = (e) => {
    timNguon = e.target.value;
    clearTimeout(henNguon);
    henNguon = setTimeout(veNguon, 90);
  };
  document.getElementById("ds-chon").onchange = (e) => {
    const o = e.target;
    if (!o.matches?.('input[type="checkbox"]')) return;
    const daChon = tapChon();
    if (o.checked) daChon.add(o.value); else daChon.delete(o.value);
    nho.chonDe = [...daChon];
    luuNho();
    veNguon();
  };
  document.getElementById("chon-loc").onclick = () => {
    const daChon = tapChon();
    for (const d of dangLoc()) daChon.add(d.id);
    nho.chonDe = [...daChon];
    luuNho();
    veNguon();
  };
  document.getElementById("bo-chon").onclick = () => { nho.chonDe = []; luuNho(); veNguon(); };
  document.getElementById("tao").onclick = () => taoVaGiuNut("tao", () => taoDe(oKhuon.value));
  if (kieuPhieu) vePhieu();
  for (const r of CHINH.querySelectorAll('input[name="kieu"]')) r.onchange = () => {
    if (!duocBoDo()) { CHINH.querySelector(`input[name="kieu"][value="${kieuPhieu ? "phieu" : "de"}"]`).checked = true; return; }
    nho.kieu = r.value;
    luuNho();
    thuTaiCho(() => {});
  };
  if (SO_DE) {
    veLichSu();
    document.querySelector("#lich-su ul")?.scrollTo(0, cuonLs);
  }
  if (phan) {
    ganDoiTen(document.getElementById("ma-de"), "ma", sachMa);
    ganDoiTen(document.getElementById("ten-de"), "ten", sachTen);
  }
  for (const b of CHINH.querySelectorAll("[data-ma-bo]")) b.onclick = () => { const y = scrollY; if (moDe(b.dataset.maBo)) scrollTo(0, y); };
  for (const b of CHINH.querySelectorAll("[data-in-bo]")) b.onclick = () =>
    inRa(b.dataset.inBo, cacMaCungBo(nho.de).map((x) => (x.khoa === nho.de.khoa ? nho.de : x)).filter((x) => !cauHong(x).length));
  const taoMa = document.getElementById("tao-ma");
  if (taoMa) taoMa.onclick = () => duocBoDo() && thuTaiCho(() => taoThemMa(+document.getElementById("so-ma").value));
  for (const b of CHINH.querySelectorAll("[data-doi]")) b.onclick = () => duocBoDo() && thuTaiCho(() => doiCau(b.dataset.doi));
  for (const b of CHINH.querySelectorAll("[data-doi-so]")) b.onclick = () => duocBoDo() && thuTaiCho(() => doiSo(b.dataset.doiSo));
  for (const b of CHINH.querySelectorAll("[data-sua]")) b.onclick = () => {
    const y = scrollY, moi = dangSuaMa === b.dataset.sua ? "" : b.dataset.sua;
    if (!duocBoDo()) return;
    dangSuaMa = moi;
    trangTaoDe();
    scrollTo(0, y);
  };
  for (const f of CHINH.querySelectorAll("[data-form-sua]")) {
    f.onsubmit = (e) => {
      e.preventDefault();
      const ma = f.dataset.formSua;
      if (!dangGoDo()) { dangSuaMa = ""; thuTaiCho(() => {}); return; }
      const cau = THEO_ID.get(nho.de.cau[ma]);
      const n = cau.cac_y.length;
      const fd = new FormData(f);
      nho.de.sua ||= {};
      const cu = nho.de.sua[ma];
      nho.de.sua[ma] = {
        ...(cu?.tuong_tu || cu?.tu_ban_doi_so ? { tu_ban_doi_so: true } : {}),
        de_bai: fd.get("de_bai") ?? "",
        noi_dung: n === 1 ? [""] : cau.cac_y.map((_, i) => fd.get(`y_${i}`) ?? ""),
        dap_an: cau.cac_y.map((_, i) => fd.get(`da_${i}`) ?? ""),
      };
      luuDe();
      dangSuaMa = "";
      const y = scrollY;
      trangTaoDe();
      scrollTo(0, y);
    };
  }
  for (const b of CHINH.querySelectorAll("[data-huy-sua]")) b.onclick = () => { const y = scrollY; dangSuaMa = ""; trangTaoDe(); scrollTo(0, y); };
  for (const b of CHINH.querySelectorAll("[data-khoi-phuc]")) b.onclick = () => {
    if (!duocBoDo()) return;
    const y = scrollY;
    if (nho.de?.sua) delete nho.de.sua[b.dataset.khoiPhuc];
    luuDe();
    if (dangSuaMa === b.dataset.khoiPhuc) dangSuaMa = "";
    trangTaoDe();
    scrollTo(0, y);
  };
  for (const b of CHINH.querySelectorAll("[data-in]")) b.onclick = () => inRa(b.dataset.in);
  const xemDa = CHINH.querySelector(".xem-da");
  if (xemDa) xemDa.ontoggle = () => { if (!document.body.dataset.in) moDapAn = xemDa.open; };
}
// Chờ đúng các hình của phần sắp in (tối đa 4 giây). Dùng sự kiện load/error thay vì decode() trên phần tử ẩn để không bị treo.
const choHinh = (noi, boLoc = ".to img") => {
  const ds = [...noi.querySelectorAll(boLoc)];
  if (!ds.length) return Promise.resolve();
  const doi = ds.map((img) => {
    img.loading = "eager";
    if (img.complete) return Promise.resolve();
    return new Promise((xong) => {
      img.addEventListener("load", xong, { once: true });
      img.addEventListener("error", xong, { once: true });
    });
  });
  return Promise.race([Promise.all(doi), new Promise((xong) => setTimeout(xong, 4000))]);
};
let dangChoIn = false;
let traLaiIn = null; // Trả trang về như trước khi in.
// boDe: các mã cần in chung một lượt, mỗi mã một trang mới, dựng tạm rồi bỏ. Không có thì in đề đang mở.
async function inRa(phan, boDe) {
  if (dangChoIn) return;
  if (dangGoDo() && !confirm("Phần đang sửa chưa bấm Lưu sửa nên sẽ không được in. Vẫn in?")) return;
  dangChoIn = true;
  traLaiIn?.(); // Có trình duyệt không báo khi in xong.
  const khung = boDe && document.createElement("div");
  const nutIn = [...CHINH.querySelectorAll(boDe ? "[data-in-bo]" : "[data-in]")];
  for (const b of nutIn) b.disabled = true;
  try {
    if (khung) {
      khung.className = "in-bo";
      khung.hidden = true;
      khung.innerHTML = boDe.map((de) => `<div class="to">${dungDe(de, false)[phan === "de" ? 0 : 1]}</div>`).join("");
      CHINH.append(khung);
    }
    const xem = CHINH.querySelector(".xem-da");
    if (!xem || (khung && !khung.isConnected)) return;
    const ten = document.title, mo = xem.open;
    const traLai = () => {
      removeEventListener("afterprint", traLai);
      traLaiIn = null;
      delete document.body.dataset.in;
      document.title = ten;
      xem.open = mo;
      khung?.remove();
    };
    traLaiIn = traLai;
    // Mở phần đáp án TRƯỚC khi chờ hình để trình duyệt tải ảnh đáp án ngay.
    if (!khung && phan === "da") xem.open = true;
    await choHinh(khung || CHINH, khung ? "img" : phan === "da" ? "#to-da img" : "#to-de img");
    if (khung && !khung.isConnected) { traLai(); return; } // Đã sang chỗ khác trong lúc chờ hình.
    addEventListener("afterprint", traLai);
    document.body.dataset.in = khung ? "bo" : phan;
    // Thành tên file khi lưu PDF.
    document.title = `${phan === "da" ? "dap-an" : !khung && laPhieu(nho.de) ? "phieu" : "de"}${khung ? "-bo" : ""}-${(khung ? boDe[0] : nho.de).ma}`;
    print();
  } catch {
    traLaiIn?.();
    khung?.remove();
    const bao = document.getElementById("bao");
    if (bao) bao.textContent = "Chưa in được. Hãy thử lại.";
  } finally {
    for (const b of nutIn) b.disabled = false;
    dangChoIn = false;
  }
}

/* ---------- Trang chủ ---------- */
const LOAI_DE = { vao_10: "Thi thử vào 10", giua: "Giữa kì", cuoi: "Cuối kì", khao_sat: "Khảo sát, kiểm tra", de_cuong: "Đề cương ôn tập" };
const loaiDe = (d) => {
  const t = d.tieu_de.toLowerCase();
  if (/vào (lớp )?10|tuyển sinh lớp 10/.test(t)) return "vao_10";
  if (/đề cương|ôn tập/.test(t)) return "de_cuong";
  return /giữa (học )?k|giữa hk/.test(t) ? "giua" : /cuối (học )?k|cuối hk|học k[ìỳ]/.test(t) ? "cuoi" : "khao_sat";
};
// Đề vào lớp 10 làm 120 phút, riêng đề của trường Nguyễn Tất Thành là 90 phút.
const phutLam = (d) => d.thoi_gian || (loaiDe(d) === "vao_10" && !/Nguyễn Tất Thành/.test(d.truong) ? 120 : 90);
const soDep = (n) => n.toLocaleString("vi-VN");
const demTheo = (ds, khoa) => ds.reduce((m, x) => m.set(khoa(x), (m.get(khoa(x)) || 0) + 1), new Map());

// hang: [tên, số, đường dẫn, thuộc tính thêm]
function thanhNgang(tieuDe, chuThich, hang) {
  const max = Math.max(...hang.map((h) => h[1]));
  return `<section class="khung"><h2>${tieuDe}</h2><p class="phu">${chuThich}</p><ul class="thanh">${hang.map(([ten, so, duong, them = ""]) => {
    const trong = `<span class="ten">${thoat(ten)}</span><span class="cot"><i style="width:${((so / max) * 100).toFixed(1)}%"></i><b>${soDep(so)}</b></span>`;
    return `<li>${duong ? `<a href="${duong}"${them}>${trong}</a>` : `<div>${trong}</div>`}</li>`;
  }).join("")}</ul></section>`;
}
function trangChu() {
  const cacDe = Object.values(CAC_DE);
  const theoLoai = demTheo(cacDe, loaiDe), theoNam = demTheo(cacDe, (d) => d.nam_hoc), theoTruong = demTheo(cacDe, (d) => d.truong);
  const theoMuc = demTheo(CAC_CAU.flatMap((c) => c.cac_y), (y) => y.muc_do);
  const giam = (a, b) => b[1] - a[1];
  const o = (so, ten) => `<div class="o-so"><b>${so}</b> <span>${ten}</span></div>`;
  CHINH.innerHTML = `<div class="trang-chu">
    <section class="mo-dau"><h1>Kho đề Toán 9 Hà Nội</h1>
      <p>Đề của các trường ở Hà Nội, tách thành từng câu, xếp theo dạng và có đáp án.</p>
      <p class="nut"><a class="nut-chinh" href="#/tao-de">${bt("tao")}Tạo đề luyện tập</a><a class="nut-phu" href="#/de">${bt("de")}Xem đề các trường</a></p>
    <div class="cac-o">${o(soDep(cacDe.length), "đề")}${o(soDep(CAC_CAU.length), "câu hỏi")}${o(soDep(theoTruong.size), "trường và phòng giáo dục")}</div></section>
    <section class="khung"><h2>Câu hỏi theo dạng bài</h2><nav class="muc-luc" aria-label="Dạng bài">${NHOM.filter((n) => demNhom[n.ma]).map((n) => `<a href="#/dang/${n.ma}">${bt(n.ma)}<span>${thoat(n.ten)}</span><small>${soDep(demNhom[n.ma])}</small></a>`).join("")}</nav></section>
    <section class="khung huong-dan-nhanh">
      <div class="dau-hd"><h2>Hướng dẫn sử dụng nhanh</h2><a href="https://www.tiktok.com/@9hdzprovip" target="_blank" rel="noopener"><svg class="bt" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="m10 8 6 4-6 4z"/></svg>Video hướng dẫn trên TikTok @9hdzprovip</a></div>
      <div class="than-hd">
        <figure class="khung-video"><video controls preload="metadata" playsinline poster="video/huong-dan-poster.png" aria-label="Video hướng dẫn sử dụng Kho đề Toán 9"><source src="video/huong-dan.mp4" type="video/mp4">Trình duyệt không hỗ trợ phát video.</video></figure>
        <ol class="buoc-dung">
          <li><b>1</b><div><strong>Tìm câu theo dạng</strong><p>Chọn dạng bài và mức độ, mở <i>Xem đáp án</i> để xem hình vẽ phía trên lời giải, bấm vào hình để phóng to.</p></div></li>
          <li><b>2</b><div><strong>Tạo đề &amp; đổi số</strong><p>Dựng đề theo cấu trúc Hà Nội hoặc phiếu luyện tập; có thể đổi câu, đổi số liệu, sửa nháp và tạo nhiều mã đề.</p></div></li>
          <li><b>3</b><div><strong>In hoặc lưu PDF</strong><p>Bấm <i>In đề</i> hoặc <i>In đáp án</i> ra khổ A4 căn sẵn lề 20mm (chọn Lề: Mặc định trong hộp thoại in).</p></div></li>
        </ol>
      </div>
    </section>
    <div class="hai-khung"><section class="khung"><h2>Đề mới thêm</h2><p class="phu">Những đề vừa được đưa vào kho gần đây</p><ul class="moi">${(DE_MOI_THEM.length ? DE_MOI_THEM : THU_TU_DE).slice(0, 5).map((i) => `<li><a href="#/de/${i}">${thoat(CAC_DE[i].tieu_de)}</a> <small>${soDep(SO_CAU_DE.get(i) || 0)} câu</small></li>`).join("")}</ul></section>
      ${thanhNgang("Theo loại đề", "Số đề", Object.entries(LOAI_DE).filter(([k]) => theoLoai.get(k)).map(([k, ten]) => [ten, theoLoai.get(k), "#/de", ` data-mo-loai="${k}"`]))}
      ${thanhNgang("Theo năm học", "Số đề", [...theoNam].sort((a, b) => (a[0] < b[0] ? 1 : -1)).map(([n, so]) => [n.replace("-", " – "), so]))}
      ${thanhNgang("Theo mức độ", "Số ý", Object.entries(MUC_DO).map(([k, ten]) => [ten, theoMuc.get(k) || 0]))}
      ${thanhNgang("Trường có nhiều đề nhất", "Số đề, bấm vào để xem", [...theoTruong].sort(giam).slice(0, 8).map(([ten, so]) => [ten, so, "#/de", ` data-mo-truong="${thoat(ten)}"`]))}
    </div>
    <section class="khung-donate" aria-label="Ủng hộ duy trì kho đề">
      <div class="trai-donate">
        <span class="bieu-cafe" aria-hidden="true"><svg class="bt" viewBox="0 0 24 24"><path d="M10 2v2"/><path d="M14 2v2"/><path d="M16 8a1 1 0 0 1 1 1v8a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V9a1 1 0 0 1 1-1h14a4 4 0 1 1 0 8h-1"/><path d="M6 2v2"/></svg></span>
        <div><h2>Kho đề thấy hữu ích?</h2><p>Web luôn miễn phí. Nếu muốn tiếp động lực cập nhật đề mới, mời mình một ly cà phê nhé!</p></div>
      </div>
      <button type="button" class="nut-cafe" data-mo-donate><svg class="bt" viewBox="0 0 24 24" aria-hidden="true"><path d="M10 2v2"/><path d="M14 2v2"/><path d="M16 8a1 1 0 0 1 1 1v8a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V9a1 1 0 0 1 1-1h14a4 4 0 1 1 0 8h-1"/><path d="M6 2v2"/></svg>Mời ly cà phê</button>
    </section>
  </div>`;
  for (const a of CHINH.querySelectorAll("[data-mo-loai], [data-mo-truong]"))
    a.addEventListener("click", () => { locLoai = a.dataset.moLoai || ""; locKi = ""; timDe = a.dataset.moTruong || ""; });
}

/* ---------- Trang: đề các trường ---------- */
let timDe = "";
let locLoai = "";
let locKi = "";
const TIM_DE_MAP = new Map(Object.entries(CAC_DE).map(([i, d]) => [i, boDau(`${d.truong} ${d.tieu_de}`)]));
function trangDe([id]) {
  const de = CAC_DE[id];
  if (de) {
    CHINH.innerHTML = `<section class="mot-cot"><p><a class="quay-lai" href="#/de">${bt("truoc")}Tất cả đề</a></p><h1>${thoat(de.tieu_de)}</h1>
      <p class="phu"><a href="${thoat(de.link)}" target="_blank" rel="noopener">Xem đề gốc trên toanmath.com${bt("ngoai")}</a></p>
      <div class="ds-cau">${CAC_CAU.filter((c) => c.de_id === id).map((c) => theCau(c, c.cac_y, false)).join("")}</div></section>`;
    return;
  }
  CHINH.innerHTML = `<section class="mot-cot"><h1>Đề các trường</h1>
    <div class="loc">${oChon("loai", "Loại", [["", "Tất cả"], ...Object.entries(LOAI_DE).filter(([k]) => Object.values(CAC_DE).some((d) => loaiDe(d) === k))], locLoai)}${oChon("ki", "Học kì", [["", "Tất cả"], ["1", "Học kì 1"], ["2", "Học kì 2"]], locKi)}<label class="rong">Tìm theo trường hoặc tên đề<input type="search" id="tim-de" value="${thoat(timDe)}" placeholder="Ví dụ: Cầu Giấy, cuối kì 1"></label></div><div id="ds-de"></div></section>`;
  const o = document.getElementById("tim-de"), oLoai = CHINH.querySelector('[data-loc="loai"]'), oKi = CHINH.querySelector('[data-loc="ki"]');
  const ve = () => {
    timDe = o.value;
    locLoai = oLoai.value;
    locKi = oKi.value;
    const tu = tuTim(timDe);
    const ds = THU_TU_DE.map((i) => [i, CAC_DE[i]]).filter(([i, d]) => { const c = TIM_DE_MAP.get(i) || ""; return (!locLoai || loaiDe(d) === locLoai) && (!locKi || String(d.hoc_ki) === locKi) && tu.every((t) => c.includes(t)); });
    document.getElementById("ds-de").innerHTML = ds.length
      ? `<p class="phu">${ds.length} đề</p><ul class="ds-de">${ds.map(([i, d]) => {
        const the = [d.nam_hoc, loaiDe(d) !== "vao_10" && d.hoc_ki && `Học kì ${d.hoc_ki}`, SO_CAU_DE.get(i) && `${SO_CAU_DE.get(i)} câu`].filter(Boolean);
        return `<li><a href="#/de/${i}"><strong>${thoat(d.tieu_de)}</strong><span class="nhan-de">${the.map((t) => `<span>${thoat(t)}</span>`).join("")}</span></a></li>`;
      }).join("")}</ul>`
      : '<p class="trong">Không có đề nào khớp. Thử bỏ bớt điều kiện lọc.</p>';
  };
  let henTim = 0;
  o.oninput = () => { clearTimeout(henTim); henTim = setTimeout(ve, 90); };
  oLoai.oninput = oKi.oninput = ve;
  ve();
}

/* ---------- Điều hướng ---------- */
const giaiMa = (chu) => { try { return decodeURIComponent(chu); } catch { return chu; } }; // Địa chỉ có dấu % lẻ.
const TRANG = { nha: trangChu, dang: trangDang, "tao-de": trangTaoDe, de: trangDe };
let diaChi = location.hash;
function mo() {
  diaChi = location.hash;
  traLaiIn?.();
  const [ten, ...con] = location.hash.replace(/^#\//, "").split("/").map(giaiMa);
  const t = TRANG[ten] ? ten : "nha";
  for (const a of document.querySelectorAll("[data-trang]")) a.toggleAttribute("aria-current", a.dataset.trang === t);
  TRANG[t](TRANG[ten] ? con : []);
  scrollTo(0, 0);
}
addEventListener("hashchange", () => {
  if (duocBoDo()) mo(); else history.replaceState(null, "", diaChi || "#/");
});
addEventListener("beforeunload", (e) => { if (dangGoDo()) { e.preventDefault(); e.returnValue = true; } });
// Tab khác vừa ghi lịch sử: đề đang mở bị đổi ở đó thì lấy bản mới, để lần sửa sau ở đây không ghi đè.
addEventListener("storage", (e) => {
  if (!SO_DE || e.key !== SO_DE.KHOA_LUU) return;
  const cu = nho.de, moi = cu && !nho.chuaLuu && docSo().find((x) => x.khoa === cu.khoa);
  const daDoi = moi && JSON.stringify(moi) !== JSON.stringify(cu), dangGo = dangGoDo();
  // Đang gõ dở thì giữ nguyên khung Sửa, chỉ lấy phần còn lại của đề.
  if (daDoi && (!dangGo || moi.cau[dangSuaMa] === cu.cau[dangSuaMa])) nho.de = moi;
  if (!document.getElementById("lich-su")) return;
  if (!dangGo && (daDoi || cu?.bo)) { thuTaiCho(() => (daDoi ? "Đề này vừa được sửa ở tab khác. Đây là bản mới nhất." : "")); return; }
  giuTieuDiem(veLichSu);
  if (daDoi) document.getElementById("bao").textContent = "Đề này vừa được sửa ở tab khác. Bấm Lưu sửa thì câu đang gõ sẽ thay bản ở tab đó.";
});
// Nút chuyển chế độ sáng / tối, lưu lựa chọn vào localStorage.
const nutMau = document.getElementById("doi-mau");
if (nutMau) {
  const heThongToi = matchMedia("(prefers-color-scheme: dark)");
  const dangToi = () => {
    const chon = document.documentElement.dataset.giaoDien;
    return chon ? chon === "toi" : heThongToi.matches;
  };
  const capNhatNutMau = () => {
    const toi = dangToi();
    const nhan = toi ? "Chuyển sang chế độ sáng" : "Chuyển sang chế độ tối";
    nutMau.setAttribute("aria-label", nhan);
    nutMau.title = nhan;
    nutMau.querySelector(".nhan-mau").textContent = toi ? "Sáng" : "Tối";
  };
  nutMau.addEventListener("click", () => {
    const moi = dangToi() ? "sang" : "toi";
    document.documentElement.dataset.giaoDien = moi;
    try { localStorage.setItem("kho-giao-dien", moi); } catch {}
    capNhatNutMau();
  });
  heThongToi.addEventListener("change", () => { if (!document.documentElement.dataset.giaoDien) capNhatNutMau(); });
  capNhatNutMau();
}
// Hộp ủng hộ cà phê (VietQR).
const hopDonate = document.getElementById("hop-donate");
if (hopDonate) {
  document.addEventListener("click", (e) => { if (e.target.closest("[data-mo-donate]")) hopDonate.showModal(); });
  document.getElementById("dong-donate")?.addEventListener("click", () => hopDonate.close());
  hopDonate.addEventListener("click", (e) => { if (e.target === hopDonate) hopDonate.close(); });
  const nutChep = document.getElementById("chep-stk");
  const soTk = document.getElementById("so-tk")?.textContent?.trim();
  let henChep = 0;
  nutChep?.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(soTk);
    } catch {
      const tam = document.createElement("textarea");
      tam.value = soTk;
      tam.style.position = "fixed";
      tam.style.opacity = "0";
      document.body.appendChild(tam);
      tam.select();
      document.execCommand("copy");
      tam.remove();
    }
    nutChep.textContent = "Đã chép";
    clearTimeout(henChep);
    henChep = setTimeout(() => { nutChep.textContent = "Sao chép"; }, 1800);
  });
}
mo();
