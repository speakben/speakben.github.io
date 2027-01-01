# Nguồn của nhân vật

- Nhân vật và chuyển động: Microsoft Rocketbox (giấy phép MIT), bản glTF từ ch-bas/rocketbox-threejs v0.3.1: `Sports_Male_02`, `Female_Adult_01`.
- `ao.py` tô lại trang phục, bỏ logo và số áo. `dong.mjs` đóng gói thành `nguoi/*.glb`.
- `nguoi.js` gói bằng: `npx esbuild nguoi.js --bundle --minify --format=iife --outfile=../nguoi/nguoi.js` (cần `three`).
