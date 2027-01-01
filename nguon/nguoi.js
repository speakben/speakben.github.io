// Nhân vật 3D đứng nói. Gói thành nguoi/nguoi.js bằng esbuild (xem nguon/README.md).
// Chạy tách khỏi đường tiếng: hỏng hay chậm thì trang vẫn nói chuyện bình thường với ảnh tĩnh.
import { WebGLRenderer, Scene, PerspectiveCamera, DirectionalLight, PMREMGenerator, AnimationMixer, NeutralToneMapping, LoopOnce, Mesh, SphereGeometry, PlaneGeometry, MeshStandardMaterial, MeshBasicMaterial, CanvasTexture, SRGBColorSpace, Vector3, MathUtils } from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

const KHUNG = { nha: { cao: 1, nhin: .94, xa: 5.3 }, noi: { cao: 1.53, nhin: 1.39, xa: 2.3 } };
let ve, canh, may, bong, khung = "nha", hop = null, nv = null, dangTai = "", nghe = null, luot = "", nhay = -9, cuoi = .8, truoc = 0, dongHo = 0, raf = 0;
const kho = {};

function anhBong(){ // bóng da 32 mảnh, tô bằng mảnh gần nhất
  const p = (1 + Math.sqrt(5)) / 2, d = [], m = [];
  for (const a of [-1, 1]) for (const b of [-p, p]) d.push(new Vector3(0, a, b), new Vector3(a, b, 0), new Vector3(b, 0, a));
  d.forEach(v => v.normalize());
  for (let i = 0; i < 12; i++) for (let j = i + 1; j < 12; j++) for (let k = j + 1; k < 12; k++)
    if (d[i].dot(d[j]) > .4 && d[j].dot(d[k]) > .4 && d[i].dot(d[k]) > .4) m.push(d[i].clone().add(d[j]).add(d[k]).normalize());
  const c = document.createElement("canvas"), W = c.width = 512, H = c.height = 256, x = c.getContext("2d"), a = x.createImageData(W, H), v = new Vector3();
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    const t = j / H * Math.PI, f = i / W * 2 * Math.PI; v.set(-Math.cos(f) * Math.sin(t), Math.cos(t), Math.sin(f) * Math.sin(t));
    let n1 = -9, n2 = -9, ngu = false;
    for (const q of d) { const s = v.dot(q) - .022; if (s > n1) { n2 = n1; n1 = s; ngu = true; } else if (s > n2) n2 = s; }
    for (const q of m) { const s = v.dot(q); if (s > n1) { n2 = n1; n1 = s; ngu = false; } else if (s > n2) n2 = s; }
    const mau = n1 - n2 < .006 ? [150, 140, 190] : ngu ? [58, 35, 145] : [252, 251, 255], k = (j * W + i) * 4;
    a.data.set([...mau, 255], k);
  }
  x.putImageData(a, 0, 0); const r = new CanvasTexture(c); r.colorSpace = SRGBColorSpace; r.anisotropy = 4; return r;
}
function bongDo(rong){ const c = document.createElement("canvas"); c.width = c.height = 128; const x = c.getContext("2d"), g = x.createRadialGradient(64, 64, 4, 64, 64, 64);
  g.addColorStop(0, "rgba(40,20,90,.5)"); g.addColorStop(1, "rgba(40,20,90,0)"); x.fillStyle = g; x.fillRect(0, 0, 128, 128);
  const m = new Mesh(new PlaneGeometry(rong, rong * .7), new MeshBasicMaterial({ map: new CanvasTexture(c), transparent: true, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.y = .004; return m; }

function dung(){
  ve = new WebGLRenderer({ antialias: true, alpha: true, powerPreference: "low-power" });
  ve.toneMapping = NeutralToneMapping; ve.setPixelRatio(Math.min(devicePixelRatio, 2));
  ve.domElement.addEventListener("webglcontextlost", e => { e.preventDefault(); cancelAnimationFrame(raf); raf = 0; hop?.classList.remove("song"); });
  canh = new Scene(); may = new PerspectiveCamera(24, 1, .1, 20);
  canh.environment = new PMREMGenerator(ve).fromScene(new RoomEnvironment(), .04).texture; canh.environmentIntensity = .6;
  const den = (m, l, x, y, z) => { const d = new DirectionalLight(m, l); d.position.set(x, y, z); canh.add(d); };
  den("#fff4e2", 2.1, 1.2, 2.4, 3); den("#fff", .9, -.6, 1.3, 3); den("#ffffff", 1.8, -2.2, 2.2, -1.6); den("#ffe9b0", 1.4, 2.2, 1.6, -1.8);
  bong = new Mesh(new SphereGeometry(.11, 40, 28), new MeshStandardMaterial({ map: anhBong(), roughness: .45 })); canh.add(bong, bongDo(1.1));
  bong.bongDo = bongDo(.36); canh.add(bong.bongDo);
}

async function tai(ten){
  if (kho[ten]) return kho[ten];
  const l = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder), [a, d] = await Promise.all([l.loadAsync(`nguoi/${ten}.glb?v=1`), l.loadAsync(`nguoi/${ten}-dong.glb?v=1`)]);
  const mat = [], tron = new AnimationMixer(a.scene), dong = {};
  a.scene.traverse(o => { o.frustumCulled = false; if (o.morphTargetDictionary) mat.push(o); });
  for (const c of d.animations) dong[c.name] = tron.clipAction(c);
  dong.wave.setLoop(LoopOnce); dong.wave.clampWhenFinished = true;
  const n = kho[ten] = { ten, canh: a.scene, mat, tron, dong, nay: null, hinh: {}, chop: 2 };
  tron.addEventListener("finished", () => { if (nv === n) chonDong(); });
  return n;
}
function dat(n, ten, v){ n.hinh[ten] = v; for (const o of n.mat) { const i = o.morphTargetDictionary[ten]; if (i != null) o.morphTargetInfluences[i] = v; } }
function chay(ten){ const a = nv?.dong[ten]; if (!a || nv.nay === a) return; a.reset().setEffectiveWeight(1).play(); nv.nay ? nv.nay.crossFadeTo(a, .45, false) : 0; nv.nay = a; }
function chonDong(){ chay(luot === "giasu" ? "talk" : luot === "ban" ? "listen" : "idle_breathe"); }

// Khẩu hình đoán từ âm thanh: to nhỏ quyết định độ mở, dải tần quyết định tròn hay bẹt.
function mieng(n, dt){
  let mo = 0, tron = 0, bet = 0;
  if (nghe) {
    nghe.an.getByteFrequencyData(nghe.b); nghe.an.getFloatTimeDomainData(nghe.s); const hz = nghe.an.context.sampleRate / nghe.an.fftSize;
    const d = (a, b) => { let t = 0, i = Math.ceil(a / hz), k = 0; for (; i * hz < b; i++, k++) t += nghe.b[i]; return t / Math.max(1, k) / 255; };
    const th = d(150, 750), tr = d(750, 1900), ca = d(2200, 6000), tong = Math.sqrt(nghe.s.reduce((t, x) => t + x * x, 0) / nghe.s.length);
    mo = MathUtils.clamp((tong - .008) * 6.5, 0, 1); const s = th + tr + ca + .01; tron = MathUtils.clamp((th / s - .48) * 4, 0, 1) * mo; bet = MathUtils.clamp((ca / s - .2) * 4, 0, 1) * Math.min(1, mo * 1.6);
  }
  const k = 1 - Math.exp(-dt * 22), di = (ten, v) => dat(n, ten, MathUtils.lerp(n.hinh[ten] || 0, v, k));
  di("AA_VI_10_aa", mo * (1 - tron * .7) * .75); di("AA_VI_13_O", tron * .8); di("AA_VI_12_I", bet * .55); 
  const im = 1 - mo * .55, c = cuoi * im, k2 = 1 - Math.exp(-dt * 5), de = (ten, v) => dat(n, ten, MathUtils.lerp(n.hinh[ten] || 0, v, k2));
  de("AK_44_MouthSmileLeft", c * 1.2); de("AK_45_MouthSmileRight", c * 1.5); de("AK_28_MouthDimpleLeft", c * .7); de("AK_29_MouthDimpleRight", c * .7);
  de("AK_07_CheekSquintLeft", c * .7); de("AK_08_CheekSquintRight", c * .7); de("AK_19_EyeSquintLeft", c * .2); de("AK_20_EyeSquintRight", c * .2);
  de("AK_04_BrowOuterUpLeft", .25 + mo * .35); de("AK_05_BrowOuterUpRight", .25 + mo * .35);
}

function khungHinh(t){
  raf = requestAnimationFrame(khungHinh);
  if (!hop || document.hidden || t - truoc < 30) return; // 30 hình/giây là đủ, đỡ nóng máy
  const dt = Math.min(.1, (t - truoc) / 1000); truoc = t; dongHo += dt;
  if (!nv) return;
  nv.tron.update(dt); nv.chop -= dt; if (nv.chop < -.16) nv.chop = 2 + Math.random() * 3.5;
  const c = nv.chop < 0 ? Math.sin(-nv.chop / .16 * Math.PI) : 0; dat(nv, "AK_09_EyeBlinkLeft", c); dat(nv, "AK_10_EyeBlinkRight", c);
  cuoi = dongHo - nhay < 2.2 ? 1.35 : luot === "giasu" ? .8 : 1.1; mieng(nv, dt); veBong(dt);
  ve.render(canh, may);
}
function veBong(dt){
  const t = dongHo - nhay; let x = .4, y = .11, z = .28;
  if (khung === "noi") { // người học nói được câu mới: bóng tung lên ăn mừng
    if (t < 1.7) { const k = t / 1.7; x = -.42 + k * .12; y = .55 + Math.sin(k * Math.PI) * 1.15; z = .1; bong.rotation.x -= dt * 7; bong.rotation.z += dt * 3; bong.visible = true; } else bong.visible = false;
  } else { bong.visible = true; const n = dongHo % 6; if (n < 1.9) { const k = n % .95 / .95; y += Math.sin(k * Math.PI) * (n < .95 ? .42 : .2); bong.rotation.x += dt * 4; bong.rotation.y += dt * 2; } }
  bong.position.set(x, y, z); bong.bongDo.position.set(x, .006, z); bong.bongDo.visible = khung !== "noi"; bong.bongDo.material.opacity = 1 - Math.min(.8, y);
}
function co(){
  if (!hop) return; const w = hop.clientWidth, h = hop.clientHeight; if (!w || !h) return; const k = KHUNG[khung];
  ve.setSize(w, h); may.aspect = w / h; const xa = khung === "nha" ? k.xa * Math.max(1, .5 / may.aspect) : k.xa * Math.max(1, .62 / may.aspect);
  const lech = khung === "nha" ? -(w > 560 ? .1 : .2) * .425 * xa * may.aspect : 0; // ở trang đầu đứng lệch phải, chừa chỗ cho tấm thẻ
  may.position.set(lech, k.cao, xa); may.lookAt(lech, k.nhin, 0); may.updateProjectionMatrix();
}
const quanSat = new ResizeObserver(co);
const giam = matchMedia("(prefers-reduced-motion: reduce)").matches;

window.nguoi = {
  // Đặt nhân vật vào một khung trên trang: "nha" thấy cả người, "noi" thấy từ hông lên.
  async dat(o, kieu, ten){
    if (giam) return; if (hop && hop !== o) { quanSat.unobserve(hop); hop.classList.remove("song"); }
    hop = o; khung = kieu;
    try {
      if (!ve) dung();
      if (!o.contains(ve.domElement)) o.append(ve.domElement);
      quanSat.observe(o); co(); dangTai = ten; const n = await tai(ten); if (dangTai !== ten) return;
      if (nv !== n) { if (nv) canh.remove(nv.canh); nv = n; canh.add(n.canh); n.nay = null; n.tron.stopAllAction(); kieu === "nha" && !n.chao ? (n.chao = true, chay("wave")) : chonDong(); }
      if (!raf) raf = requestAnimationFrame(khungHinh);
      hop?.classList.add("song");
    } catch (e) { console.warn("Không dựng được nhân vật", e); o.classList.remove("song"); }
  },
  cat(){ if (hop) { quanSat.unobserve(hop); hop.classList.remove("song"); } hop = null; },
  luot(l){ if (l === luot) return; luot = l; if (nv) chonDong(); },
  tieng(ra, nut){ try { const an = ra.createAnalyser(); an.fftSize = 1024; an.smoothingTimeConstant = .35; nut.connect(an); nghe = { an, b: new Uint8Array(an.frequencyBinCount), s: new Float32Array(an.fftSize) }; } catch { nghe = null; } },
  het(){ nghe = null; },
  mung(){ nhay = dongHo; },
  get hinh(){ return nv?.hinh; }
};
dispatchEvent(new Event("nguoi-san-sang"));
