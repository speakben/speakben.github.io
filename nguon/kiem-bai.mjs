// Kiểm nội dung bài học: node nguon/kiem-bai.mjs (chạy từ thư mục gốc của kho). Thêm tên tệp để ghi danh sách câu cần đọc.
import { readFileSync, writeFileSync } from "node:fs";
const g = new URL("../", import.meta.url), doc = f => readFileSync(new URL(f, g), "utf8");
const { CHU_DE, BAI_HOC, CHANG } = new Function(doc("chude.js") + doc("hoc/baihoc.js").replace(/^"use strict";/, "") + ";return{CHU_DE,BAI_HOC,CHANG}")();
const sach = t => t.toLowerCase().replace(/[^a-z' ]/g, "").trim(), loi = [];
const cau = CHU_DE.flatMap(c => c.cau.map(x => x[0]));
for (const k of Object.keys(BAI_HOC)) if (!cau.includes(k)) loi.push("Câu thừa: " + k);
for (const c of CHANG) for (const x of c.cau) {
  if (x.manh.some(m => m.length !== 2 || !m[1])) loi.push("Cụm thiếu nghĩa: " + x.en);
  if (x.manh.map(m => sach(m[0])).join(" ") !== sach(x.en)) loi.push("Cụm không ghép thành câu: " + x.en);
}
if (loi.length) { console.error(loi.join("\n")); process.exit(1); }
const doc2 = [...new Set([...CHANG.flatMap(c => c.cau.map(x => x.en)), ...CHANG.flatMap(c => c.cau.flatMap(x => x.manh.map(m => m[0])))])];
if (process.argv[2]) writeFileSync(process.argv[2], JSON.stringify(doc2));
console.log(`${CHANG.length} chặng, ${cau.length} câu, ${doc2.length} đoạn cần đọc`);
