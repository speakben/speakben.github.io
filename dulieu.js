"use strict";
// Mọi thứ cần nhớ đều đi qua tệp này. Sau này có máy chủ thì chỉ thay docKho và ghiKho.
const kho = { // localStorage có thể bị chặn, khi đó chỉ nhớ trong lần mở này
  doc(k){ try { return localStorage.getItem(k) || ""; } catch { return ""; } },
  ghi(k, v){ try { v ? localStorage.setItem(k, v) : localStorage.removeItem(k); } catch {} }
};
const TEN_KHO = "anna_gia_dinh";
const GIAN_CACH = [1, 3, 7, 14, 30]; // số ngày chờ tới lần ôn sau
const MUC = ["Mới bắt đầu", "Nói được vài câu", "Nói chuyện đơn giản", "Nói khá"];

function ngay(them = 0){ const d = new Date(); d.setDate(d.getDate() + them); return ngayCua(d); }
function ngayCua(d){ return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; }
function nguoiMoi(ten){ return { id: Date.now().toString(36) + Math.random().toString(36).slice(2, 5), ten, muc: 0, giong: "nam", chuDe: "", ngay: {}, cau: [], truoc: "" }; }

let duLieu = (() => {
  try { const d = JSON.parse(kho.doc(TEN_KHO)); if (d.v === 1 && d.nguoi.length) return d; } catch {}
  const n = nguoiMoi("Tôi"); // lần đầu: mang theo lựa chọn từ trang cũ
  n.giong = kho.doc("anna_giong") === "nu" ? "nu" : "nam"; n.truoc = kho.doc("anna_buoi_truoc");
  return { v: 1, dang: n.id, nguoi: [n] };
})();
function luuKho(){ kho.ghi(TEN_KHO, JSON.stringify(duLieu)); }
function toi(){ return duLieu.nguoi.find(n => n.id === duLieu.dang) || duLieu.nguoi[0]; }

// ---- So câu đã nói với câu mẫu. Máy tự ghi hay sai một từ nên chỉ cần đúng khoảng 3/4.
function tu(t){ return t.toLowerCase().replace(/[’‘]/g, "'").replace(/[^a-z0-9' ]+/g, " ").split(/\s+/).filter(Boolean); }
function khoaCau(en){ return tu(en).join(" "); }
function coNoi(loi, en){
  const a = tu(loi), b = tu(en), n = b.length, can = n < 4 ? n : Math.ceil(n * .75);
  if (n < 2) return false;
  for (let i = 0; i < Math.max(1, a.length - n); i++) {
    const c = a.slice(i, i + n + 1), h = new Array(n + 1).fill(0); // dãy từ chung dài nhất
    for (const x of c) for (let j = n; j > 0; j--) if (x === b[j - 1]) h[j] = Math.max(h[j], Math.max(...h.slice(0, j)) + 1);
    if (Math.max(...h) >= can) return true;
  }
  return false;
}

function cauCua(n, en){ const k = khoaCau(en); return n.cau.find(c => khoaCau(c.en) === k); }
// tuNho: người học tự nói ra, gia sư không đọc câu đó ngay trước.
function ghiCau(n, en, vi, tuNho){
  const c = cauCua(n, en), h = ngay();
  if (!c) { n.cau.push({ en, vi, tu: h, on: h, bac: 0, den: ngay(1) }); return "moi"; }
  if (tuNho && c.on !== h) { c.bac = Math.min(c.bac + 1, GIAN_CACH.length - 1); c.on = h; c.den = ngay(GIAN_CACH[c.bac]); return "on"; }
  return "";
}
function canOn(n){ const h = ngay(); return n.cau.filter(c => c.den <= h).sort((a, b) => a.den < b.den ? -1 : 1); }
function daNoi(n, cd){ return cd.cau.filter(c => cauCua(n, c[0])).length; }
function chuDeCua(n){
  if (n.chuDe === TU_DO.id) return TU_DO;
  return CHU_DE.find(c => c.id === n.chuDe) || CHU_DE.find(c => daNoi(n, c) < c.cau.length) || TU_DO;
}
function ghiGiay(n, giay){ if (giay > 0) { const h = ngay(); n.ngay[h] = (n.ngay[h] || 0) + Math.round(giay); } }
function soNgay(n){ return Object.values(n.ngay).filter(x => x >= 60).length; }
function tuanNay(n){ // thứ Hai tới Chủ nhật
  const d = new Date(), h = ngay(); d.setDate(d.getDate() - (d.getDay() + 6) % 7);
  return ["T2","T3","T4","T5","T6","T7","CN"].map(ten => { const k = ngayCua(d); d.setDate(d.getDate() + 1); return { ten, hoc: (n.ngay[k] || 0) >= 60, nay: k === h }; });
}
