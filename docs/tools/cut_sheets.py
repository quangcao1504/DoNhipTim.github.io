"""Cắt các bảng biểu tượng (lưới 3 cột x 2 hàng) thành từng tệp, nền kem -> trong suốt.
Chạy từ thư mục dự án:  python -I web/tools/cut_sheets.py assets_goc/sheets web/img
Tạo ra: img/icons/*.png|webp, img/badges/*.png|webp, img/cards/*.png|webp (256 px).
Thứ tự ô: trái -> phải, trên -> dưới. Tên None = ô trống, bỏ qua."""
import os, sys
from collections import deque
from PIL import Image

SRC, OUT = sys.argv[1], sys.argv[2]
THR = 30
LAYOUT = {
    "sheet-rooms-1.png": ("icons", ["room-w1", "room-w2", "room-w3", "room-c2", "room-c3", "room-c4"]),
    "sheet-rooms-2.png": ("icons", ["room-c5", "room-c6", "room-k1", "room-c7", "room-e1", None]),
    "sheet-games-money.png": ("icons", ["game-beat", "game-bugs", "game-match", "game-tools", "coin", "star"]),
    "sheet-stages.png": ("icons", ["stage-1", "stage-2", "stage-3", "stage-4", "stage-5", "stage-6"]),
    "sheet-badges-1.png": ("badges", ["first", "star3", "half", "all", "beat3", "bugs3"]),
    "sheet-badges-2.png": ("badges", ["match3", "combo5", "rich", "collector", "kysu", None]),
    "sheet-cards-1.png": ("cards", ["pulse-clip", "oled", "max30102", "led-pd", "esp32", "breadboard"]),
    "sheet-cards-2.png": ("cards", ["adc", "ref", "pullup", "pcb", "battery", "dupont"]),
    "sheet-cards-3.png": ("cards", ["usb", "cap", "sram", "pulse-sensor", "uno", "stm32"]),
    "sheet-cards-4.png": ("cards", ["lcd1602", "buck", None, None, None, None]),
    # đợt tổng hợp: biểu tượng giao diện, sơ đồ trạm, cấp độ
    "sheet-ui-1.png": ("icons", ["ui-camera", "ui-lock", "ui-medal", "ui-target", "ui-gift", "ui-hourglass"]),
    "sheet-ui-2.png": ("icons", ["ui-flame", "ui-sound-on", "ui-sound-off", "ui-collection", "ui-glossary", "ui-check"]),
    "sheet-ui-3.png": ("icons", ["box-safe", "box-todo", "box-info", "ui-chest-closed", "ui-chest-open", "ui-sparkle"]),
    "sheet-flow.png": ("icons", ["flow-finger", "flow-light", "flow-signal", "flow-brain", "flow-screen", None]),
    "sheet-levels.png": ("icons", ["level-1", "level-2", "level-3", "level-4", "level-5", None]),
}

def cut(cell, size=256):
    cell = cell.convert("RGBA"); w, h = cell.size; px = cell.load(); bg = px[3, 3][:3]
    def close(p): return max(abs(p[0] - bg[0]), abs(p[1] - bg[1]), abs(p[2] - bg[2])) <= THR
    outside = bytearray(w * h); dq = deque()
    for x in range(w):
        for y in (0, h - 1):
            if close(px[x, y]) and not outside[y * w + x]: outside[y * w + x] = 1; dq.append((x, y))
    for y in range(h):
        for x in (0, w - 1):
            if close(px[x, y]) and not outside[y * w + x]: outside[y * w + x] = 1; dq.append((x, y))
    while dq:
        x, y = dq.popleft()
        for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            nx, ny = x + dx, y + dy
            if 0 <= nx < w and 0 <= ny < h and not outside[ny * w + nx] and close(px[nx, ny]):
                outside[ny * w + nx] = 1; dq.append((nx, ny))
    alpha = Image.new("L", (w, h), 0); ap = alpha.load()
    for y in range(h):
        for x in range(w):
            if not outside[y * w + x]: ap[x, y] = 255
    bb = alpha.getbbox()
    if not bb or (bb[2] - bb[0]) < 20: return None
    cell.putalpha(alpha); cell = cell.crop(bb); cw, ch = cell.size
    side = max(cw, ch); pad = int(side * 0.05); side += 2 * pad
    canvas = Image.new("RGBA", (side, side), (0, 0, 0, 0)); canvas.paste(cell, ((side - cw) // 2, (side - ch) // 2), cell)
    return canvas.resize((size, size), Image.LANCZOS)

made = 0
for fn, (folder, names) in LAYOUT.items():
    p = os.path.join(SRC, fn)
    if not os.path.exists(p): print("missing", fn); continue
    sheet = Image.open(p); W, H = sheet.size; cw, ch = W // 3, H // 2
    os.makedirs(os.path.join(OUT, folder), exist_ok=True)
    for i, name in enumerate(names):
        if not name: continue
        r, c = divmod(i, 3); img = cut(sheet.crop((c * cw, r * ch, (c + 1) * cw, (r + 1) * ch)))
        if img is None: print("empty cell:", fn, i, name); continue
        base = os.path.join(OUT, folder, name); img.save(base + ".png", optimize=True); img.save(base + ".webp", "WEBP", quality=88, method=6); made += 1
print("created", made, "icons")


