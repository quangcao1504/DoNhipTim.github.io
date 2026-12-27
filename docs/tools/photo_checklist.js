// Tạo PHOTOS_CHECKLIST.md từ các ô ảnh thật trong content.js, kèm trạng thái đã có tệp hay chưa.
const fs = require('fs'), path = require('path');
global.window = {};
const web = path.resolve(process.argv[2] || 'web');
require(path.join(web, 'js', 'content.js'));
const C = window.CONTENT;
const exts = ['jpg', 'jpeg', 'webp', 'png'];
const have = (id) => exts.some((e) => fs.existsSync(path.join(web, 'img', 'photos', id + '.' + e)));
let total = 0, done = 0, rows = [];
C.ROOMS.forEach((r) => {
  const L = C.LESSONS[r.id];
  L.blocks.filter((b) => b.t === 'photos').forEach((b) => b.items.forEach((p) => {
    total++; const ok = have(p.id); if (ok) done++;
    rows.push(`| ${ok ? '✅' : '⬜'} | ${r.name} | \`${p.id}.jpg\` | ${p.title} | ${p.ask} | ${p.who} |`);
  }));
});
const md = `# Danh sách ảnh thực tế cần chụp

Mỗi bài có một thẻ "Thực hành: xem ảnh thực tế" với các ô chờ ảnh. Lưu ảnh vào \`web/img/photos/\` đúng tên tệp dưới đây (jpg, jpeg, webp hoặc png). Có ảnh là trang tự hiện, không cần sửa mã.

**Tiến độ: ${done}/${total} ảnh.** Tạo lại bảng này bằng lệnh: \`node web/tools/photo_checklist.js web\`.

## Quy tắc chụp
- **Không chụp mặt người.** Hỏi ý người thân (ví dụ bà) trước khi chụp.
- **Tắt vị trí (GPS)** của điện thoại khi chụp, và nên xóa thông tin vị trí khỏi ảnh trước khi đưa lên mạng.
- Ảnh **thật của nhóm**, không lấy ảnh trên mạng.
- Chụp đủ sáng, thấy rõ nhãn chân và dây. Ảnh rộng khoảng 1600 px, dưới khoảng 300 KB mỗi tệp cho nhẹ.
- Ảnh kết quả (chương 5, 6) chỉ đưa vào khi chương trình đã chạy và đo thật.

| Xong | Phòng | Tên tệp | Ảnh | Cần chụp | Người chụp |
|---|---|---|---|---|---|
${rows.join('\n')}
`;
fs.writeFileSync(path.join(web, 'PHOTOS_CHECKLIST.md'), md);
console.log('slots', total, 'have', done);

