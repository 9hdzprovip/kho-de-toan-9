"use strict";
// Đếm lượt xem bằng GoatCounter (không dùng cookie). Xem số liệu: https://khodetoan9.goatcounter.com
// Bị chặn hay lỗi mạng thì trang vẫn chạy bình thường.
{
  const cho = [];
  let san = false;
  const dem = (path, title, event = false) => {
    if (!san) { cho.push([path, title, event]); return; }
    // Nơi giới thiệu (Facebook, Google...) chỉ tính một lần, ở lượt vào web "/" do count.js tự đếm.
    try { window.goatcounter.count({ path, title, event, referrer: "" }); } catch { /* Bỏ qua. */ }
  };

  // Web chuyển trang bằng dấu #, nên phải tự báo từng trang. Các trang số 2, 3... gộp chung một dòng.
  const demTrang = () => {
    let p;
    try { p = location.hash.replace(/^#\//, "").split("/").map(decodeURIComponent); } catch { return; }
    const [ten, a, b] = p;
    if (ten === "de") {
      if (CAC_DE[a]) dem(`/de/${a}`, CAC_DE[a].tieu_de);
      else dem("/de", "Đề các trường");
    } else if (ten === "tao-de") dem("/tao-de", "Tạo đề");
    else if (ten === "dang") {
      const n = NHOM.find((x) => x.ma === a) || NHOM[0];
      const d = n.dang.find((x) => x.ma === b);
      dem(`/dang/${n.ma}${d ? `/${d.ma}` : ""}`, `Dạng: ${d ? d.ten : n.ten}`);
    }
  };
  let truoc = location.hash;
  addEventListener("hashchange", () => {
    const gon = (h) => h.replace(/^(#\/dang\/[^/]+)(?:\/tat-ca)?(?:\/\d+)?$/, "$1").replace(/^(#\/dang\/[^/]+\/[^/]+)\/\d+$/, "$1");
    if (gon(location.hash) !== gon(truoc)) demTrang();
    truoc = location.hash;
  });
  demTrang();

  document.addEventListener("click", (e) => {
    const o = e.target.closest?.("#tao, [data-in], #noi-dung a[target=_blank]");
    if (!o) return;
    if (o.id === "tao") dem("bam-tao-de", "Bấm Tạo đề mới", true);
    else if (o.dataset.in) dem(o.dataset.in === "de" ? "in-de" : "in-dap-an", o.dataset.in === "de" ? "In đề hoặc lưu PDF" : "In đáp án", true);
    else {
      const id = location.hash.split("/")[2];
      if (CAC_DE[id]) dem(`de-goc-${id}`, `Mở đề gốc: ${CAC_DE[id].tieu_de}`, true);
    }
  }, true);

  const s = document.createElement("script");
  s.async = true;
  s.dataset.goatcounter = "https://khodetoan9.goatcounter.com/count";
  s.src = "https://gc.zgo.at/count.js";
  s.onload = () => { san = true; for (const x of cho.splice(0)) dem(...x); };
  document.body.append(s);
}
