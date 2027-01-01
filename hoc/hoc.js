"use strict";
// Bài học ngắn: bản đồ, các dạng bài, điểm và chuỗi ngày. Nạp sau giasu.js, trước giaodien.js.
const DIEM = { dung: 10, lai: 5, xong: 20 };
const SO_BAI = 3, NOI = 4; // mỗi chặng ba bài ngắn, phần thứ tư là nói thật với gia sư
let b = null; // bài đang học
let moChang = null; // chặng đang mở trên bản đồ

// ---- Tiến độ, lưu chung với hồ sơ từng người trong dulieu.js
function hoSo(n){ const h = n.hoc ||= {}; h.bai ||= {}; h.diem ||= {}; h.cau ||= {}; return h; }
const maBai = (c, i) => c.id + "-" + i;
function xongBai(n, c, i){ return !!hoSo(n).bai[maBai(c, i)]; }
// Chặng sau mở khi xong ba bài của chặng trước. Người đã nói được vài câu thì mọi chặng mở sẵn.
function moKhoa(n, c, i = 1){
  const k = CHANG.indexOf(c);
  if (n.muc > 0) return true;
  if (i > 1) return xongBai(n, c, i - 1);
  return k === 0 || xongBai(n, CHANG[k - 1], SO_BAI);
}
function baiKe(n){ for (const c of CHANG) for (let i = 1; i <= SO_BAI; i++) if (!xongBai(n, c, i)) return { c, i }; return null; }
function chuoiNgay(n){ // hôm nay chưa học thì chuỗi của hôm qua vẫn còn
  let k = (n.ngay[ngay()] || 0) >= 60 ? 0 : -1, so = 0;
  while ((n.ngay[ngay(k)] || 0) >= 60) { so++; k--; }
  return so;
}
function diemTuan(n){ const d = hoSo(n).diem; let t = 0; for (let i = -((new Date().getDay() + 6) % 7); i <= 0; i++) t += d[ngay(i)] || 0; return t; }
function congDiem(n, so){ const d = hoSo(n).diem, h = ngay(); d[h] = (d[h] || 0) + so; }
// Câu làm đúng ngay lần đầu thì giãn ngày ôn, làm sai thì mai ôn lại.
function ghiOn(n, en, dung){
  const h = hoSo(n).cau, k = khoaCau(en), c = h[k] ||= { bac: 0, den: ngay(1), luc: ngay() };
  if (!dung) { c.bac = 0; c.den = ngay(1); c.luc = ngay(); }
  else if (c.luc !== ngay()) { c.bac = Math.min(c.bac + 1, GIAN_CACH.length - 1); c.den = ngay(GIAN_CACH[c.bac]); c.luc = ngay(); }
}
const MOI_CAU = CHANG.flatMap(c => c.cau.map(x => ({ ...x, chang: c })));
function cauOn(n){ const h = hoSo(n).cau, t = ngay(); return MOI_CAU.filter(x => h[khoaCau(x.en)]?.den <= t).sort((a, z) => h[khoaCau(a.en)].den < h[khoaCau(z.en)].den ? -1 : 1).slice(0, 5); }

// ---- Tiếng đọc mẫu. Phát qua Web Audio để nhân vật mấp máy miệng theo và iPhone gạt im lặng vẫn nghe được.
const loa = { ra: null, kho: new Map(), nguon: null };
function moLoa(){
  try {
    if (navigator.audioSession) navigator.audioSession.type = "playback";
    if (!loa.ra || loa.ra.state === "closed") { loa.ra = new AudioContext(); loa.nut = loa.ra.createGain(); loa.nut.connect(loa.ra.destination); }
    if (loa.ra.state !== "running") loa.ra.resume();
    window.nguoi?.tieng(loa.ra, loa.nut);
  } catch {}
}
function dongLoa(){ im(); loa.ra?.close().catch(() => {}); loa.ra = null; }
function im(){ const q = loa.nguon; loa.nguon = null; try { q?.stop(); } catch {} window.nguoi?.luot(""); }
function tepTieng(t, cham){ return `hoc/am/${toi().giong === "nu" ? "anna" : "ben"}/${t.toLowerCase().replace(/[^a-z0-9' ]+/g, " ").trim().replace(/'/g, "").split(/\s+/).join("-")}${cham ? "-cham" : ""}.mp3`; }
function taiTieng(f){
  if (!loa.kho.has(f)) loa.kho.set(f, fetch(f).then(r => { if (!r.ok) throw new Error(f); return r.arrayBuffer(); }).catch(e => { loa.kho.delete(f); throw e; }));
  return loa.kho.get(f);
}
async function doc(t, cham){
  moLoa(); im(); const luot = loa.luot = (loa.luot || 0) + 1;
  try { const d = await taiTieng(tepTieng(t, cham)); await phatTieng(await loa.ra.decodeAudioData(d.slice(0)), luot); }
  catch { if (luot === loa.luot) docTo(t); } // không tải được tệp thì dùng giọng của máy
}
function phatTieng(buf, luot = loa.luot = (loa.luot || 0) + 1){
  return new Promise(xong => {
    if (luot !== loa.luot || !loa.ra) return xong();
    const q = loa.ra.createBufferSource(); q.buffer = buf; q.connect(loa.nut); loa.nguon = q; window.nguoi?.luot("giasu");
    q.onended = () => { if (loa.nguon === q) { loa.nguon = null; window.nguoi?.luot(""); } xong(); }; q.start();
  });
}
function keng(dung){
  if (!loa.ra) return; const t = loa.ra.currentTime;
  (dung ? [660, 990] : [240]).forEach((hz, i) => { const o = loa.ra.createOscillator(), g = loa.ra.createGain(), s0 = t + i * .11; o.frequency.value = hz;
    g.gain.setValueAtTime(.0001, s0); g.gain.exponentialRampToValueAtTime(.12, s0 + .015); g.gain.exponentialRampToValueAtTime(.0001, s0 + .3); o.connect(g).connect(loa.ra.destination); o.start(s0); o.stop(s0 + .32); });
}

