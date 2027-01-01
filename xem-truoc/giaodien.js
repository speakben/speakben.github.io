"use strict";
// Phần vẽ trang và nút bấm.
const MAN = ["nha", "chude", "cau", "caidat", "noi", "xong", "hoc", "bai", "xongbai"];
function hien(id){
  if (id !== "bai") boBaiDo(); if (!["bai", "xongbai"].includes(id)) dongLoa();
  for (const k of MAN) $(k).hidden = k !== id;
  if (id !== "noi") { document.body.dataset.luot = ""; window.nguoi?.luot(""); if (!["bai", "xongbai"].includes(id)) window.nguoi?.het(); }
  document.querySelector("meta[name=theme-color]").content = id === "noi" ? "#eeebfb" : id === "bai" ? "#ffffff" : "#ffd23f";
  ({ nha: veNha, chude: veChuDe, cau: veCau, caidat: veCaiDat, hoc: veHoc })[id]?.();
  datNguoi(id); scrollTo(0, 0);
}
// Ảnh tĩnh hiện ngay, nhân vật 3D thay vào khi tải xong.
function datNguoi(id){
  const o = { nha: "nguoiNha", noi: "nguoiNoi", xong: "nguoiXong", bai: "nguoiBai", xongbai: "nguoiXongBai" }[id], ten = toi().giong === "nu" ? "anna" : "ben";
  if (!o) return window.nguoi?.cat();
  const a = $(o).querySelector("img"), src = `nguoi/${ten}-${id === "nha" ? "nha" : "noi"}.webp?v=2`; if (a.getAttribute("src") !== src) a.src = src;
  window.nguoi?.dat($(o), id === "nha" ? "nha" : "noi", ten); if (id === "xong" || id === "xongbai") window.nguoi?.mung();
}
addEventListener("nguoi-san-sang", () => { const k = MAN.find(k => !$(k).hidden); if (k !== "bai") return datNguoi(k); datNguoi($("bai").classList.contains("co-nguoi") ? "bai" : ""); if (loa.ra) window.nguoi.tieng(loa.ra, loa.nut); });
function tao(the, lop, chu){ const e = document.createElement(the); if (lop) e.className = lop; if (chu != null) e.textContent = chu; return e; }

// Nút quay lại của điện thoại đưa về trang đầu, không thoát khỏi trang.
function moMan(id){ if (!history.state?.man) history.pushState({ man: id }, ""); hien(id); }
addEventListener("popstate", () => {
  if (s) return;
  if (b || !$("xongbai").hidden) { history.pushState({ man: "hoc" }, ""); return b ? hoiNghi() : hien("hoc"); } // đang học thì hỏi trước khi nghỉ
  hien("nha");
});
for (const b of document.querySelectorAll(".ve")) b.onclick = () => history.state?.man ? history.back() : hien("nha");

function veNha(){
  const n = toi(), cd = chuDeCua(n), g = GIONG[n.giong];
  $("canKhoa").hidden = !!khoaDung; $("coKhoa").hidden = !khoaDung;
  $(khoaDung ? "hocSau" : "hocTruoc").append($("moHoc")); veNhaHoc();
  $("tenToi").textContent = n.ten; $("tenGs").textContent = $("tenGs2").textContent = g.ten;
  document.querySelector(".the-cau").hidden = !khoaDung;
  const c = cd.cau.find(c => !cauCua(n, c[0])) || cd.cau[0] || ["Let's talk.", "Mình nói chuyện nhé."];
  $("tenChuDe").textContent = cd.ten; $("cauMau").textContent = c[0]; $("nghiaMau").textContent = c[1];
  $("bayNgay").replaceChildren(...tuanNay(n).map(d => { const e = tao("li", (d.hoc ? "hoc" : "") + (d.nay ? " nay" : ""), d.ten); e.append(tao("span", "an", d.hoc ? " đã học" : " chưa học")); return e; }));
  const so = soNgay(n); $("tongNgay").textContent = so ? `Đã học ${so} ngày` : "Học hoặc nói từ 1 phút là tính một ngày";
  const on = canOn(n).length;
  $("soCau").textContent = on ? `${on} câu cần ôn` : n.cau.length ? `${n.cau.length} câu` : "Chưa có";
  $("soChuDe").textContent = `Xong ${CHU_DE.filter(c => daNoi(n, c) === c.cau.length).length}/${CHU_DE.length}`;
}

