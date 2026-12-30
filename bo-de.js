// Chọn câu cho bộ nhiều mã đề tương đương và cho phiếu luyện theo dạng. Dùng lại các hàm của ghep.js.
(function (goc) {
  "use strict";
  const { phuHop, moRong, idGoc } = typeof module !== "undefined" ? require("./ghep.js") : goc.GHEP;
  const BAC = { nhan_biet: 0, thong_hieu: 1, van_dung: 2, van_dung_cao: 3 };
  const DUNG_CHUNG = "dùng chung câu với mã đầu";
  const KHAC_DANG = "khác dạng con trong cùng nhóm";
  const KHAC_MUC = "khác mức độ một bậc";
  const nhom = (ma) => ma.split(".")[0];
  const hocKi = (cau) => Math.max(...cau.cac_y.map((y) => y.hoc_ki));
  /* Khóa so trùng: hai câu chỉ khác cách trình bày (dấu câu, khoảng trắng, hoa thường, cách gõ LaTeX) cho
     cùng một khóa. Số, dấu cộng trừ, phép so sánh, dấu thập phân đều được giữ. Hình không tham gia: cùng
     một bài ở hai đề thường được cắt thành hai tệp hình khác nhau. */
  const LENH = {
    dfrac: "frac", tfrac: "frac", geq: "ge", geqslant: "ge", leq: "le", leqslant: "le", neq: "ne",
    triangle: "Delta", times: "cdot", dots: "ldots", cdots: "ldots", lvert: "|", rvert: "|",
    left: "", right: "", quad: " ", qquad: " ", displaystyle: "",
  };
  const doiLenh = (m, ten, dau) => {
    if (!ten) return dau === "\\" ? "¶" : dau === "%" ? "%" : ",;:!> ".includes(dau) ? " " : m;
    const moi = LENH[ten] ?? ten;
    return moi.length > 1 ? `\\${moi} ` : moi;
  };
  const gonCongThuc = (s) =>
    s.replace(/\{,\}/g, ",")
      .replace(/\\(?:text|mathrm|mathbf|textbf)\s*\{([^{}]*)\}/g, " $1 ")
      .replace(/\\(?:([a-zA-Z]+)|([^a-zA-Z]))/g, doiLenh)
      .replace(/\^\s*(?:\{\s*\\circ\s*\}|\\circ)/g, "°")
      .replace(/(\\frac)\s*(\d)\s*(\d)/g, "$1 $2 $3")
      .replace(/(\\sqrt|\\frac|[\^_])\s*(\d)/g, "$1 $2 ")
      .replace(/\{\s*([a-zA-Z0-9])\s*\}/g, " $1 ");
  // 12 000 và 12.000 là 12000; 2,5 và 0.125 để nguyên.
  const gonSo = (s) =>
    s.replace(/(?<![\d.,])[1-9]\d{0,2}(?:(?: \d{3})+|(?:\.\d{3})+)(?!\d|[.,]\d)/g, (m) => m.replace(/[ .]/g, ""));
  const trongToan = (s) =>
    gonSo(gonCongThuc(s)).replace(/^[\s.,;:]+|[\s.,;:]+$/g, "")
      .replace(/^\(([^()]*)\)$/, "$1") // "$(AB<AC)$" cũng là "($AB<AC$)"
      .replace(/\d+(?:,\d+){2,}/g, (m) => m.replace(/,/g, ";")) // "1,2,3" là dãy số, không phải số thập phân
      .replace(/(?<!\d),|,(?!\d)/g, ";");
  function ngoaiToan(s) {
    s = gonSo(s.includes("\\") ? gonCongThuc(s) : s);
    if (/[-+•]/.test(s)) s = s.replace(/^[ \t]*[-+•]\s+(?=\p{L}\p{L})/gmu, ""); // gạch đầu dòng
    s = s.replace(/(?<!\d),|,(?!\d)|(?<!\d\s*):|:(?!\s*\d)|[;*"“”()?!•]/g, " ");
    // Gạch nối giữa hai từ; dấu trừ cạnh số hay cạnh chữ biến thì giữ.
    if (s.includes("-")) s = s.replace(/((?:\p{L}\p{L}|[À-ỹ])\s*)-(?=\s*(?:\p{L}\p{L}|[À-ỹ]))/gu, "$1 ");
    return s;
  }
  function chuanHoa(tho) {
    const s = tho.normalize("NFC")
      .replace(/^\s*\|[\s:|-]+\|\s*$/gm, "") // dòng kẻ của bảng
      .replace(/[−–—]/g, "-").replace(/…|\.{3,}/g, "\\ldots ").replace(/²/g, "^2 ").replace(/³/g, "^3 ")
      .replace(/\$[^\S\n]*([,;])[^\S\n]*\$(?!\([^()$]*[<>=])/g, "$1 "); // "$a$, $b$" cũng là "$a, b$", trừ điều kiện "$AB$, $(a<b)$"
    return s.split("$").map((p, i) => (i % 2 ? trongToan(p) : ngoaiToan(p))).join(" ")
      .replace(/(?<!\d)\.|\.(?!\d)/g, " ")
      .replace(/(\d)\s+(?=\d)/g, "$1_") // "1 2" khác "12"
      .replace(/\s+/g, "").toLowerCase();
  }
  const daChuan = new Map(); // nhớ lại vì mỗi lần bấm đều hỏi cùng các câu
  function chuDe(cau) {
    const tho = [cau.de_bai || "", ...cau.cac_y.map((y) => y.noi_dung || "")].join("\n");
    let khoa = daChuan.get(tho);
    if (khoa === undefined) daChuan.set(tho, (khoa = chuanHoa(tho)));
    return khoa;
  }
  // Các khóa của một câu: cả câu, và từng ý nếu ý đứng riêng được.
  const cacChu = (cau) =>
    (cau.tach_duoc && cau.cac_y.length > 1 ? moRong([cau]) : [cau]).map(chuDe).filter(Boolean);

  function tron(ds, rng) {
    for (let i = ds.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      [ds[i], ds[j]] = [ds[j], ds[i]];
    }
    return ds;
  }

  // Trả về hàm id -> khóa chung của các câu có phần đề trùng nhau.
  function gomTrung(cacCau) {
    const cha = new Map();
    const tim = (g) => {
      while (cha.has(g)) g = cha.get(g);
      return g;
    };
    const theoChu = new Map();
    for (const c of cacCau)
      for (const chu of cacChu(c)) {
        if (!theoChu.has(chu)) { theoChu.set(chu, idGoc(c.id)); continue; }
        const a = tim(idGoc(c.id)), b = tim(theoChu.get(chu));
        if (a !== b) cha.set(a, b);
      }
    return (id) => tim(idGoc(id));
  }

  // Mức lệch của câu so với câu gốc: null là không tương đương, kể cả khi nới.
  function doLech(cau, cauGoc) {
    if (cau.cac_y.length !== cauGoc.cac_y.length || hocKi(cau) !== hocKi(cauGoc)) return null;
    let dang = 0, muc = 0;
    for (let i = 0; i < cau.cac_y.length; i++) {
      const y = cau.cac_y[i], g = cauGoc.cac_y[i];
      if ((y.cach_giai || "") !== (g.cach_giai || "") || nhom(y.dang_bai) !== nhom(g.dang_bai)) return null;
      const bac = Math.abs(BAC[y.muc_do] - BAC[g.muc_do]);
      if (bac > 1) return null;
      muc += bac;
      if (y.dang_bai !== g.dang_bai) dang++;
    }
    return { dang, muc };
  }

  // Ghép cặp chi phí nhỏ nhất (thuật toán Hungary). gia[i][j]: chi phí của hàng i ở cột j, số cột >= số hàng.
  function ghepCap(gia) {
    const n = gia.length, m = gia[0].length;
    const u = new Float64Array(n + 1), v = new Float64Array(m + 1);
    const hangCua = new Int32Array(m + 1), truoc = new Int32Array(m + 1);
    for (let i = 1; i <= n; i++) {
      const nho = new Float64Array(m + 1).fill(Infinity), daXet = new Uint8Array(m + 1);
      let j0 = 0;
      hangCua[0] = i;
      do {
        daXet[j0] = 1;
        const i0 = hangCua[j0], hang = gia[i0 - 1];
        let delta = Infinity, j1 = 0;
        for (let j = 1; j <= m; j++) {
          if (daXet[j]) continue;
          const d = hang[j - 1] - u[i0] - v[j];
          if (d < nho[j]) { nho[j] = d; truoc[j] = j0; }
          if (nho[j] < delta) { delta = nho[j]; j1 = j; }
        }
        for (let j = 0; j <= m; j++)
          if (daXet[j]) { u[hangCua[j]] += delta; v[j] -= delta; } else nho[j] -= delta;
        j0 = j1;
      } while (hangCua[j0]);
      for (; j0; j0 = truoc[j0]) hangCua[j0] = hangCua[truoc[j0]];
    }
    const cot = [];
    for (let j = 1; j <= m; j++) if (hangCua[j]) cot[hangCua[j] - 1] = j - 1;
    return cot;
  }

  // viTri: các vị trí của đề. cauGoc: {mã vị trí: id} của mã đầu. Trả về soThem mã nữa.
  function nhieuMa({ viTri, cauGoc, kho: cacCau, soThem, daDung = {}, tranh = [], rng = Math.random }) {
    const so = Math.min(7, Math.max(1, Math.trunc(soThem) || 1));
    const cac_de = Array.from({ length: so }, () => ({ cau: {}, lech: [] }));
    if (!viTri.length) return { cac_de };
    const kho = moRong(cacCau);
    const theoId = new Map(kho.map((c) => [c.id, c]));
    const idBo = [...Object.values(cauGoc), ...tranh].filter(Boolean);
    const gocBo = new Set(idBo.map(idGoc));
    const chuBo = new Set(idBo.flatMap((id) => (theoId.has(id) ? cacChu(theoId.get(id)) : [])));
    const hopLe = viTri.map((v) => {
      const mau = theoId.get(cauGoc[v.ma]), ds = [];
      for (const c of kho) {
        if (gocBo.has(idGoc(c.id)) || !phuHop(v, c)) continue;
        const lech = mau ? doLech(c, mau) : { dang: 0, muc: 0 };
        if (lech && !cacChu(c).some((chu) => chuBo.has(chu))) ds.push({ c, lech, mau });
      }
      return ds;
    });
    // Chỉ gom trong các câu có thể chọn, để câu ngoài cuộc không nối nhầm hai câu khác nhau thành một.
    const khoa = gomTrung(new Set(hopLe.flat().map((x) => x.c)));

    // Trọng số tách bậc hẳn nhau: ít dùng chung nhất, rồi ít khác dạng, ít khác mức độ, ít dùng, ngẫu nhiên.
    const soHang = viTri.length * so;
    const yMax = 1 + Math.max(1, ...viTri.map((v) => theoId.get(cauGoc[v.ma])?.cac_y.length || 1));
    const gDung = 100 * soHang, gMuc = gDung * 50 * soHang, gDang = gMuc * yMax * soHang, gChung = gDang * yMax * soHang;

    const cotCua = new Map(); // khóa câu -> số thứ tự cột
    const ungVien = hopLe.map((cacCauHop) => {
      const tot = new Map(); // khóa câu -> lựa chọn rẻ nhất của câu đó
      for (const { c, lech, mau } of cacCauHop) {
        const k = khoa(c.id);
        const gia = lech.dang * gDang + lech.muc * gMuc +
          Math.min(49, daDung[idGoc(c.id)] || 0) * gDung + Math.floor(rng() * 100);
        if (!tot.has(k) || gia < tot.get(k).gia) tot.set(k, { k, id: c.id, gia, lech, mau });
      }
      // Chỉ cần giữ số câu rẻ nhất bằng tổng số chỗ: các chỗ khác không thể chiếm hết chừng đó câu.
      const ds = [...tot.values()].sort((a, b) => a.gia - b.gia).slice(0, soHang);
      for (const x of ds) if (!cotCua.has(x.k)) cotCua.set(x.k, cotCua.size);
      return ds;
    });

    const soCot = cotCua.size;
    const gia = ungVien.flatMap((ds) => {
      const hang = new Float64Array(soCot + soHang).fill(Infinity).fill(gChung, soCot);
      for (const x of ds) hang[cotCua.get(x.k)] = x.gia;
      return Array(so).fill(hang);
    });
    const cot = ghepCap(gia);
    viTri.forEach((v, i) => {
      const theoCot = new Map(ungVien[i].map((x) => [cotCua.get(x.k), x]));
      // Trộn để các câu phải nới không dồn hết vào mã cuối.
      tron(cot.slice(i * so, (i + 1) * so), rng).forEach((j, k) => {
        const x = theoCot.get(j), de = cac_de[k];
        de.cau[v.ma] = x ? x.id : cauGoc[v.ma];
        const li_do = !x ? DUNG_CHUNG
          : !x.mau ? "không so được với câu của mã đầu"
          : [x.lech.dang && KHAC_DANG, x.lech.muc && KHAC_MUC].filter(Boolean).join(", ");
        if (li_do) de.lech.push({ ma: v.ma, li_do });
      });
    });
    return { cac_de };
  }

  // Các câu, ý lẻ dùng được cho phiếu. thuan: mọi ý đều đúng dạng và học kì đang chọn.
  function locPhieu({ kho, dang = [], mucDo = [], hocKi: ki = 0 }) {
    const dungDang = (y) => (!dang.length || dang.includes(y.dang_bai)) && (!+ki || y.hoc_ki === +ki);
    const khop = (y) => dungDang(y) && (!mucDo.length || mucDo.includes(y.muc_do));
    const ra = [];
    for (const c of kho) {
      if (c.trac_nghiem || !c.cac_y.some(khop)) continue;
      const cacPhan = c.tach_duoc && c.cac_y.length > 1 ? moRong([c]).slice(1) : [c];
      for (const p of cacPhan) {
        const y = p.cac_y.filter(khop);
        if (y.length)
          ra.push({ id: p.id, goc: idGoc(p.id), chu: chuDe(p) || p.id, thuan: p.cac_y.every(dungDang), bac: Math.max(...y.map((t) => BAC[t.muc_do])) });
      }
    }
    return ra;
  }

  function demPhieu(dieuKien) {
    return new Set(locPhieu(dieuKien).map((x) => x.chu)).size;
  }

  function phieu({ kho, dang, mucDo, hocKi: ki, soCau, daDung = {}, tranh = [], rng = Math.random }) {
    const gocBo = new Set(tranh.map(idGoc)), idBo = new Set(tranh);
    const chuBo = new Set(moRong(kho.filter((c) => gocBo.has(c.id))).filter((c) => idBo.has(c.id)).flatMap(cacChu));
    const ds = tron(locPhieu({ kho, dang, mucDo, hocKi: ki }).filter((x) => !gocBo.has(x.goc) && !chuBo.has(x.chu)), rng);
    ds.sort((a, b) => (daDung[a.goc] || 0) - (daDung[b.goc] || 0));
    const chon = [], daCoGoc = new Set(), daCoChu = new Set(), soMoiBac = [0, 0, 0, 0];
    // Lấy lần lượt ở mức độ đang có ít câu nhất, để phiếu trải đều các mức.
    const lay = (duoc) => {
      const hang = [0, 1, 2, 3].map((b) => ds.filter((x) => x.bac === b && duoc(x)));
      const viTri = [0, 0, 0, 0];
      while (chon.length < soCau) {
        let b = -1;
        for (let i = 0; i < 4; i++) {
          while (viTri[i] < hang[i].length && (daCoChu.has(hang[i][viTri[i]].chu) || !duoc(hang[i][viTri[i]]))) viTri[i]++;
          if (viTri[i] < hang[i].length && (b < 0 || soMoiBac[i] < soMoiBac[b])) b = i;
        }
        if (b < 0) return;
        const x = hang[b][viTri[b]];
        chon.push(x);
        daCoGoc.add(x.goc);
        daCoChu.add(x.chu);
        soMoiBac[b]++;
      }
    };
    lay((x) => x.thuan && !daCoGoc.has(x.goc));
    lay((x) => !daCoGoc.has(x.goc));
    lay(() => true); // Hết câu khác mới lấy thêm ý của câu đã có.
    tron(chon, rng).sort((a, b) => a.bac - b.bac);
    return { ids: chon.map((x) => x.id), thieu: Math.max(0, soCau - chon.length) };
  }

  const xuat = { nhieuMa, phieu, demPhieu };
  if (typeof module !== "undefined") module.exports = xuat;
  else goc.BO_DE = xuat;
})(this);