// ---- Soạn bài
function tron(a){ a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
function boBai(c, i){
  const [a, z, d, e, g] = c.cau;
  const hoc = (x, y) => [["moi", x], ["nghia", x], ["noi", x], ["ghep", x], ["moi", y], ["nghia", y], ["noi", y], ["ghep", y]];
  if (i === 1) return [...hoc(a, z), ["cap", a, z], ["nghexep", a], ["canh", z], ["canh", a], ["nho", a], ["nho", z]];
  if (i === 2) return [["canh", tron([a, z])[0]], ...hoc(d, e), ["cap", d, e], ["nghexep", d], ["canh", e], ["canh", d], ["nho", d], ["nho", e]];
  return [["moi", g], ["nghia", g], ["noi", g], ["ghep", g], ...tron([a, z, d, e]).map(x => ["canh", x]), ["cap", a, z, d, e, g], ["nghexep", e], ["nghexep", z], ["canh", g], ...tron([a, z, d, e, g]).slice(0, 3).map(x => ["nho", x])];
}
function boOn(ds){ return [...ds.map(x => ["canh", x]), ...tron(ds).slice(0, 2).map(x => ["nghexep", x]), ...tron(ds).map(x => ["nho", x])]; }

function vaoBai(c, i, on){
  const n = toi(), viec = on ? boOn(on) : boBai(c, i);
  b = { n, c, i, on, viec: viec.map(v => ({ kieu: v[0], x: v[1], ds: v.slice(1) })), k: 0, tong: viec.length, xong: 0, diem: 0, cham: 0, dungNgay: 0, sai: new Set(), t0: Date.now(), truoc: Date.now(), giay: 0 };
  moLoa(); history.state?.man || history.pushState({ man: "bai" }, ""); hien("bai"); veViec();
  for (const x of on || c.cau) for (const f of [tepTieng(x.en), tepTieng(x.en, 1)]) taiTieng(f).catch(() => {});
}
// Chỉ tính thời gian thật sự học: mỗi bước tối đa 60 giây.
function dem(){ b.giay += Math.min(60, (Date.now() - b.truoc) / 1000); b.truoc = Date.now(); }

// ---- Vẽ từng bước
const coNguoi = { moi: 1, canh: 1, noi: 1, nho: 1 };
function veViec(){
  const v = b.viec[b.k]; huyThu(); im(); v.lan ||= 0; b.chot = false;
  const o = $("baiO"), co = !!coNguoi[v.kieu];
  $("bai").classList.toggle("co-nguoi", co); $("hoiNghi").hidden = true;
  $("baiDuoi").className = ""; $("baiBao").replaceChildren(); $("baiNut").hidden = false; $("baiPhu").hidden = true;
  veDuong(); o.replaceChildren(); $("baiThe").replaceChildren();
  ({ moi: veMoi, nghia: veNghia, ghep: veGhep, nghexep: veGhep, cap: veCap, canh: veCanh, noi: veNoi, nho: veNoi })[v.kieu](v, o);
  datNguoi(co ? "bai" : "");
  scrollTo(0, 0); o.scrollTop = 0; $("baiDe").focus({ preventScroll: true });
}
function veDuong(){ const t = b.xong / b.tong; $("duong").style.setProperty("--di", t); $("duong").setAttribute("aria-valuenow", Math.round(t * 100)); }
function de(t){ $("baiDe").textContent = t; }
function nutDuoi(chu, lam, tat){ const n = $("baiNut"); n.textContent = chu; n.disabled = !!tat; n.onclick = lam; }
function nutPhu(chu, lam){ const n = $("baiPhu"); n.hidden = !chu; n.textContent = chu || ""; n.onclick = lam; }
const HINH = { nghe: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9zM16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/></svg>', mic: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>' };
function nutNghe(en, lon){
  const k = tao("div", "nghe" + (lon ? " lon" : "")), a = tao("button", "nut-nghe"), c = tao("button", "nut-cham", "Nghe chậm");
  a.innerHTML = HINH.nghe; a.append(tao("span", "", "Nghe")); a.onclick = () => doc(en); c.onclick = () => doc(en, true); k.append(a, c); return k;
}
function theCau(en, vi){ const p = tao("p", "viet-tay", en); p.lang = "en"; $("baiThe").append(p); if (vi) $("baiThe").append(tao("p", "the-nghia", vi)); }

function veMoi(v, o){
  const x = v.x; de("Câu mới"); theCau(x.en, x.vi);
  const u = tao("ul", "manh");
  for (const [en, vi] of x.manh) { const li = tao("li"), n = tao("button"), a = tao("b", "", en); a.lang = "en"; n.append(a, tao("span", "", vi)); n.onclick = () => doc(en); li.append(n); u.append(li); }
  o.append(nutNghe(x.en), tao("p", "mo", "Chạm từng phần để nghe riêng."), u);
  nutDuoi("Tiếp tục", () => { ghiOn(b.n, x.en, true); qua(); }); doc(x.en);
}
function luaChon(o, ds, dung, lang, chon){
  const k = tao("div", "chon");
  for (const t of ds) { const n = tao("button", "", t); if (lang) n.lang = lang;
    n.setAttribute("aria-pressed", "false");
    n.onclick = () => { if (b.chot) return; for (const m of k.children) m.setAttribute("aria-pressed", m === n); chon?.(t); nutDuoi("Kiểm tra", () => { n.classList.add(t === dung ? "dung" : "sai"); if (t !== dung) [...k.children].find(m => m.textContent === dung).classList.add("dung"); cham(t === dung); }); };
    k.append(n); }
  o.append(k); nutDuoi("Kiểm tra", null, true);
}
function khac(x, so){ const c = (x.chang || b.c).cau; return tron(c.filter(y => y.en !== x.en)).slice(0, so); }
function veNghia(v, o){ de("Bạn nghe thấy câu nào?"); o.append(nutNghe(v.x.en, true)); luaChon(o, tron([v.x, ...khac(v.x, 2)]).map(y => y.vi), v.x.vi); doc(v.x.en); }
function veCanh(v, o){ de("Bạn sẽ nói gì?"); $("baiThe").append(tao("p", "canh", v.x.canh)); luaChon(o, tron([v.x, ...khac(v.x, 2)]).map(y => y.en), v.x.en, "en", t => doc(t)); }

const RIENG = /^(I|I'm|I'll|I'd|Vietnam|English)$/;
const tuSach = t => t.replace(/[.,?!]/g, "").split(" ").map(w => RIENG.test(w) ? w : w.toLowerCase());
// Viết từ nghĩa tiếng Việt thì "please", "sorry" đứng đầu hay cuối câu đều được.
function cungCau(a, z, nghe){
  const k = ds => ds.join(" ").toLowerCase(); if (k(a) === k(z)) return true; if (nghe) return false;
  const bo = ds => { const d = ds.map(w => w.toLowerCase()), i = [0, d.length - 1].find(j => /^(please|sorry|thanks|hello)$/.test(d[j])); return i == null ? "" : d[i] + "|" + d.filter((_, j) => j !== i).join(" "); };
  return bo(a) !== "" && bo(a) === bo(z);
}
function veGhep(v, o){
  const nghe = v.kieu === "nghexep", dung = tuSach(v.x.en), la = tron([...new Set(khac(v.x, 4).flatMap(y => tuSach(y.en)))].filter(w => !dung.includes(w) && !RIENG.test(w))).slice(0, 2);
  de(nghe ? "Xếp lại câu bạn nghe được" : "Xếp thành câu tiếng Anh");
  if (nghe) { o.append(nutNghe(v.x.en, true)); doc(v.x.en); } else o.append(tao("p", "de-viet", v.x.vi));
  const dong = tao("div", "dong-ke"), kho = tao("div", "kho-tu"); dong.setAttribute("aria-label", "Câu của bạn"); dong.lang = kho.lang = "en";
  const lay = [];
  const ve = () => { nutDuoi("Kiểm tra", () => { const ok = cungCau(lay.map(t => t.tu), dung, nghe); dong.classList.add(ok ? "dung" : "sai"); cham(ok); }, !lay.length); };
  for (const w of tron([...dung, ...la])) {
    const cho = tao("span", "cho"), t = tao("button", "the-tu", w); t.tu = w; cho.append(t); kho.append(cho);
    t.onclick = () => { if (b.chot) return; const i = lay.indexOf(t); cho.style.width = cho.offsetWidth + "px";
      if (i < 0) { lay.push(t); dong.append(t); } else { lay.splice(i, 1); cho.append(t); } ve(); };
  }
  o.append(dong, kho); ve();
}
function veCap(v, o){
  const cap = [], co = new Set();
  for (const [en, vi] of tron(v.ds.flatMap(x => x.manh))) { const a = en.toLowerCase(); if (cap.length < 4 && !co.has(a) && !co.has(vi)) { co.add(a).add(vi); cap.push([en, vi]); } }
  de("Ghép từng cặp cùng nghĩa");
  const k = tao("div", "cap"), cot = [tao("div"), tao("div")]; let chon = null, con = cap.length, sach = true;
  const nut = (p, i) => { const n = tao("button", "", p[i]); if (!i) n.lang = "en"; n.p = p; n.i = i; n.setAttribute("aria-pressed", "false");
    n.onclick = () => {
      if (!i) doc(p[0]);
      if (!chon || chon.i === i) { chon?.setAttribute("aria-pressed", "false"); chon = chon === n ? null : n; chon?.setAttribute("aria-pressed", "true"); return; }
      const c = chon; chon = null; c.setAttribute("aria-pressed", "false");
      if (c.p === p) { for (const m of [c, n]) { m.disabled = true; m.classList.add("dung"); } if (!--con) cham(true, sach); }
      else { sach = false; for (const m of [c, n]) { m.classList.add("sai"); setTimeout(() => m.classList.remove("sai"), 450); } }
    }; return n; };
  cot[0].append(...tron(cap).map(p => nut(p, 0))); cot[1].append(...tron(cap).map(p => nut(p, 1))); k.append(...cot); o.append(k);
  nutDuoi("Chạm hai ô cùng nghĩa", null, true);
}

// ---- Nói theo. Chạm một lần rồi nói, máy tự dừng khi im lặng. Nói chưa được cũng không bị trừ điểm.
let thuAm = null;
function huyThu(){ const t = thuAm; thuAm = null; if (!t) return; clearTimeout(t.han); t.mic?.getTracks().forEach(x => x.stop()); t.vao?.close().catch(() => {}); if (navigator.audioSession) navigator.audioSession.type = "playback"; }
function veNoi(v, o){
  const x = v.x, nho = v.kieu === "nho"; v.thu = 0;
  if (b.khongNoi) { b.xong++; return qua(true); }
  de(nho ? "Tự nhớ và nói ra" : "Nghe rồi nói theo");
  nho ? $("baiThe").append(tao("p", "the-nghia dam", x.vi)) : theCau(x.en, x.vi);
  const m = tao("button", "mic"), t = tao("p", "mic-chu", "Chạm rồi nói, máy tự dừng khi bạn nói xong"), kq = tao("div", "kq-noi");
  m.innerHTML = HINH.mic; m.append(tao("span", "an", "Nói")); t.setAttribute("role", "status");
  const ng = nutNghe(x.en); if (nho) { ng.firstChild.lastChild.textContent = "Nghe gợi ý"; }
  ng.addEventListener("click", () => { huyThu(); m.classList.remove("nghe-ban"); if (nho && !v.goi) { v.goi = true; $("baiThe").replaceChildren(); theCau(x.en, x.vi); } }, true);
  m.onclick = () => thuAm ? dungThu() : noiThu(v, m, t, kq);
  o.append(ng, m, t, kq);
  nutDuoi("Bỏ qua câu này", () => { b.xong++; qua(true); }); $("baiNut").classList.add("nhe");
  nutPhu("Giờ không nói được", () => { b.khongNoi = true; b.xong++; qua(true); });
  if (!nho) doc(x.en);
}
async function noiThu(v, m, t, kq){
  im(); kq.replaceChildren(); const p = thuAm = { goi: [], noi: 0, t0: Date.now() };
  const baoLoi = l => { if (thuAm === p) huyThu(); m.classList.remove("nghe-ban"); t.textContent = l; };
  try {
    if (!navigator.mediaDevices?.getUserMedia || !window.AudioWorkletNode) return baoLoi("Nơi đang mở không dùng được micro. Hãy mở bằng Safari hoặc Chrome.");
    if (navigator.audioSession) navigator.audioSession.type = "play-and-record";
    p.vao = new AudioContext(); await Promise.all([p.vao.resume(), p.vao.audioWorklet.addModule("mic.js")]);
    p.mic = await navigator.mediaDevices.getUserMedia({ audio: { channelCount: 1, echoCancellation: true, noiseSuppression: true, autoGainControl: true } });
    if (thuAm !== p) { p.mic.getTracks().forEach(x => x.stop()); return; }
    const nut = new AudioWorkletNode(p.vao, "mic"), cam = p.vao.createGain(); cam.gain.value = 0;
    p.vao.createMediaStreamSource(p.mic).connect(nut).connect(cam).connect(p.vao.destination);
    p.t0 = Date.now(); let nen = .02, im2 = 0;
    nut.port.onmessage = e => { // gói 40 ms; im khoảng 1,2 giây sau khi đã nói thì dừng
      if (thuAm !== p) return; p.goi.push(new Int16Array(e.data.o)); const to = e.data.m; m.style.setProperty("--to", Math.min(1, to * 2.5).toFixed(2));
      if (p.goi.length < 6) nen = Math.max(nen, Math.min(.08, to)); else if (to > nen * 1.8) { p.noi++; im2 = 0; } else im2++;
      if (p.noi > 4 && im2 > 30 || p.goi.length > 200) dungThu();
    };
    p.xong = () => chamNoi(v, p, m, t, kq);
    m.classList.add("nghe-ban"); t.textContent = "Đang nghe bạn nói";
  } catch (e) { baoLoi(e.name === "NotAllowedError" ? "Micro đang bị chặn. Cho phép micro trong trình duyệt, hoặc bấm Bỏ qua câu này." : "Không mở được micro: " + e.message); }
}
function dungThu(){ const p = thuAm; if (!p?.xong) return; const x = p.xong; p.xong = null; huyThu(); x(); }
function wav(goi){
  const n = goi.reduce((t, g) => t + g.length, 0), d = new DataView(new ArrayBuffer(44 + n * 2)), c = (o, t) => [...t].forEach((k, i) => d.setUint8(o + i, k.charCodeAt(0)));
  c(0, "RIFF"); d.setUint32(4, 36 + n * 2, true); c(8, "WAVEfmt "); d.setUint32(16, 16, true); d.setUint16(20, 1, true); d.setUint16(22, 1, true); d.setUint32(24, 16000, true); d.setUint32(28, 32000, true); d.setUint16(32, 2, true); d.setUint16(34, 16, true); c(36, "data"); d.setUint32(40, n * 2, true);
  let o = 44; for (const g of goi) for (const s of g) { d.setInt16(o, s, true); o += 2; } return d.buffer;
}
const LOI_DAN_NGHE = "Chép lại đúng từng từ tiếng Anh nghe được trong đoạn ghi âm của người Việt mới học. Không sửa lỗi, không đoán thêm từ. Không nghe thấy tiếng nói thì để trống.";
async function nghe(am){
  for (const ma of MODEL_DICH) {
    const r = await fetch(URL_DICH(ma), { method: "POST", signal: AbortSignal.timeout(12000), headers: { "content-type": "application/json", "x-goog-api-key": khoaDung },
      body: JSON.stringify({ systemInstruction: { parts: [{ text: LOI_DAN_NGHE }] }, contents: [{ role: "user", parts: [{ inlineData: { mimeType: "audio/wav", data: b64(am) } }] }],
        generationConfig: { temperature: 0, responseMimeType: "application/json", responseSchema: { type: "OBJECT", required: ["loi"], properties: { loi: { type: "STRING" } } } } }) });
    if ([400, 404, 429].includes(r.status)) continue;
    if (!r.ok) throw new Error("nghe " + r.status);
    return JSON.parse((await r.json()).candidates[0].content.parts.map(y => y.text || "").join("")).loi || "";
  }
  throw new Error("nghe");
}
const SO = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"];
function tuNoi(t){ return tu(t.replace(/[’‘]/g, "'").replace(/viet nam/gi, "Vietnam").replace(/\b(\d|10)\b/g, k => SO[k]).replace(/\b(i)'m\b/gi, "$1 am").replace(/'ll\b/gi, " will").replace(/\b(it|that|what|where|who)'s\b/gi, "$1 is").replace(/\blet's\b/gi, "let us").replace(/n't\b/gi, " not").replace(/'d\b/gi, " would")); }
// Từ nào trong câu mẫu đã nghe được, theo dãy từ chung dài nhất.
function soNoi(loi, en){
  const a = tuNoi(loi), goc = en.split(" "), z = goc.flatMap((w, i) => tuNoi(w).map(t => ({ t, i }))), A = a.length, Z = z.length;
  const h = Array.from({ length: A + 1 }, () => new Array(Z + 1).fill(0));
  for (let i = A - 1; i >= 0; i--) for (let j = Z - 1; j >= 0; j--) h[i][j] = a[i] === z[j].t ? h[i + 1][j + 1] + 1 : Math.max(h[i + 1][j], h[i][j + 1]);
  const thieu = new Set(z.map(y => y.i)), du = {}; for (const y of z) du[y.i] = (du[y.i] || 0) + 1;
  for (let i = 0, j = 0; i < A && j < Z;) if (a[i] === z[j].t) { if (!--du[z[j].i]) thieu.delete(z[j].i); i++; j++; } else h[i + 1][j] >= h[i][j + 1] ? i++ : j++;
  return { dat: Z < 4 ? h[0][0] === Z : h[0][0] >= Math.ceil(Z * .75), tu: goc.map((w, i) => ({ w, ok: !thieu.has(i) })) };
}
async function chamNoi(v, p, m, t, kq){
  const o = b, k = b.k, con = () => b === o && b.k === k && !b.chot; m.classList.remove("nghe-ban"); v.thu++;
  if (p.noi < 3) { t.textContent = "Chưa nghe thấy bạn nói. Chạm và thử lại, nói gần máy hơn."; return; }
  const am = wav(p.goi);
  const nghe2 = async () => { moLoa(); im(); try { await phatTieng(await loa.ra.decodeAudioData(am.slice(0))); } catch {} };
  const lai = () => { const n = tao("button", "chu", "Nghe lại giọng của bạn"); n.onclick = nghe2; return n; };
  if (khoaDung) {
    t.textContent = "Đang chấm"; m.disabled = true;
    try {
      const loi = await nghe(am); if (!con()) return; m.disabled = false;
      const s2 = soNoi(loi, v.x.en), c = tao("p", "cau-noi"); c.lang = "en";
      for (const w of s2.tu) c.append(tao("span", w.ok ? "ok" : "thieu", w.w), " ");
      kq.replaceChildren(c, lai()); kq.scrollIntoView({ block: "nearest" });
      if (s2.dat) { t.textContent = ""; $("baiPhu").hidden = true; return cham(true, v.thu === 1 && !v.goi); }
      t.textContent = v.thu >= 3 ? "Khó thì để sau. Bấm tiếp tục để học câu khác." : loi ? "Nghe lại rồi nói rõ hơn phần gạch chân nhé." : "Máy chưa nghe ra câu tiếng Anh. Bạn nói lại nhé.";
      if (v.thu >= 3) { $("baiNut").textContent = "Tiếp tục"; $("baiNut").classList.remove("nhe"); }
      return;
    } catch (e) { console.warn(e); if (!con()) return; m.disabled = false; }
  }
  // Chưa có khóa Google hoặc không chấm được: nghe lại giọng mình rồi tự so với mẫu.
  t.textContent = khoaDung ? "Chưa chấm được lúc này. Bạn nghe lại và tự so với mẫu nhé." : "Nghe lại giọng mình và tự so với mẫu.";
  const d = tao("button", "nut vien", "Tôi nói được rồi"); d.onclick = () => { if (!b.chot) { $("baiPhu").hidden = true; cham(true, true); } };
  kq.replaceChildren(lai(), d); d.scrollIntoView({ block: "nearest" }); nghe2();
}

// ---- Chấm, đi tiếp
function cham(dung, ngayLanDau = true){
  if (b.chot) return; b.chot = true; const v = b.viec[b.k], noi = v.kieu === "noi" || v.kieu === "nho";
  keng(dung); dem();
  const bao = $("baiBao"); $("baiDuoi").className = dung ? "dung" : "sai"; $("baiNut").classList.remove("nhe"); nutPhu("");
  if (dung) {
    const dau = !v.lan && ngayLanDau; b.diem += dau ? DIEM.dung : DIEM.lai; b.xong++; if (dau) b.dungNgay++; veDuong(); window.nguoi?.mung();
    if (v.kieu !== "cap" && !v.lan) ghiOn(b.n, v.x.en, dau);
    bao.append(tao("b", "", dau ? "Đúng rồi" : noi ? "Nói được rồi" : "Lần này đúng rồi"));
  } else {
    b.sai.add(v.x.en); ghiOn(b.n, v.x.en, false);
    v.lan++; b.viec.push({ ...v }); // câu sai quay lại ở cuối bài
    bao.append(tao("b", "", "Câu đúng là"));
  }
  if (v.kieu !== "cap") { const a = tao("span", "anh", v.x.en); a.lang = "en"; if (!dung || v.kieu === "nghexep" || v.kieu === "nghia") bao.append(a); bao.append(tao("span", "", v.kieu === "nghia" && dung ? "" : v.x.vi)); if (!noi && v.kieu !== "canh" || !dung) setTimeout(() => b?.chot && doc(v.x.en), 350); }
  if (dung || noi) b.cham++;
  nutDuoi("Tiếp tục", () => qua()); $("baiNut").focus({ preventScroll: true });
}
function qua(daCong){
  const v = b.viec[b.k]; if (v.kieu === "moi" && !daCong) b.xong++;
  dem(); b.k++; if (b.k >= b.viec.length) return ketBai(); veViec();
}
function ketBai(){
  const p = b, n = p.n, truoc = chuoiNgay(n), tuan = diemTuan(n); b = null; huyThu(); im();
  const g = Math.max(p.giay, 60); ghiGiay(n, g); p.diem += DIEM.xong; congDiem(n, p.diem); // xong một bài luôn tính là một ngày học
  if (!p.on) { const h = hoSo(n).bai, m = maBai(p.c, p.i); h[m] = { lan: (h[m]?.lan || 0) + 1, luc: ngay() }; }
  luuKho();
  const sau = chuoiNgay(n), ke = baiKe(n);
  $("kbDe").textContent = p.on ? "Ôn xong rồi" : p.i === SO_BAI ? "Xong cả ba bài" : "Vào! Xong bài " + p.i;
  const so = [["điểm", "+" + p.diem], ["đúng ngay", `${p.dungNgay}/${p.cham}`], ["ngày liền", sau]];
  $("kbSo").replaceChildren(...so.map(([t, v]) => { const li = tao("li"); li.append(tao("b", "", v), tao("span", "", t)); return li; }));
  $("kbLoi").textContent = sau > truoc && sau > 1 ? `Bạn đã học ${sau} ngày liền.` : `Tuần này bạn được ${tuan + p.diem} điểm.`;
  const sai = [...p.sai]; $("kbSai").hidden = !sai.length;
  $("kbSai").replaceChildren(tao("h2", "", "Câu nên nghe lại"), ...sai.map(en => { const k = tao("button", "muc"), a = tao("b", "", en); a.lang = "en"; k.append(a, tao("span", "", "Nghe")); k.onclick = () => doc(en); return k; }));
  const c = $("kbKe"), noi = !p.on && p.i === SO_BAI;
  c.textContent = noi ? `Nói với ${GIONG[n.giong].ten} bằng các câu này` : ke ? ke.c === p.c ? `Học tiếp bài ${ke.i}` : `Học tiếp: ${ke.c.ten}` : "Về bản đồ";
  c.onclick = () => noi ? noiChang(p.c) : ke ? vaoBai(ke.c, ke.i) : hien("hoc");
  if (!p.on) moChang = p.c;
  hien("xongbai"); window.nguoi?.mung();
}
function noiChang(c){ dongLoa(); if (!khoaDung) { hien("nha"); $("loi").textContent = "Để nói chuyện thật, bạn cần khóa Google miễn phí. Làm hai bước dưới đây, chỉ một lần."; return; } toi().chuDe = c.id; luuKho(); batDau(); }
// Gọi từ tongKet: nói đủ một phút ở đúng chủ đề thì xong phần nói của chặng.
function ghiNoi(p, giay){ const c = p.cd && CHANG.find(x => x.id === p.cd.id); if (!c || giay < 60 || !p.loi.some(x => x.ai === "ban")) return; const h = hoSo(p.n).bai, m = maBai(c, NOI); if (!h[m]) congDiem(p.n, 30); h[m] = { lan: (h[m]?.lan || 0) + 1, luc: ngay() }; }
function hoiNghi(){ $("hoiNghi").hidden = false; $("hocTiep").focus(); }
function boBaiDo(){ if (!b) return; huyThu(); im(); dem(); const n = b.n; ghiGiay(n, b.giay); if (b.diem) congDiem(n, b.diem); luuKho(); b = null; }

// ---- Bản đồ: mỗi chặng là một đường chuyền bóng tới khung thành
function veHoc(){
  const n = toi(), ke = baiKe(n), chuoi = chuoiNgay(n), on = cauOn(n);
  moChang ||= khoaDung && CHANG.find(c => xongBai(n, c, SO_BAI) && !xongBai(n, c, NOI)) || ke?.c || CHANG[0]; // ba bài xong mà chưa nói thì mời nói trước
  $("hocSo").replaceChildren(...[[chuoi, "ngày liền"], [diemTuan(n), "điểm tuần này"]].map(([v, t]) => { const p = tao("p"); p.append(tao("b", "", v), " " + t); return p; }));
  $("nutOn").hidden = !on.length; $("nutOn").textContent = `Ôn nhanh ${on.length} câu đến hạn`; $("nutOn").onclick = () => vaoBai(null, 0, on);
  $("dsChang").replaceChildren(...CHANG.map((c, k) => {
    const o = tao("li", "chang"), mo = moKhoa(n, c), xong = [1, 2, 3, 4].filter(i => xongBai(n, c, i)).length, dang = c === moChang, d = tao("button", "chang-dau");
    d.append(tao("b", "", `Chặng ${k + 1}. ${c.ten}`), tao("span", "", xong === 4 ? "Xong" : mo ? `${xong}/4` : "Chưa mở")); d.setAttribute("aria-expanded", dang);
    d.onclick = () => { moChang = dang ? {} : c; veHoc(); }; o.append(d); if (dang) o.append(veSan(n, c, mo, ke)); return o;
  }));
  const ds = [...duLieu.nguoi].sort((a, z) => diemTuan(z) - diemTuan(a));
  $("xepHang").replaceChildren(...(ds.length > 1 ? [tao("h2", "", "Bảng điểm tuần này"), (() => { const u = tao("ol"); u.append(...ds.map((x, i) => { const li = tao("li", x === n ? "nay" : ""); li.append(tao("i", "", i + 1), tao("b", "", x.ten), tao("span", "", diemTuan(x) + " điểm")); return li; })); return u; })(), tao("p", "mo", "Chỉ tính những người học chung máy này. Điểm về 0 vào thứ Hai.")] : []));
}
function veSan(n, c, mo, ke){
  const s2 = tao("div", "san-hoc"); let daKe = false;
  s2.innerHTML = '<svg class="duong-chuyen" viewBox="0 0 100 400" preserveAspectRatio="none" aria-hidden="true"><path d="M22 46C22 100 62 92 62 148S26 204 26 250S50 300 50 352"/></svg>';
  for (let i = 1; i <= 4; i++) {
    const xong = xongBai(n, c, i), duoc = i === NOI ? n.muc > 0 || xongBai(n, c, SO_BAI) : moKhoa(n, c, i), nay = duoc && !xong && !daKe; if (nay) daKe = true;
    const k = tao("button", `tram t${i}` + (xong ? " xong" : nay ? " nay" : duoc ? "" : " khoa")), ten = i === NOI ? "Nói với " + GIONG[n.giong].ten : TEN_BAI[i - 1];
    const v = tao("span", "vong"); if (i === NOI) v.innerHTML = HINH.mic; else if (xong) v.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>'; else v.textContent = i;
    const t = tao("span", "tram-chu"); t.append(tao("b", "", ten), tao("span", "", xong ? (i === NOI ? "Nói lại" : "Học lại") : nay ? (i === NOI ? "Dùng các câu vừa học" : "Khoảng 5 phút") : duoc ? "Mở sẵn" : "Chưa mở"));
    k.append(v, t); k.disabled = !duoc; k.onclick = () => i === NOI ? noiChang(c) : vaoBai(c, i); s2.append(k);
  }
  return s2;
}
function veNhaHoc(){ // thẻ ở trang đầu
  const n = toi(), ke = baiKe(n), on = cauOn(n);
  $("moHocTen").textContent = ke ? `${ke.c.ten}, bài ${ke.i}` : "Đã xong mọi bài"; $("moHocPhu").textContent = on.length ? `${on.length} câu cần ôn` : `${CHANG.filter(c => xongBai(n, c, 3)).length}/${CHANG.length} chặng`;
}
$("dongBai").onclick = hoiNghi; $("hocTiep").onclick = () => { $("hoiNghi").hidden = true; }; $("nghiBai").onclick = () => { boBaiDo(); hien("hoc"); };
$("kbMap").onclick = () => hien("hoc");
document.addEventListener("visibilitychange", () => { if (document.hidden) { if (thuAm) { huyThu(); document.querySelector(".mic")?.classList.remove("nghe-ban"); } } else if (b) b.truoc = Date.now(); });
