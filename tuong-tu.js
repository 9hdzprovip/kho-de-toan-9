// Tạo câu tương tự: giữ lời văn và kiểu bài của câu gốc, đổi số liệu, viết lại lời giải.
// Đáp án được đọc lại từ chính chuỗi vừa viết ra và thử vào đề; không khớp thì bỏ, sinh số khác.
(function (goc) {
  "use strict";
  // Mọi chỗ "không hiểu" hoặc "số xấu" đều ném Hong; chỉ Hong mới bị bắt lại, lỗi khác là lỗi lập trình.
  class Hong { constructor(vi) { this.message = vi; } } // không kế thừa Error: khỏi tốn công ghi vết gọi hàm, vì ném rất nhiều
  const hong = (vi) => { throw new Hong(vi); };
  const thu = (ham) => {
    try { return ham(); } catch (e) { if (e instanceof Hong) return null; throw e; }
  };

  /* ---------- Phân số ---------- */
  const ucln = (a, b) => {
    a = Math.abs(a); b = Math.abs(b);
    while (b) [a, b] = [b, a % b];
    return a;
  };
  const bcnn = (a, b) => (a / ucln(a, b)) * b;
  const nguyenTo = (n) => { if (n < 2) return false; for (let i = 2; i * i <= n; i++) if (n % i === 0) return false; return true; };
  function F(n, d = 1) {
    if (!d) hong("chia cho 0");
    if (!Number.isSafeInteger(n) || !Number.isSafeInteger(d)) hong("số quá lớn");
    if (d < 0) { n = -n; d = -d; }
    const g = ucln(n, d) || 1;
    return { n: n / g || 0, d: d / g };
  }
  const O = F(0), MOT = F(1);
  const cg = (a, b) => F(a.n * b.d + b.n * a.d, a.d * b.d);
  const tr = (a, b) => F(a.n * b.d - b.n * a.d, a.d * b.d);
  const nh = (a, b) => F(a.n * b.n, a.d * b.d);
  const ch = (a, b) => F(a.n * b.d, a.d * b.n);
  const am = (a) => F(-a.n, a.d);
  const td = (a) => F(Math.abs(a.n), a.d);
  const bang = (a, b) => a.n === b.n && a.d === b.d;
  const soSanh = (a, b) => Math.sign(a.n * b.d - b.n * a.d);
  const canNguyen = (n) => { const r = Math.round(Math.sqrt(n)); return n >= 0 && r * r === n ? r : null; };
  // n = s²·k với k không còn ước chính phương.
  function tachCan(n) {
    let s = 1, k = n;
    for (let i = 2; i * i <= k; i++) while (k % (i * i) === 0) { k /= i * i; s *= i; }
    return [s, k];
  }

  /* ---------- Số dạng a + b√m + c√n + ...: {căn: hệ số} ---------- */
  const so_ = (f) => (f.n ? { 1: f } : {});
  const cgC = (a, b, dau = 1) => {
    const r = { ...a };
    for (const k in b) {
      const v = r[k] ? (dau > 0 ? cg(r[k], b[k]) : tr(r[k], b[k])) : dau > 0 ? b[k] : am(b[k]);
      if (v.n) r[k] = v; else delete r[k];
    }
    return r;
  };
  const nhC = (a, b) => {
    let r = {};
    for (const k in a) for (const l in b) {
      const g = ucln(+k, +l);
      r = cgC(r, { [(k / g) * (l / g)]: nh(nh(a[k], b[l]), F(g)) });
    }
    return r;
  };
  const laSo = (a) => { const k = Object.keys(a); return !k.length ? O : k.length === 1 && k[0] === "1" ? a[1] : null; };
  const uocNT = (n) => { for (let i = 2; i * i <= n; i++) if (n % i === 0) return i; return n; };
  function daoC(a) {
    let tu = { 1: MOT }, mau = a;
    for (let i = 0; i < 6; i++) {
      const f = laSo(mau);
      if (f) return nhC(tu, { 1: ch(MOT, f) });
      const p = uocNT(+Object.keys(mau).find((k) => k !== "1"));
      const lien = {};
      for (const k in mau) lien[k] = k % p ? mau[k] : am(mau[k]);
      tu = nhC(tu, lien);
      mau = nhC(mau, lien);
    }
    return hong("mẫu quá phức tạp");
  }
  const giaTriGan = (a) => { let s = 0; for (const k in a) s += (a[k].n / a[k].d) * Math.sqrt(+k); return s; };
  const canF = (f) => {
    if (f.n < 0) hong("căn của số âm");
    if (!f.n) return {};
    const [s, k] = tachCan(f.n * f.d);
    return { [k]: F(s, f.d) };
  };
  function canC(a) {
    const f = laSo(a);
    if (f) return canF(f);
    const k = Object.keys(a).filter((x) => x !== "1");
    if (k.length !== 1 || !a[1]) return hong("căn lồng nhau");
    // √(A + B√c) = |√((A+s)/2) ± √((A−s)/2)| với s² = A² − B²c
    const A = a[1], B = a[k[0]];
    const s = laSo(canF(tr(nh(A, A), nh(nh(B, B), F(+k[0]))))) || hong("căn lồng nhau");
    const r = cgC(canF(nh(cg(A, s), F(1, 2))), canF(nh(tr(A, s), F(1, 2))), B.n);
    return giaTriGan(r) < 0 ? cgC({}, r, -1) : r;
  }
  const bangC = (a, b) => !Object.keys(cgC(a, b, -1)).length;

  /* ---------- Đọc công thức LaTeX thành cây ----------
     so {v, tp}; bien {ten}; cong {ds:[{dau, n}]}; nhan {ds}; mu {n, m}; phan {tu, mau}; can {n}; tri {n} */
  const nSo = (v, tp = 0) => ({ t: "so", v: typeof v === "number" ? F(v) : v, tp });
  const nBien = (ten) => ({ t: "bien", ten });
  const nCong = (ds) => (ds.length === 1 && ds[0].dau > 0 ? ds[0].n : { t: "cong", ds });
  const nNhan = (ds) => {
    const d = ds.flatMap((x) => (x.t === "nhan" ? x.ds : [x]));
    return d.length === 1 ? d[0] : { t: "nhan", ds: d };
  };
  const nMu = (n, m) => (m === 1 ? n : { t: "mu", n, m });
  const nPhan = (tu, mau) => ({ t: "phan", tu, mau });

  const RE_THE = /\\(?:left|right)|\\(?:d|t)?frac|\\sqrt|\\cdot|\\leq?(?![a-z])|\\geq?(?![a-z])|\\[,;! ]|\d+(?:(?:\{,\}|,(?=\d))\d+)?|[a-zA-Z]|[-+=<>()[\]{}^_|:]/y;
  function tachThe(s) {
    const ra = [];
    RE_THE.lastIndex = 0;
    let i = 0;
    while (i < s.length) {
      if (/\s/.test(s[i])) { i++; continue; }
      RE_THE.lastIndex = i;
      const m = RE_THE.exec(s);
      if (!m) hong("ký hiệu lạ: " + s.slice(i, i + 12));
      i += m[0].length;
      if (/^\\(left|right|[,;! ])$/.test(m[0])) continue;
      ra.push(m[0].replace(/^\\[dt]frac$/, "\\frac").replace(/^\\leq$/, "\\le").replace(/^\\geq$/, "\\ge"));
    }
    return ra;
  }
  const QUAN_HE = ["=", "<", ">", "\\le", "\\ge"];
  const docSo = (x) => {
    const [ng, tp = ""] = x.split(/\{,\}|,/);
    return nSo(F(+(ng + tp), 10 ** tp.length), tp.length);
  };
  function docCay(s) {
    const the = tachThe(s);
    let i = 0;
    const an = (x) => (the[i] === x ? (i++, true) : false);
    const can = (x) => an(x) || hong(`thiếu ${x}`);
    const doiSo = () => {
      if (an("{")) { const n = tong(); can("}"); return n; }
      const x = the[i++];
      if (/^\d+$/.test(x)) {
        // \frac23 là 2 phần 3: mỗi đối số không có ngoặc chỉ lấy một chữ số.
        if (x.length > 1) the.splice(i, 0, x.slice(1));
        return nSo(+x[0]);
      }
      return /^[a-z]$/.test(x || "") ? nBien(x) : hong("đối số lạ");
    };
    const goc_ = () => {
      const x = the[i++];
      if (x === undefined) hong("hết công thức");
      if (/^\d/.test(x)) return docSo(x);
      if (/^[a-z]$/.test(x)) {
        if (!an("_")) return nBien(x);
        const co = an("{"), so = the[i++];
        if (!/^\d$/.test(so || "")) hong("chỉ số lạ");
        if (co) can("}");
        return nBien(x + "_" + so);
      }
      if (x === "(" || x === "[") { const n = tong(); can(x === "(" ? ")" : "]"); return n; }
      if (x === "|") { const n = tong(); can("|"); return { t: "tri", n }; }
      if (x === "\\frac") { const tu = doiSo(); return nPhan(tu, doiSo()); }
      if (x === "\\sqrt") return the[i] === "[" ? hong("căn bậc ba") : { t: "can", n: doiSo() };
      return hong("không đọc được " + x);
    };
    const thua = () => {
      const n = goc_();
      if (!an("^")) return n;
      const m = doiSo();
      return m.t === "so" && m.v.d === 1 && m.v.n > 1 ? nMu(n, m.v.n) : hong("số mũ lạ");
    };
    const DUNG = new Set(["+", "-", ")", "]", "}", ...QUAN_HE, undefined]);
    let trongTri = 0;
    const tich = () => {
      const ds = [thua()];
      for (;;) {
        const cham = an("\\cdot");
        if (!cham && (DUNG.has(the[i]) || (the[i] === "|" && trongTri))) break;
        if (the[i] === ":") hong("phép chia");
        // Hỗn số như 2\dfrac16 dễ bị hiểu nhầm thành phép nhân.
        if (!cham && ds[ds.length - 1].t === "so" && the[i] === "\\frac") hong("hỗn số");
        ds.push(thua());
      }
      return nNhan(ds);
    };
    const tong = () => {
      if (the[i - 1] === "|") trongTri++;
      const batDau = the[i - 1] === "|";
      const ds = [];
      let dau = an("-") ? -1 : (an("+"), 1);
      for (;;) {
        ds.push({ dau, n: tich() });
        if (an("+")) dau = 1; else if (an("-")) dau = -1; else break;
      }
      if (batDau) trongTri--;
      return nCong(ds);
    };
    const trai = tong();
    if (i === the.length) return trai;
    const dau = the[i++];
    if (!QUAN_HE.includes(dau)) hong("quan hệ lạ");
    const phai = tong();
    if (i !== the.length) hong("thừa ký hiệu");
    return { t: "qh", dau, trai, phai };
  }

  /* ---------- Viết cây thành LaTeX ---------- */
  const vietF = (f) => (f.d === 1 ? String(f.n) : `${f.n < 0 ? "-" : ""}\\dfrac{${Math.abs(f.n)}}{${f.d}}`);
  const vietTP = (f, tp) => {
    const n = Math.round((f.n / f.d) * 10 ** tp);
    if (n * f.d !== f.n * 10 ** tp) hong("không viết được số thập phân");
    const s = String(Math.abs(n)).padStart(tp + 1, "0");
    return (n < 0 ? "-" : "") + (s.slice(0, -tp) + "{,}" + s.slice(-tp)).replace(/0+$/, "").replace(/\{,\}$/, "");
  };
  const ngoac = (s) => {
    const [a, b] = /[(]/.test(s) ? "[]" : "()";
    return /\\dfrac|\\left/.test(s) ? `\\left${a}${s}\\right${b}` : a + s + b;
  };
  function viet(n) {
    if (n.t === "qh") return `${viet(n.trai)}${n.dau}${/^\\[a-z]+$/.test(n.dau) && /^[a-z0-9]/.test(viet(n.phai)) ? " " : ""}${viet(n.phai)}`;
    if (n.t === "so") return n.tp ? vietTP(n.v, n.tp) : vietF(n.v);
    if (n.t === "bien") return n.ten;
    if (n.t === "can") return `\\sqrt{${viet(n.n)}}`;
    if (n.t === "tri") return `|${viet(n.n)}|`;
    if (n.t === "phan") return `\\dfrac{${viet(n.tu)}}{${viet(n.mau)}}`;
    if (n.t === "mu") {
      const s = viet(n.n);
      const tran = n.n.t === "bien" || (n.n.t === "so" && n.n.v.n >= 0 && n.n.v.d === 1);
      return (tran ? s : ngoac(s)) + "^" + (n.m > 9 ? `{${n.m}}` : n.m);
    }
    if (n.t === "cong")
      return n.ds.map(({ dau, n: x }, i) => {
        const s = x.t === "cong" || (x.t === "so" && x.v.n < 0 && (i || dau < 0)) ? ngoac(viet(x)) : viet(x);
        return (dau < 0 ? "-" : i ? "+" : "") + s;
      }).join("");
    let s = "";
    n.ds.forEach((x, i) => {
      const y = x.t === "cong" || (x.t === "so" && x.v.n < 0) ? ngoac(viet(x)) : viet(x);
      const truoc = i ? n.ds[i - 1] : null;
      const cham = truoc && (/^\d/.test(y) || (/^\(-/.test(y) && (x.t === "so" || (x.ds?.length === 1 && x.ds[0].n.t === "so"))) || (/^\\dfrac/.test(y) && truoc.t !== "cong") || (x.t === "can" && truoc.t === "can"));
      s += (cham ? "\\cdot " : "") + y;
    });
    return s.replace(/\\cdot (?=\\)/g, "\\cdot");
  }

  /* ---------- Đa thức nhiều nhất hai biến: {mũ1 * 10 + mũ2: hệ số} ---------- */
  const dSo = (f) => (f.n ? { 0: f } : {});
  const dCong = (a, b, he = MOT) => {
    const r = { ...a };
    for (const k in b) {
      const v = cg(r[k] || O, nh(b[k], he));
      if (v.n) r[k] = v; else delete r[k];
    }
    return r;
  };
  const dNhan = (a, b) => {
    let r = {};
    for (const k in a) for (const l in b) {
      if ((k % 10) + (l % 10) > 9 || +k + +l > 99) hong("bậc quá lớn");
      r = dCong(r, { [+k + +l]: nh(a[k], b[l]) });
    }
    return r;
  };
  const dHe = (p, i, j = 0) => p[i * 10 + j] || O;
  const dBac = (p) => Math.max(0, ...Object.keys(p).map((k) => Math.floor(k / 10)));
  const dKhong = (p) => !Object.keys(p).length;
  const dHang = (p) => Object.keys(p).every((k) => k === "0");
  const dBang = (a, b) => dKhong(dCong(a, b, F(-1)));
  const dMotBien = (...he) => he.reduce((r, c, i) => dCong(r, { [(he.length - 1 - i) * 10]: c }), {}); // hệ số bậc cao trước
  const dThay = (p, r) => { let s = O; for (let i = dBac(p); i >= 0; i--) s = cg(nh(s, r), dHe(p, i)); return s; };
  function daThuc(n, bien) {
    if (n.t === "so") return dSo(n.v);
    if (n.t === "bien") { const i = bien.indexOf(n.ten); return i < 0 ? hong("biến lạ") : { [i ? 1 : 10]: MOT }; }
    if (n.t === "cong") return n.ds.reduce((r, h) => dCong(r, daThuc(h.n, bien), F(h.dau)), {});
    if (n.t === "nhan") return n.ds.reduce((r, x) => dNhan(r, daThuc(x, bien)), { 0: MOT });
    if (n.t === "mu") { let r = { 0: MOT }; const p = daThuc(n.n, bien); for (let i = 0; i < n.m; i++) r = dNhan(r, p); return r; }
    if (n.t === "phan") { const m = daThuc(n.mau, bien); return dHang(m) ? dCong({}, daThuc(n.tu, bien), ch(MOT, dHe(m, 0))) : hong("có ẩn ở mẫu"); }
    return hong("không phải đa thức");
  }
  const laDaThuc = (n, bien) => thu(() => daThuc(n, bien));
  // Chia đa thức một biến; dư khác 0 thì Hong.
  function dChia(a, b) {
    let r = a, q = {};
    const m = dBac(b), c = dHe(b, m);
    while (!dKhong(r) && dBac(r) >= m) {
      const k = dBac(r), h = { [(k - m) * 10]: ch(dHe(r, k), c) };
      q = dCong(q, h);
      r = dCong(r, dNhan(h, b), F(-1));
    }
    return dKhong(r) ? q : hong("chia có dư");
  }
  // Phân thức tử/mẫu, không rút gọn.
  function huuTi(n, bien) {
    const p = laDaThuc(n, bien);
    if (p) return [p, { 0: MOT }];
    if (n.t === "cong") return n.ds.reduce(([a, b], h) => {
      const [c, d] = huuTi(h.n, bien);
      return [dCong(dNhan(a, d), dNhan(c, b), F(h.dau)), dNhan(b, d)];
    }, [{}, { 0: MOT }]);
    if (n.t === "nhan") return n.ds.reduce(([a, b], x) => { const [c, d] = huuTi(x, bien); return [dNhan(a, c), dNhan(b, d)]; }, [{ 0: MOT }, { 0: MOT }]);
    if (n.t === "phan") { const [a, b] = huuTi(n.tu, bien), [c, d] = huuTi(n.mau, bien); return dKhong(c) ? hong("mẫu bằng 0") : [dNhan(a, d), dNhan(b, c)]; }
    return hong("không phải phân thức");
  }
  // Phân tích đa thức một biến bậc ≤ 3 thành c·(qx − p)...; phần không có nghiệm hữu tỉ nằm ở du.
  function nhanTu(p) {
    const bac = dBac(p);
    if (dKhong(p) || bac > 4) hong("không phân tích được");
    let m = 1, g = 0;
    for (const k in p) m = bcnn(m, p[k].d);
    for (const k in p) g = ucln(g, (p[k].n * m) / p[k].d);
    if (dHe(p, bac).n < 0) g = -g;
    let c = F(g, m), con = dCong({}, p, ch(MOT, c));
    const nt = [];
    for (;;) {
      const b = dBac(con);
      if (!b) break;
      const a0 = Math.abs(dHe(con, 0).n), an_ = dHe(con, b).n;
      let r = null;
      if (!a0) r = O;
      else if (b === 1) r = ch(am(dHe(con, 0)), dHe(con, 1));
      else {
        if (a0 > 1e6) hong("hệ số lớn");
        tim: for (let q = 1; q <= an_; q++) if (an_ % q === 0)
          for (let t = 1; t <= a0; t++) if (a0 % t === 0)
            for (const d of [1, -1]) { const x = F(d * t, q); if (!dThay(con, x).n) { r = x; break tim; } }
      }
      if (!r) break;
      const th = dMotBien(F(r.d), F(-r.n));
      con = dChia(con, th);
      const cu = nt.find((x) => bang(x.r, r));
      if (cu) cu.mu++; else nt.push({ r, p: th, mu: 1 });
    }
    return { c, nt, du: dBac(con) ? con : null };
  }
  const nghiemHT = (p) => { const x = nhanTu(p); return x.nt.map((y) => y.r); };

  /* ---------- Ghép cây ---------- */
  const hang = (he, ds = []) => {
    const v = td(he);
    return { dau: he.n < 0 ? -1 : 1, n: nNhan(bang(v, MOT) && ds.length ? ds : [nSo(v), ...ds]) };
  };
  const TRONG = [{ dau: 1, n: nSo(0) }];
  // Cộng các hạng tử; hạng tử là một tổng đứng sau dấu cộng thì bỏ ngoặc, hạng tử 0 thì bỏ hẳn.
  const nTong = (ds) => {
    const d = ds.flatMap((h) => (h.dau > 0 && h.n.t === "cong" ? h.n.ds : [h])).filter((h) => !(h.n.t === "so" && !h.n.v.n));
    return nCong(d.length ? d : TRONG);
  };
  const doi = (h) => ({ dau: -h.dau, n: h.n });
  const luyThua = (ten, k) => (k ? [nMu(nBien(ten), k)] : []);
  const hangCuaDT = (p, bien) =>
    Object.keys(p).map(Number).sort((a, b) => b - a).map((k) => hang(p[k], [...luyThua(bien[0], Math.floor(k / 10)), ...luyThua(bien[1], k % 10)]));
  const cayDT = (p, bien) => { const h = hangCuaDT(p, bien); return nCong(h.length ? h : TRONG); };
  const qh = (trai, phai, dau = "=") => viet({ t: "qh", dau, trai, phai });
  const cacHang = (n) => (n.t === "cong" ? n.ds : [{ dau: 1, n }]);
  // Tách một hạng tử thành hệ số × các thừa số chứa chữ / các thừa số ở mẫu.
  function tach(n, o = { he: MOT, tu: [], mau: [] }, dao = false) {
    const heSo = (f) => { o.he = dao ? ch(o.he, f) : nh(o.he, f); };
    if (n.t === "so") heSo(n.v);
    else if (n.t === "nhan") n.ds.forEach((x) => tach(x, o, dao));
    else if (n.t === "phan") { tach(n.tu, o, dao); tach(n.mau, o, !dao); }
    else if (n.t === "cong" && n.ds.length === 1) { heSo(F(n.ds[0].dau)); tach(n.ds[0].n, o, dao); }
    else {
      const p = laDaThuc(n, []);
      if (p) heSo(dHe(p, 0)); else (dao ? o.mau : o.tu).push(n);
    }
    return o;
  }
  const tachHang = (h) => { const o = tach(h.n); if (h.dau < 0) o.he = am(o.he); return o; };
  const coBien = (n) => n.t === "bien" || [n.n, n.tu, n.mau, n.trai, n.phai, ...(n.ds || []).map((x) => (x.dau ? x.n : x))].some((x) => x && coBien(x));
  const tenBien = (n, tap = new Set()) => {
    if (n.t === "bien") tap.add(n.ten);
    for (const x of [n.n, n.tu, n.mau, n.trai, n.phai, ...(n.ds || []).map((y) => (y.dau ? y.n : y))]) if (x) tenBien(x, tap);
    return tap;
  };

  /* ---------- Dòng lời giải ---------- */
  const T = (s) => `$${s}$`;
  // Bỏ dòng trùng với dòng ngay trước nó.
  const gonDong = (ds) => ds.filter((d, i) => d && d !== ds[i - 1]);
  const DEM = ["", "", "hai ", "ba ", "bốn "];
  const ketLuan = (loai, bien, ds) =>
    !ds.length ? `Vậy ${loai} vô nghiệm.` : `Vậy ${loai} có ${DEM[ds.length]}nghiệm ${ds.map((r) => T(`${bien}=${vietF(r)}`)).join("; ")}.`;

  // ax² + bx + c nguyên, a > 0, nguyên tố cùng nhau, có nghiệm hữu tỉ: các dòng đưa về tích và các nhân tử.
  function tachBac2(p, bien) {
    const x = nhanTu(p), B = [bien];
    const [a, b, c] = [2, 1, 0].map((i) => dHe(p, i));
    const nt = x.nt.map((y) => y.p);
    if (!nt.length || x.du) return null;
    const tich = (ds) => nNhan(ds.map((q) => (typeof q === "object" && q.t ? q : cayDT(q, B))));
    if (nt.length === 1) return { dong: [qh(nMu(cayDT(nt[0], B), 2), nSo(0))], nt };
    if (!c.n) return { dong: [qh(tich([dMotBien(MOT, O), dMotBien(a, b)]), nSo(0))], nt: [dMotBien(MOT, O), dMotBien(a, b)] };
    if (!b.n) return { dong: [qh(tich(nt), nSo(0))], nt };
    const [n1, n2] = nt; // n1 = q1x − p1, n2 = q2x − p2
    const q1 = dHe(n1, 1), p1 = dHe(n1, 0), q2 = dHe(n2, 1), p2 = dHe(n2, 0);
    return {
      dong: [
        qh(nCong([hang(a, luyThua(bien, 2)), hang(nh(q1, p2), luyThua(bien, 1)), hang(nh(p1, q2), luyThua(bien, 1)), hang(c)]), nSo(0)),
        qh(nCong([hang(q1, [nBien(bien), cayDT(n2, B)]), hang(p1, [cayDT(n2, B)])]), nSo(0)),
        qh(tich([n2, n1]), nSo(0)),
      ],
      nt: [n2, n1],
    };
  }
  // Từ các nhân tử bậc nhất: "Suy ra ... hoặc ..." rồi giá trị từng nghiệm.
  function tungNhanTu(nt, bien) {
    const ds = [];
    for (const p of nt) { const r = ch(am(dHe(p, 0)), dHe(p, 1)); if (!ds.some((x) => bang(x.r, r))) ds.push({ p, r }); }
    const B = [bien];
    return {
      nghiem: ds.map((x) => x.r),
      dong: [
        `Suy ra ${ds.map((x) => T(qh(cayDT(x.p, B), nSo(0)))).join(" hoặc ")}.`,
        ds.map((x) => T(`${bien}=${vietF(x.r)}`)).join(" hoặc ") + ".",
      ],
    };
  }
  const nguyenHoa = (p) => { const x = nhanTu(p); return dCong({}, p, ch(MOT, x.c)); };

  /* ---------- Các ô số của một cây ----------
     Mỗi số trong đề là một ô. "Lá" là một tổng các đơn thức như x²−3x+2; đổi số trong lá phải giữ nghiệm chung với lá khác. */
  const laDon = (n) => {
    if (n.t === "so") return { c: n.v, b: null, k: 0, tp: n.tp };
    if (n.t === "bien") return { c: MOT, b: n.ten, k: 1, tp: 0 };
    if (n.t === "mu" && n.n.t === "bien") return { c: MOT, b: n.n.ten, k: n.m, tp: 0 };
    if (n.t === "nhan" && n.ds.length === 2 && n.ds[0].t === "so" && n.ds[1].t !== "so") {
      const x = laDon(n.ds[1]);
      return x && { ...x, c: n.ds[0].v, tp: n.ds[0].tp };
    }
    return null;
  };
  // Đi qua mọi ô theo một thứ tự cố định; f(giá trị, thông tin) trả về giá trị mới.
  function di(goc_, f, choKhong = false) {
    let soLa = 0;
    const giuKhong = (v) => (v.n || choKhong ? v : hong("hệ số 0"));
    const don = (v, { b, k, tp }) => {
      const a = td(v), ch_ = b ? [nMu(nBien(b), k)] : [];
      return bang(a, MOT) && b ? ch_[0] : nNhan([nSo(a, tp), ...ch_]);
    };
    const xuong = (n, o) => {
      if (n.t === "so" && !n.v.n) return n; // vế phải bằng 0 không phải là ô số
      const d = laDon(n);
      if (d && d.b) { const v = giuKhong(f(d.c, { ...d, la: soLa++, ...o })); return v.n < 0 ? hong("dấu âm") : don(v, d); }
      if (n.t === "so") { const v = giuKhong(f(n.v, { b: null, k: 0, tp: n.tp, la: null, tuDo: !o.he && !o.mau && (!o.tu || n.v.n < 0), ...o })); return nSo(v, n.tp); }
      if (n.t === "bien") return n;
      if (n.t === "phan") return nPhan(xuong(n.tu, { ...o, he: false, tu: true }), xuong(n.mau, { ...o, he: false, mau: !o.mau }));
      if (n.t === "nhan") return nNhan(n.ds.map((x) => (x.t === "bien" || (x.t === "mu" && x.n.t === "bien") ? x : xuong(x, { ...o, he: x.t === "so" }))));
      if (n.t !== "cong") return { ...n, n: xuong(n.n, { ...o, he: false, trong: n.t }) };
      const ra = [];
      let la = null;
      n.ds.forEach((h, i) => {
        const x = laDon(h.n);
        if (!x) { la = null; ra.push({ dau: h.dau, n: xuong(h.n, { ...o, he: false, tu: false }) }); return; }
        if (la === null) la = soLa++;
        const v = giuKhong(f(h.dau < 0 ? am(x.c) : x.c, { ...x, la, ...o, he: false, dau: i === 0, tuDo: n.ds.length === 1 && !x.b && !o.mau && (!o.tu || h.dau < 0) }));
        ra.push({ dau: v.n < 0 ? -1 : 1, n: don(v, x) });
      });
      return nCong(ra);
    };
    const mot = (n) => xuong(n, { mau: false, he: false, trong: "" });
    return goc_.t === "qh" ? { ...goc_, trai: mot(goc_.trai), phai: mot(goc_.phai) } : mot(goc_);
  }
  function khe(cay) {
    const gt = [], tt = [], la = [];
    di(cay, (v, o) => {
      if (o.la !== null) (la[o.la] ||= []).push(gt.length);
      gt.push(v); tt.push(o);
      return v;
    }, true);
    return { gt, tt, la: la.map((ds) => (ds && ds.some((i) => tt[i].b) ? ds : null)) };
  }
  const dung = (cay, gt, choKhong) => { let i = 0; return di(cay, () => gt[i++], choKhong); };
  const daThucLa = (K, gt, id) => K.la[id].reduce((p, i) => dCong(p, { [K.tt[i].k * 10]: gt[i] }), {});

  /* ---------- Sinh số ---------- */
  const rd = (rng, a, b) => a + Math.floor(rng() * (b - a + 1));
  const chon = (rng, ds) => ds[Math.floor(rng() * ds.length)];
  const dauNgau = (rng) => (rng() < 0.5 ? -1 : 1);
  // tuDo: số đứng một mình ở một vế hay một tử thức, đổi dấu được. dau: đứng đầu một tổng, giữ dấu cho dễ nhìn.
  const phaiGiuDau = (o) => (o.dau || o.la === null) && !o.tuDo;
  function soMoi(v, o, rng) {
    if (o.tp) { // số thập phân: giữ số chữ số sau dấu phẩy
      const m = 10 ** o.tp, n = Math.abs((v.n * m) / v.d);
      const x = rd(rng, 1, Math.max(n, 9));
      return F((o.dau || o.la === null ? Math.sign(v.n) : dauNgau(rng)) * x, m);
    }
    const a = Math.abs(v.n), s = Math.sign(v.n) || 1;
    if (o.k > 0) return a === 1 ? (o.dau || rng() < 0.7 ? v : am(v)) : F((o.dau ? s : dauNgau(rng)) * rd(rng, 2, Math.max(a, 5)));
    if (o.la === null) return F(s * (o.he || o.mau ? rd(rng, 2, Math.max(a, 6)) : rd(rng, 1, Math.max(a, 9))));
    return F((o.dau ? s : dauNgau(rng)) * rd(rng, 1, Math.max(a, 9)));
  }
  // Nghiệm mới cùng kiểu: nguyên ra nguyên, phân số ra phân số có mẫu cỡ cũ; 0 giữ 0; hai nghiệm đối nhau vẫn đối nhau.
  function anhXaNghiem(ds, rng) {
    const ra = [];
    for (const r of ds) {
      const doi_ = ra.find(([a]) => bang(a, am(r)));
      let m = !r.n ? O : doi_ ? am(doi_[1]) : null;
      for (let lan = 0; !m && lan < 30; lan++) {
        const q = r.d === 1 ? 1 : rd(rng, 2, Math.max(r.d, 3));
        const x = F(dauNgau(rng) * rd(rng, 1, Math.max(Math.abs(r.n), r.d === 1 ? 7 : 9)), q);
        if ((x.d === 1) === (r.d === 1) && !ra.some(([, b]) => bang(b, x) || bang(b, am(x)))) m = x;
      }
      if (!m) hong("hết nghiệm");
      ra.push([r, m]);
    }
    return (r) => ra.find(([a]) => bang(a, r))[1];
  }
  // lien(id): lá này phải đổi theo nghiệm. chiHang: chỉ đổi số hạng tự do, giữ hệ số của ẩn.
  function doiSo(K, lien, rng) {
    const gt = [...K.gt], chiHang = rng() < 0.4;
    const nghiem = [];
    for (const { r } of lien.flatMap((x) => x.f.nt)) if (!nghiem.some((y) => bang(r, y))) nghiem.push(r);
    const anh = anhXaNghiem(nghiem, rng);
    const boc = new Set();
    for (const { id, f } of lien) {
      let p = dSo(f.c);
      for (const { r, mu } of f.nt) { const x = anh(r); for (let i = 0; i < mu; i++) p = dNhan(p, dMotBien(F(x.d), F(-x.n))); }
      if (f.du) {
        if (dBac(f.du) !== 2 || dHe(f.du, 1).n) hong("nhân tử lạ");
        p = dNhan(p, dMotBien(dHe(f.du, 2), O, F(rd(rng, 1, Math.max(9, Math.min(dHe(f.du, 0).n, 20))))));
      }
      for (const i of K.la[id]) {
        const o = K.tt[i], v = dHe(p, o.k);
        if (!v.n || (o.dau && v.n < 0 !== K.gt[i].n < 0) || v.d > K.gt[i].d) hong("dạng lá đổi");
        p = dCong(p, { [o.k * 10]: v }, F(-1));
        gt[i] = v; boc.add(i);
      }
      if (!dKhong(p)) hong("dạng lá đổi");
    }
    gt.forEach((v, i) => { if (!boc.has(i) && !(chiHang && (K.tt[i].k || K.tt[i].mau)) && rng() < 0.85) gt[i] = soMoi(v, K.tt[i], rng); });
    return { gt, boc };
  }
  // Số phân thức còn rút gọn được; câu mới không được nhiều hơn câu gốc.
  function demXau(n, bien) {
    let s = 0;
    const xem = (x) => {
      if (x.t === "phan") {
        const a = laDaThuc(x.tu, bien), b = laDaThuc(x.mau, bien);
        if (a && b && !dKhong(a) && bien.length > 1) { // hai ẩn: so ước chung của các hệ số, và tử tỉ lệ với mẫu
          const uoc = (p) => Object.values(p).reduce((g, v) => (v.d === 1 ? ucln(g, v.n) : 1), 0);
          if (ucln(uoc(a), uoc(b)) > 1 || (!dHang(b) && dBang(nguyenHai(a), nguyenHai(b)))) s++;
        } else if (a && b && !dKhong(a)) {
          const u = nhanTu(a), v = nhanTu(b);
          if (ucln(u.c.n, v.c.n) > 1 || u.nt.some((y) => v.nt.some((z) => bang(y.r, z.r)))) s++;
        }
      }
      for (const y of [x.n, x.tu, x.mau, x.trai, x.phai, ...(x.ds || []).map((z) => (z.dau ? z.n : z))]) if (y) xem(y);
    };
    xem(n);
    return s;
  }

  /* ---------- Giải phương trình bậc nhất, chứa ẩn ở mẫu ---------- */
  function mauChung(cay, bien) {
    const B = [bien], D = [];
    let m = 1;
    const ben = (n) => cacHang(n).map((h) => {
      const o = tachHang(h), nt = [];
      for (const x of o.mau) {
        const f = nhanTu(daThuc(x, B));
        if (f.du) hong("mẫu không phân tích được");
        o.he = ch(o.he, f.c);
        for (const y of f.nt) { const c = nt.find((z) => bang(z.r, y.r)); if (c) c.mu += y.mu; else nt.push({ ...y }); }
      }
      m = bcnn(m, o.he.d);
      for (const y of nt) { const c = D.find((z) => bang(z.r, y.r)); if (!c) D.push({ ...y }); else c.mu = Math.max(c.mu, y.mu); }
      return { ...o, nt };
    });
    const trai = ben(cay.trai), phai = ben(cay.phai);
    D.sort((a, b) => !!a.r.n - !!b.r.n);
    return { trai, phai, m, D };
  }
  const gopThua = (ds) => {
    const ra = [];
    for (const x of ds) {
      const [n, m] = x.t === "mu" ? [x.n, x.m] : [x, 1], c = ra.find((y) => viet(y.n) === viet(n));
      if (c) c.m += m; else ra.push({ n, m });
    }
    const don = (x) => (x.n.t === "bien" ? 0 : 1);
    return ra.sort((a, b) => don(a) - don(b)).map((x) => nMu(x.n, x.m));
  };
  // Quy đồng, khử mẫu, khai triển: các dòng chung của phương trình và bất phương trình.
  function khuMau(cay, bien) {
    const B = [bien], { trai, phai, m, D } = mauChung(cay, bien);
    const cayMau = gopThua(D.map((x) => nMu(cayDT(x.p, B), x.mu)));
    const thieu = (h) => D.flatMap((x) => { const c = h.nt.find((y) => bang(y.r, x.r)), k = x.mu - (c ? c.mu : 0); return k ? [nMu(cayDT(x.p, B), k)] : []; });
    const nhanLen = (ds) => ds.map((h) => {
      const he = nh(h.he, F(m)), ts = he.n ? gopThua([...h.tu, ...thieu(h)]) : []; // vế bằng 0 thì nhân lên vẫn là 0
      return { ...hang(he, ts), goc: hang(td(he), ts), p: dCong({}, daThuc(nNhan([nSo(1), ...ts]), B), he) };
    });
    const a = nhanLen(trai), b = nhanLen(phai);
    const coMau = m > 1 || D.length > 0;
    const quyDong = (ds) => nTong(ds.map((h) => ({ dau: h.dau, n: dKhong(h.p) ? nSo(0) : nPhan(nTong([h.goc]), hang(F(m), cayMau).n) })));
    const tong = (ds) => ds.reduce((r, h) => dCong(r, h.p), {});
    const khai = (ds) => nTong(ds.flatMap((h) => hangCuaDT(h.p, B)));
    const dong = [];
    if (coMau) dong.push(qh(quyDong(a), quyDong(b), cay.dau), qh(nTong(a), nTong(b), cay.dau));
    dong.push(qh(khai(a), khai(b), cay.dau));
    return { dong, coMau, D, L: tong(a), R: tong(b), m };
  }
  function giaiPT(cay, bien) {
    const B = [bien], k = khuMau(cay, bien), N = dCong(k.L, k.R, F(-1));
    const goc_ = viet(cay), dong = [];
    const cam = k.D.map((x) => x.r);
    if (cam.length) dong.push(`ĐKXĐ: ${cam.map((r) => T(`${bien}\\ne ${vietF(r)}`)).join(", ")}.`);
    const d3 = k.dong.filter((d, i, a) => d !== (i ? a[i - 1] : goc_));
    if (k.coMau) dong.push(T(k.dong[0]), `Khử mẫu, ta được: ${T(k.dong[1])}`, k.dong[2] !== k.dong[1] ? T(k.dong[2]) : "");
    else dong.push(...d3.map(T));
    const bac = dBac(N), xong = (nghiem, loai, kieu) => ({ kieu, nghiem, loai, N, dong: gonDong([...dong, ketLuan("phương trình", bien, nghiem)]) });
    if (dKhong(N) || bac > 2) hong("bậc lạ");
    if (!bac) { dong.push(`${T(`0${bien}=${vietF(am(dHe(N, 0)))}`)} (vô lí).`); return xong([], [], "pt0"); }
    const nhanXet = (r) => (!cam.length ? "" : cam.some((c) => bang(c, r)) ? " (loại)" : " (thỏa mãn)");
    let r;
    if (bac === 1) {
      const p = dHe(N, 1).n < 0 ? dCong({}, N, F(-1)) : N;
      r = [ch(am(dHe(p, 0)), dHe(p, 1))];
      dong.push(bang(dHe(p, 1), MOT) ? "" : T(qh(nTong([hang(dHe(p, 1), [nBien(bien)])]), nTong([hang(am(dHe(p, 0)))]))), `${T(`${bien}=${vietF(r[0])}`)}${nhanXet(r[0])}`);
    } else {
      const p = nguyenHoa(N), t = tachBac2(p, bien) || hong("nghiệm vô tỉ");
      const n = tungNhanTu(t.nt, bien);
      r = n.nghiem;
      dong.push(T(qh(cayDT(p, B), nSo(0))), ...t.dong.map(T), n.dong[0], r.map((x) => T(`${bien}=${vietF(x)}`) + nhanXet(x)).join(" hoặc ") + ".");
    }
    return xong(r.filter((x) => !cam.some((c) => bang(c, x))), r.filter((x) => cam.some((c) => bang(c, x))), "pt" + bac);
  }

  /* ---------- Phương trình tích ---------- */
  const luonDuong = (p, bien) => {
    const [a, b, c] = [2, 1, 0].map((i) => dHe(p, i)), s = viet(cayDT(p, [bien]));
    if (dBac(p) !== 2 || a.n <= 0 || tr(nh(b, b), nh(F(4), nh(a, c))).n >= 0) hong("nhân tử lạ");
    if (!b.n) return `Vì ${T(s + ">0")} với mọi ${T(bien)} nên `;
    if (!bang(a, MOT)) hong("nhân tử lạ");
    const h = nh(b, F(1, 2));
    return `Vì ${T(`${s}=${viet(nCong([{ dau: 1, n: nMu(cayDT(dMotBien(MOT, h), [bien]), 2) }, hang(tr(c, nh(h, h)))]))}>0`)} với mọi ${T(bien)} nên `;
  };
  // Tam thức cần giải thích cách tách; hằng đẳng thức và đặt x làm nhân tử chung thì không cần.
  const giaiThichBac2 = (p, bien) => {
    if (dBac(p) !== 2 || !dHe(p, 1).n || !dHe(p, 0).n) return "";
    const t = tachBac2(nguyenHoa(p), bien);
    return t && t.dong.length > 1 ? `Ta có ${T(`${viet(cayDT(nguyenHoa(p), [bien]))}=${t.dong.map((d) => d.replace(/=0$/, "")).join("=")}`)}.` : "";
  };
  function giaiTich(cay, bien) {
    const B = [bien], goc_ = viet(cay), dong = [];
    const nhom = (n) => {
      const ra = [];
      for (const h of cacHang(n)) {
        const c = ra[ra.length - 1];
        if (laDon(h.n)) { if (c && c.day) c.day.push(h); else ra.push({ day: [h] }); } else ra.push(h);
      }
      return ra.filter((h) => !(h.day && h.day.length === 1 && h.day[0].n.t === "so" && !h.day[0].n.v.n))
        .map((h) => (!h.day ? h : h.day.length === 1 ? h.day[0] : { dau: 1, n: nCong(h.day), day: h.day }));
    };
    const phai0 = nhom(cay.phai);
    let hs = [...nhom(cay.trai), ...phai0.map((h) => (h.day ? { dau: 1, n: nCong(h.day.map(doi)), day: h.day.map(doi) } : doi(h)))];
    const P = hs.reduce((p, h) => dCong(p, daThuc(h.n, B), F(h.dau)), {});
    if (dBac(P) < 1 || /\{,\}/.test(goc_)) hong("không phải phương trình tích");
    const chuyen = phai0.length ? qh(nTong(hs), nSo(0)) : goc_;
    const xong = (kieu, thua) => { // thua: các nhân tử, kể cả nhân tử luôn dương
      const co = thua.filter((p) => dBac(p) === 1), duong = thua.filter((p) => dBac(p) > 1).map((p) => luonDuong(p, bien));
      if (duong.length > 1 || !co.length) hong("nhân tử lạ");
      const n = tungNhanTu(co, bien);
      if (duong.length) n.dong[0] = duong[0] + n.dong[0].replace("Suy ra ", "");
      return { kieu, nghiem: n.nghiem, loai: [], dong: gonDong([...dong.filter((d) => d !== T(goc_)), ...n.dong, ketLuan("phương trình", bien, n.nghiem)]) };
    };
    // Kiểu 1: tích có sẵn bằng 0.
    if (hs.length === 1 && !phai0.length && !hs[0].day && hs[0].n.t !== "phan") {
      const o = tachHang(hs[0]), thua = [], cayMoi = [];
      if (o.mau.length) hong("có ẩn ở mẫu");
      let tachThem = false, he = o.he;
      for (const x of o.tu) {
        const [n, m] = x.t === "mu" ? [x.n, x.m] : [x, 1], p = daThuc(n, B), f = nhanTu(p);
        if (dBac(p) === 1 || !f.nt.length) { thua.push(p); cayMoi.push(nMu(n, m)); continue; }
        if (dBac(p) > 2) hong("bậc cao");
        tachThem = true;
        dong.push(giaiThichBac2(p, bien));
        for (let i = 0; i < m; i++) he = nh(he, f.c);
        for (const y of f.nt) { thua.push(y.p); cayMoi.push(nMu(cayDT(y.p, B), y.mu * m)); }
      }
      if (tachThem) dong.push(T(qh(nCong([hang(he, cayMoi)]), nSo(0))));
      return xong("tich", thua);
    }
    // Kiểu 2: hiệu hai bình phương.
    const canCua = (h) => {
      const o = tachHang(h);
      if (o.tu.length === 1 && o.tu[0].t === "cong" && dBac(daThuc(o.tu[0], B)) === 2) { // tam thức là bình phương đủ
        const f = nhanTu(daThuc(o.tu[0], B)), c = f.nt.length === 1 && f.nt[0].mu === 2 && bang(td(o.he), MOT) && f.c.d === 1 && f.c.n > 0 && canNguyen(f.c.n);
        return c ? { dau: o.he.n, bp: false, day: true, p: dCong({}, f.nt[0].p, F(c)) } : null;
      }
      const s = [canNguyen(Math.abs(o.he.n)), canNguyen(o.he.d)];
      if (h.day || s[0] === null || s[1] === null || o.mau.length || o.tu.length > 1) return null;
      const x = o.tu[0];
      if (x && !(x.t === "mu" && x.m === 2 && dBac(daThuc(x.n, B)) === 1)) return null;
      return { dau: o.he.n, bp: F(s[0], s[1]).n === 1 && F(s[0], s[1]).d === 1 && !!x, p: dCong({}, x ? daThuc(x.n, B) : { 0: MOT }, F(s[0], s[1])) };
    };
    if (hs.length === 2) {
      const u = canCua(hs[0]), v = canCua(hs[1]);
      if (u && v && u.dau * v.dau < 0 && dBac(u.p) + dBac(v.p) > 0) {
        const [a, b] = u.dau > 0 ? [u, v] : [v, u], tru = dCong(a.p, b.p, F(-1)), cong = dCong(a.p, b.p);
        if (dKhong(tru) || dKhong(cong)) hong("đồng nhất");
        const bp = (x) => nMu(dHang(x.p) ? nSo(dHe(x.p, 0)) : cayDT(x.p, B), 2);
        dong.push(T(chuyen), a.bp && b.bp ? "" : T(qh(nCong([{ dau: 1, n: bp(a) }, { dau: -1, n: bp(b) }]), nSo(0))));
        const ngang = (d) => nTong([...hangCuaDT(a.p, B), { dau: d, n: cayDT(b.p, B) }]);
        dong.push(T(qh(nNhan([ngang(-1), ngang(1)]), nSo(0))));
        const hai = [tru, cong], so = hai.find(dHang), chu = hai.filter((p) => !dHang(p));
        dong.push(T(qh(so ? nCong([hang(dHe(so, 0), chu.map((p) => cayDT(p, B)))]) : nNhan(chu.map((p) => cayDT(p, B))), nSo(0))));
        return xong(u.day || v.day ? "bpDay" : "bp", chu);
      }
    }
    // Số hạng bậc hai triệt tiêu mà không phải hiệu hai bình phương hay có nhân tử chung thì đây là phương trình bậc nhất.
    const conBac1 = dBac(P) < 2;
    // Đa thức bậc ba ax³ + bx² + cx + d với ad = bc: nhóm đôi.
    if (hs.length === 1 && hs[0].day && dBac(P) === 3) {
      const [a, b, c, d] = [3, 2, 1, 0].map((i) => dHe(P, i));
      if (hs[0].day.length !== 4 || !bang(nh(a, d), nh(b, c)) || !(a.n && b.n && c.n && d.n)) hong("bậc ba lạ");
      hs = [[3, 2], [1, 0]].map((ks) => ({ dau: 1, n: nCong(ks.map((k) => hang(dHe(P, k), luyThua(bien, k)))) }));
    }
    // Kiểu 3: đặt nhân tử chung.
    if (hs.length > 1) {
      const f0 = nhanTu(daThuc(hs[0].n, B)), os = hs.map(tachHang);
      const chung = f0.nt.filter((x) => hs.every((h) => !dThay(daThuc(h.n, B), x.r).n));
      const lo = (r) => os.some((o) => o.tu.some((x) => { const p = daThuc(x.t === "mu" ? x.n : x, B); return dBac(p) === 1 && !dThay(p, r).n; }));
      const f = chung.find((x) => lo(x.r)) || chung[0];
      if (f) {
        const cayF = cayDT(f.p, B);
        const thuong = os.map((o) => {
          let he = o.he, boRoi = false;
          if (o.mau.length) hong("có ẩn ở mẫu");
          const con = o.tu.flatMap((x) => {
            const [n, m] = x.t === "mu" ? [x.n, x.m] : [x, 1], p = daThuc(n, B);
            if (boRoi || dThay(p, f.r).n) return [x];
            boRoi = true;
            const g = dChia(p, f.p);
            if (dHang(g)) { for (let i = 0; i < m; i++) he = nh(he, dHe(g, 0)); return m > 1 ? [nMu(cayF, m - 1)] : []; }
            const c = nhanTu(g).c;
            he = nh(he, c);
            return [cayDT(dCong({}, g, ch(MOT, c)), B), ...(m > 1 ? [nMu(n, m - 1)] : [])];
          });
          if (!boRoi) hong("không chia được");
          return { he, con };
        });
        dong.push(chuyen === goc_ ? "" : T(chuyen));
        const laDonThuc = (x) => !!laDon(x);
        dong.push(T(qh(nTong(thuong.map(({ he, con }) => hang(he, gopThua([...con.filter(laDonThuc), cayF, ...con.filter((x) => !laDonThuc(x))])))), nSo(0))));
        const Q = thuong.reduce((p, { he, con }) => dCong(p, daThuc(nNhan([nSo(1), ...con]), B), he), {});
        if (dKhong(Q) || dBac(Q) > 2) hong("thương lạ");
        const trong = nTong(thuong.map(({ he, con }) => hang(he, con)));
        const xF = f.r.n ? [cayF] : [cayF];
        dong.push(T(qh(nNhan([...xF, trong]), nSo(0))));
        if (dHang(Q)) { dong.push(T(qh(nCong([hang(dHe(Q, 0), xF)]), nSo(0)))); return xong("chung0", [f.p]); }
        dong.push(T(qh(nNhan([...xF, cayDT(Q, B)]), nSo(0))));
        if (dBac(Q) === 1) return xong("chung", [f.p, Q]);
        const q = nhanTu(Q);
        if (!q.nt.length) return xong("chung+", [f.p, Q]);
        dong.push(giaiThichBac2(Q, bien), T(qh(nCong([hang(q.c, gopThua([cayF, ...q.nt.map((y) => nMu(cayDT(y.p, B), y.mu))]))]), nSo(0))));
        return xong("chung2", [f.p, ...q.nt.map((y) => y.p)]);
      }
    }
    if (conBac1) hong("không phải phương trình tích");
    // Kiểu 4: thu về ax² + bx + c = 0 rồi tách hạng tử.
    if (dBac(P) !== 2) hong("bậc cao");
    const p = nguyenHoa(P), t = tachBac2(p, bien) || hong("nghiệm vô tỉ");
    if (hs.some((h) => !laDon(h.n) && !h.day)) dong.push(T(qh(nTong(cacHang(cay.trai).flatMap((h) => hangCuaDT(dCong({}, daThuc(h.n, B), F(h.dau)), B))), nTong(cacHang(cay.phai).flatMap((h) => hangCuaDT(dCong({}, daThuc(h.n, B), F(h.dau)), B))))));
    dong.push(T(qh(cayDT(p, B), nSo(0))), ...t.dong.map(T));
    return xong("tachHang", t.nt);
  }

  /* ---------- Bất phương trình bậc nhất ---------- */
  const LAT = { "<": ">", ">": "<", "\\le": "\\ge", "\\ge": "\\le" };
  function giaiBPT(cay, bien) {
    const B = [bien], k = khuMau(cay, bien), N = dCong(k.L, k.R, F(-1)), dong = [];
    if (k.D.length || dBac(N) > 1 || dBac(k.L) + dBac(k.R) === 0) hong("không phải bậc nhất");
    dong.push(...k.dong, qh(cayDT(k.L, B), cayDT(k.R, B), cay.dau));
    const a = dHe(N, 1), b = am(dHe(N, 0));
    const bac = (p, dau, dk) => hangCuaDT(p, B).filter((h) => coBien(h.n) === dk).map((h) => (dau < 0 ? doi(h) : h));
    dong.push(qh(nTong([...bac(k.L, 1, true), ...bac(k.R, -1, true)].sort((x, y) => (laDon(y.n).k) - (laDon(x.n).k))), nTong([...bac(k.R, 1, false), ...bac(k.L, -1, false)]), cay.dau));
    const goc_ = viet(cay), ds = dong.filter((d, i) => d !== goc_ && d !== dong[i - 1]).map(T);
    const dung_ = (x) => { const s = soSanh(x, b); return { "<": s < 0, ">": s > 0, "\\le": s <= 0, "\\ge": s >= 0 }[cay.dau]; };
    if (!a.n) {
      const dung0 = dung_(O);
      ds.push(`${T(qh(nBien("0" + bien), nSo(b), cay.dau))} (${dung0 ? "luôn đúng" : "vô lí"}).`, dung0 ? `Vậy bất phương trình nghiệm đúng với mọi ${T(bien)}.` : "Vậy bất phương trình vô nghiệm.");
      return { kieu: dung0 ? "bptMoi" : "bptVo", nghiem: [], loai: [], dong: ds };
    }
    const dau = a.n < 0 ? LAT[cay.dau] : cay.dau, r = ch(b, a), kq = T(qh(nBien(bien), nSo(r), dau));
    if (!bang(a, MOT)) ds.push(T(qh(nTong([hang(a, [nBien(bien)])]), nSo(b), cay.dau)));
    ds.push(a.n < 0 ? `${kq} (chia cả hai vế cho số âm ${T(vietF(a))} nên đổi chiều)` : kq, `Vậy bất phương trình có nghiệm là ${kq}.`);
    return { kieu: "bpt", nghiem: [r], loai: [], dong: ds.filter((d, i) => d !== ds[i - 1]) };
  }

  /* ---------- Phương trình bậc hai ---------- */
  const kep = (f) => (f.n < 0 ? `(${vietF(f)})` : vietF(f));
  // (t + s√k)/m đã rút gọn; s = ±
  const vietVoTi = (t, s, k, m) => {
    const g = ucln(ucln(t, s), m) || 1;
    t /= g; s /= g; m /= g;
    const c = `${Math.abs(s) === 1 ? "" : Math.abs(s)}\\sqrt{${k}}`;
    const tu = (t ? String(t) : "") + (s < 0 ? "-" : t ? "+" : "") + c;
    return m === 1 ? tu : t ? `\\dfrac{${tu}}{${m}}` : `${s < 0 ? "-" : ""}\\dfrac{${c}}{${m}}`;
  };
  function giaiBac2(cay, bien, nham) {
    const B = [bien], N = dCong(daThuc(cay.trai, B), daThuc(cay.phai, B), F(-1)), dong = [], goc_ = viet(cay);
    if (dBac(N) !== 2) hong("không phải bậc hai");
    for (const k in N) if (N[k].d !== 1) hong("hệ số không nguyên");
    const phaiKhong = cay.phai.t === "so" && !cay.phai.v.n;
    let delta = 0; // chỉ ghi khi phải khai triển hai vế
    const xong = (kieu, voTi, loi, nghiem) => ({ kieu, voTi, delta, nghiem: nghiem || [], loai: [], dong: gonDong([...dong, loi]) });
    const vo = "Vậy phương trình vô nghiệm.";
    const ket = (x1, x2) => `Vậy phương trình có hai nghiệm phân biệt ${T(`${bien}_1=${x1}`)}; ${T(`${bien}_2=${x2}`)}.`;
    // k(ax + b)² = c
    const hs = [...cacHang(cay.trai), ...cacHang(cay.phai).map(doi)].map(tachHang).filter((o) => o.he.n);
    const vuong = hs.filter((o) => o.tu.length);
    if (vuong.length === 1 && vuong[0].tu.length === 1 && vuong[0].tu[0].t === "mu" && vuong[0].tu[0].m === 2 && vuong[0].tu[0].n.t === "cong") {
      const u = daThuc(vuong[0].tu[0].n, B), cu = vuong[0].tu[0];
      const v = ch(am(hs.filter((o) => !o.tu.length).reduce((s, o) => cg(s, o.he), O)), vuong[0].he);
      if (v.d !== 1) hong("vế phải lẻ");
      dong.push(goc_ === qh(cu, nSo(v)) ? "" : T(qh(cu, nSo(v))));
      if (v.n < 0) { dong.push(`Vì ${T(viet(cu) + "\\ge0")} với mọi ${T(bien)} mà ${T(v.n + "<0")} nên không có giá trị nào của ${T(bien)} thỏa mãn.`); return xong("bpVo", 0, vo); }
      const [s, k] = tachCan(v.n), a = dHe(u, 1).n, b = dHe(u, 0).n;
      if (!v.n) { const r = F(-b, a); dong.push(T(qh(cayDT(u, B), nSo(0)))); return xong("bp0", 0, ketLuan("phương trình", bien, [r]), [r]); }
      const c = vietVoTi(0, s, k, 1);
      if (k === 1) {
        const r = [F(s - b, a), F(-s - b, a)];
        dong.push(`${T(qh(cayDT(u, B), nSo(s)))} hoặc ${T(qh(cayDT(u, B), nSo(-s)))}.`, r.map((x) => T(`${bien}=${vietF(x)}`)).join(" hoặc ") + ".");
        return xong("bpHT", 0, ketLuan("phương trình", bien, r), r);
      }
      dong.push(`${T(`${viet(cayDT(u, B))}=${c}`)} hoặc ${T(`${viet(cayDT(u, B))}=-${c}`)}.`);
      if (a < 0) hong("hệ số âm");
      return xong("bpVT", k, ket(vietVoTi(-b, s, k, a), vietVoTi(-b, -s, k, a)));
    }
    const chuan = phaiKhong && viet(cay.trai) === viet(cayDT(N, B));
    const p = chuan ? N : nguyenHoa(N);
    if (!chuan) {
      const khai = (n) => nTong(cacHang(n).flatMap((h) => hangCuaDT(dCong({}, daThuc(h.n, B), F(h.dau)), B)));
      const d = qh(khai(cay.trai), khai(cay.phai));
      dong.push(d === goc_ ? "" : T(d), T(qh(cayDT(p, B), nSo(0))));
    }
    const [a, b, c] = [2, 1, 0].map((i) => dHe(p, i).n);
    if (nham) {
      const kieu = a + b + c === 0 ? 1 : a - b + c === 0 ? -1 : hong("không nhẩm được");
      dong.push(`Ta có ${T(`a=${a}`)}; ${T(`b=${b}`)}; ${T(`c=${c}`)} và ${T(`a${kieu > 0 ? "+" : "-"}b+c=${a}${kieu > 0 ? "+" : "-"}${kep(F(b))}+${kep(F(c))}=0`)}.`);
      const r = [F(kieu), F(-kieu * -1 * (kieu > 0 ? c : -c), a)];
      if (bang(r[0], r[1])) hong("nghiệm kép");
      return xong("nham" + kieu, 0, `Vậy phương trình có hai nghiệm ${T(`${bien}_1=${kieu}`)}; ${T(`${bien}_2=${kieu > 0 ? "" : "-"}\\dfrac{c}{a}=${vietF(r[1])}`)}.`, r);
    }
    if (!b) {
      const v = F(-c, a), d = T(qh(nMu(nBien(bien), 2), nSo(v)));
      if (!c) { dong.push(d); return xong("b0c0", 0, ketLuan("phương trình", bien, [O]), [O]); }
      dong.push(T(qh(nCong([hang(F(a), luyThua(bien, 2))]), nSo(-c))), d);
      if (v.n < 0) { dong.push(`Vì ${T(`${bien}^2\\ge0`)} với mọi ${T(bien)} nên không có giá trị nào của ${T(bien)} thỏa mãn.`); return xong("b0Vo", 0, vo); }
      if (v.d !== 1) { const [x, y] = [canNguyen(v.n), canNguyen(v.d)]; if (!x || !y) hong("nghiệm lẻ"); const r = [F(x, y), F(-x, y)]; return xong("b0PS", 0, ketLuan("phương trình", bien, r), r); }
      const [s, k] = tachCan(v.n);
      if (k === 1) { const r = [F(s), F(-s)]; dong.push(r.map((x) => T(`${bien}=${vietF(x)}`)).join(" hoặc ") + "."); return xong("b0HT", 0, ketLuan("phương trình", bien, r), r); }
      return xong("b0VT", k, ket(vietVoTi(0, s, k, 1), vietVoTi(0, -s, k, 1)));
    }
    if (!c) {
      const q = dMotBien(F(a), F(b)), g = ucln(a, b) * Math.sign(a), q1 = dCong({}, q, F(1, g));
      dong.push(T(qh(nCong([hang(F(g), [nBien(bien), cayDT(q1, B)])]), nSo(0))));
      const n = tungNhanTu([dMotBien(MOT, O), q1], bien);
      dong.push(...n.dong);
      return xong("c0", 0, ketLuan("phương trình", bien, n.nghiem), n.nghiem);
    }
    const chan = b % 2 === 0, b1 = chan ? b / 2 : b, D = chan ? b1 * b1 - a * c : b * b - 4 * a * c, ten = chan ? "\\Delta'" : "\\Delta";
    dong.push(`Ta có ${T(`${ten}=${kep(F(b1))}^2-${chan ? "" : "4\\cdot "}${kep(F(a))}\\cdot ${kep(F(c))}=${D}${D > 0 ? ">0" : D < 0 ? "<0" : ""}`.replace(/\\cdot (?=\()/g, "\\cdot"))}.`);
    if (!chuan) delta = Math.abs(b * b - 4 * a * c);
    if (D < 0) return xong("deltaVo", 0, vo);
    const m = chan ? a : 2 * a;
    if (!D) { const r = F(-b1, m); return xong("deltaKep", 0, `Vậy phương trình có nghiệm kép ${T(`${bien}_1=${bien}_2=${vietF(r)}`)}.`, [r]); }
    const [s, k] = tachCan(D);
    if (k === 1) {
      const r = [F(-b1 + s, m), F(-b1 - s, m)];
      const cach = (d, x) => T(`${bien}_${d > 0 ? 1 : 2}=${m === 1 ? `${-b1}${d > 0 ? "+" : "-"}${s}` : `\\dfrac{${-b1}${d > 0 ? "+" : "-"}${s}}{${m}}`}=${vietF(x)}`);
      dong.push(`${T(`\\sqrt{${ten}}=${s}`)} nên ${cach(1, r[0])}; ${cach(-1, r[1])}.`);
      return xong("deltaHT", 0, ket(vietF(r[0]), vietF(r[1])), r);
    }
    if (m < 0) hong("mẫu âm");
    return xong("deltaVT", k, ket(vietVoTi(-b1, s, k, m), vietVoTi(-b1, -s, k, m)));
  }

  /* ---------- Tính chính xác trên cây (lớp kiểm tra) ---------- */
  function tinh(n, env) {
    if (n.t === "so") return so_(n.v);
    if (n.t === "bien") return env[n.ten] || hong("biến lạ");
    if (n.t === "cong") return n.ds.reduce((r, h) => cgC(r, tinh(h.n, env), h.dau), {});
    if (n.t === "nhan") return n.ds.reduce((r, x) => nhC(r, tinh(x, env)), { 1: MOT });
    if (n.t === "mu") { const x = tinh(n.n, env); let r = { 1: MOT }; for (let i = 0; i < n.m; i++) r = nhC(r, x); return r; }
    if (n.t === "phan") { const m = tinh(n.mau, env); return Object.keys(m).length ? nhC(tinh(n.tu, env), daoC(m)) : hong("mẫu bằng 0"); }
    if (n.t === "can") return canC(tinh(n.n, env));
    const x = tinh(n.n, env);
    return giaTriGan(x) < 0 ? cgC({}, x, -1) : x;
  }
  const cacMau = (n, ra = []) => {
    if (n.t === "phan") ra.push(n.mau);
    for (const y of [n.n, n.tu, n.mau, n.trai, n.phai, ...(n.ds || []).map((z) => (z.dau ? z.n : z))]) if (y) cacMau(y, ra);
    return ra;
  };
  const docKetLuan = (dong, bien) => {
    const s = dong[dong.length - 1];
    if (/vô nghiệm/.test(s)) return [];
    return [...s.matchAll(/\$([^$]*)\$/g)].map((m) => {
      const v = m[1].split("=");
      if (!v[0].startsWith(bien) || v.length < 2) hong("kết luận lạ");
      return tinh(docCay(v[v.length - 1]), {});
    });
  };
  function kiemPT(chuoi, dong, bien) {
    const cay = docCay(chuoi), kq = docKetLuan(dong, bien), B = [bien];
    for (const r of kq) if (!bangC(tinh(cay.trai, { [bien]: r }), tinh(cay.phai, { [bien]: r }))) hong("nghiệm sai");
    // Không sót nghiệm: chia hết các nghiệm đã nêu và các điểm làm mẫu bằng 0 thì phần còn lại phải vô nghiệm.
    let [P] = huuTi({ t: "cong", ds: [{ dau: 1, n: cay.trai }, { dau: -1, n: cay.phai }] }, B);
    if (dKhong(P)) hong("đồng nhất");
    const bo = kq.map(laSo).filter(Boolean);
    for (const m of cacMau(cay)) bo.push(...nghiemHT(daThuc(m, B)));
    for (const r of bo) while (!dThay(P, r).n) P = dChia(P, dMotBien(MOT, am(r)));
    const voTi = kq.filter((r) => !laSo(r));
    const [a, b, c] = [2, 1, 0].map((i) => dHe(P, i)), bac = dBac(P), D = bac === 2 ? tr(nh(b, b), nh(F(4), nh(a, c))) : null;
    if (voTi.length ? !(voTi.length === 2 && bac === 2 && !bangC(voTi[0], voTi[1])) : !(bac === 0 || (bac === 2 && D.n < 0))) hong("sót nghiệm");
    return true;
  }
  function kiemBPT(chuoi, dong, bien) {
    const cay = docCay(chuoi), cuoi = dong[dong.length - 1];
    const dung_ = (x) => { const v = laSo(cgC(tinh(cay.trai, { [bien]: so_(x) }), tinh(cay.phai, { [bien]: so_(x) }), -1)).n; return { "<": v < 0, ">": v > 0, "\\le": v <= 0, "\\ge": v >= 0 }[cay.dau]; };
    if (/vô nghiệm|với mọi/.test(cuoi)) { const y = /với mọi/.test(cuoi); if ([-50, -7, -1, 0, 1, 3, 60].some((x) => dung_(F(x)) !== y)) hong("sai"); return true; }
    const kq = docCay(cuoi.match(/\$([^$]*)\$/)[1]), r = laSo(tinh(kq.phai, {}));
    for (const d of [F(-20), F(-1), F(-1, 7), O, F(1, 7), MOT, F(20)]) {
      const s = Math.sign(d.n), y = { "<": s < 0, ">": s > 0, "\\le": s <= 0, "\\ge": s >= 0 }[kq.dau];
      if (dung_(cg(r, d)) !== y) hong("sai tập nghiệm");
    }
    return true;
  }

  /* ---------- Sinh câu một ẩn ---------- */
  const nguyen = (ds) => ds.every((r) => r.d === 1);
  const lonNhat = (ds, f) => Math.max(0, ...ds.map(f));
  function giongKieu(g0, g) {
    if (g.kieu !== g0.kieu || g.nghiem.length !== g0.nghiem.length || g.loai.length !== g0.loai.length) return false;
    if (nguyen(g0.nghiem) ? !nguyen(g.nghiem) : lonNhat(g.nghiem, (r) => r.d) > Math.max(5, lonNhat(g0.nghiem, (r) => r.d))) return false;
    if (lonNhat(g.nghiem, (r) => Math.abs(r.n)) > Math.max(12, Math.min(50, lonNhat(g0.nghiem, (r) => Math.abs(r.n))))) return false;
    if (g.nghiem.some((r) => !r.n) && !g0.nghiem.some((r) => !r.n)) return false; // tránh đáp số 0 khi câu gốc không có
    if (g.delta > Math.max(100, 3 * g0.delta)) return false;
    return !g0.voTi || g.voTi <= Math.max(g0.voTi, 41);
  }
  const giuTi = (g) => !["tich", "bp", "bpVo", "bpVT", "bp0", "b0Vo", "b0VT", "b0c0", "b0PS", "c0", "deltaVo", "deltaVT", "deltaKep"].includes(g.kieu);
  const LUOT = 1500;
  const HAI_NGOAC = /(\([^()]*\))\1/; // (x+2)(x+2)
  // cay: phương trình gốc; giai: hàm giải. Trả về chuỗi đề mới và các dòng lời giải đã kiểm tra.
  function sinhMotAn(cay, bien, giai, rng, luot) {
    const g0 = giai(cay), B = [bien], K = khe(cay), goc_ = viet(cay), xau = demXau(cay, B);
    const lon = Math.max(20, 2 * lonNhat(K.gt, (v) => Math.abs(v.n)));
    const laTT = K.la.map((ds, id) => {
      if (!ds || new Set(ds.map((i) => K.tt[i].k)).size < ds.length) return null;
      const f = thu(() => nhanTu(daThucLa(K, K.gt, id)));
      return f && { id, f, mau: K.tt[ds[0]].mau };
    }).filter(Boolean);
    const cuaMau = laTT.filter((x) => x.mau).flatMap((x) => x.f.nt.map((y) => y.r));
    const demR = (r) => laTT.filter((x) => x.f.nt.some((y) => bang(y.r, r))).length;
    const coR = (x, dk) => x.f.nt.some((y) => dk(y.r));
    const lien = /^pt/.test(g0.kieu) ? laTT.filter((x) => x.mau || coR(x, (r) => cuaMau.some((c) => bang(c, r))))
      : g0.kieu === "tich" ? laTT : /^chung/.test(g0.kieu) ? laTT.filter((x) => coR(x, (r) => demR(r) > 1) || x.f.du) : laTT.filter((x) => g0.kieu !== "deltaKep" && x.f.nt.some((y) => y.mu > 1)); // bình phương đủ vẫn phải là bình phương đủ
    const lienTap = new Set(lien.map((x) => x.id));
    const noiDungLa = K.la.map((ds, id) => (ds && !lienTap.has(id) ? Math.abs(nhanTu2(K, K.gt, id)) : 0));
    const f = (c, r) => laSo(cgC(tinh(c.trai, { [bien]: so_(r) }), tinh(c.phai, { [bien]: so_(r) }), -1));
    for (let lan = 0; lan < luot; lan++) {
      const kq = thu(() => {
        const { gt, boc } = doiSo(K, lien, rng);
        if (g0.kieu === "deltaKep") { // k(px + q)²
          if (K.tt.map((o) => o.k).join() !== "2,1,0") hong("dạng lạ");
          const p = rd(rng, 1, 4), q = rd(rng, 1, 7) * dauNgau(rng), k = rng() < 0.75 ? 1 : rd(rng, 2, 3);
          [k * p * p, 2 * k * p * q, k * q * q].forEach((v, i) => { gt[i] = F(v); });
        }
        if (giuTi(g0) && rng() < 0.92) {
          let oT = K.tt.map((o, i) => i).filter((i) => !boc.has(i) && !K.tt[i].mau && !K.tt[i].k && !K.tt[i].he && !K.tt[i].trong);
          if (!oT.length) oT = K.tt.map((o, i) => i).filter((i) => !boc.has(i) && !K.tt[i].mau && !K.tt[i].k && K.tt[i].he && !K.tt[i].trong);
          if (oT.length) {
            const i = chon(rng, oT), dat = (v) => dung(cay, gt.map((x, j) => (j === i ? F(v) : x)), true);
            const c0 = dat(0), c1 = dat(1);
            const cuc = cacMau(c0).flatMap((m) => nghiemHT(daThuc(m, B)));
            let v0, v1;
            if (cuc.length && g0.loai.length && (!g0.nghiem.length || rng() < 0.5)) {
              const r = chon(rng, cuc), D = mauChung(c1, bien).D.reduce((p, x) => { for (let j = 0; j < x.mu; j++) p = dNhan(p, x.p); return p; }, { 0: MOT });
              [v0, v1] = [c0, c1].map((c) => { const [t, m] = huuTi({ t: "cong", ds: [{ dau: 1, n: c.trai }, { dau: -1, n: c.phai }] }, B); return dThay(dChia(dNhan(t, D), m), r); });
            } else {
              const m = lonNhat(g0.nghiem, (r) => r.d) || 1, tam = Math.max(9, lonNhat(g0.nghiem, (r) => Math.abs(r.n)));
              const r = F(rd(rng, -tam, tam), nguyen(g0.nghiem) ? 1 : rd(rng, 1, m));
              if (cuc.some((c) => bang(c, r))) hong("trùng cực");
              [v0, v1] = [f(c0, r), f(c1, r)];
            }
            const v = ch(am(v0), tr(v1, v0)), o = K.tt[i];
            const m10 = 10 ** o.tp;
            if (!v.n || m10 % v.d || Math.abs(v.n / v.d) > lon || (phaiGiuDau(o) && v.n < 0 !== K.gt[i].n < 0)) hong("số xấu");
            if (o.he && Math.abs(v.n) === v.d) hong("hệ số 1");
            gt[i] = v;
          }
        }
        if (!lien.length && K.la.some((ds, id) => ds && noiDungLa[id] && Math.abs(nhanTu2(K, gt, id)) > noiDungLa[id])) hong("chưa rút gọn");
        const moi = dung(cay, gt), chuoi = viet(moi);
        if (chuoi === goc_ || demXau(moi, B) > xau || (HAI_NGOAC.test(chuoi) && !HAI_NGOAC.test(goc_))) hong("xấu");
        const g = giai(moi);
        if (!giongKieu(g0, g)) hong("khác kiểu");
        if (moi.dau === "=") kiemPT(chuoi, g.dong, bien); else kiemBPT(chuoi, g.dong, bien);
        return { chuoi, dong: g.dong };
      });
      if (kq) return kq;
    }
    return hong("hết lượt");
  }
  // Ước chung của các hệ số trong một lá có nhiều hạng tử.
  function nhanTu2(K, gt, id) {
    const ds = K.la[id];
    return ds.length < 2 || ds.some((i) => gt[i].d !== 1) ? 1 : ds.reduce((g, i) => ucln(g, gt[i].n), 0);
  }

  /* ---------- Lời văn ---------- */
  const TU_BIET = new Set(("giải các mỗi hệ phương trình bất và sau đây bằng cách đưa về tích pháp thế cộng đại số chứa ẩn ở mẫu tìm biết thực hiện " +
    "vô tỉ công thức nghiệm sử dụng để bậc hai nhẩm của x yêu cầu").split(" "));
  // Tách văn bản thành lời và công thức; đúng một công thức cần đổi, lời chỉ gồm các từ của một đề "Giải ...".
  function motCongThuc(vb) {
    const ds = vb.split("$");
    if (ds.length % 2 === 0) hong("lẻ dấu $");
    const o = ds.map((_, i) => i).filter((i) => i % 2 && !/^[a-z]$/.test(ds[i].trim()));
    if (o.length !== 1) hong("không đúng một công thức");
    return { ct: ds[o[0]], loi: loiSach(ds.filter((_, i) => i % 2 === 0).join(" ")), ghep: (s) => ds.map((x, i) => (i === o[0] ? s : x)).join("$") };
  }
  const loiSach = (s) => {
    const t = s.toLowerCase().replace(/[.,:;()\n]/g, " ").split(/\s+/).filter(Boolean);
    return t.every((x) => TU_BIET.has(x)) ? t.join(" ") : hong("lời văn lạ: " + t.find((x) => !TU_BIET.has(x)));
  };

  // Chọn cách giải theo hình thức phương trình; ném Hong khi không nhận ra.
  function chonGiai(cay, dang, loi) {
    const ten = [...tenBien(cay)];
    if (cay.t !== "qh" || ten.length !== 1) hong("không phải một ẩn");
    const bien = ten[0], nham = /nhẩm/.test(loi);
    if (/^[md]$/.test(bien)) hong("tham số");
    if (cay.dau !== "=") return /bất phương trình/.test(loi) ? [bien, (c) => giaiBPT(c, bien)] : hong("lời lạ");
    if (!/phương trình/.test(loi)) hong("lời lạ");
    const coMau = cacMau(cay).some(coBien);
    if (coMau) return [bien, (c) => giaiPT(c, bien)];
    const bac = dBac(dCong(daThuc(cay.trai, [bien]), daThuc(cay.phai, [bien]), F(-1)));
    if (bac === 1) return [bien, (c) => (dang === "phuong_trinh.tich" ? giaiTich : giaiPT)(c, bien)];
    if (nham) return [bien, (c) => giaiBac2(c, bien, true)];
    if (dang === "phuong_trinh.bac_hai") return [bien, (c) => giaiBac2(c, bien)];
    return [bien, (c) => giaiTich(c, bien)];
  }
  function cauMotAn(vb, chung, dang) {
    const m = motCongThuc(vb), loi = (chung ? loiSach(boCongThuc(chung)) + " " : "") + m.loi;
    const cay = docCay(m.ct), [bien, giai] = chonGiai(cay, dang, loi);
    giai(cay);
    return (rng, luot) => { const k = sinhMotAn(cay, bien, giai, rng, luot); return { vb: m.ghep(k.chuoi), dong: k.dong }; };
  }
  const boCongThuc = (s) => (/\$(?![a-z]\$)/.test(s.replace(/\$([a-z])\$/g, "")) ? hong("đề chung có công thức") : s.replace(/\$/g, " "));

  /* ---------- Hệ hai phương trình ---------- */
  const cases = (ds) => `\\begin{cases}${ds.join(ds.some((x) => /\\dfrac/.test(x)) ? "\\\\[2mm]" : "\\\\")}\\end{cases}`;
  const THU = ["thứ nhất", "thứ hai"];
  // p là đa thức bậc nhất hai ẩn "vế trái − vế phải" → ax + by = c
  const chuoiPT = (p, B) => qh(nTong(hangCuaDT(dCong(p, dSo(dHe(p, 0)), F(-1)), B)), nSo(am(dHe(p, 0))));
  const laBac1 = (p) => Object.keys(p).every((k) => ["10", "1", "0"].includes(k));
  function nguyenHai(p) { // hệ số nguyên, nguyên tố cùng nhau, hệ số đầu dương
    let m = 1, g = 0;
    for (const k in p) m = bcnn(m, p[k].d);
    for (const k in p) g = ucln(g, (p[k].n * m) / p[k].d);
    const q = dCong({}, p, F(m, g));
    return (dHe(q, 1).n || dHe(q, 0, 1).n) < 0 ? dCong({}, q, F(-1)) : q;
  }
  // Giải hệ bậc nhất chuẩn; trả về các dòng và nghiệm.
  function heChuan(ps, B, the) {
    const he = (i, j) => (j ? dHe(ps[i], 0, 1) : dHe(ps[i], 1)).n, dong = [];
    const D = he(0, 0) * he(1, 1) - he(1, 0) * he(0, 1);
    if (!D || ![0, 1].every((i) => he(i, 0) && he(i, 1))) hong("hệ suy biến");
    const s = ps.map((p) => chuoiPT(p, B)), gia = [];
    const nBac1 = (p) => nTong(hangCuaDT(p, B));
    if (the) {
      const ung = [[0, 1], [0, 0], [1, 1], [1, 0]].filter(([i, j]) => Math.abs(he(i, j)) === 1);
      if (!ung.length) hong("không thế được");
      const [i, j] = ung[0], k = 1 - i, khoa = j ? 1 : 10;
      const bt = dCong({}, dCong(ps[i], { [khoa]: F(he(i, j)) }, F(-1)), F(-he(i, j))); // ẩn j theo ẩn kia
      dong.push(`Từ phương trình ${THU[i]} ta có ${T(qh(nBien(B[j]), nBac1(bt)))}.`);
      const h = [0, 1].map((t) => hang(F(he(k, t)), [t === j ? cayDT(bt, B) : nBien(B[t])]));
      const sau = dCong(dCong(ps[k], { [khoa]: F(he(k, j)) }, F(-1)), bt, F(he(k, j))), l = 1 - j;
      dong.push(`Thế vào phương trình ${THU[k]}, ta được ${T(qh(nTong(h), nSo(am(dHe(ps[k], 0)))))}, hay ${T(chuoiPT(sau, B))}.`);
      const a = l ? dHe(sau, 0, 1) : dHe(sau, 1);
      gia[l] = ch(am(dHe(sau, 0)), a);
      dong.push(`Suy ra ${T(`${B[l]}=${vietF(gia[l])}`)}.`);
      const hb = l ? dHe(bt, 0, 1) : dHe(bt, 1);
      gia[j] = cg(nh(hb, gia[l]), dHe(bt, 0));
      dong.push(`Khi đó ${T(`${B[j]}=${viet(nTong([thaySo(hb, gia[l]), hang(dHe(bt, 0))]))}=${vietF(gia[j])}`)}.`.replace(/=([^=$]+)=\1\$/, "=$1$"));
      return { dong, gia };
    }
    const boi = [0, 1].map((j) => { const m = bcnn(Math.abs(he(0, j)), Math.abs(he(1, j))); return [m / Math.abs(he(0, j)), m / Math.abs(he(1, j))]; });
    const phi = (b) => b[0] * b[1] + (b[0] > 1) + (b[1] > 1);
    const j = phi(boi[1]) <= phi(boi[0]) ? 1 : 0, l = 1 - j, [k0, k1] = boi[j]; // khử ẩn j
    const qs = [dCong({}, ps[0], F(k0)), dCong({}, ps[1], F(k1))];
    const nhanV = [k0, k1].map((k, i) => (k > 1 ? `phương trình ${THU[i]} với ${T(k)}` : "")).filter(Boolean);
    if (nhanV.length) dong.push(`Nhân hai vế của ${nhanV.join(", hai vế của ")}, ta được ${T(cases(qs.map((q) => chuoiPT(q, B))))}`);
    const cungDau = he(0, j) * he(1, j) > 0, r0 = dCong(qs[0], qs[1], F(cungDau ? -1 : 1));
    const a = l ? dHe(r0, 0, 1) : dHe(r0, 1);
    gia[l] = ch(am(dHe(r0, 0)), a);
    const kq = T(`${B[l]}=${vietF(gia[l])}`), ts = T(chuoiPT(r0, B));
    dong.push(`${cungDau ? "Trừ" : "Cộng"} từng vế hai phương trình của hệ, ta được ${ts}${ts === kq ? "" : `, suy ra ${kq}`}.`);
    const i = Math.abs(he(0, j)) <= Math.abs(he(1, j)) ? 0 : 1;
    gia[j] = ch(tr(am(dHe(ps[i], 0)), nh(F(he(i, l)), gia[l])), F(he(i, j)));
    const vt = [0, 1].map((t) => (t === l ? thaySo(F(he(i, l)), gia[l]) : hang(F(he(i, j)), [nBien(B[j])])));
    dong.push(`Thay ${T(`${B[l]}=${vietF(gia[l])}`)} vào phương trình ${T(s[i])}, ta được ${[...new Set([T(qh(nTong(vt), nSo(am(dHe(ps[i], 0))))), T(`${B[j]}=${vietF(gia[j])}`)])].join(", suy ra ")}.`);
    return { dong, gia };
  }
  // hệ số × giá trị, viết thành tích: 3·(−2); hệ số ±1 thì chỉ viết giá trị.
  const thaySo = (he, v) => {
    const a = td(he), dau = he.n < 0 ? -1 : 1;
    return bang(a, MOT) ? (v.n < 0 ? { dau: -dau, n: nSo(am(v)) } : { dau, n: nSo(v) }) : { dau, n: nNhan([nSo(a), v.n < 0 ? nCong([{ dau: -1, n: nSo(am(v)) }]) : nSo(v)]) };
  };
  // Các ẩn phụ dạng 1/L hoặc √L (L bậc nhất) hoặc L; mỗi phương trình thành aU + bV = c.
  function anPhu(cays, B) {
    const khoa = [], ps = cays.map((c) => {
      let p = {};
      for (const h of [...cacHang(c.trai), ...cacHang(c.phai).map(doi)]) {
        const o = tachHang(h);
        if (!o.tu.length && !o.mau.length) { p = dCong(p, dSo(o.he)); continue; }
        const [kieu, L] = !o.tu.length && o.mau.length === 1 ? ["dao", o.mau[0]] : !o.mau.length && o.tu.length === 1 ? (o.tu[0].t === "can" ? ["can", o.tu[0].n] : ["", o.tu[0]]) : hong("ẩn phụ lạ");
        const q = laDaThuc(L, B);
        if (!q || !laBac1(q) || dHang(q)) hong("ẩn phụ lạ");
        const s = kieu + viet(L);
        let i = khoa.findIndex((x) => x.s === s);
        if (i < 0) i = khoa.push({ s, kieu, L, p: q }) - 1;
        if (i > 1) hong("nhiều hơn hai ẩn phụ");
        p = dCong(p, { [i ? 1 : 10]: o.he });
      }
      return p;
    });
    if (khoa.length !== 2) hong("thiếu ẩn phụ");
    return { khoa, ps };
  }
  function giaiHe(cays, B, the) {
    const Ns = cays.map((c) => { const a = laDaThuc(c.trai, B), b = laDaThuc(c.phai, B); return a && b && dCong(a, b, F(-1)); });
    const dong = [], nho_ = (g) => ({ nghiem: g, dong });
    const ket = (g) => dong.push(`Vậy hệ phương trình có nghiệm ${T(`(${B.join(";")})=${ngoac(g.map(vietF).join(";"))}`)}.`);
    if (Ns.every(Boolean)) {
      if (!Ns.every(laBac1)) hong("hệ không bậc nhất");
      const goc_ = cays.map(viet), ps = Ns.map((p, i) => (goc_[i] === chuoiPT(p, B) && Object.values(p).every((v) => v.d === 1) ? p : nguyenHai(p)));
      const chuan = ps.map((p) => chuoiPT(p, B));
      if (chuan.join() !== goc_.join()) {
        const m = Ns.map((p, i) => [cays[i].trai, cays[i].phai].flatMap(cacHang).reduce((a, h) => Object.values(daThuc(h.n, B)).reduce((x, v) => bcnn(x, v.d), a), 1));
        const khai = cays.map((c, i) => (chuan[i] === goc_[i] ? chuan[i] : qh(...[c.trai, c.phai].map((v) => nTong(cacHang(v).flatMap((h) => hangCuaDT(dCong({}, daThuc(h.n, B), F(h.dau * m[i])), B)))))));
        const khu = m.map((x, i) => (x > 1 ? `phương trình ${THU[i]} với ${T(x)}` : "")).filter(Boolean);
        const buoc = [...(khai.join() !== goc_.join() ? [khai] : []), ...(khai.join() !== chuan.join() ? [chuan] : [])];
        buoc.forEach((x, i) => dong.push(`${i ? "Thu gọn, ta được" : khu.length ? `Nhân hai vế của ${khu.join(", hai vế của ")}, ta được` : "Biến đổi hệ đã cho thành"} ${T(cases(x))}`));
      }
      const k = heChuan(ps, B, the);
      dong.push(...k.dong);
      ket(k.gia);
      return { ...nho_(k.gia), kieu: "he" };
    }
    if (the || B.join() !== "x,y") hong("hệ lạ");
    const { khoa, ps } = anPhu(cays, B), P = ["u", "v"];
    const uoc = (x) => ({ dao: `\\dfrac{1}{${viet(x.L)}}`, can: `\\sqrt{${viet(x.L)}}`, "": viet(x.L) })[x.kieu];
    const dk = khoa.filter((x) => x.kieu).map((x) => {
      const a = dHe(x.p, 1), b = dHe(x.p, 0, 1), dau = x.kieu === "can" ? "\\ge" : "\\ne";
      if (a.n && b.n) return T(`${viet(cayDT(x.p, B))}${dau} 0`);
      const he = a.n ? a : b;
      return T(`${a.n ? "x" : "y"}${he.n < 0 && dau === "\\ge" ? "\\le" : dau} ${vietF(ch(am(dHe(x.p, 0)), he))}`);
    });
    dong.push(`ĐKXĐ: ${dk.join("; ")}.`);
    const qs = ps.map((p) => (Object.values(p).every((v) => v.d === 1) ? p : nguyenHai(p)));
    const khongAm = khoa.map((x, i) => (x.kieu === "can" ? T(`${P[i]}\\ge 0`) : "")).filter(Boolean);
    dong.push(`Đặt ${khoa.map((x, i) => T(`${P[i]}=${uoc(x)}`)).join("; ")}${khongAm.length ? ` (${khongAm.join("; ")})` : ""}, hệ đã cho trở thành ${T(cases(ps.map((p) => chuoiPT(p, P))))}`);
    if (qs.some((q, i) => q !== ps[i])) dong.push(`Thu gọn, ta được ${T(cases(qs.map((p) => chuoiPT(p, P))))}`);
    const k = heChuan(qs, P, false);
    dong.push(...k.dong);
    const L = khoa.map((x, i) => {
      const g = k.gia[i];
      if ((x.kieu === "dao" && !g.n) || (x.kieu === "can" && g.n < 0)) hong("ẩn phụ loại");
      return x.kieu === "dao" ? ch(MOT, g) : x.kieu === "can" ? nh(g, g) : g;
    });
    const rieng = khoa.every((x) => !dHe(x.p, 1).n !== !dHe(x.p, 0, 1).n);
    const buoc = khoa.map((x, i) => `${T(`${P[i]}=${vietF(k.gia[i])}`)}, ta có ${T(`${uoc(x)}=${vietF(k.gia[i])}`)}${x.kieu && !laDon(x.L) ? `, suy ra ${T(`${viet(x.L)}=${vietF(L[i])}`)}` : ""}`);
    let gia = [];
    if (rieng) {
      khoa.forEach((x, i) => {
        const t = dHe(x.p, 1).n ? 0 : 1, he = t ? dHe(x.p, 0, 1) : dHe(x.p, 1);
        if (gia[t]) hong("trùng ẩn");
        gia[t] = ch(tr(L[i], dHe(x.p, 0)), he);
        const kl = T(`${B[t]}=${vietF(gia[t])}`);
        dong.push(`Với ${buoc[i]}${buoc[i].endsWith(kl) ? "" : `, do đó ${kl}`}${x.kieu ? " (thỏa mãn)" : ""}.`);
      });
    } else {
      const q = khoa.map((x, i) => dCong(x.p, dSo(L[i]), F(-1)));
      khoa.forEach((x, i) => dong.push(`Với ${buoc[i]}.`));
      if (q.some((p) => !dHe(p, 1).n || !dHe(p, 0, 1).n)) { // một ẩn phụ chỉ chứa một ẩn: tính ẩn đó trước
        const i = q.findIndex((p) => !dHe(p, 1).n || !dHe(p, 0, 1).n), t = dHe(q[i], 1).n ? 0 : 1, o = q[1 - i];
        const hs = (p, j) => (j ? dHe(p, 0, 1) : dHe(p, 1));
        gia[t] = ch(am(dHe(q[i], 0)), hs(q[i], t));
        gia[1 - t] = ch(am(cg(dHe(o, 0), nh(hs(o, t), gia[t]))), hs(o, 1 - t));
        dong.push(`Suy ra ${T(`${B[t]}=${vietF(gia[t])}`)}; thay vào ${T(chuoiPT(o, B))} được ${T(`${B[1 - t]}=${vietF(gia[1 - t])}`)} (thỏa mãn).`);
      } else {
        dong.push(`Khi đó ${T(cases(q.map((p) => chuoiPT(p, B))))}`);
        // Vế phải có thể là phân số; cộng trừ thẳng trên hệ vừa viết, không khử mẫu ngầm.
        if (q.some((p) => dHe(p, 1).d > 1 || dHe(p, 0, 1).d > 1)) hong("hệ số lẻ");
        const h = heChuan(q, B, false);
        gia = h.gia;
        dong.push(...h.dong);
      }
    }
    ket(gia);
    return { ...nho_(gia), kieu: "phu" + khoa.map((x) => x.kieu).join(), phu: k.gia };
  }
  const envHe = (B, g) => Object.fromEntries(B.map((b, i) => [b, so_(g[i])]));
  const docHe = (ct) => {
    const m = ct.trim().match(/^\\begin\{cases\}([\s\S]*)\\end\{cases\}$/) || hong("không phải hệ");
    const tach_ = m[1].split(/(\\\\(?:\[[^\]]*\])?)/);
    if (tach_.length !== 3) hong("không phải hệ hai phương trình");
    return { cays: [docCay(tach_[0]), docCay(tach_[2])], ngan: tach_[1] };
  };
  const vietHe = (cays, ngan) => `\\begin{cases}${viet(cays[0])}${ngan}${viet(cays[1])}\\end{cases}`;
  function kiemHe(chuoi, dong, B) {
    const { cays } = docHe(chuoi);
    const m = dong[dong.length - 1].match(/=(?:\\left)?\((.*?)(?:\\right)?\)\$\.$/) || hong("kết luận lạ");
    const g = m[1].split(";").map((x) => laSo(tinh(docCay(x), {}))), env = envHe(B, g);
    for (const c of cays) if (!bangC(tinh(c.trai, env), tinh(c.phai, env))) hong("nghiệm sai");
    // Nghiệm duy nhất: định thức khác 0, với hệ có ẩn phụ thì cả hệ theo ẩn phụ lẫn hệ trở về ẩn cũ.
    const det = ([p, q]) => tr(nh(dHe(p, 1), dHe(q, 0, 1)), nh(dHe(q, 1), dHe(p, 0, 1))).n || hong("không duy nhất");
    if (cays.every((c) => laDaThuc(c.trai, B) && laDaThuc(c.phai, B))) det(cays.map((c) => dCong(daThuc(c.trai, B), daThuc(c.phai, B), F(-1))));
    else { const a = anPhu(cays, B); det(a.ps); det(a.khoa.map((x) => x.p)); }
    return true;
  }
  function sinhHe({ cays, ngan }, B, the, rng, luot) {
    const g0 = giaiHe(cays, B, the), Ks = cays.map(khe), goc_ = vietHe(cays, ngan);
    const xau = cays.reduce((s, c) => s + demXau(c, B), 0);
    const lon = Math.max(30, 2 * lonNhat(Ks.flatMap((K) => K.gt), (v) => Math.abs(v.n)));
    const kyLa = (K, gt, ds) => ds.map((i) => `${K.tt[i].b}${K.tt[i].k}:${vietF(gt[i])}`).join();
    const tam = Math.max(6, lonNhat(g0.nghiem, (r) => Math.abs(r.n))), mauMax = lonNhat(g0.nghiem, (r) => r.d);
    for (let lan = 0; lan < luot; lan++) {
      const kq = thu(() => {
        const chung = new Map(); // các lá giống hệt nhau (x+2y, x−1, ...) phải đổi giống nhau
        const khoaO = [];
        const gts = Ks.map((K, e) => {
          const { gt } = doiSo(K, [], rng);
          for (const ds of K.la) if (ds && (ds.length > 1 || K.tt[ds[0]].mau || K.tt[ds[0]].trong)) {
            const s = kyLa(K, K.gt, ds), lap = chung.get(s);
            if (lap) ds.forEach((i, j) => { gt[i] = lap[j]; khoaO.push(e + "," + i); });
            else chung.set(s, ds.map((i) => gt[i]));
          }
          return gt;
        });
        // Lá đã dùng chung ở hai chỗ thì không được sửa riêng khi bù số.
        Ks.forEach((K, e) => K.la.forEach((ds) => { if (ds && (ds.length > 1 || K.tt[ds[0]].mau || K.tt[ds[0]].trong)) { const s = kyLa(K, K.gt, ds); if (Ks.some((K2, e2) => K2.la.some((d2) => d2 && !(e2 === e && d2 === ds) && kyLa(K2, K2.gt, d2) === s))) ds.forEach((i) => khoaO.push(e + "," + i)); } }));
        const t = rd(rng, 2, tam);
        let g = [0, 1].map(() => F(rd(rng, -t, t), nguyen(g0.nghiem) || rng() < 0.8 ? 1 : rd(rng, 1, mauMax)));
        if (g0.phu) { // chọn giá trị ẩn phụ đẹp trước rồi suy ra x, y
          const [p, q] = anPhu(cays.map((c, e) => dung(c, gts[e])), B).khoa.map((x) => {
            const l = x.kieu === "can" ? F(rd(rng, 1, 5) ** 2) : F(dauNgau(rng) * chon(rng, x.kieu ? [1, 1, 1, 2, 3] : [1, 2, 3, 4, 5]));
            return dCong(x.p, dSo(x.kieu === "dao" && !nguyen(g0.nghiem) && rng() < 0.5 ? ch(MOT, l) : l), F(-1));
          });
          const [a, b, c, d, m, n] = [dHe(p, 1), dHe(p, 0, 1), dHe(q, 1), dHe(q, 0, 1), am(dHe(p, 0)), am(dHe(q, 0))], D = tr(nh(a, d), nh(b, c));
          g = [ch(tr(nh(m, d), nh(b, n)), D), ch(tr(nh(a, n), nh(m, c)), D)];
        }
        const env = envHe(B, g);
        const moi = cays.map((c, e) => {
          const K = Ks[e], gt = gts[e], tot = (i) => !K.tt[i].mau && !K.tt[i].trong && !khoaO.includes(e + "," + i);
          let oT = gt.map((_, i) => i).filter((i) => tot(i) && !K.tt[i].k && !K.tt[i].he);
          if (!oT.length) oT = gt.map((_, i) => i).filter(tot);
          const i = chon(rng, oT.length ? oT : hong("không có ô bù"));
          const f = (v) => { const d = dung(c, gt.map((x, j) => (j === i ? F(v) : x)), true); return laSo(cgC(tinh(d.trai, env), tinh(d.phai, env), -1)) || hong("căn lẻ"); };
          const v0 = f(0), v = ch(am(v0), tr(f(1), v0)), o = K.tt[i], v1 = K.gt[i];
          if (!v.n || (10 ** o.tp * v1.d) % v.d || Math.abs(v.n / v.d) > lon || (phaiGiuDau(o) && v.n < 0 !== v1.n < 0) || ((o.he || o.k) && Math.abs(v.n) === v.d && Math.abs(v1.n) !== v1.d)) hong("số xấu");
          gt[i] = v;
          if (K.la.some((ds, id) => ds && Math.abs(nhanTu2(K, gt, id)) > Math.abs(nhanTu2(K, K.gt, id)))) hong("chưa rút gọn");
          return dung(c, gt);
        });
        const chuoi = vietHe(moi, ngan);
        if (chuoi === goc_ || moi.reduce((s, c) => s + demXau(c, B), 0) > xau) hong("xấu");
        const k = giaiHe(moi, B, the);
        if (k.kieu !== g0.kieu || lonNhat(k.nghiem, (r) => r.d) > mauMax || lonNhat(k.nghiem, (r) => Math.abs(r.n)) > Math.max(15, tam)) hong("khác kiểu");
        if (k.phu && lonNhat(k.phu, (r) => r.d) > Math.max(3, lonNhat(g0.phu, (r) => r.d))) hong("ẩn phụ xấu");
        if (k.nghiem.some((r) => !r.n) && !g0.nghiem.some((r) => !r.n) && rng() < 0.8) hong("nghiệm 0");
        kiemHe(chuoi, k.dong, B);
        return { chuoi, dong: k.dong };
      });
      if (kq) return kq;
    }
    return hong("hết lượt");
  }
  function cauHe(vb, chung) {
    const m = motCongThuc(vb), loi = (chung ? loiSach(boCongThuc(chung)) + " " : "") + m.loi;
    if (!/hệ (các )?phương trình/.test(loi)) hong("lời lạ");
    const he = docHe(m.ct), B = [...new Set(he.cays.flatMap((c) => [...tenBien(c)]))].sort(), the = /pháp thế/.test(loi);
    if (B.length !== 2 || he.cays.some((c) => c.dau !== "=")) hong("không phải hai ẩn");
    giaiHe(he.cays, B, the);
    return (rng, luot) => { const k = sinhHe(he, B, the, rng, luot); return { vb: m.ghep(k.chuoi), dong: k.dong }; };
  }

  /* ---------- Phương trình chứa căn ----------
     Kiểu 1: k₁√(s₁²L) ± k₂√(s₂²L) ± ... = c.   Kiểu 2: k√(L²) + c = d, tức |L| = v. */
  function giaiCanPT(cay, bien) {
    const B = [bien], goc_ = viet(cay), dong = [], x = nBien(bien);
    const o = [...cacHang(cay.trai), ...cacHang(cay.phai).map(doi)].map(tachHang).filter((h) => h.he.n);
    const co = o.filter((h) => h.tu.length), C = am(o.filter((h) => !h.tu.length).reduce((s, h) => cg(s, h.he), O));
    if (!co.length || o.some((h) => h.mau.length || h.tu.length > 1 || (h.tu.length && h.tu[0].t !== "can"))) hong("căn lạ");
    const p = co.map((h) => daThuc(h.tu[0].n, B));
    if (co.length === 1 && dBac(p[0]) === 2) {
      const f = nhanTu(p[0]), v = ch(C, co[0].he), a = canNguyen(f.c.n);
      if (f.nt.length !== 1 || f.nt[0].mu !== 2 || f.c.d !== 1 || !a || v.n <= 0) hong("không phải bình phương");
      const trong = co[0].tu[0].n, L = trong.t === "mu" ? daThuc(trong.n, B) : dCong({}, f.nt[0].p, F(a)), cL = cayDT(L, B);
      const s = (n) => T(qh(n, nSo(v)));
      dong.push(s({ t: "can", n: nMu(cL, 2) }), s({ t: "tri", n: cL }), `${s(cL)} hoặc ${T(qh(cL, nSo(am(v))))}.`);
      const r = [v, am(v)].map((y) => ch(tr(y, dHe(L, 0)), dHe(L, 1)));
      dong.push(r.map((y) => T(`${bien}=${vietF(y)}`)).join(" hoặc ") + ".");
      return { kieu: "can2", nghiem: r, loai: [], dong: gonDong([...dong.filter((d) => d !== T(goc_)), ketLuan("phương trình", bien, r)]) };
    }
    // √(c·L) với c = s²q: q và phần nguyên tố của L phải chung cho mọi căn.
    const ts = p.map((q) => {
      if (dBac(q) !== 1) hong("căn bậc cao");
      const c = td(nhanTu(q).c), can = canF(c), k = Object.keys(can)[0];
      return { s: can[k], L: dCong({}, q, ch(F(+k), c)) };
    });
    const L = ts[0].L, cL = { t: "can", n: cayDT(L, B) };
    if (ts.some((t) => !dBang(t.L, L))) hong("căn không đồng dạng");
    const K = co.reduce((s, h, i) => cg(s, nh(h.he, ts[i].s)), O), v = ch(C, K);
    if (v.n <= 0) hong("vế phải không dương");
    const a = dHe(L, 1), b = dHe(L, 0), r = ch(tr(nh(v, v), b), a);
    dong.push(`ĐKXĐ: ${T(`${bien}${a.n > 0 ? "\\ge" : "\\le"} ${vietF(ch(am(b), a))}`)}.`);
    // Viết lại từng vế, thay mỗi hạng tử có căn bằng dạng đã đưa thừa số ra ngoài.
    const ve = (f) => { let i = 0; return [cay.trai, cay.phai].map((n) => nTong(cacHang(n).map((h) => { const t = tachHang(h); return t.tu.length ? f(t, ts[i++]) : h; }))); };
    if (ts.some((t) => !bang(t.s, MOT))) {
      dong.push(T(qh(...ve((h, t) => hang(h.he, [{ t: "can", n: bang(t.s, MOT) ? cL.n : hang(nh(t.s, t.s), [cL.n]).n }])))));
      dong.push(T(qh(...ve((h, t) => (bang(td(h.he), MOT) ? hang(nh(h.he, t.s), [cL]) : bang(t.s, MOT) ? hang(h.he, [cL]) : { ...hang(h.he), n: nNhan([nSo(td(h.he)), nSo(t.s), cL]) })))));
      dong.push(T(qh(...ve((h, t) => hang(nh(h.he, t.s), [cL])))));
    }
    dong.push(T(qh(nTong([hang(K, [cL])]), nSo(C))), T(qh(cL, nSo(v))), T(qh(cL.n, nSo(nh(v, v)))), `${T(qh(x, nSo(r)))} (thỏa mãn)`);
    const ra = dong.filter((d) => d !== T(goc_));
    if (ra[ra.length - 2] === T(qh(x, nSo(r)))) ra.splice(-2, 1);
    return { kieu: "can1", nghiem: [r], loai: [], can: v, dong: gonDong([...ra, ketLuan("phương trình", bien, [r])]) };
  }
  // Thay nghiệm bằng số học chính xác, rồi quét dấu của (vế trái − vế phải) để chắc không sót nghiệm.
  function kiemCanPT(chuoi, dong, bien) {
    const cay = docCay(chuoi), kq = docKetLuan(dong, bien).map((r) => laSo(r) || hong("vô tỉ"));
    for (const r of kq) if (!bangC(tinh(cay.trai, { [bien]: so_(r) }), tinh(cay.phai, { [bien]: so_(r) }))) hong("nghiệm sai");
    const g = (n, x) => n.t === "so" ? n.v.n / n.v.d : n.t === "bien" ? x : n.t === "cong" ? n.ds.reduce((s, h) => s + h.dau * g(h.n, x), 0)
      : n.t === "nhan" ? n.ds.reduce((s, y) => s * g(y, x), 1) : n.t === "mu" ? g(n.n, x) ** n.m : n.t === "phan" ? g(n.tu, x) / g(n.mau, x) : n.t === "can" ? Math.sqrt(g(n.n, x)) : Math.abs(g(n.n, x));
    let dem = 0, truoc = 0;
    for (let x = -300.0137; x < 300; x += 0.05) { const d = Math.sign(g(cay.trai, x) - g(cay.phai, x)) || 0; if (d && truoc && d !== truoc) dem++; truoc = d; }
    return dem === kq.length || hong("sót nghiệm");
  }
  function sinhCanPT(cay, bien, rng, luot) {
    const g0 = giaiCanPT(cay, bien), K = khe(cay), goc_ = viet(cay);
    const la = K.la.map((ds, id) => ds && { ds, id, f: nhanTu(daThucLa(K, K.gt, id)) }).filter(Boolean);
    if (la.some((x) => x.f.nt.length !== 1 || !K.tt[x.ds[0]].trong)) hong("lá lạ");
    const heNg = (c) => [...cacHang(c.trai), ...cacHang(c.phai)].map(tachHang).filter((h) => h.tu.length).every((h) => nh(h.he, Object.values(canF(td(nhanTu(daThuc(h.tu[0].n, [bien])).c)))[0]).d === 1);
    const nguyen0 = g0.kieu === "can2" || heNg(cay);
    for (let lan = 0; lan < luot; lan++) {
      const kq = thu(() => {
        const gt = [...K.gt], anh = anhXaNghiem([la[0].f.nt[0].r], rng), r = anh(la[0].f.nt[0].r);
        const q1 = dMotBien(F(r.d), F(-r.n));
        for (const { ds, f } of la) {
          const mu = f.nt[0].mu, c0 = td(f.c), can = canF(c0), k = +Object.keys(can)[0], s = can[k];
          const s1 = s.d === 1 && s.n > 1 && mu === 1 && !K.tt.some((o) => o.mau && o.trong) ? F(rd(rng, 2, 5)) : s;
          let p = dSo(nh(F(Math.sign(f.c.n) * k), nh(s1, s1)));
          for (let i = 0; i < mu; i++) p = dNhan(p, q1);
          for (const i of ds) { const o = K.tt[i], v = dHe(p, o.k); if (!v.n !== !K.gt[i].n || (o.dau && v.n * K.gt[i].n < 0)) hong("dạng đổi"); gt[i] = v; p = dCong(p, { [o.k * 10]: v }, F(-1)); }
          if (!dKhong(p)) hong("dạng đổi");
        }
        const tuDo = K.tt.map((_, i) => i).filter((i) => !K.tt[i].trong && !K.tt[i].k);
        for (const i of tuDo) if (rng() < 0.8 && !(K.tt[i].mau && rng() < 0.6)) gt[i] = soMoi(gt[i], K.tt[i], rng);
        const oT = tuDo.filter((i) => !K.tt[i].he && !K.tt[i].mau && (K.tt[i].la !== null || K.tt[i].tuDo || K.gt[i].n));
        const ung = oT.filter((i) => laHangTuDo(cay, i));
        // Chọn giá trị của căn trước, suy ra x rồi bù hằng số.
        const mau = dung(cay, gt), L = daThuc(tachHang([...cacHang(mau.trai), ...cacHang(mau.phai)].find((h) => tachHang(h).tu.length)).tu[0].n, [bien]);
        const v = F(rd(rng, 1, g0.kieu === "can2" ? 9 : 5)), f = nhanTu(L), k = +Object.keys(canF(td(f.c)))[0];
        const x0 = g0.kieu === "can2" ? cg(r, nh(v, F(1, r.d))) : cg(r, F(v.n * v.n * Math.sign(f.c.n), k * r.d)), env = { [bien]: so_(x0) };
        const i = chon(rng, ung.length ? ung : hong("không có hằng số")), o = K.tt[i];
        const tinh_ = (t) => { const c = dung(cay, gt.map((y, j) => (j === i ? F(t) : y)), true); return laSo(cgC(tinh(c.trai, env), tinh(c.phai, env), -1)) || hong("căn lẻ"); };
        const v0 = tinh_(0), t = ch(am(v0), tr(tinh_(1), v0));
        if (!t.n || t.d > K.gt[i].d || Math.abs(t.n) > 99 || (phaiGiuDau(o) && t.n < 0 !== K.gt[i].n < 0)) hong("số xấu");
        gt[i] = t;
        const moi = dung(cay, gt), chuoi = viet(moi);
        if (chuoi === goc_ || demXau(moi, [bien]) > demXau(cay, [bien])) hong("xấu");
        const g = giaiCanPT(moi, bien);
        if (g.kieu !== g0.kieu || (nguyen(g0.nghiem) && !nguyen(g.nghiem)) || lonNhat(g.nghiem, (y) => y.d) > Math.max(3, lonNhat(g0.nghiem, (y) => y.d))) hong("khác kiểu");
        if (g.nghiem.some((y) => !y.n) && !g0.nghiem.some((y) => !y.n)) hong("nghiệm 0");
        if (canLap(chuoi) > canLap(goc_)) hong("lặp căn");
        if (nguyen0 && g.kieu === "can1" && !heNg(moi)) hong("hệ số lẻ");
        kiemCanPT(chuoi, g.dong, bien);
        return { chuoi, dong: g.dong };
      });
      if (kq) return kq;
    }
    return hong("hết lượt");
  }
  // Ô thứ i có phải là một số hạng đứng riêng của hai vế không: đặt nó thành 0 thì chỉ mất đúng một số hạng.
  function laHangTuDo(cay, i) {
    let j = 0, co = false;
    const dem = (n) => { di(n, (v) => { j++; return v; }, true); };
    for (const ve of [cay.trai, cay.phai]) for (const h of cacHang(ve)) { const d = laDon(h.n), a = j; if (d) { if (d.c.n) { if (!d.b && j === i) co = true; j++; } } else dem(h.n); if (j === a && d && d.c.n) hong("lệch ô"); }
    return co;
  }
  // Số căn thức viết lặp lại y hệt.
  const canLap = (s) => { const c = s.match(/\\sqrt\{[^{}]*\}/g) || []; return c.length - new Set(c).size; };
  function cauCanPT(vb, chung, dang) {
    if (dang !== "can_thuc.phuong_trinh") hong("dạng khác");
    const m = motCongThuc(vb), loi = (chung ? loiSach(boCongThuc(chung)) + " " : "") + m.loi, cay = docCay(m.ct), ten = [...tenBien(cay)];
    if (!/phương trình|tìm/.test(loi) || cay.t !== "qh" || cay.dau !== "=" || ten.length !== 1) hong("lời lạ");
    giaiCanPT(cay, ten[0]);
    return (rng, luot) => { const k = sinhCanPT(cay, ten[0], rng, luot); return { vb: m.ghep(k.chuoi), dong: k.dong }; };
  }

  /* ---------- Rút gọn biểu thức số chứa căn ----------
     Mỗi hạng tử thuộc một kiểu đã biết: số; k√N; k/√b; √a/√b; k√((p±q√c)²); k√(A±B√c); k/(p±q√c); w/(p±q√c); w/√b; k(p±q√c)². */
  const cayC = (a) => { // {căn: hệ số} → cây, phần có căn viết sau
    const ks = Object.keys(a).map(Number).sort((x, y) => x - y);
    return nCong(ks.length ? ks.map((k) => (k === 1 ? hang(a[1]) : hang(a[k], [{ t: "can", n: nSo(k) }]))) : TRONG);
  };
  const nCan = (n) => ({ t: "can", n: nSo(n) });
  // Đổi thứ tự để số hạng dương đứng trước: √5 − 1 thay vì −1 + √5.
  const cayDep = (a) => { const c = cayC(a); return c.t === "cong" && c.ds[0].dau < 0 && c.ds.some((h) => h.dau > 0) ? nCong([...c.ds].sort((x, y) => y.dau - x.dau)) : c; };
  const haiHang = (n) => { // p ± q√c hoặc √a ± √b, giữ thứ tự
    if (n.t !== "cong" || n.ds.length !== 2) return null;
    const ds = n.ds.map((h) => {
      const x = h.n.t === "so" ? { q: h.n.v, c: 1 } : h.n.t === "can" && h.n.n.t === "so" ? { q: MOT, c: h.n.n.v.n, d: h.n.n.v.d }
        : h.n.t === "nhan" && h.n.ds.length === 2 && h.n.ds[0].t === "so" && h.n.ds[1].t === "can" && h.n.ds[1].n.t === "so" ? { q: h.n.ds[0].v, c: h.n.ds[1].n.v.n, d: h.n.ds[1].n.v.d } : null;
      return x && x.q.d === 1 && (x.d || 1) === 1 && (x.c === 1 ? h.n.t === "so" : tachCan(x.c)[0] === 1) ? { dau: h.dau, q: x.q.n, c: x.c } : null;
    });
    return ds.every(Boolean) && ds[0].c !== ds[1].c ? ds : null;
  };
  const cayHai = (ds) => nCong(ds.map(({ dau, q, c }) => (c === 1 ? { dau, n: nSo(q) } : hang(F(dau * q), [nCan(c)]))));
  const gtHai = (ds) => ds.reduce((r, x) => cgC(r, { [x.c]: F(x.dau * x.q) }), {});
  // Đọc một hạng tử; giữ lại tham số để sinh hạng tử mới cùng kiểu.
  function docHangCan(h) {
    const o = tachHang(h), tu = o.tu, mau = o.mau, k = o.he, A = tu[0], M = mau[0];
    const canSo = (n) => n && n.t === "can" && n.n.t === "so";
    const phanSo = (n) => (n.t === "can" && n.n.t === "phan" && n.n.tu.t === "so" && n.n.mau.t === "so" ? ch(n.n.tu.v, n.n.mau.v) : null);
    if (tu.length > 1 || mau.length > 1) hong("hạng tử lạ");
    if (/\{,\}/.test(viet(h.n))) hong("số thập phân");
    if (!tu.length && !mau.length) return { kieu: "so", k };
    if (!mau.length) {
      if (canSo(A) && A.n.v.d === 1) { const [m, c] = tachCan(A.n.v.n); return { kieu: "can", k, m, c }; }
      const f = phanSo(A);
      if (f) { const [a, x] = tachCan(f.n), [b, y] = tachCan(f.d); if (x === 1 && b === 1 && y > 1) return { kieu: "canPS", k, a, c: y }; hong("căn phân số lạ"); }
      if (A.t === "can" && A.n.t === "mu" && A.n.m === 2) return { kieu: "gtd", k, u: haiHang(A.n.n) || hong("căn lạ") };
      if (A.t === "can") {
        const v = haiHang(A.n) || hong("căn lạ"), r = canC(gtHai(v)), i = v.findIndex((x) => x.c === 1);
        if (i !== 0 || Object.keys(r).length !== 2) hong("căn lạ");
        return { kieu: "long", k, r, dau: v[1].dau };
      }
      if (A.t === "mu" && A.m === 2) return { kieu: "bp", k, u: haiHang(A.n) || hong("bình phương lạ") };
      return hong("hạng tử lạ");
    }
    if (canSo(M) && M.n.v.d === 1 && tachCan(M.n.v.n)[0] === 1) {
      const b = M.n.v.n;
      if (!tu.length) return { kieu: "chiaCan", k, c: b };
      if (canSo(A)) { const f = ch(A.n.v, F(b)); if (f.d === 1) { const [m, c] = tachCan(f.n); return { kieu: "canChiaCan", k, b, m, c }; } hong("thương lẻ"); }
      const w = haiHang(A) || hong("tử lạ"), q = nhC(gtHai(w), daoC({ [b]: MOT }));
      const s = w.find((x) => x.c === 1), t = w.find((x) => x.c === b);
      return bang(k, MOT) && s && t && s.q % b === 0 ? { kieu: "tuChiaCan", k, b, w, q } : hong("tử lạ");
    }
    const u = (M.t === "cong" && haiHang(M)) || hong("mẫu lạ"), n = laSo(nhC(gtHai(u), gtHai(lienHop(u))));
    if (!tu.length) return { kieu: "trucCan", k, u, n };
    const w = haiHang(A) || hong("tử lạ"), q = nhC(gtHai(w), daoC(gtHai(u))), ks = Object.keys(q);
    return ks.length === 1 && q[ks[0]].d === 1 && bang(td(k), MOT) ? { kieu: "rutTu", k, u, w, c: +ks[0], q: q[ks[0]] } : hong("thương lẻ");
  }
  const lienHop = (u) => [u[0], { ...u[1], dau: -u[1].dau }];
  // Các dạng viết của một hạng tử qua từng bước: [bước 1, bước 2 (đã rút gọn)], kèm lời giải thích dấu.
  function buocCan(t) {
    const v = giaTriHang(t), gon = { dau: 1, n: cayDep(v) };
    const nhanHe = (x) => { // k·(giá trị): để nguyên ngoặc cho dễ theo dõi
      const m = cayDep(x);
      return bang(t.k, MOT) ? { dau: 1, n: m } : m.t === "cong" ? { dau: t.k.n < 0 ? -1 : 1, n: hang(td(t.k), [m]).n } : hangCuaC(nhC({ 1: t.k }, x));
    };
    const hangCuaC = (x) => { const c = cayC(x); return c.t === "cong" && c.ds.length === 1 ? c.ds[0] : { dau: 1, n: c }; };
    const g = hangCuaC(v);
    const kq = gon.n.t === "cong" && gon.n.ds.length > 1 ? gon : g;
    const phan = (tu, mau) => ({ dau: t.k.n < 0 ? -1 : 1, n: nPhan(tu, mau) });
    const ka = td(t.k);
    if (t.kieu === "so") return { b1: hang(t.k), b2: hang(t.k), v };
    if (t.kieu === "can") return { b1: t.m === 1 ? hang(t.k, [nCan(t.c)]) : t.c === 1 ? { dau: t.k.n < 0 ? -1 : 1, n: nNhan([...(bang(ka, MOT) ? [] : [nSo(ka)]), nSo(t.m)]) } : { dau: t.k.n < 0 ? -1 : 1, n: nNhan([...(bang(ka, MOT) ? [] : [nSo(ka)]), nSo(t.m), nCan(t.c)]) }, b2: kq, v };
    if (t.kieu === "canPS") return { b1: { dau: t.k.n < 0 ? -1 : 1, n: nNhan([...(bang(ka, MOT) ? [] : [nSo(ka)]), nPhan(hang(F(t.a), [nCan(t.c)]).n, nSo(t.c))]) }, b2: kq, v };
    if (t.kieu === "chiaCan") return { b1: phan(hang(ka, [nCan(t.c)]).n, nSo(t.c)), b2: kq, v };
    if (t.kieu === "canChiaCan") return { b1: hang(t.k, [nCan(t.m * t.m * t.c)]), b2: kq, v };
    if (t.kieu === "tuChiaCan") return { b1: phan(nNhan([nCan(t.b), cayDep(t.q)]), nCan(t.b)), b2: kq, v };
    if (t.kieu === "bp") {
      const [x, y] = t.u, hs = [hang(F(x.q * x.q * x.c)), hang(F(2 * x.dau * y.dau * x.q * y.q), [nCan(x.c * y.c)]), hang(F(y.q * y.q * y.c))];
      if (tachCan(x.c * y.c)[0] !== 1) hong("căn lạ");
      return { b1: { dau: t.k.n < 0 ? -1 : 1, n: bang(ka, MOT) ? nCong(hs) : nNhan([nSo(ka), nCong(hs)]) }, b2: kq, v };
    }
    if (t.kieu === "trucCan") return { b1: phan(hang(ka, [cayHai(lienHop(t.u))]).n, nNhan([cayHai(t.u), cayHai(lienHop(t.u))])), b2: nhanHe2(t, v), v };
    if (t.kieu === "rutTu") {
      const he = hang(t.q, t.c === 1 ? [] : [nCan(t.c)]);
      return { b1: { dau: (t.k.n < 0 ? -1 : 1) * he.dau, n: nPhan(he.n.t === "so" && he.n.v.n === 1 ? cayHai(t.u) : nNhan([he.n, cayHai(t.u)]), cayHai(t.u)) }, b2: kq, v };
    }
    // Căn của bình phương: |u| rồi phá dấu giá trị tuyệt đối.
    const u = t.kieu === "gtd" ? gtHai(t.u) : t.r, duong = giaTriGan(u) > 0, cU = t.kieu === "gtd" ? cayHai(t.u) : cayDep(t.r);
    const b1 = hang(t.k, [{ t: "tri", n: cU }]), tri = duong ? u : cgC({}, u, -1);
    const canGiai = Object.values(u).some((x) => x.n < 0);
    return {
      b0: t.kieu === "long" ? hang(t.k, [{ t: "can", n: nMu(cU, 2) }]) : null, b1, b2: nhanHe(tri), v,
      vi: canGiai ? `${T(viet(cU) + (duong ? ">0" : "<0"))}` : "",
    };
  }
  // Sau khi trục căn: (k/n)·(liên hợp), viết k'(√a − √b).
  function nhanHe2(t, v) {
    const f = ch(t.k, t.n), lh = gtHai(lienHop(t.u));
    if (f.d !== 1 || bang(td(f), MOT)) { const c = cayDep(v); return c.t === "cong" && c.ds.length === 1 ? c.ds[0] : { dau: 1, n: c }; }
    const am_ = giaTriGan(lh) < 0 && f.n < 0;
    return hang(am_ ? am(f) : f, [cayDep(am_ ? cgC({}, lh, -1) : lh)]);
  }
  const giaTriHang = (t) => {
    const k = { 1: t.k };
    if (t.kieu === "so") return so_(t.k);
    if (t.kieu === "can") return nhC(k, { [t.c]: F(t.m) });
    if (t.kieu === "canPS") return nhC(k, { [t.c]: F(t.a, t.c) });
    if (t.kieu === "chiaCan") return nhC(k, { [t.c]: F(1, t.c) });
    if (t.kieu === "canChiaCan") return nhC(k, { [t.c]: F(t.m) });
    if (t.kieu === "tuChiaCan") return nhC(k, t.q);
    if (t.kieu === "bp") return nhC(k, nhC(gtHai(t.u), gtHai(t.u)));
    if (t.kieu === "trucCan") return nhC(k, daoC(gtHai(t.u)));
    if (t.kieu === "rutTu") return nhC(k, { [t.c]: t.q });
    const u = t.kieu === "gtd" ? gtHai(t.u) : t.r;
    return nhC(k, giaTriGan(u) < 0 ? cgC({}, u, -1) : u);
  };
  function giaiCanSo(cay, ten) {
    const hs = cacHang(cay), ts = hs.map(docHangCan), bs = ts.map(buocCan), goc_ = viet(cay);
    if (ts.every((t) => t.kieu === "so")) hong("không có căn");
    const dong = [], kq = bs.reduce((s, b) => cgC(s, b.v), {});
    const dauDong = ten ? `${ten}=` : "", vi = [...new Set(bs.map((b) => b.vi).filter(Boolean))];
    const noi = (ds) => viet(nCong(ds.map((h) => (h.n.t === "cong" && h.n.ds.length === 1 ? { dau: h.dau * h.n.ds[0].dau, n: h.n.ds[0].n } : h)).map((h, i) => (i === 0 && h.dau > 0 && h.n.t === "cong" ? null : h) || { dau: 1, n: h.n, mo: true }).flatMap((h) => (h.mo ? h.n.ds : [h]))));
    const buoc = [];
    if (bs.some((b) => b.b0)) buoc.push(noi(bs.map((b, i) => b.b0 || hs[i])));
    buoc.push(noi(bs.map((b) => b.b1)), noi(bs.map((b) => b.b2)));
    // Bỏ hết ngoặc trước khi cộng các căn đồng dạng.
    if (buoc.at(-1).includes("(")) buoc.push(viet(nCong(bs.flatMap((b) => Object.keys(b.v).map(Number).sort((x, y) => x - y).map((k) => (k === 1 ? hang(b.v[1]) : hang(b.v[k], [nCan(k)])))))));
    buoc.push(viet(cayDep(kq)));
    const khac = gonDong([goc_, ...buoc]).slice(1);
    if (!khac.length) hong("không có gì để rút gọn");
    khac.forEach((b, i) => dong.push(T(i ? `${dauDong || "="}${b}` : `${dauDong}${goc_}=${b}`)));
    if (vi.length) { // đặt lời giải thích ngay sau dòng còn dấu giá trị tuyệt đối
      const i = dong.map((d) => /\|/.test(d)).lastIndexOf(true);
      dong.splice(i + 1, 0, `(vì ${vi.join("; ")})`);
      dong[i] += " " + dong.splice(i + 1, 1)[0];
    }
    dong[dong.length - 1] += ".";
    return { kieu: ts.map((t) => t.kieu).join(), ts, kq, dong };
  }
  const NEN = [2, 3, 5, 6, 7, 10, 11];
  function sinhCanSo(cay, ten, rng, luot) {
    const g0 = giaiCanSo(cay, ten), goc_ = viet(cay), hs = cacHang(cay), c0 = Object.values(g0.kq);
    const nenCu = [...new Set(g0.ts.flatMap((t) => [t.c, t.b, ...(t.u || []).map((x) => x.c), ...(t.r ? Object.keys(t.r).map(Number) : [])]).filter((c) => c > 1))];
    const maxK = lonNhat(c0, (v) => Math.abs(v.n));
    for (let lan = 0; lan < luot; lan++) {
      const kq = thu(() => {
        const moi = {};
        for (const c of nenCu) { const x = chon(rng, NEN.filter((y) => y <= Math.max(7, c) && !Object.values(moi).includes(y))) || hong("hết căn"); moi[c] = x; }
        const nen = (c) => (c === 1 ? 1 : moi[c]);
        const heMoi = (k) => (bang(td(k), MOT) ? MOT : k.d === 1 ? F(rd(rng, 2, Math.max(5, Math.min(k.n, 9)))) : null);
        const haiMoi = (u) => u.map((x) => ({ dau: x.dau, c: nen(x.c), q: x.c === 1 ? rd(rng, 1, Math.max(5, x.q)) : x.q === 1 ? 1 : rd(rng, 2, Math.max(3, x.q)) }));
        const ds = g0.ts.map((t, i) => {
          const dau = i && rng() < 0.4 ? -hs[i].dau : hs[i].dau, ka = td(t.k), cn = (n) => ({ dau, n });
          const heso = (k, ...x) => cn(hang(k, x).n);
          if (t.kieu === "so") return cn(nSo(F(rd(rng, 1, Math.max(9, ka.n)), 1)));
          if (t.kieu === "can") {
            const c = nen(t.c);
            if (ka.d === 1) return heso(heMoi(ka), nCan((t.m === 1 ? 1 : rd(rng, 2, Math.max(6, t.m))) ** 2 * c));
            const d = rd(rng, 2, 5), tu = ka.n === 1 ? 1 : rd(rng, 1, 4);
            if (t.m % ka.d || ucln(d, tu) > 1) hong("phân số lạ");
            return cn(nNhan([nPhan(nSo(tu), nSo(d)), nCan((d * rd(rng, 1, 3)) ** 2 * c)]));
          }
          const boi = (n) => F(n * rd(rng, 1, 4));
          if (t.kieu === "canPS") { const c = nen(t.c), a = t.a === 1 ? 1 : rd(rng, 2, 5), k = boi(c); if (ucln(a, c) > 1 || a * k.n > 60) hong("số lớn"); return heso(k, { t: "can", n: nPhan(nSo(a * a), nSo(c)) }); }
          if (t.kieu === "chiaCan") { const c = nen(t.c); return cn(nPhan(nSo(t.k.n % t.c === 0 ? boi(c) : F(rd(rng, 1, 9))), nCan(c))); }
          if (t.kieu === "canChiaCan") { const b = moi[t.b], c = nen(t.c), k = heMoi(ka) || hong("hệ số lạ"), m = t.m === 1 ? 1 : rd(rng, 2, 4); return cn(nPhan(hang(k, [nCan(b * c * m * m)]).n, nCan(b))); }
          if (t.kieu === "tuChiaCan") { const b = moi[t.b]; return cn(nPhan(cayHai(t.w.map((x) => ({ dau: x.dau, c: x.c === 1 ? 1 : b, q: x.c === 1 ? b * rd(rng, 1, 3) : rd(rng, 1, 5) }))), nCan(b))); }
          if (t.kieu === "bp" || t.kieu === "gtd") { const u = nMu(cayHai(haiMoi(t.u)), 2), k = heMoi(ka) || hong("hệ số lạ"); return heso(k, t.kieu === "bp" ? u : { t: "can", n: u }); }
          if (t.kieu === "long") {
            const [x, y] = Object.keys(t.r).map((c) => ({ c: nen(+c), q: +c === 1 ? rd(rng, 1, 6) : Math.abs(t.r[c].n) === 1 ? 1 : rd(rng, 1, 3) }));
            const A = x.q * x.q * x.c + y.q * y.q * y.c, C = x.c * y.c, B = 2 * x.q * y.q;
            if (tachCan(C)[0] !== 1 || x.q * x.q * x.c === y.q * y.q * y.c) hong("căn lạ");
            return heso(heMoi(ka) || hong("hệ số lạ"), { t: "can", n: nCong([hang(F(A)), { dau: t.dau, n: hang(F(B), [nCan(C)]).n }]) });
          }
          const u = haiMoi(t.u), n = laSo(nhC(gtHai(u), gtHai(lienHop(u))));
          if (t.kieu === "trucCan") {
            const chan = t.k.d === 1 && t.k.n % t.n.n === 0, k = chan ? Math.abs(n.n) * rd(rng, 1, 4) : rd(rng, 1, 6);
            if (Math.abs(n.n) > 25 || k > 40 || (!chan && Math.abs(n.n) > Math.abs(t.n.n) * 2)) hong("mẫu lớn");
            return cn(nPhan(nSo(k), cayHai(u)));
          }
          // (rutTu) tử = q√c · mẫu
          const w = gtHai(u.map((x) => ({ ...x, q: x.q * Math.abs(t.q.n === 1 || t.q.n === -1 ? 1 : 1) }))), q = Math.abs(t.q.n) === 1 ? 1 : rd(rng, 2, 7), c = nen(t.c);
          const tich = u.map((x) => { const [m, y] = tachCan(x.c * c); return { dau: x.dau * Math.sign(t.q.n), q: x.q * q * m, c: y }; });
          const s = tich.map((_, j) => t.w.findIndex((z) => (z.c === 1) === (tich[j].c === 1) && z.dau === tich[j].dau)), dao = s[0] === 1 && s[1] === 0;
          if (!Object.keys(w).length) hong("tử lạ");
          return cn(nPhan(cayHai(dao || (tich[0].dau < 0 && tich[1].dau > 0) ? [tich[1], tich[0]] : tich), cayHai(u)));
        });
        const m = nCong(ds), chuoi = viet(m);
        if (chuoi === goc_) hong("trùng");
        if (canLap(chuoi) > canLap(goc_)) hong("căn lặp lại");
        const doc = docCay(chuoi), g = giaiCanSo(doc, ten), v = Object.values(g.kq);
        if (g.kieu !== g0.kieu || v.length > Math.max(1, c0.length) || !v.length || lonNhat(v, (x) => x.d) > lonNhat(c0, (x) => x.d)) hong("khác kiểu");
        if (lonNhat(v, (x) => Math.abs(x.n)) > Math.max(30, maxK)) hong("số lớn");
        const khoa = g.ts.map((t, i) => viet(ds[i].n));
        if (new Set(khoa).size < khoa.length) hong("trùng hạng tử");
        kiemCanSo(chuoi, g.dong, ten);
        return { chuoi, dong: g.dong };
      });
      if (kq) return kq;
    }
    return hong("hết lượt");
  }
  // Tính lại từng biểu thức nằm giữa các dấu bằng, tất cả phải bằng đúng giá trị của đề.
  function kiemCanSo(chuoi, dong, ten) {
    const g = tinh(docCay(chuoi), {});
    for (const d of dong) for (const s of d.match(/^\$([^$]*)\$/)[1].split("=")) if (s && s !== ten && !bangC(tinh(docCay(s), {}), g)) hong("bước sai");
    return true;
  }
  const TU_CAN = new Set("rút gọn thu tính giá trị của các mỗi biểu thức sau thực hiện phép không sử dụng máy cầm tay".split(" "));
  function cauCanSo(vb, chung, dang) {
    if (dang !== "can_thuc.tinh") hong("dạng khác");
    const ds = vb.split("$"), loi = ((chung || "") + " " + ds[0] + " " + (ds[2] || "")).toLowerCase().replace(/[.,:;\n]/g, " ").split(/\s+/).filter(Boolean);
    if (ds.length !== 3 || !loi.length || loi.some((x) => !TU_CAN.has(x))) hong("lời lạ");
    const m = ds[1].trim().match(/^(?:([A-Z])=)?([\s\S]*)$/), ten = m[1] || "", cay = docCay(m[2]);
    if (cay.t === "qh" || coBien(cay)) hong("không phải biểu thức số");
    giaiCanSo(cay, ten);
    return (rng, luot) => { const k = sinhCanSo(cay, ten, rng, luot); return { vb: [ds[0], (ten ? ten + "=" : "") + k.chuoi, ds[2]].join("$"), dong: k.dong }; };
  }

  /* ---------- Định lí Viète ----------
     Một phương trình bậc hai (có thể chứa một tham số) dùng chung cho mọi ý; mỗi ý là một việc đã biết cách làm. */
  const X12 = ["x_1", "x_2"];
  // Đa thức đối xứng của x₁, x₂ → đa thức của S, P.
  function doiXung(p) {
    let r = {};
    while (!dKhong(p)) {
      const k = Math.max(...Object.keys(p).map(Number)), i = Math.floor(k / 10), j = k % 10, c = p[k];
      if (i < j) hong("không đối xứng");
      r = dCong(r, { [(i - j) * 10 + j]: c });
      let h = { [11 * j]: c };
      for (let t = 0; t < i - j; t++) h = dNhan(h, { 10: MOT, 1: MOT });
      p = dCong(p, h, F(-1));
    }
    return r;
  }
  const theSP = (sp, S, P) => Object.keys(sp).reduce((r, k) => {
    let h = dSo(sp[k]);
    for (let i = 0; i < Math.floor(k / 10); i++) h = dNhan(h, S);
    for (let i = 0; i < k % 10; i++) h = dNhan(h, P);
    return dCong(r, h);
  }, {});
  const laMot = (p) => dHang(p) && bang(dHe(p, 0), MOT);
  // Viết đa thức của S, P với S, P thay bằng hai cây cho trước.
  const cayThe = (sp, S, P) => {
    const ds = Object.keys(sp).map(Number).sort((a, b) => Math.floor(b / 10) + 2 * (b % 10) - Math.floor(a / 10) - 2 * (a % 10) || b - a)
      .map((k) => hang(sp[k], [...(k >= 10 ? [nMu(S, Math.floor(k / 10))] : []), ...(k % 10 ? [nMu(P, k % 10)] : [])]));
    return nTong(ds);
  };
  const phanSoCay = (N, D, f) => (laMot(D) ? f(N) : nPhan(f(N), f(D)));
  // Một vế chứa x₁, x₂: tử, mẫu theo x₁ x₂ và theo S, P, hệ số đã nguyên tố cùng nhau.
  function docVe(n) {
    let [N, D] = huuTi(n, X12);
    if (dKhong(N) || dKhong(D)) hong("vế bằng 0");
    let m = 1, g = 0;
    for (const p of [N, D]) for (const k in p) m = bcnn(m, p[k].d);
    if (dHang(D)) { N = dCong({}, N, ch(MOT, dHe(D, 0))); D = { 0: MOT }; } else {
      for (const p of [N, D]) for (const k in p) g = ucln(g, (p[k].n * m) / p[k].d);
      N = dCong({}, N, F(m, g)); D = dCong({}, D, F(m, g));
    }
    return { N, D, n: doiXung(N), d: doiXung(D) };
  }
  const cS = nCong([{ dau: 1, n: nBien("x_1") }, { dau: 1, n: nBien("x_2") }]), cP = nNhan([nBien("x_1"), nBien("x_2")]);
  // a, b, c theo tham số; Δ hoặc Δ' cùng cách viết.
  function docPT(cay, ts) {
    if (cay.t !== "qh" || cay.dau !== "=" || cay.phai.t !== "so" || cay.phai.v.n) hong("phương trình lạ");
    const p = daThuc(cay.trai, ["x", ts || "?"]), he = [2, 1, 0].map((i) => {
      const r = {};
      for (const k in p) if (Math.floor(k / 10) === i) r[(k % 10) * 10] = p[k];
      return r;
    }), [a, b, c] = he;
    if (dBac(p) !== 2 || Object.keys(p).some((k) => p[k].d !== 1) || !dHang(a) || (ts && !laMot(a))) hong("phương trình lạ");
    const A = dHe(a, 0), chan = Object.values(b).every((v) => v.n % 2 === 0) && !dKhong(b), b1 = chan ? dCong({}, b, F(1, 2)) : b;
    const D = dCong(dNhan(b1, b1), dNhan(a, c), F(chan ? -1 : -4)), B = [ts || "?"], ten = chan ? "\\Delta'" : "\\Delta";
    const b2 = dHang(b1) || b1[Math.max(...Object.keys(b1).map(Number))].n > 0 ? b1 : dCong({}, b1, F(-1));
    const cay_ = (q) => (dHang(q) ? nSo(dHe(q, 0)) : cayDT(q, B));
    const tru = nNhan([...(chan ? [] : [nSo(4)]), ...(laMot(a) && !(dHang(c) && dHang(b) && !ts) ? [] : [nSo(A)]), cay_(c)]);
    const vD = `${ten}=${viet({ t: "cong", ds: [{ dau: 1, n: nMu(cay_(b2), 2) }, { dau: -1, n: tru }] })}=${viet(cayDT(D, B))}`;
    const S = dCong({}, b, ch(F(-1), A)), P = dCong({}, c, ch(MOT, A));
    return { a: A, b, c, D, ten, vD, S, P, cS: cay_(S), cP: cay_(P), ts, B, viete: `Theo định lí Viète: ${T(`x_1+x_2=${viet(cay_(S))}`)}; ${T(`x_1x_2=${viet(cay_(P))}`)}.` };
  }
  // Dòng về Δ: phương trình có nghiệm với điều kiện nào của tham số. dk(r): giá trị r có dùng được không.
  function dongDelta(e, pb) {
    const co = `phương trình ${pb ? "có hai nghiệm phân biệt" : "có hai nghiệm"}`, dau = pb ? ">" : "\\ge", bac = dBac(e.D);
    const dk = (r) => { const s = dThay(e.D, r).n; return pb ? s > 0 : s >= 0; };
    if (!bac) {
      const v = dHe(e.D, 0).n;
      if (v <= 0) hong("không có hai nghiệm");
      return { kieu: "so", dk, dong: [`${T(e.vD + ">0")} nên phương trình có hai nghiệm phân biệt.`] };
    }
    if (bac === 1) {
      const a = dHe(e.D, 1), r = ch(am(dHe(e.D, 0)), a), kq = qh(nBien(e.ts), nSo(r), a.n > 0 ? dau : LAT[dau]);
      return { kieu: "bac1", dk, ket: kq, r, dong: [`${T(e.vD)}.`, `${co[0].toUpperCase() + co.slice(1)} khi ${T(`${e.ten}${dau}${dau === ">" ? "" : " "}0`)}, tức là ${T(qh(cayDT(e.D, e.B), nSo(0), dau))} hay ${T(kq)}.`] };
    }
    const [a, b, c] = [2, 1, 0].map((i) => dHe(e.D, i));
    if (bac > 2) hong("Δ lạ");
    if (a.n <= 0 || tachCan(a.n)[1] !== 1 || tr(nh(b, b), nh(F(4), nh(a, c))).n > 0) // Δ đổi dấu: giữ nguyên điều kiện, thử từng giá trị tìm được
      return { kieu: "bac2", dk, dong: [`${T(e.vD)}.`, `${co[0].toUpperCase() + co.slice(1)} khi ${T(qh(cayDT(e.D, e.B), nSo(0), dau))} (*).`] };
    const q = tachCan(a.n)[0], h = ch(b, F(2 * q)), du = tr(c, nh(h, h));
    if (h.d > 2) hong("Δ lạ");
    const vuong = viet(nTong([{ dau: 1, n: nMu(cayDT(dMotBien(F(q), h), e.B), 2) }, hang(du)]));
    const s = e.vD.endsWith("=" + vuong) ? e.vD : `${e.vD}=${vuong}`;
    if (!du.n && pb) {
      const r = ch(am(h), F(q));
      return { kieu: "khac" + r.d, dk, dong: [`${T(s)}.`, `${co[0].toUpperCase() + co.slice(1)} khi ${T(`${e.ten}>0`)}, tức là ${T(`${viet(cayDT(dMotBien(F(q), h), e.B))}\\ne0`)} hay ${T(`${e.ts}\\ne${r.n < 0 ? "" : " "}${vietF(r)}`)}.`] };
    }
    return { kieu: "moi" + h.d + (du.n ? "" : "="), dk, moi: true, dong: [`${T(s + (du.n ? ">0" : "\\ge0"))} với mọi ${T(e.ts)} nên ${du.n ? "phương trình luôn có hai nghiệm phân biệt" : "phương trình luôn có nghiệm"}.`] };
  }
  const dapSo = (ts, ds) => `Vậy ${ds.map((r) => T(`${ts}=${vietF(r)}`)).join("; ")}.`;

  // Mỗi việc: giai(e, dữ liệu) → { dong, kieu, so: các số cần đẹp }.
  function tinhGiaTri(e, E, ten) {
    const v = docVe(E), d = dongDelta(e, true), s = dHe(e.S, 0), p = dHe(e.P, 0), so = (q) => dHe(theSP(q, dSo(s), dSo(p)), 0);
    const mau = so(v.d);
    if (!mau.n) hong("mẫu bằng 0");
    const kq = ch(so(v.n), mau), goc_ = viet(E);
    const ds = gonDong([goc_, ...(laMot(v.D) ? [] : [viet(phanSoCay(v.N, v.D, (q) => cayDT(q, X12)))]), viet(phanSoCay(v.n, v.d, (q) => cayThe(q, cS, cP))), viet(phanSoCay(v.n, v.d, (q) => cayThe(q, nSo(s), nSo(p)))), vietF(kq)]);
    return { kieu: [dHe(e.D, 0).n > 0, canNguyen(dHe(e.D, 0).n) !== null].join(), so: [kq], dong: [...d.dong, e.viete, T(`${ten ? ten + "=" : ""}${ds.slice(0, 2).join("=")}`), ...ds.slice(2).map((x) => T(`${ten || ""}=${x}`))] };
  }
  function timThamSo(e, cay, pb) {
    const d = dongDelta(e, pb), dong = [...d.dong, e.viete], ts = e.ts, N = laDaThuc({ t: "cong", ds: [{ dau: 1, n: cay.trai }, { dau: -1, n: cay.phai }] }, X12);
    const ket = (ds, them, kieu) => {
      const duoc_ = ds.filter((r) => d.dk(r) && them(r)), loai = ds.filter((r) => !duoc_.some((x) => bang(x, r)));
      if (!duoc_.length) hong("không có giá trị");
      const xet = d.moi && !loai.length ? "" : " (thỏa mãn)";
      dong.push(ds.map((r) => T(`${ts}=${vietF(r)}`) + (loai.includes(r) ? " (loại)" : xet)).join(" hoặc ") + ".", dapSo(ts, duoc_));
      return { kieu: [kieu, d.kieu, duoc_.length, loai.length].join(), so: ds, dong, nghiem: duoc_ };
    };
    // αx₁ + βx₂ = γ với tổng hai nghiệm là số: tìm từng nghiệm trước.
    if (N && Object.keys(N).every((k) => ["0", "1", "10"].includes(k)) && dBac(N) === 1 && !bang(dHe(N, 1), dHe(N, 0, 1))) {
      const [al, be, ga] = [dHe(N, 1), dHe(N, 0, 1), am(dHe(N, 0))];
      if (!dHang(e.S) || dBac(e.P) !== 1 || !be.n) hong("tổng chứa tham số");
      const s = dHe(e.S, 0), x1 = ch(tr(ga, nh(be, s)), tr(al, be)), x2 = tr(s, x1), t = nh(x1, x2);
      if (bang(x1, x2) || !t.n) hong("nghiệm xấu");
      const dk1 = qh(cS, nSo(s)), dk2 = viet(cay);
      const r = ch(tr(t, dHe(e.P, 0)), dHe(e.P, 1));
      const kep_ = (f) => viet({ t: "nhan", ds: [nSo(x1), nSo(f)] }).replace(/^(-[^(]*?)(\\cdot)/, "($1)$2");
      dong.push(`Từ ${T(dk1)} và ${T(dk2)} suy ra ${T(`x_1=${vietF(x1)}`)}; ${T(`x_2=${vietF(x2)}`)}.`);
      dong.push(`Thay vào ${T(`x_1x_2=${viet(e.cP)}`)}: ${T(`${viet(e.cP)}=${kep_(x2)}=${vietF(t)}`)}, suy ra`);
      const k = ket([r], () => true, "bac1x");
      dong.splice(-2, 1, dong.at(-3) + " " + dong.at(-2)); dong.splice(-3, 1);
      return { ...k, x: [x1, x2] };
    }
    const L = docVe(cay.trai), R = coBien(cay.phai) ? docVe(cay.phai) : { n: dSo(dHe(daThuc(cay.phai, []), 0)), d: { 0: MOT }, D: { 0: MOT } };
    const the = (q) => theSP(q, e.S, e.P);
    const mau = [L, R].filter((v) => !dHang(v.d)), q0 = dCong(dNhan(the(L.n), the(R.d)), dNhan(the(R.n), the(L.d)), F(-1));
    if (dKhong(q0) || !dBac(q0) || dBac(q0) > 2) hong("bậc lạ");
    if (mau.length) dong.push(`Điều kiện: ${mau.map((v) => { const t = viet(cayThe(v.d, cS, cP)), u = viet(cayDT(the(v.d), e.B)); return T(`${t}\\ne0`) + (dHang(the(v.d)) ? "" : ` hay ${T(`${u}\\ne0`)}`); }).join("; ")}.`);
    const ve = (v, f) => (v === R && !coBien(cay.phai) ? cay.phai : phanSoCay(v.n, v.d, f)), q = nguyenHoa(q0);
    dong.push(...gonDong([viet(cay), qh(ve(L, (x) => cayThe(x, cS, cP)), ve(R, (x) => cayThe(x, cS, cP))), qh(ve(L, (x) => cayThe(x, e.cS, e.cP)), ve(R, (x) => cayThe(x, e.cS, e.cP)))]).map((x, i) => (i ? "" : "Ta có ") + T(x)));
    if (mau.length) { // nhân chéo rồi khai triển hai vế
      const hai = [dNhan(L.n, R.d), dNhan(R.n, L.d)], cay_ = (f) => hai.map((x) => (dKhong(x) ? nSo(0) : f(x)));
      dong.push(...gonDong([qh(...cay_((x) => cayThe(x, e.cS, e.cP))), qh(...cay_((x) => cayDT(the(x), e.B)))]).map((x, i) => (i ? "" : "Suy ra ") + T(x)));
    }
    let ds;
    if (dBac(q) === 1) { ds = [ch(am(dHe(q, 0)), dHe(q, 1))]; if (!bang(dHe(q, 1), MOT)) dong.push(T(qh(nTong([hang(dHe(q, 1), [nBien(ts)])]), nTong([hang(am(dHe(q, 0)))])))); }
    else {
      const t = tachBac2(q, ts) || hong("nghiệm vô tỉ"), n = tungNhanTu(t.nt, ts);
      ds = n.nghiem;
      dong.push(T(qh(cayDT(q, e.B), nSo(0))), ...t.dong.map(T), n.dong[0]);
    }
    return ket(ds, (r) => mau.every((v) => dThay(the(v.d), r).n), "bac" + dBac(q));
  }
  const thayTS = (e, k) => dMotBien(e.a, dThay(e.b, k), dThay(e.c, k));

  // Đổi mọi số của một cây; cùng số thì đổi thành cùng số mới để biểu thức vẫn đối xứng.
  const doiDeu = (cay, rng) => {
    const K = khe(cay), anh = {};
    const g = K.gt.map((v, i) => {
      const o = K.tt[i], a = Math.abs(v.n);
      if ((a === 1 && o.b) || v.d > 1) return v;
      const m = (anh[a + (o.b || o.he ? "h" : "s")] ||= F(o.b || o.he ? rd(rng, 2, Math.max(5, Math.min(a, 9))) : rd(rng, 1, Math.max(5, a))));
      return v.n < 0 ? am(m) : m;
    });
    return dung(cay, g);
  };
  const doiSoPT = (cay, rng) => { const K = khe(cay); return dung(cay, K.gt.map((v, i) => (rng() < 0.9 ? soMoi(v, K.tt[i], rng) : v))); };

  /* Lời văn: mỗi công thức thay bằng một thẻ, phần còn lại chỉ được gồm các từ đã biết. */
  function docLoi(vb, bien) {
    const ds = vb.split("$"), the = [];
    if (ds.length % 2 === 0) hong("lẻ dấu $");
    const s = ds.map((x, i) => {
      if (i % 2 === 0) return x;
      const c = x.replace(/\s|\\[,;]/g, "");
      if (/^\((\d|\*)\)$/.test(c)) return " ";
      if (c === "2") return " hai ";
      if (c === "x") return " <x> ";
      if (/^[a-z]$/.test(c)) { if (bien.ts && bien.ts !== c) hong("hai tham số"); bien.ts = c; return " <m> "; }
      if (/^x_1[,;]x_2$/.test(c)) return " <hn> ";
      if (c === "x_1" || c === "x_2") return ` <${c}> `;
      const g = c.match(/^([a-z])=(-?\d+)$/);
      const loai = g ? (g[1] === "x" ? "ng" : "gan") : /x_[12]/.test(c) ? "bt" : /x\^2/.test(c) && /=0$/.test(c) ? "pt" : hong("công thức lạ " + c);
      the.push({ loai, i, ct: x, so: g && +g[2] });
      return ` <${loai}> `;
    }).join("").toLowerCase().replace(/\((\d|\*)\)/g, " ").replace(/[.,:;()*?\n]/g, " ").replace(/\s+/g, " ").trim().replace(/<x_1>( và)? <x_2>/g, "<hn>");
    return { s, the, cua: (l) => the.filter((t) => t.loai === l), ghep: (thay) => ds.map((x, i) => { const t = the.find((y) => y.i === i); return t && thay.has(t) ? thay.get(t) : x; }).join("$") };
  }
  const tapTu = (s) => new Set(s.split(" "));
  const TU_CHUNG = "cho biết rằng phương trình bậc hai ẩn số là tham đã các trên gọi lần lượt nghiệm phân biệt của có với và giả sử xét trong đó <pt> <m> <x> <hn>";
  const TU_TINH = tapTu(TU_CHUNG + " không giải hãy tính giá trị biểu thức sau đây chứng minh tỏ luôn dương <bt>");
  const TU_TIM = tapTu(TU_CHUNG + " tìm xác định tất cả giá trị để sao thỏa thoả mãn điều kiện hệ thức khi nào thì trường hợp <bt>");
  const chiGom = (s, tap) => s.split(" ").every((x) => tap.has(x));
  const LUY = { "bình phương": "x_1^2+x_2^2", "lập phương": "x_1^3+x_2^3", "nghịch đảo": "\\dfrac{1}{x_1}+\\dfrac{1}{x_2}" };
  const RE_LUY = /tổng (?:các )?(bình phương|lập phương|nghịch đảo)(?: của)?(?: các| hai)? nghiệm/;
  const RE_CMR = /^chứng (?:minh|tỏ) (?:rằng )?phương trình (?:trên )?(?:luôn )?(?:luôn )?có (hai )?nghiệm( phân biệt)?(?: <hn>)?(?: với mọi(?: giá trị(?: của)?| số thực)?(?: tham số)? <m>)?$/;
  const RE_DK = /^(?:tìm|xác định) (?:(?:tất cả )?(?:các )?(?:giá trị|điều kiện) (?:của )?(?:tham số )?)?<m> để phương trình (?:trên |đã cho )?có hai nghiệm( phân biệt)?(?: <hn>)?$/;
  const RE_GIAI = /^giải phương trình (?:trên |đã cho )?(?:khi|với) <gan>$/;
  const RE_1N = /^(?:tìm|xác định) (?:(?:các )?giá trị (?:của )?)?<m> để phương trình (?:có (?:một )?nghiệm (?:là )?<ng>|nhận <ng> là nghiệm) (?:tìm|tính) nghiệm còn lại(?: của phương trình)?$/;
  // Nhận việc của một ý; trả về hàm (e, cây phương trình, rng) → { vb, dong }.
  // Đổi hệ số không được làm mất hạng tử khi viết theo tổng và tích (x₁² + x₂² + 2x₁x₂ chỉ còn S²).
  const doiDeuGiuHinh = (cay, rng) => {
    const hinh = (c) => (c.t === "qh" ? [c.trai, c.phai] : [c]).filter(coBien).map((n) => { const v = docVe(n); return [v.n, v.d].map((q) => Object.keys(q).join()).join("/"); }).join("|");
    return thu(() => { const c = doiDeu(cay, rng); return hinh(c) === hinh(cay) ? c : null; }) || cay;
  };
  function nhanViec(loi, chung, e0, coPT) {
    const { s } = loi, ts = e0.ts, bt = loi.cua("bt");
    if (loi.cua("gan").some((t) => t.ct.trim()[0] !== ts)) hong("tham số khác");
    const kieuMoi = (g0, g, e) => {
      if (g.kieu !== g0.kieu) hong("khác kiểu");
      if (lonNhat(g.so, (r) => r.d) > lonNhat(g0.so, (r) => r.d) || lonNhat(g.so, (r) => Math.abs(r.n)) > Math.max(12 * lonNhat(g.so, (r) => r.d), 1.5 * lonNhat(g0.so, (r) => Math.abs(r.n)))) hong("số xấu");
      if (e && g.so.some((r) => !r.n) && !g0.so.some((r) => !r.n)) hong("đáp số 0");
      return g;
    };
    if (!coPT && ts && RE_GIAI.test(s)) {
      const t = loi.cua("gan")[0], giai = (e, k) => giaiBac2({ t: "qh", dau: "=", trai: cayDT(thayTS(e, F(k)), ["x"]), phai: nSo(0) }, "x");
      const g0 = giai(e0, t.so);
      return (e, cay, rng) => {
        const k = rd(rng, -Math.max(5, Math.abs(t.so)), Math.max(5, Math.abs(t.so))), g = giai(e, k), pt = qh(cayDT(thayTS(e, F(k)), ["x"]), nSo(0));
        if ((g.voTi > 1) !== (g0.voTi > 1) || g.nghiem.length !== g0.nghiem.length || /Vo|Kep|^b0/.test(g.kieu + g0.kieu) && g.kieu !== g0.kieu || !k !== !t.so) hong("khác kiểu");
        if (g.voTi > 41 || lonNhat(g.nghiem, (r) => r.d) > Math.max(1, lonNhat(g0.nghiem, (r) => r.d)) || lonNhat(g.nghiem, (r) => Math.abs(r.n)) > 15) hong("số xấu");
        kiemPT(viet(thayCay(docCay(viet(cay)), ts, nSo(k))), g.dong, "x");
        return { vb: loi.ghep(new Map([[t, `${ts}=${k}`]])), dong: [`Với ${T(`${ts}=${k}`)}, phương trình trở thành ${T(pt)}.`, ...g.dong] };
      };
    }
    const cm = !coPT && s.match(RE_CMR);
    if (cm) {
      const giai = (e) => { const d = dongDelta(e, !!cm[2]); if (ts && !d.moi) hong("không luôn đúng"); return d; }, g0 = giai(e0);
      return (e, cay) => {
        const g = giai(e);
        if (g.kieu !== g0.kieu) hong("khác kiểu");
        const lai = docCay(viet(cay));
        for (let k = -15; k <= 15; k++) { const D = deltaTai(lai, ts, F(k)); if (cm[2] ? D.n <= 0 : D.n < 0) hong("sai"); }
        return { vb: loi.ghep(new Map()), dong: g.dong };
      };
    }
    const dk = !coPT && ts && s.match(RE_DK);
    if (dk) {
      const giai = (e) => { const d = dongDelta(e, !!dk[1]); return d.kieu === "bac1" ? d : hong("Δ không bậc nhất"); }, g0 = giai(e0);
      return (e, cay) => {
        const g = giai(e);
        if (g.r.d > Math.max(g0.r.d, 1) || Math.abs(g.r.n) > 40) hong("số xấu");
        const lai = docCay(viet(cay)), kq = docCay(g.ket);
        for (const x of [-9, -1, -0, 1, 9].map((k) => cg(g.r, F(k, 4)))) {
          const D = deltaTai(lai, ts, x).n, c = soSanh(x, laSo(tinh(kq.phai, {})));
          if ((dk[1] ? D > 0 : D >= 0) !== { ">": c > 0, "<": c < 0, "\\ge": c >= 0, "\\le": c <= 0 }[kq.dau]) hong("sai");
        }
        return { vb: loi.ghep(new Map()), dong: [...g.dong, `Vậy ${T(g.ket)}.`] };
      };
    }
    if (!coPT && ts && RE_1N.test(s)) {
      const t = loi.cua("ng")[0];
      const giai = (e, x) => {
        const q = dCong(dCong(dSo(nh(e.a, nh(x, x))), e.b, x), e.c);
        if (dBac(q) !== 1) hong("bậc lạ");
        const m = ch(am(dHe(q, 0)), dHe(q, 1)), s_ = dThay(e.S, m), y = tr(s_, x), q1 = dHe(q, 1).n < 0 ? dCong({}, q, F(-1)) : q;
        const the = thayCay(e.cay.trai, "x", nSo(x));
        return { so: [m, y], kieu: "", dong: gonDong([`Vì ${T(`x=${vietF(x)}`)} là nghiệm nên ${T(viet({ t: "qh", dau: "=", trai: the, phai: nSo(0) }))}.`, T(qh(cayDT(q1, e.B), nSo(0))), T(`${ts}=${vietF(m)}`),
          `Theo định lí Viète: ${T(`x_1+x_2=${viet(e.cS)}${dHang(e.S) ? "" : `=${vietF(s_)}`}`)}, suy ra nghiệm còn lại là ${T(`x_2=${vietF(s_)}-${kep(x)}=${vietF(y)}`)}.`, `Vậy ${T(`${ts}=${vietF(m)}`)} và nghiệm còn lại là ${T(`x=${vietF(y)}`)}.`]) };
      };
      const g0 = giai(e0, F(t.so));
      return (e, cay, rng) => {
        const x = F(dauNgau(rng) * rd(rng, 1, Math.max(5, Math.abs(t.so)))), g = kieuMoi(g0, giai(e, x), e), lai = docCay(viet(cay));
        for (const r of [x, g.so[1]]) if (Object.keys(tinh(lai.trai, { x: so_(r), [ts]: so_(g.so[0]) })).length) hong("sai");
        if (bang(x, g.so[1])) hong("nghiệm kép");
        return { vb: loi.ghep(new Map([[t, `x=${x.n}`]])), dong: g.dong };
      };
    }
    const luy = s.match(RE_LUY), s1 = luy ? s.replace(RE_LUY, "<bt>") : s;
    if (bt.length + (luy ? 1 : 0) !== 1 || (coPT ? loi.cua("pt").length !== 1 : loi.cua("pt").length) || loi.cua("ng").length + loi.cua("gan").length) hong("số công thức lạ");
    if (coPT && s1.indexOf("<pt>") > s1.indexOf("<bt>")) hong("thứ tự lạ");
    const [, ten, ct] = luy ? [0, "", LUY[luy[1]]] : bt[0].ct.trim().match(/^(?:([A-Z])=)?([\s\S]*)$/), cE = docCay(ct), tinhDuoc = /tính/.test(chung + " " + s1);
    if (!ts && tinhDuoc && cE.t !== "qh" && chiGom(s1, TU_TINH)) {
      const g0 = tinhGiaTri(e0, cE, ten), duong = /dương/.test(s1);
      return (e, cay, rng) => {
        const E = luy || rng() < 0.5 ? cE : doiDeuGiuHinh(cE, rng), g = kieuMoi(g0, tinhGiaTri(e, E, ten), e);
        if (duong && (dHe(e.S, 0).n <= 0 || dHe(e.P, 0).n <= 0)) hong("nghiệm không dương");
        const x = haiNghiem(docCay(viet(cay)), null, O), env = { x_1: x[0], x_2: x[1] }, dung_ = so_(g.so[0]);
        if (!bangC(tinh(docCay(viet(E)), env), dung_)) hong("sai giá trị");
        for (const d of g.dong.slice(2)) for (const v of d.replace(/^\$|\$$/g, "").split("=")) if (v && v !== ten && !bangC(tinh(docCay(v), env), dung_)) hong("bước sai");
        const mo = luy && !/<hn>/.test(chung + s1) ? [`Gọi ${T("x_1")}, ${T("x_2")} là hai nghiệm của phương trình.`] : [];
        g.dong[g.dong.length - 1] += ".";
        return { vb: loi.ghep(new Map(luy ? [] : [[bt[0], (ten ? ten + "=" : "") + viet(E)]])), dong: [...g.dong.slice(0, 1), ...mo, ...g.dong.slice(1)] };
      };
    }
    if (ts && !luy && cE.t === "qh" && cE.dau === "=" && !ten && /<m>/.test(s1) && /tìm|định|giá trị nào/.test(s1) && chiGom(s1, TU_TIM)) {
      if (tenBien(cE).has(ts)) hong("điều kiện chứa tham số");
      const pb = /phân biệt/.test(s1 + chung), g0 = timThamSo(e0, cE, pb), phaiSo = !coBien(cE.phai), v0 = phaiSo && laSo(tinh(cE.phai, {}));
      if (!phaiSo && !/x_/.test([...tenBien(cE)].join())) hong("điều kiện lạ");
      return (e, cay, rng) => {
        let c = rng() < 0.5 ? cE : doiDeuGiuHinh(cE, rng);
        if (phaiSo) { // chọn trước đáp số rồi tính vế phải
          const m = F(dauNgau(rng) * rd(rng, 1, 7), g0.so.every((r) => r.d === 1) ? 1 : rd(rng, 1, lonNhat(g0.so, (r) => r.d)));
          let v;
          if (g0.x) { const x = F(dauNgau(rng) * rd(rng, 1, 7)); v = laSo(tinh(c.trai, { x_1: so_(x), x_2: so_(tr(dHe(e.S, 0), x)) })); }
          else { const L = docVe(c.trai), f = (q) => dThay(theSP(q, e.S, e.P), m); v = ch(f(L.n), f(L.d)); }
          if (v.d > v0.d || !v.n !== !v0.n || Math.abs(v.n) > Math.max(30, 2 * Math.abs(v0.n))) hong("vế phải xấu");
          c = { ...c, phai: nSo(v) };
        }
        const g = kieuMoi(g0, timThamSo(e, c, pb), e), chuoi = viet(c);
        const lai = docCay(viet(cay)), dk_ = docCay(chuoi), thuM = (m) => {
          const D = deltaTai(lai, ts, m);
          if (pb ? D.n <= 0 : D.n < 0) return false;
          const x = haiNghiem(lai, ts, m);
          return [[0, 1], [1, 0]].some(([i, j]) => thu(() => bangC(tinh(dk_.trai, { x_1: x[i], x_2: x[j] }), tinh(dk_.phai, { x_1: x[i], x_2: x[j] }))) === true);
        };
        if (!g.nghiem.every(thuM)) hong("nghiệm sai");
        for (let k = -24; k <= 24; k++) { const m = F(k, 2); if (!g.nghiem.some((r) => bang(r, m)) && thuM(m)) hong("sót nghiệm"); }
        return { vb: loi.ghep(new Map([[bt[0], chuoi]])), dong: g.dong };
      };
    }
    return hong("việc lạ");
  }
  const thayCay = (n, ten, v) => {
    if (n.t === "bien") return n.ten === ten ? v : n;
    const r = { ...n };
    for (const k of ["n", "tu", "mau", "trai", "phai"]) if (r[k]) r[k] = thayCay(r[k], ten, v);
    if (r.ds) r.ds = r.ds.map((x) => (x.dau ? { dau: x.dau, n: thayCay(x.n, ten, v) } : thayCay(x, ten, v)));
    return r;
  };
  const heSoTai = (cay, ts, m) => { const p = daThuc(ts ? thayCay(cay.trai, ts, nSo(m)) : cay.trai, ["x"]); return [2, 1, 0].map((i) => dHe(p, i)); };
  const deltaTai = (cay, ts, m) => { const [a, b, c] = heSoTai(cay, ts, m); return tr(nh(b, b), nh(F(4), nh(a, c))); };
  const haiNghiem = (cay, ts, m) => {
    const [a, b] = heSoTai(cay, ts, m), can = canF(deltaTai(cay, ts, m)), k = { 1: ch(MOT, nh(F(2), a)) };
    return [1, -1].map((d) => nhC(k, cgC(so_(am(b)), can, d)));
  };

  // Tìm hai số biết tổng và tích.
  function haiSo(cau) {
    const mot = cau.cac_y.length === 1, chung = mot ? "" : cau.de_bai || "", ys = cau.cac_y.map((y) => (mot ? dongDe(cau) : y.noi_dung || ""));
    const m = (chung + "\n" + (mot ? ys[0] : "")).match(/^\s*Tìm hai số \$([a-z])\$ và \$([a-z])\$( biết| trong mỗi trường hợp sau)?\s*:?\s*/) || hong("không phải tìm hai số");
    const [u, v] = [m[1], m[2]], re = new RegExp(`^\\s*\\$${u}\\s*\\+\\s*${v}\\s*=\\s*(-?\\d+)\\$(,| và) \\$${u}${v}\\s*=\\s*(-?\\d+)\\$([.;]?)\\s*$`);
    if (mot ? false : chung.slice(m[0].length - 0).trim()) hong("lời lạ");
    const giai = (s, p) => { const g = giaiBac2({ t: "qh", dau: "=", trai: cayDT(dMotBien(MOT, F(-s), F(p)), ["t"]), phai: nSo(0) }, "t"); return g.kieu === "deltaHT" && g.nghiem.length === 2 ? g : hong("số xấu"); };
    return ys.map((y) => {
      const k = (mot ? y.slice(m[0].length) : y).match(re) || hong("công thức lạ");
      giai(+k[1], +k[3]);
      const gh = Math.max(9, Math.ceil(Math.abs(+k[1]) / 1.5));
      return (rng) => {
        for (let i = 0; i < 200; i++) {
          const a = dauNgau(rng) * rd(rng, 1, gh), b = dauNgau(rng) * rd(rng, 1, gh), s = a + b, p = a * b;
          if (!s || Math.abs(a) === Math.abs(b) || (s === +k[1] && p === +k[3]) || p < 0 !== +k[3] < 0) continue;
          const g = giai(s, p), [x, z] = g.nghiem.map((r) => r.n);
          if (x + z !== s || x * z !== p) continue;
          return { vb: `${mot ? y.slice(0, m[0].length) : ""}$${u}+${v}=${s}$${k[2]} $${u}${v}=${p}$${k[4]}`, dong: [`${T(u)} và ${T(v)} là hai nghiệm của phương trình ${T(qh(cayDT(dMotBien(MOT, F(-s), F(p)), ["t"]), nSo(0)))}.`, ...g.dong.slice(0, -1), `Vậy ${T(`${u}=${x},\\ ${v}=${z}`)} hoặc ${T(`${u}=${z},\\ ${v}=${x}`)}.`] };
        }
        return hong("hết lượt");
      };
    });
  }
  function cauViete(cau) {
    if (!cau.cac_y.some((y) => y.dang_bai === "phuong_trinh.viete")) hong("dạng khác");
    const hs = thu(() => haiSo(cau));
    if (hs) return hs;
    const mot = cau.cac_y.length === 1, bien = {}, dau = docLoi(mot ? dongDe(cau) : cau.de_bai || "", bien), pt = dau.cua("pt");
    if (pt.length !== 1) hong("không có đúng một phương trình");
    const loi = mot ? [dau] : cau.cac_y.map((y) => docLoi(y.noi_dung || "", bien));
    if (!mot && (dau.the.length !== 1 || !chiGom(dau.s, TU_TINH))) hong("đề chung lạ");
    const cay = docCay(pt[0].ct), ten = [...tenBien(cay)].filter((x) => x !== "x");
    if (ten.length > 1 || (bien.ts && ten[0] !== bien.ts)) hong("tham số lạ");
    const ts = ten[0] || null, docE = (c) => ({ ...docPT(c, ts), cay: c }), e0 = docE(cay), goc_ = viet(cay);
    const viec = loi.map((l) => nhanViec(l, mot ? "" : dau.s, e0, mot));
    const lon = Math.max(12, 1.5 * lonNhat([...Object.values(e0.b), ...Object.values(e0.c)], (v) => Math.abs(v.n)));
    const hinh = (e) => [e.b, e.c].map((p) => Object.keys(p).sort().join()).join("|") + (e.ten.length > 6) * (ts ? 1 : 0);
    return (rng, luot) => {
      for (let lan = 0; lan < luot; lan++) {
        const kq = thu(() => {
          const moi = doiSoPT(cay, rng), chuoi = viet(moi), e = docE(moi);
          if (chuoi === goc_ || hinh(e) !== hinh(e0) || e.a.n < 0 !== e0.a.n < 0) hong("khác kiểu");
          const he = [...Object.values(e.b), ...Object.values(e.c)].map((v) => v.n);
          if (lonNhat(he, Math.abs) > lon || (!ts && (dHe(e.P, 0).n < 0 !== dHe(e0.P, 0).n < 0 || he.reduce(ucln, e.a.n) > 1))) hong("số xấu");
          const ds = viec.map((f) => { for (let i = 0; i < 6; i++) { const k = thu(() => f(e, moi, rng)); if (k) return k; } return hong("ý không ra"); });
          if (mot) ds[0].vb = ds[0].vb.split("$").map((x, i) => (i === pt[0].i ? chuoi : x)).join("$");
          else ds.chung = dau.ghep(new Map([[pt[0], chuoi]]));
          return ds;
        });
        if (kq) return kq;
      }
      return hong("hết lượt");
    };
  }

  /* ---------- Xác suất: lấy một thẻ (bi, bóng...) trong các thẻ đánh số liên tiếp ---------- */
  const TU_NGOAI = tapTu("một chiếc hộp túi bình kín có chứa đựng trong tấm cái thẻ viên bi quả bóng cầu phiếu lá thăm chất liệu bằng cùng loại giống nhau như hệt đồng kích thước cỡ và khối lượng hình dáng màu sắc với các số tự nhiên " +
    "được đánh ghi viết lên lần lượt từ đến tới mỗi trên đó đều bạn an nam ngân nga hà lan minh mai bình rút lấy chọn bốc ngẫu ra xét phép thử tính tìm xác suất của biến cố biết là sau hai khác thì rồi lại xuất hiện hãy bỏ vào không nào trùng thứ tự gồm người ta về");
  const TU_BIEN_CO = tapTu("số ghi trên thẻ tấm chiếc viên bi quả bóng cầu phiếu lá thăm được rút lấy chọn bốc ra là một xuất hiện đánh mang có tự nhiên và vừa bạn an nam ngân nga hà lan minh mai trong hộp từ khi");
  const CP = (n) => canNguyen(n) !== null, UOC = (n) => [...Array(n).keys()].filter((i) => n % (i + 1) === 0).length;
  // Mỗi tính chất: cách nhận ra, điều kiện của số x, và cách chọn tham số mới trong đoạn [a; b].
  const TINH_CHAT = [
    [/chia (?:cho )?\$(\d+)\$ (?:thì )?dư \$(\d+)\$/, (x, k, r) => x % k === r, (rng, a, b, k) => { const m = rd(rng, 3, Math.max(8, k)); return [m, rd(rng, 1, m - 1)]; }],
    [/không chia hết cho \$(\d+)\$/, (x, k) => x % k !== 0, (rng, a, b, k) => [rd(rng, 2, Math.max(7, k))]],
    [/chia hết cho \$(\d+)\$/, (x, k) => x % k === 0, (rng, a, b, k) => [rd(rng, 2, Math.max(9, k))]],
    [/bội(?: số)? của \$(\d+)\$/, (x, k) => x % k === 0, (rng, a, b, k) => [rd(rng, 2, Math.max(9, k))]],
    [/ước(?: số)? của \$(\d+)\$/, (x, k) => k % x === 0, (rng, a, b, k) => { const m = rd(rng, 6, Math.max(60, k)); return UOC(m) >= 4 ? [m] : hong("ít ước"); }],
    [/(?:nhỏ|bé) hơn(?: số)? \$(\d+)\$/, (x, k) => x < k, (rng, a, b) => [rd(rng, a + 2, b - 2)]],
    [/không lớn hơn(?: số)? \$(\d+)\$/, (x, k) => x <= k, (rng, a, b) => [rd(rng, a + 1, b - 2)]],
    [/không (?:nhỏ|bé) hơn(?: số)? \$(\d+)\$/, (x, k) => x >= k, (rng, a, b) => [rd(rng, a + 2, b - 1)]],
    [/không vượt quá(?: số)? \$(\d+)\$/, (x, k) => x <= k, (rng, a, b) => [rd(rng, a + 1, b - 2)]],
    [/lớn hơn(?: số)? \$(\d+)\$/, (x, k) => x > k, (rng, a, b) => [rd(rng, a + 2, b - 2)]],
    [/không phải (?:là )?(?:một )?số nguyên tố/, (x) => !nguyenTo(x)],
    [/nguyên tố/, nguyenTo],
    [/hợp số/, (x) => x > 1 && !nguyenTo(x)],
    [/chính phương/, CP],
    [/có (?:hai|\$2\$) chữ số/, (x) => x >= 10 && x <= 99],
    [/số lẻ|lẻ$/, (x) => x % 2 === 1],
    [/số chẵn|chẵn$/, (x) => x % 2 === 0],
  ];
  // "không nhỏ hơn" cũng chứa "nhỏ hơn": xét các mẫu có chữ "không" trước.
  const THU_TU = [...TINH_CHAT].sort((x, y) => /^.không/.test(String(y[0])) - /^.không/.test(String(x[0])));
  function docBienCo(s) {
    let con = s.replace(/\*/g, "").replace(/[.\s]+$/, "");
    const ds = [];
    for (const [re, dk, moi] of THU_TU) {
      const m = con.match(re);
      if (!m) continue;
      ds.push({ re, dk, moi, so: m.slice(1).map(Number), i: m.index });
      con = con.replace(re, " # ");
    }
    if (!ds.length || ds.length > 2 || con.includes("$") || /\d/.test(con)) hong("biến cố lạ");
    if (ds.length === 2 && !/#\s*(và|,)?[^#]*#/.test(con)) hong("biến cố lạ");
    con.toLowerCase().replace(/[,#]/g, " ").split(/\s+/).filter(Boolean).forEach((x) => TU_BIEN_CO.has(x) || hong("biến cố có chữ " + x));
    return { ds, dung: (x) => ds.every((t) => t.dk(x, ...t.so)) };
  }
  // Dãy "1;2;3;\ldots;20" hoặc "từ $1$ đến $20$".
  function docDay(s) {
    const t = [...s.matchAll(/từ \$(\d+)\$ (đến|tới) \$(\d+)\$/g)], l = [...s.matchAll(/\$(\d+(?:\s*(?:[;,]|\\,|\\ |\s)+\s*\d+)*(?:[;,]|\\,|\\ |\s)+(?:\\l?dots|\.\.\.)(?:(?:[;,]|\\,|\\ |\s)+\d+)+)\$/g)];
    if (t.length + l.length !== 1) hong("không có đúng một dãy số");
    if (t.length) return { a: +t[0][1], b: +t[0][3], cu: t[0][0], viet: (a, b) => `từ $${a}$ ${t[0][2]} $${b}$`, it: 6 };
    const c = l[0][1], [truoc, sau] = c.split(/\\l?dots|\.\.\./), so = (x) => (x.match(/\d+/g) || []).map(Number), p = so(truoc), q = so(sau);
    const cach = truoc.match(/\d+(\D+)/)[1], cham = c.match(/\\l?dots|\.\.\./)[0], a = p[0], b = q[q.length - 1];
    if (p.some((x, i) => x !== a + i) || q.some((x, i) => x !== b - q.length + 1 + i)) hong("dãy không liên tiếp");
    return { a, b, cu: l[0][0], it: p.length + q.length + 3, viet: (x, y) => `$${[...p.map((_, i) => x + i), cham, ...q.map((_, i) => y - q.length + 1 + i)].join(cach)}$` };
  }
  const RE_TRICH = /“([^”]*)”|"([^"]*)"/g;
  const laPhepThu = (s) => /ngẫu nhiên/i.test(s) || /^\*?(rút|lấy) (một|\$1\$)/i.test(s);
  function docNgoai(s, them = "") { // phần lời ngoài ngoặc kép
    s.replace(/\$[A-Z]\$/g, " ").replace(/\$1\$/g, " một ").toLowerCase().replace(/[.,:;()*?\n–-]/g, " ").split(/\s+/).filter(Boolean).forEach((x) => TU_NGOAI.has(x) || them.includes(x) || hong("lời lạ: " + x));
  }
  function docTui(s) {
    const day = docDay(s), n = day.b - day.a + 1;
    let con = s.replace(day.cu, " ");
    const dem = [...con.matchAll(/\$(\d+)\$(?= (?:tấm |chiếc |cái )?(?:thẻ|viên bi|quả bóng|quả cầu|phiếu|lá thăm))/g)].filter((m) => +m[1] !== 1);
    if (dem.length > 1 || (dem.length && +dem[0][1] !== n) || day.a > 30) hong("số thẻ không khớp");
    if (dem.length) con = con.replace(dem[0][0], " ");
    con = con.replace(/hai ([^.;,]*?) khác nhau (?:thì )?(?:được )?(?:ghi|viết|đánh)(?: hai)?(?: số)? khác nhau/gi, " ").replace(RE_TRICH, (x, a, b) => (laPhepThu(a || b) ? ` ${a || b} ` : " ")).replace(/(và )?không có hai [^.;,]*? nào (được )?(đánh|ghi) số trùng nhau/gi, " ");
    if (!/(rút|lấy|chọn|bốc)[^.]*ngẫu nhiên[^.]*? (một|\$1\$)|(rút|lấy) (một|\$1\$)/i.test(con) || /(^|\s)hai\s|đồng thời|cùng lúc|trả lại/i.test(con)) hong("không phải lấy một thẻ");
    docNgoai(con);
    return { ...day, n, dem: dem.length > 0, doi: (a, b) => { let r = s.replace(day.cu, day.viet(a, b)); if (dem.length) r = r.replace(new RegExp(`\\$${n}\\$(?= (?:tấm |chiếc |cái )?(?:thẻ|viên bi|quả bóng|quả cầu|phiếu|lá thăm))`), `$$${b - a + 1}$$`); return r; } };
  }
  const bienCoCua = (s) => {
    const ds = [...s.matchAll(RE_TRICH)].filter((m) => !laPhepThu(m[1] ?? m[2]));
    if (ds.length !== 1) hong("không có đúng một biến cố");
    const ten = s.match(/(?:biến cố|^)\s*\$([A-Z])\$/m), tr = ds[0][1] ?? ds[0][2];
    return { ten: ten ? ten[1] : "", chu: tr, ...docBienCo(tr) };
  };
  const cacSo = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
  function cauXacSuat(cau) {
    if (!cau.cac_y.every((y) => y.dang_bai === "xac_suat.bien_co")) hong("dạng khác");
    const mot = cau.cac_y.length === 1, dau = mot ? dongDe(cau) : cau.de_bai || "", tui = docTui(dau);
    const ys = mot ? [dau] : cau.cac_y.map((y) => y.noi_dung || "");
    const viec = ys.map((s) => {
      if (/^\s*(Liệt kê các kết quả có thể xảy ra[^“"]*|Viết không gian mẫu (của )?phép thử( đó)?)\.?\s*$/.test(s)) return { mau: true, s };
      if (!mot) { docNgoai(s.replace(RE_TRICH, " ")); if (/\d/.test(s.replace(RE_TRICH, " "))) hong("số lạ"); }
      return { s, bc: bienCoCua(s) };
    });
    if (!mot && RE_TRICH.test(dau.replace(RE_TRICH, (x, a, b) => (laPhepThu(a || b) ? "" : x)))) hong("biến cố ở đề chung");
    RE_TRICH.lastIndex = 0;
    if (!viec.some((v) => v.bc)) hong("không có biến cố");
    for (const v of viec) if (v.bc && !cacSo(tui.a, tui.b).some(v.bc.dung)) hong("biến cố rỗng");
    const omega = (a, b) => (b - a < 6 ? cacSo(a, b).join(";") : `${a};${a + 1};${a + 2};\\ldots;${b}`);
    return (rng, luot) => {
      for (let lan = 0; lan < luot; lan++) {
        const kq = thu(() => {
          const n = rd(rng, Math.max(8, tui.n - 12), Math.min(tui.n + 15, Math.max(60, tui.n))), a = tui.a === 1 ? 1 : tui.a + rd(rng, -3, 5), b = a + n - 1;
          if (n < tui.it || a < 1 || (n === tui.n && a === tui.a)) hong("đoạn lạ");
          const chung = tui.doi(a, b), ra = [];
          for (const v of viec) {
            if (/^\s*Liệt kê/.test(v.s)) { ra.push({ vb: v.s, dong: [`Các kết quả có thể xảy ra là ${cacSo(a, b).map((x) => T(x)).join("; ")}, gồm ${T(n)} kết quả đồng khả năng.`] }); continue; }
            const mo = `Các kết quả có thể xảy ra là ${T(omega(a, b))}, gồm ${T(n)} kết quả đồng khả năng.`;
            if (v.mau) { ra.push({ vb: v.s, dong: [`Không gian mẫu của phép thử là ${T(`\\Omega=\\{${omega(a, b)}\\}`)}, có ${T(n)} phần tử.`] }); continue; }
            let chu = v.bc.chu;
            for (const t of v.bc.ds) if (t.moi) {
              const so = t.moi(rng, a, b, t.so[0]);
              let i = 0;
              chu = chu.replace(t.re, (x) => x.replace(/\$\d+\$/g, () => `$${so[i++]}$`));
            }
            const moi = (mot ? chung : v.s).replace(v.bc.chu, () => chu), lai = bienCoCua(moi); // đọc lại từ chính câu vừa viết
            const day = mot ? docTui(moi) : { a, b }, thuan = cacSo(day.a, day.b).filter(lai.dung), tatCa = day.b - day.a + 1;
            const cu = cacSo(tui.a, tui.b).filter(v.bc.dung).length;
            if (!thuan.length || (thuan.length < 2 && cu > 1) || thuan.length > tatCa * 0.75 || (thuan.length > 20 && cu <= 20) || tatCa !== n) hong("số kết quả xấu");
            if (lai.ds.length === 2 && lai.ds.some((t) => cacSo(a, b).filter((x) => t.dk(x, ...t.so)).length === thuan.length)) hong("điều kiện thừa");
            const p = F(thuan.length, n), ten = lai.ten ? `biến cố ${T(lai.ten)}` : "biến cố";
            const ps = `\\dfrac{${thuan.length}}{${n}}` + (p.d === n ? "" : `=${vietF(p)}`);
            ra.push({ vb: moi, dong: [mo, `Các kết quả thuận lợi cho ${ten} là ${T(thuan.join(";"))}, có ${T(thuan.length)} kết quả.`, lai.ten ? `Vậy ${T(`P(${lai.ten})=${ps}`)}.` : `Vậy xác suất của biến cố là ${T(ps)}.`] });
          }
          if (new Set(ra.map((r) => r.vb)).size < ra.length) hong("trùng ý");
          if (!mot) ra.chung = chung;
          return ra;
        });
        if (kq) return kq;
      }
      return hong("hết lượt");
    };
  }

  /* ---------- Cửa vào ---------- */
  const DS_CACH = [cauMotAn, cauHe, cauCanPT, cauCanSo];
  const coHinh = (c) => [c.hinh, ...c.cac_y.flatMap((y) => [y.hinh, y.hinh_dap_an])].some((h) => h && h.length);
  const DANG = /^(he_phuong_trinh\.bac_nhat|phuong_trinh\.|can_thuc\.(tinh|phuong_trinh)|xac_suat\.bien_co)/;
  const dongDe = (c) => [c.de_bai, c.cac_y[0].noi_dung].filter(Boolean).join("\n");
  // Với mỗi ý: một hàm sinh (rng) -> {vb, dong}; null khi có ý không hiểu.
  function nhanDang(cau) {
    if (cau.trac_nghiem || coHinh(cau) || !cau.cac_y.every((y) => DANG.test(y.dang_bai))) return null;
    const n = cau.cac_y.length, ra = [], ca = thu(() => cauViete(cau)) || thu(() => cauXacSuat(cau));
    if (ca) return ca;
    for (const y of cau.cac_y) {
      const vb = n === 1 ? dongDe(cau) : y.noi_dung || "";
      let f = null;
      for (const cach of DS_CACH) if ((f = thu(() => cach(vb, n === 1 ? "" : cau.de_bai || "", y.dang_bai)))) break;
      if (!f) return null;
      ra.push(f);
    }
    return ra;
  }
  // Chia thang điểm vào cuối các dòng khi đáp án gốc có ghi từng bước.
  function ghiDiem(dong, y) {
    const moc = [...(y.dap_an || "").matchAll(/\[(\d+(?:[.,]\d+)?)\]\s*$/gm)].map((m) => +m[1].replace(",", "."));
    const tong = moc.reduce((a, b) => a + b, 0), diem = y.diem ?? tong, n = Math.round(diem * 4); // ý không ghi tổng điểm thì lấy tổng các bước
    if (!n || !moc.length || Math.abs(tong - diem) > 1e-6 || Math.abs(n / 4 - diem) > 1e-6) return dong.join("\n");
    const k = Math.min(n, dong.length), du = n - k;
    return dong.map((d, i) => {
      const buoc = [...Array(k).keys()].some((j) => Math.round(((j + 1) * dong.length) / k) - 1 === i);
      return buoc ? `${d} [${String((i === dong.length - 1 ? 1 + du : 1) / 4).replace(".", ",")}]` : d;
    }).join("\n");
  }
  // Hai ý trong một câu không được trùng nhau: ý sau trùng ý trước thì sinh lại.
  const cacYKhacNhau = (fs, rng, luot) => fs.reduce((ds, f) => {
    for (let i = 0; i < 30; i++) { const k = f(rng, luot); if (!ds.some((x) => locTrang(x.vb) === locTrang(k.vb))) return [...ds, k]; }
    return hong("các ý trùng nhau");
  }, []);
  const locTrang = (s) => s.replace(/\s|\\left|\\right|[.;,]\s*$/g, "");
  function sinh(cau, rng, luot) {
    const fs = nhanDang(cau);
    if (!fs) return null;
    const kq = thu(() => (typeof fs === "function" ? fs(rng, luot) : cacYKhacNhau(fs, rng, luot)));
    if (!kq) return null;
    const mot = cau.cac_y.length === 1;
    return {
      de_bai: mot ? kq[0].vb : kq.chung ?? (cau.de_bai || ""),
      noi_dung: kq.map((k) => (mot ? "" : k.vb)),
      dap_an: kq.map((k, i) => ghiDiem(k.dong, cau.cac_y[i])),
    };
  }
  const tao = (cau, rng = Math.random) => sinh(cau, rng, LUOT);
  // Đọc được đề chưa đủ: sinh thử hai lần với ít lượt hơn hẳn, để khi bấm nút thì gần như chắc chắn ra câu mới.
  const nho = new WeakMap();
  function duoc(cau) {
    if (!nho.has(cau)) {
      let h = 7;
      const rng = () => ((h = (h * 48271) % 2147483647) / 2147483647);
      nho.set(cau, sinh(cau, rng, LUOT / 10) !== null && sinh(cau, rng, LUOT / 10) !== null);
    }
    return nho.get(cau);
  }

  const xuat = { duoc, tao };
  if (typeof module !== "undefined") module.exports = xuat;
  else goc.TUONG_TU = xuat;
})(this);