function veChuDe(){
  const n = toi(), nay = chuDeCua(n), ds = [];
  const dong = cd => {
    const b = tao("button", "muc" + (cd === nay ? " nay" : "")), so = daNoi(n, cd);
    b.append(tao("b", "", cd.ten), tao("span", "", cd === TU_DO ? "Nói tự do" : so === cd.cau.length ? "Xong" : so ? `${so}/${cd.cau.length} câu` : `${cd.cau.length} câu`));
    if (cd === nay) b.setAttribute("aria-current", "true");
    b.onclick = () => { n.chuDe = cd.id; luuKho(); batDau(); };
    return b;
  };
  for (const ten of new Set(CHU_DE.map(c => c.nhom))) { const k = tao("div", "nhom"); k.append(tao("h2", "", ten), ...CHU_DE.filter(c => c.nhom === ten).map(dong)); ds.push(k); }
  const k = tao("div", "nhom"); k.append(tao("h2", "", "Không theo bài"), dong(TU_DO)); ds.push(k);
  $("dsChuDe").replaceChildren(...ds);
}

function docTo(en){ try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(en); u.lang = "en-US"; u.rate = .8; speechSynthesis.speak(u); } catch {} }
function veCau(){
  const n = toi(), on = canOn(n);
  $("onNoi").hidden = !n.cau.length || !khoaDung;
  $("loiCau").textContent = n.cau.length ? "Nhìn nghĩa, thử nói câu tiếng Anh, rồi chạm để xem và nghe." : "Câu tiếng Anh nào bạn nói được trong lúc trò chuyện sẽ tự vào đây, và được nhắc ôn sau 1, 3, 7, 14, 30 ngày.";
  $("dsCau").replaceChildren(...[...on, ...n.cau.filter(c => !on.includes(c)).reverse()].map(c => {
    const li = tao("li"), b = tao("button", "the"), en = tao("span", "anh", c.en); en.lang = "en"; en.hidden = true;
    b.append(tao("span", "viet", c.vi), en); if (on.includes(c)) b.append(tao("span", "den", "Cần ôn"));
    b.setAttribute("aria-expanded", "false");
    const bo = tao("button", "chu xoa", "Bỏ câu này"); bo.hidden = true;
    b.onclick = () => { en.hidden = bo.hidden = false; b.setAttribute("aria-expanded", "true"); docTo(c.en); };
    bo.onclick = () => { n.cau = n.cau.filter(x => x !== c); luuKho(); veCau(); };
    li.append(b, bo); return li;
  }));
}

let choXoa = false;
function veCaiDat(){
  const n = toi(); choXoa = false;
  $("dsNguoi").replaceChildren(...duLieu.nguoi.map(x => {
    const l = tao("label", "hang"), i = tao("input"); i.type = "radio"; i.name = "nguoi"; i.checked = x === n;
    i.onchange = () => { duLieu.dang = x.id; luuKho(); veCaiDat(); }; l.append(i, " " + x.ten); return l;
  }));
  $("h_toi").textContent = "Của " + n.ten;
  $("tenSua").value = n.ten; $("mucSua").value = n.muc;
  $("g_nam").checked = n.giong === "nam"; $("g_nu").checked = n.giong === "nu";
  $("xoaNguoi").hidden = duLieu.nguoi.length < 2; $("xoaNguoi").textContent = `Xóa ${n.ten} và các câu đã học`;
  $("doiKhoa").hidden = !khoaDung;
}
$("mucSua").append(...MUC.map((m, i) => { const o = tao("option", "", m); o.value = i; return o; }));
$("mucSua").onchange = () => { toi().muc = +$("mucSua").value; luuKho(); };
$("tenSua").onchange = () => { const t = $("tenSua").value.trim(); if (t) { toi().ten = t; luuKho(); } veCaiDat(); };
for (const k of ["nam", "nu"]) $("g_" + k).onchange = () => { toi().giong = k; luuKho(); };
$("themNguoi").onclick = () => { const n = nguoiMoi("Người " + (duLieu.nguoi.length + 1)); duLieu.nguoi.push(n); duLieu.dang = n.id; luuKho(); veCaiDat(); $("tenSua").focus(); $("tenSua").select(); };
$("xoaNguoi").onclick = () => {
  if (!choXoa) { choXoa = true; $("xoaNguoi").textContent = "Chạm lần nữa để xóa hẳn"; return; }
  duLieu.nguoi = duLieu.nguoi.filter(x => x !== toi()); duLieu.dang = duLieu.nguoi[0].id; luuKho(); veCaiDat();
};

