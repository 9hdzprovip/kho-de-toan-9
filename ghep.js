// Ghép đề ngay trên trình duyệt. Cùng cách chọn câu với src/de_thi/generate/ghep_de.py.
(function (goc) {
  "use strict";
  const BUOC = 0.25;
  const gan = (a, b) => Math.abs(a - b) < 1e-6;
  const tong = (ds) => ds.reduce((a, b) => a + b, 0);
  const idGoc = (id) => id.split("#")[0];
  const khopDang = (ma, choPhep) =>
    choPhep.some((m) => ma === m || (m.endsWith(".*") && ma.startsWith(m.slice(0, -1))));
  const hocKi = (cau) => Math.max(...cau.cac_y.map((y) => y.hoc_ki));

  function chiaDiem(v, cau) {
    if (v.y && v.y.length) return v.y.map((y) => y.diem);
    const diem = cau.cac_y.map((y) => y.diem);
    const thieu = diem.includes(null);
    if (!thieu && gan(tong(diem), v.diem)) return diem;
    const n = diem.length;
    const soBuoc = Math.round(v.diem / BUOC);
    if (soBuoc < n || !gan(soBuoc * BUOC, v.diem)) return null;
    const trongSo = thieu || !tong(diem) ? diem.map(() => 1) : diem;
    const lyTuong = trongSo.map((w) => (soBuoc * w) / tong(trongSo));
    const buoc = diem.map(() => 1);
    for (let k = n; k < soBuoc; k++) {
      let i = 0;
      for (let j = 1; j < n; j++) if (lyTuong[j] - buoc[j] > lyTuong[i] - buoc[i]) i = j;
      buoc[i]++;
    }
    return buoc.map((b) => b * BUOC);
  }

  function moRong(cacCau) {
    const le = [];
    for (const c of cacCau)
      if (c.tach_duoc && c.cac_y.length > 1)
        c.cac_y.forEach((y, i) => le.push({ ...c, id: `${c.id}#${i + 1}`, cac_y: [y] }));
    return cacCau.concat(le);
  }

  function phuHop(v, cau) {
    if (cau.trac_nghiem) return false; // khuôn đề đều là tự luận
    const cg = v.cach_giai || [];
    if (cg.length && cau.cac_y.some((y) => !cg.includes(y.cach_giai))) return false;
    if (v.hoc_ki && hocKi(cau) > v.hoc_ki) return false;
    const dang = cau.cac_y.map((y) => y.dang_bai);
    if (v.y && v.y.length)
      return dang.length === v.y.length && dang.every((d, i) => khopDang(d, v.y[i].dang));
    return dang.every((d) => khopDang(d, v.dang)) && chiaDiem(v, cau) !== null;
  }

  function tron(ds) {
    for (let i = ds.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [ds[i], ds[j]] = [ds[j], ds[i]];
    }
    return ds;
  }

  // viTri: các vị trí của đề. daDung: {id: số lần đã ra}. giu: {mã vị trí: id}. tranh: các id.
  function ghep(viTri, cacCau, { daDung = {}, giu = {}, tranh = [] } = {}) {
    const kho = moRong(cacCau);
    const boQua = new Set(tranh.map(idGoc));
    const theoId = new Map(kho.map((c) => [c.id, c]));
    const ungVien = new Map();
    for (const v of viTri) {
      if (giu[v.ma]) {
        if (!theoId.has(giu[v.ma])) throw new Error(`Câu ở vị trí ${v.ma} không còn trong kho.`);
        ungVien.set(v.ma, [theoId.get(giu[v.ma])]);
        continue;
      }
      const ds = tron(kho.filter((c) => !boQua.has(idGoc(c.id)) && phuHop(v, c)));
      ds.sort((a, b) => (daDung[idGoc(a.id)] || 0) - (daDung[idGoc(b.id)] || 0));
      ungVien.set(v.ma, ds);
    }
    const thieu = [...ungVien].filter(([, ds]) => !ds.length).map(([ma]) => ma);
    if (thieu.length) throw new Error("Chưa có câu phù hợp cho vị trí: " + thieu.join(", "));

    const chuCuaCau = new Map();
    const chon = {};
    const xep = (ma, daXet) => {
      for (const c of ungVien.get(ma)) {
        const g = idGoc(c.id);
        if (daXet.has(g)) continue;
        daXet.add(g);
        if (!chuCuaCau.has(g) || xep(chuCuaCau.get(g), daXet)) {
          chuCuaCau.set(g, ma);
          chon[ma] = c;
          return true;
        }
      }
      return false;
    };
    for (const ma of [...ungVien.keys()].sort((a, b) => ungVien.get(a).length - ungVien.get(b).length))
      if (!xep(ma, new Set())) throw new Error(`Không đủ câu khác nhau cho vị trí ${ma}.`);
    return chon;
  }

  // Khuôn của một đề thật; trả về null khi đề không ghi đủ điểm hoặc có ý chưa phân dạng.
  function khuonTuDe(cacCau, deId) {
    const viTri = [];
    for (const c of cacCau) {
      if (c.de_id !== deId) continue;
      if (c.cac_y.some((y) => y.diem === null || y.dang_bai === "chua_phan_dang")) return null;
      let dang = c.cac_y.map((y) => y.dang_bai);
      if (dang.length > 1) dang = dang.map((d) => d.split(".")[0] + ".*");
      viTri.push({
        ma: c.vi_tri,
        diem: tong(c.cac_y.map((y) => y.diem)),
        dang: [...new Set(dang)],
        cach_giai: [...new Set(c.cac_y.map((y) => y.cach_giai).filter(Boolean))],
        hoc_ki: hocKi(c),
      });
    }
    return viTri.length ? viTri : null;
  }

  const xuat = { ghep, chiaDiem, phuHop, khuonTuDe, moRong, idGoc };
  if (typeof module !== "undefined") module.exports = xuat;
  else goc.GHEP = xuat;
})(this);
