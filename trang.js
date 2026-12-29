"use strict";
const { nhom: NHOM, cau_truc: CAU_TRUC, thu_tu_de: THU_TU_GOC, cac_de: CAC_DE, cac_cau: CAC_CAU } = window.KHO;
const THU_TU_DE = THU_TU_GOC || Object.keys(CAC_DE);
const MOI_TRANG = 10;
const MUC_DO = { nhan_biet: "Nhận biết", thong_hieu: "Thông hiểu", van_dung: "Vận dụng", van_dung_cao: "Vận dụng cao" };
const TEN_DANG = Object.fromEntries(NHOM.flatMap((n) => n.dang.map((d) => [d.ma, d.ten])));
const THEO_ID = new Map(GHEP.moRong(CAC_CAU).map((c) => [c.id, c]));
const CHINH = document.getElementById("noi-dung");
const loc = { ki: "", muc: "", tim: "" };

/* ---------- Chữ và công thức ---------- */
const thoat = (s) => s.replace(/[&<>"]/g, (k) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[k]);
const nhomCua = (y) => y.dang_bai.split(".")[0];
const boDau = (s) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/gi, "d").toLowerCase();
const soDiem = (d) => (d % 1 ? String(d).replace(".", ",") : `${d},0`);
const RE_DIEM = /\s*\[\d+(?:[.,]\d+)?\]\s*$/;

function vanBan(chu, giuDiem = true) {
  const ct = [];
  // Cất công thức đi trước, để dấu * và | bên trong không bị hiểu nhầm.
  const cat = chu.replace(/\$([^$]*)\$/g, (_, x) => {
    ct.push(katex.renderToString(x, { throwOnError: false }));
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
const hinh = (ds) => (ds || []).map((h) => `<img class="hinh" src="hinh/${encodeURI(h)}" alt="Hình vẽ của câu hỏi">`).join("");
// Nhãn "a)" nằm cùng dòng với đoạn đầu.
const kemNhan = (nhan, than) => (!nhan ? than : than.startsWith("<p>") ? `<p>${nhan} ${than.slice(3)}` : `<p>${nhan}</p>${than}`);

/* ---------- Một câu hỏi ---------- */
const laAI = (c) => c.nguon === "ai_giai" || c.nguon === "ai_toanmath";
const tenDe = (c) => (CAC_DE[c.de_id] ? `${CAC_DE[c.de_id].truong} ${CAC_DE[c.de_id].nam_hoc}` : "Đề tuyển sinh vào 10 Hà Nội 2025");

function theCau(c, cacY = c.cac_y, coTenDe = true) {
  const nhan = (y) => (y.ky_hieu ? `<b>${thoat(y.ky_hieu)})</b>` : "");
  const the = [...new Set(cacY.flatMap((y) => [TEN_DANG[y.dang_bai], MUC_DO[y.muc_do], `Học kì ${y.hoc_ki}`]))].filter(Boolean);
  const con = c.cac_y.length - cacY.length;
  const ten = CAC_DE[c.de_id] && coTenDe ? `<a href="#/de/${c.de_id}">${thoat(tenDe(c))}</a>` : coTenDe ? thoat(tenDe(c)) : "";
  return `<article class="cau">
    <h3>${ten}${ten ? " · " : ""}Câu ${thoat(c.vi_tri)}</h3>
    ${vanBan(c.de_bai || "")}${hinh(c.hinh)}
    ${cacY.map((y) => kemNhan(nhan(y), vanBan(y.noi_dung || "")) + hinh(y.hinh)).join("")}
    <p class="the">${the.map((t) => `<span>${thoat(t)}</span>`).join("")}</p>
    ${con ? `<p class="phu">Câu này còn ${con} ý thuộc dạng khác.</p>` : ""}
    <details data-id="${thoat(c.id)}" data-y="${cacY.map((y) => c.cac_y.indexOf(y)).join()}"><summary>Xem đáp án${laAI(c) ? ' <span class="ai">AI giải</span>' : ""}</summary><div class="dap-an"></div></details>
  </article>`;
}
// Đáp án chỉ dựng khi mở, để trang nhẹ trên điện thoại.
document.addEventListener("toggle", (e) => {
  const d = e.target;
  if (!d.matches?.("details[data-id]") || !d.open || d.dataset.xong) return;
  d.dataset.xong = 1;
  const c = THEO_ID.get(d.dataset.id);
  d.querySelector(".dap-an").innerHTML = d.dataset.y.split(",").map((i) => {
    const y = c.cac_y[i];
    return kemNhan(y.ky_hieu ? `<b>${thoat(y.ky_hieu)})</b>` : "", vanBan(y.dap_an || "Chưa có đáp án.")) + hinh(y.hinh_dap_an);
  }).join("");
}, true);

/* ---------- Trang: câu hỏi theo dạng ---------- */
const demNhom = {}, demDang = {};
for (const c of CAC_CAU) {
  for (const n of new Set(c.cac_y.map(nhomCua))) demNhom[n] = (demNhom[n] || 0) + 1;
  for (const d of new Set(c.cac_y.map((y) => y.dang_bai))) demDang[d] = (demDang[d] || 0) + 1;
}
const chuTim = new Map();
const chuCua = (c) => {
  if (!chuTim.has(c.id)) chuTim.set(c.id, boDau([c.de_bai || "", ...c.cac_y.map((y) => y.noi_dung || ""), tenDe(c)].join(" ")));
  return chuTim.get(c.id);
};

function cacTrang(tong, dang, duong) {
  if (tong < 2) return "";
  const so = [...new Set([1, dang - 1, dang, dang + 1, tong])].filter((i) => i >= 1 && i <= tong).sort((a, b) => a - b);
  let ra = dang > 1 ? `<a href="${duong(dang - 1)}" aria-label="Trang trước">‹</a>` : "";
  so.forEach((i, k) => {
    if (k && i - so[k - 1] > 1) ra += "<span>…</span>";
    ra += i === dang ? `<b aria-current="page">${i}</b>` : `<a href="${duong(i)}">${i}</a>`;
  });
  return `<nav class="so-trang" aria-label="Trang">${ra}${dang < tong ? `<a href="${duong(dang + 1)}" aria-label="Trang sau">›</a>` : ""}</nav>`;
}
const oChon = (ten, nhan, ds, gt) =>
  `<label>${nhan}<select data-loc="${ten}">${ds.map(([v, t]) => `<option value="${v}"${v === gt ? " selected" : ""}>${t}</option>`).join("")}</select></label>`;

function trangDang([maNhom, maDang, so]) {
  const n = NHOM.find((x) => x.ma === maNhom) || NHOM[0];
  const dang = n.dang.some((d) => d.ma === maDang) ? maDang : "";
  const duong = (d, t = 1) => `#/dang/${n.ma}/${d || "tat-ca"}${t > 1 ? `/${t}` : ""}`;
  CHINH.innerHTML = `<div class="hai-cot">
    <nav class="nhom" aria-label="Nhóm dạng bài">${NHOM.filter((x) => demNhom[x.ma]).map((x) => `<a href="#/dang/${x.ma}"${x === n ? ' aria-current="page"' : ""}>${thoat(x.ten)} <small>${demNhom[x.ma]}</small></a>`).join("")}</nav>
    <section>
      <h1>${thoat(n.ten)}</h1>
      ${n.dang.length > 1 ? `<div class="dang">${[{ ma: "", ten: "Tất cả" }, ...n.dang].filter((d) => !d.ma || demDang[d.ma]).map((d) => `<a href="${duong(d.ma)}"${d.ma === dang ? ' aria-current="true"' : ""}>${thoat(d.ten)} <small>${d.ma ? demDang[d.ma] : demNhom[n.ma]}</small></a>`).join("")}</div>` : ""}
      <div class="loc">
        ${oChon("ki", "Học kì", [["", "Tất cả"], ["1", "Học kì 1"], ["2", "Học kì 2"]], loc.ki)}
        ${oChon("muc", "Mức độ", [["", "Tất cả"], ...Object.entries(MUC_DO)], loc.muc)}
        <label class="rong">Tìm trong đề bài<input type="search" data-loc="tim" value="${thoat(loc.tim)}" placeholder="Ví dụ: ca nô, Nghĩa Tân"></label>
      </div>
      <div id="ds"></div>
    </section></div>`;
  veDanhSach(n, dang, +so || 1, (t) => duong(dang, t));
  for (const o of CHINH.querySelectorAll("[data-loc]"))
    o.addEventListener("input", () => { loc[o.dataset.loc] = o.value; veDanhSach(n, dang, 1, (t) => duong(dang, t)); });
  CHINH.querySelector(".nhom [aria-current]")?.scrollIntoView({ block: "nearest", inline: "center" });
}
function veDanhSach(n, dang, trang, duong) {
  const tu = boDau(loc.tim).split(/\s+/).filter(Boolean);
  const hien = [];
  for (const c of CAC_CAU) {
    const cacY = c.cac_y.filter((y) => (dang ? y.dang_bai === dang : nhomCua(y) === n.ma) && (!loc.ki || y.hoc_ki === +loc.ki) && (!loc.muc || y.muc_do === loc.muc));
    if (cacY.length && tu.every((t) => chuCua(c).includes(t))) hien.push([c, cacY]);
  }
  const tong = Math.max(1, Math.ceil(hien.length / MOI_TRANG));
  trang = Math.min(Math.max(1, trang), tong);
  const dau = (trang - 1) * MOI_TRANG;
  document.getElementById("ds").innerHTML = hien.length
    ? `<p class="phu">${hien.length} câu, đang xem câu ${dau + 1} đến ${Math.min(dau + MOI_TRANG, hien.length)}.</p>
       ${hien.slice(dau, dau + MOI_TRANG).map(([c, y]) => theCau(c, y)).join("")}${cacTrang(tong, trang, duong)}`
    : '<p class="trong">Không có câu nào khớp. Thử bỏ bớt điều kiện lọc.</p>';
}

/* ---------- Trang: tạo đề ---------- */
const NHO = "kho-de-toan-9";
const nho = (() => { try { return JSON.parse(localStorage.getItem(NHO)) || {}; } catch { return {}; } })();
nho.daDung ||= {};
const luuNho = () => { try { localStorage.setItem(NHO, JSON.stringify(nho)); } catch { /* Trình duyệt chặn lưu thì vẫn dùng được, chỉ không nhớ. */ } };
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

function banCau(de, ma, cau) {
  const s = de.sua?.[ma];
  const n = cau.cac_y.length;
  const deGoc = n === 1 ? [cau.de_bai || "", cau.cac_y[0].noi_dung || ""].filter(Boolean).join("\n") : cau.de_bai || "";
  if (!s) {
    return {
      daSua: false,
      de_bai: deGoc,
      cac_y: cau.cac_y.map((y) => ({ ...y, noi_dung: n === 1 ? "" : y.noi_dung || "", dap_an: y.dap_an || "" })),
    };
  }
  return {
    daSua: true,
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
    ? { ten: "Đề luyện tập Toán 9", thoi_gian: CAC_DE[deId].thoi_gian || 90, vi_tri: GHEP.khuonTuDe(CAC_CAU, deId) }
    : CAU_TRUC.find((x) => x.ma === khuon);
  const chonDe = nho.cheDo === "chon" ? (nho.chonDe || []).filter((id) => SO_CAU_DE.has(id)) : null;
  if (chonDe && !chonDe.length) throw new Error("Hãy chọn ít nhất một đề.");
  const nguon = chonDe ? new Set(chonDe) : null;
  const kho = nguon ? CAC_CAU.filter((c) => nguon.has(c.de_id)) : CAC_CAU;
  const tranh = deId ? kho.filter((c) => c.de_id === deId).map((c) => c.id) : [];
  const chon = GHEP.ghep(ct.vi_tri, kho, { daDung: nho.daDung, tranh });
  nho.so = (nho.so || 0) + 1;
  nho.khuon = khuon;
  dangSuaMa = "";
  nho.de = { khuon, ma: String(nho.so).padStart(3, "0"), ten: ct.ten, thoi_gian: ct.thoi_gian, vi_tri: ct.vi_tri, nguonDe: chonDe, cau: {} };
  for (const v of ct.vi_tri) ghiCau(v.ma, chon[v.ma].id);
  luuNho();
}
function ghiCau(ma, id) {
  nho.de.cau[ma] = id;
  nho.daDung[GHEP.idGoc(id)] = (nho.daDung[GHEP.idGoc(id)] || 0) + 1;
}
function doiCau(ma) {
  const giu = { ...nho.de.cau };
  delete giu[ma];
  const nguon = nho.de.nguonDe ? new Set(nho.de.nguonDe) : null;
  const kho = nguon ? CAC_CAU.filter((c) => nguon.has(c.de_id)) : CAC_CAU;
  const chon = GHEP.ghep(nho.de.vi_tri, kho, { daDung: nho.daDung, giu, tranh: [nho.de.cau[ma]] });
  if (nho.de.sua) delete nho.de.sua[ma];
  if (dangSuaMa === ma) dangSuaMa = "";
  ghiCau(ma, chon[ma].id);
  luuNho();
}
function dungDe(de) {
  const bai = new Map();
  for (const v of de.vi_tri) {
    const [so, ...con] = v.ma.split(".");
    if (!bai.has(so)) bai.set(so, []);
    const cau = THEO_ID.get(de.cau[v.ma]);
    bai.get(so).push({ v, phan: con.join("."), cau, diem: GHEP.chiaDiem(v, cau) });
  }
  const nhanY = (phan, i, n) => (n === 1 ? "" : phan ? `${String.fromCharCode(97 + i)})` : `${i + 1})`);
  const dau = (trai) => `<div class="dau-de"><p><b>${trai}</b><br>Mã đề: ${de.ma}</p><p><b>${thoat(de.ten.toUpperCase())}</b><br>Môn: TOÁN<br>Thời gian làm bài: ${de.thoi_gian} phút</p></div>`;
  const tieuDe = (so, ds) => `<h3>Câu ${thoat(so)} <i>(${soDiem(ds.reduce((a, x) => a + x.v.diem, 0))} điểm)</i></h3>`;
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
        <button type="submit" class="chinh">Lưu sửa</button>
        <button type="button" data-huy-sua>Hủy</button>
        ${ban.daSua ? `<button type="button" data-khoi-phuc="${thoat(v.ma)}">Khôi phục gốc</button>` : ""}
      </div>
    </form>`;
  };
  let hs = dau("ĐỀ LUYỆN TẬP"), da = dau("ĐÁP ÁN – THANG ĐIỂM");
  for (const [so, ds] of bai) {
    hs += tieuDe(so, ds);
    da += tieuDe(so, ds);
    for (const { v, phan, cau, diem } of ds) {
      const ban = banCau(de, v.ma, cau);
      const n = ban.cac_y.length;
      const than = vanBan([ban.de_bai, n === 1 ? ban.cac_y[0].noi_dung : ""].join("\n"));
      const dangSua = dangSuaMa === v.ma;
      hs += `<div class="phan"><span class="hanh-dong-cau">
          ${ban.daSua ? '<span class="nhan-sua">Đã sửa nháp</span>' : ""}
          <button type="button" class="doi" data-sua="${thoat(v.ma)}" aria-label="Sửa câu ${thoat(v.ma)}">${dangSua ? "Đóng" : "Sửa"}</button>
          <button type="button" class="doi" data-doi="${thoat(v.ma)}" aria-label="Đổi câu ${thoat(v.ma)}">Đổi câu</button>
        </span>
        ${kemNhan(phan ? `<b>${thoat(phan)})</b>` : "", than)}${hinh(cau.hinh)}
        ${ban.cac_y.map((y, i) => (n > 1 ? kemNhan(nhanY(phan, i, n), vanBan(y.noi_dung)) : "") + hinh(y.hinh)).join("")}
        ${dangSua ? formSua(v, phan, ban) : ""}</div>`;
      const giu = cau.cac_y.every((y, i) => y.diem !== null && Math.abs(y.diem - diem[i]) < 1e-6);
      da += ban.cac_y.map((y, i) => {
        const nhan = [phan ? `${phan})` : "", nhanY(phan, i, n)].filter(Boolean).join(" ");
        return kemNhan(`${nhan ? `<b>${thoat(nhan)}</b> ` : ""}<i>(${soDiem(diem[i])} điểm)</i>`, vanBan(y.dap_an || "Chưa có đáp án.", giu)) + hinh(y.hinh_dap_an);
      }).join("") + `<p class="nguon">Nguồn: ${thoat(tenDe(cau))}, câu ${thoat(cau.vi_tri)}${laAI(cau) ? "; lời giải do AI" : ""}${ban.daSua ? "; đã sửa nháp" : ""}.</p>`;
    }
  }
  return [`${hs}<p class="het">----- HẾT -----</p>`, da];
}
function trangTaoDe(_, bao = "") {
  const khuon = nho.khuon || nho.de?.khuon || "vao-10";
  const cheDo = nho.cheDo === "chon" ? "chon" : "tat_ca";
  const chon = (v, t) => `<option value="${v}"${v === khuon ? " selected" : ""}>${thoat(t)}</option>`;
  let phan = "";
  // Kho được cập nhật thì câu của đề cũ có thể không còn.
  if (nho.de && Object.values(nho.de.cau).every((id) => THEO_ID.has(id))) {
    const [hs, da] = dungDe(nho.de);
    const ghiNguon = nho.de.nguonDe?.length ? `<p class="phu">Trộn từ ${nho.de.nguonDe.length} đề đã chọn.</p>` : "";
    phan = `<div class="nut"><button data-in="de">In đề hoặc lưu PDF</button><button data-in="da">In đáp án</button></div>
      ${ghiNguon}<div class="to" id="to-de">${hs}</div>
      <details class="xem-da"${moDapAn ? " open" : ""}><summary>Xem đáp án của đề này</summary><div class="to" id="to-da">${da}</div></details>`;
  }
  CHINH.innerHTML = `<section class="mot-cot"><h1>Tạo đề</h1>
    <div class="loc"><label class="rong">Loại đề<select id="khuon">
      <optgroup label="Theo cấu trúc">${CAU_TRUC.map((c) => chon(c.ma, c.ten)).join("")}</optgroup>
      <optgroup label="Giống khuôn một đề thật">${KHUON_DE.map((id) => chon(`de:${id}`, CAC_DE[id].tieu_de)).join("")}</optgroup>
    </select></label><button class="chinh" id="tao">Tạo đề mới</button></div>
    <div class="nguon-che-do" role="radiogroup" aria-label="Nguồn câu hỏi">
      <label><input type="radio" name="che-do" value="tat_ca"${cheDo === "tat_ca" ? " checked" : ""}> Tất cả đề (${DS_NGUON.length} đề)</label>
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
    <p class="loi" role="alert">${thoat(bao)}</p>${phan || '<p class="trong">Chọn loại đề rồi bấm Tạo đề mới. Mỗi lần bấm ra một đề khác.</p>'}</section>`;
  const tapChon = () => new Set((nho.chonDe || []).filter((id) => SO_CAU_DE.has(id)));
  const dangLoc = () => {
    const tu = boDau(timNguon).split(/\s+/).filter(Boolean);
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
  document.getElementById("tim-nguon").oninput = (e) => { timNguon = e.target.value; veNguon(); };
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
  const thu = (viec) => { let loi = ""; try { viec(); } catch (e) { loi = e.message; } trangTaoDe(null, loi); };
  document.getElementById("tao").onclick = () => { thu(() => taoDe(oKhuon.value)); };
  for (const b of CHINH.querySelectorAll("[data-doi]")) b.onclick = () => { const y = scrollY; thu(() => doiCau(b.dataset.doi)); scrollTo(0, y); };
  for (const b of CHINH.querySelectorAll("[data-sua]")) b.onclick = () => {
    const y = scrollY;
    dangSuaMa = dangSuaMa === b.dataset.sua ? "" : b.dataset.sua;
    trangTaoDe();
    scrollTo(0, y);
  };
  for (const f of CHINH.querySelectorAll("[data-form-sua]")) {
    f.onsubmit = (e) => {
      e.preventDefault();
      const ma = f.dataset.formSua;
      const cau = THEO_ID.get(nho.de.cau[ma]);
      const n = cau.cac_y.length;
      const fd = new FormData(f);
      nho.de.sua ||= {};
      nho.de.sua[ma] = {
        de_bai: fd.get("de_bai") ?? "",
        noi_dung: n === 1 ? [""] : cau.cac_y.map((_, i) => fd.get(`y_${i}`) ?? ""),
        dap_an: cau.cac_y.map((_, i) => fd.get(`da_${i}`) ?? ""),
      };
      luuNho();
      dangSuaMa = "";
      const y = scrollY;
      trangTaoDe();
      scrollTo(0, y);
    };
  }
  for (const b of CHINH.querySelectorAll("[data-huy-sua]")) b.onclick = () => { const y = scrollY; dangSuaMa = ""; trangTaoDe(); scrollTo(0, y); };
  for (const b of CHINH.querySelectorAll("[data-khoi-phuc]")) b.onclick = () => {
    const y = scrollY;
    if (nho.de?.sua) delete nho.de.sua[b.dataset.khoiPhuc];
    luuNho();
    dangSuaMa = "";
    trangTaoDe();
    scrollTo(0, y);
  };
  for (const b of CHINH.querySelectorAll("[data-in]")) b.onclick = () => inTo(b.dataset.in);
  const xemDa = CHINH.querySelector(".xem-da");
  if (xemDa) xemDa.ontoggle = () => { moDapAn = xemDa.open; };
}
async function inTo(phan) {
  const cu = document.title, xem = CHINH.querySelector(".xem-da"), mo = xem.open;
  xem.open = true;
  document.body.dataset.in = phan;
  document.title = `${phan === "de" ? "de" : "dap-an"}-${nho.de.ma}`; // Thành tên file khi lưu PDF.
  await Promise.all([...CHINH.querySelectorAll(".to img")].map((i) => i.decode().catch(() => {})));
  addEventListener("afterprint", () => { delete document.body.dataset.in; document.title = cu; xem.open = mo; }, { once: true });
  print();
}

/* ---------- Trang chủ ---------- */
const LOAI_DE = { giua: "Giữa kì", cuoi: "Cuối kì", khao_sat: "Khảo sát, kiểm tra", de_cuong: "Đề cương ôn tập" };
const loaiDe = (d) => {
  const t = d.tieu_de.toLowerCase();
  if (/đề cương|ôn tập/.test(t)) return "de_cuong";
  return /giữa (học )?k|giữa hk/.test(t) ? "giua" : /cuối (học )?k|cuối hk|học k[ìỳ]/.test(t) ? "cuoi" : "khao_sat";
};
const soDep = (n) => n.toLocaleString("vi-VN");
const demTheo = (ds, khoa) => ds.reduce((m, x) => m.set(khoa(x), (m.get(khoa(x)) || 0) + 1), new Map());
let luotVao; // Hỏi GoatCounter một lần mỗi lần mở web.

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
  const o = (so, ten) => `<div class="o-so"><b>${so}</b><span>${ten}</span></div>`;
  CHINH.innerHTML = `<div class="trang-chu">
    <section class="mo-dau"><h1>Kho đề Toán 9 Hà Nội</h1>
      <p>Đề của các trường ở Hà Nội, tách thành từng câu, xếp theo dạng và có đáp án.</p>
      <p class="nut"><a class="nut-chinh" href="#/tao-de">Tạo đề luyện tập</a><a class="nut-phu" href="#/dang">Xem câu theo dạng</a></p></section>
    <div class="cac-o">${o(soDep(cacDe.length), "đề")}${o(soDep(CAC_CAU.length), "câu hỏi")}${o(soDep(theoTruong.size), "trường và phòng giáo dục")}<div class="o-so" id="luot-vao" hidden><b></b><span>lượt vào web</span></div></div>
    <section class="khung"><h2>Mới thêm</h2><ul class="moi">${THU_TU_DE.slice(0, 5).map((i) => `<li><a href="#/de/${i}">${thoat(CAC_DE[i].tieu_de)}</a> <small>${soDep(SO_CAU_DE.get(i) || 0)} câu</small></li>`).join("")}</ul></section>
    <div class="hai-khung">
      ${thanhNgang("Câu hỏi theo dạng bài", "Số câu của mỗi nhóm. Câu có nhiều ý có thể nằm ở nhiều nhóm.", NHOM.filter((n) => demNhom[n.ma]).map((n) => [n.ten, demNhom[n.ma], `#/dang/${n.ma}`]).sort(giam))}
      <div>
        ${thanhNgang("Theo loại đề", "Số đề", Object.entries(LOAI_DE).filter(([k]) => theoLoai.get(k)).map(([k, ten]) => [ten, theoLoai.get(k), "#/de", ` data-mo-loai="${k}"`]))}
        ${thanhNgang("Theo năm học", "Số đề", [...theoNam].sort((a, b) => (a[0] < b[0] ? 1 : -1)).map(([n, so]) => [n.replace("-", " – "), so]))}
        ${thanhNgang("Theo mức độ", "Số ý", Object.entries(MUC_DO).map(([k, ten]) => [ten, theoMuc.get(k) || 0]))}
      </div>
    </div>
    ${thanhNgang("Trường có nhiều đề nhất", "Số đề, bấm vào để xem", [...theoTruong].sort(giam).slice(0, 8).map(([ten, so]) => [ten, so, "#/de", ` data-mo-truong="${thoat(ten)}"`]))}
  </div>`;
  for (const a of CHINH.querySelectorAll("[data-mo-loai], [data-mo-truong]"))
    a.addEventListener("click", () => { locLoai = a.dataset.moLoai || ""; timDe = a.dataset.moTruong || ""; });
  // Bị chặn hoặc chưa bật bộ đếm công khai thì ẩn ô này.
  luotVao ||= fetch("https://khodetoan9.goatcounter.com/counter/%2F.json").then((r) => (r.ok ? r.json() : null)).then((x) => Number(String(x?.count ?? "").replace(/\D/g, ""))).catch(() => 0);
  luotVao.then((n) => {
    const e = document.getElementById("luot-vao");
    if (n && e) { e.querySelector("b").textContent = soDep(n); e.hidden = false; }
  });
}

/* ---------- Trang: đề các trường ---------- */
let timDe = "";
let locLoai = "";
function trangDe([id]) {
  const de = CAC_DE[id];
  if (de) {
    CHINH.innerHTML = `<section class="mot-cot"><p><a href="#/de">‹ Tất cả đề</a></p><h1>${thoat(de.tieu_de)}</h1>
      <p class="phu"><a href="${thoat(de.link)}" target="_blank" rel="noopener">Xem đề gốc trên toanmath.com</a></p>
      ${CAC_CAU.filter((c) => c.de_id === id).map((c) => theCau(c, c.cac_y, false)).join("")}</section>`;
    return;
  }
  CHINH.innerHTML = `<section class="mot-cot"><h1>Đề các trường</h1>
    <div class="loc">${oChon("loai", "Loại", [["", "Tất cả"], ...Object.entries(LOAI_DE).filter(([k]) => Object.values(CAC_DE).some((d) => loaiDe(d) === k))], locLoai)}<label class="rong">Tìm theo trường hoặc tên đề<input type="search" id="tim-de" value="${thoat(timDe)}" placeholder="Ví dụ: Cầu Giấy, cuối kì 1"></label></div><div id="ds-de"></div></section>`;
  const o = document.getElementById("tim-de"), oLoai = CHINH.querySelector('[data-loc="loai"]');
  const ve = () => {
    timDe = o.value;
    locLoai = oLoai.value;
    const tu = boDau(timDe).split(/\s+/).filter(Boolean);
    const ds = THU_TU_DE.map((i) => [i, CAC_DE[i]]).filter(([, d]) => { const c = boDau(`${d.truong} ${d.tieu_de}`); return (!locLoai || loaiDe(d) === locLoai) && tu.every((t) => c.includes(t)); });
    document.getElementById("ds-de").innerHTML = `<p class="phu">${ds.length} đề</p><ul class="ds-de">${ds.map(([i, d]) => {
      const the = [d.nam_hoc, d.hoc_ki && `Học kì ${d.hoc_ki}`, SO_CAU_DE.get(i) && `${SO_CAU_DE.get(i)} câu`].filter(Boolean);
      return `<li><a href="#/de/${i}"><strong>${thoat(d.tieu_de)}</strong><span class="nhan-de">${the.map((t) => `<span>${thoat(t)}</span>`).join("")}</span></a></li>`;
    }).join("")}</ul>`;
  };
  o.oninput = oLoai.oninput = ve;
  ve();
}

/* ---------- Điều hướng ---------- */
const TRANG = { nha: trangChu, dang: trangDang, "tao-de": trangTaoDe, de: trangDe };
function mo() {
  const [ten, ...con] = location.hash.replace(/^#\//, "").split("/").map(decodeURIComponent);
  const t = TRANG[ten] ? ten : "nha";
  for (const a of document.querySelectorAll("[data-trang]")) a.toggleAttribute("aria-current", a.dataset.trang === t);
  TRANG[t](TRANG[ten] ? con : []);
  scrollTo(0, 0);
}
addEventListener("hashchange", mo);
mo();