function tongKet(p){
  chamCau(p);
  p.n.truoc = p.loi.map(x => (x.ai === "anna" ? "Gia sư: " : "Người học: ") + x.t.trim()).join("\n").slice(-1500);
  if (p.cd && p.cd !== TU_DO && daNoi(p.n, p.cd) === p.cd.cau.length) p.n.chuDe = ""; // xong thì sang chủ đề kế tiếp
  ghiNoi(p, (Date.now() - p.t0) / 1000);
  luuKho();
  const g = Math.round((Date.now() - p.t0) / 1000);
  $("tomtat").textContent = g < 60 ? `Bạn đã nói chuyện ${g} giây` : `Bạn đã nói chuyện ${Math.floor(g / 60)} phút`;
  $("lyDo").textContent = "";
  veCauBuoi(p);
  for (const r of document.getElementsByName("kho")) { r.checked = r.value === "0"; r.onchange = () => {
    p.n.muc = Math.max(0, Math.min(MUC.length - 1, p.mucCu + +r.value)); luuKho();
    $("mucMoi").textContent = r.value === "0" ? "" : p.n.muc === p.mucCu ? `Đang ở mức ${r.value < 0 ? "dễ" : "khó"} nhất: ${MUC[p.n.muc]}.` : `Buổi sau: ${MUC[p.n.muc]}.`; }; }
  p.mucCu = p.n.muc; $("mucMoi").textContent = "";
  $("loithoai").replaceChildren(); for (const x of p.loi) veLoi(p, x, $("loithoai"));
  p.veCau = () => { if (!s) veCauBuoi(p); };
  dich(p); // dịch nốt câu cuối
  hien("xong");
}
function veCauBuoi(p){
  const ds = [...p.moi.values()];
  $("cauBuoi").replaceChildren(...(ds.length ? ds.map(c => { const li = tao("li"), en = tao("span", "anh", c.en); en.lang = "en"; li.append(en, tao("span", "nghia", c.vi)); if (c.kq === "on") li.append(tao("span", "den", "Tự nhớ được")); return li; })
    : [tao("li", "nghia", "Lần này chưa ghi được câu tiếng Anh nào. Buổi sau, hãy nhắc lại theo gia sư.")]));
}

function nhanKhoa(t){
  const k = t.trim();
  if (k.length < 20 || k.length > 400 || /\s/.test(k)) { $("loi").textContent = "Nội dung vừa dán không giống khóa. Hãy sao chép lại khóa rồi dán."; return; }
  khoaDung = k; $("khoa").value = ""; $("loi").textContent = "";
  kho.ghi("anna_khoa", $("nho").checked ? k : ""); veNha();
}
$("dan").onclick = async () => {
  try { nhanKhoa(await navigator.clipboard.readText()); }
  catch { $("loi").textContent = "Máy không cho dán tự động. Chạm giữ ô bên dưới, chọn Dán, rồi bấm Dùng khóa này."; document.querySelector("#canKhoa details").open = true; $("khoa").focus(); }
};
$("luu").onclick = () => nhanKhoa($("khoa").value);
$("khoa").onkeydown = e => { if (e.key === "Enter") nhanKhoa($("khoa").value); };
let choXoaKhoa = 0;
$("doiKhoa").onclick = () => {
  if (Date.now() - choXoaKhoa > 5000) { choXoaKhoa = Date.now(); $("doiKhoa").textContent = "Chạm lần nữa để xóa khóa"; setTimeout(() => $("doiKhoa").textContent = "Xóa khóa Google khỏi máy này", 5000); return; }
  khoaDung = ""; kho.ghi("anna_khoa", ""); $("doiKhoa").hidden = true;
};
$("taiNghe").onchange = () => kho.ghi("anna_tai_nghe", $("taiNghe").checked ? "1" : "");
$("oTaiNghe").hidden = !IOS; $("taiNghe").checked = !!kho.doc("anna_tai_nghe");
$("chamnoi").onclick = () => batDau(); $("lai").onclick = () => batDau(); $("onNoi").onclick = () => batDau("on");
$("dung").onclick = ketThuc; $("veNha").onclick = () => hien("nha");
$("moCaiDat").onclick = () => moMan("caidat"); $("moChuDe").onclick = () => moMan("chude"); $("moCau").onclick = () => moMan("cau"); $("moHoc").onclick = () => moMan("hoc");
document.querySelector(".hieu span").textContent = TEN_TRANG;
navigator.storage?.persist?.().catch(() => {});
khoaDung = kho.doc("anna_khoa"); hien("nha");

// Chuyển nhà: trang cũ mở trang này rồi trao khóa và tiến độ trực tiếp giữa hai cửa sổ, không qua đường link hay máy chủ.
const TRANG_CU = "https://linhtrung01-netizen.github.io";
if (window.opener) {
  addEventListener("message", e => {
    const d = e.data;
    if (e.origin !== TRANG_CU || e.source !== window.opener || d?.viec !== "chuyen-nha") return;
    if (!khoaDung && typeof d.khoa === "string" && /^\S{20,400}$/.test(d.khoa)) { khoaDung = d.khoa; kho.ghi("anna_khoa", d.khoa); }
    if (!kho.doc(TEN_KHO)) {
      try { const k = JSON.parse(d.duLieu || "null"); if (k?.v === 1 && Array.isArray(k.nguoi) && k.nguoi.length) duLieu = k; } catch {}
      luuKho();
    }
    window.opener.postMessage({ viec: "da-nhan" }, TRANG_CU);
    if (!s) hien("nha");
  });
  window.opener.postMessage({ viec: "san-sang" }, TRANG_CU);
}
