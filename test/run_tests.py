"""Chạy toàn bộ kiểm thử firmware trên máy tính, không cần ESP32.

Cần: Python 3 và gói ziglang để có trình biên dịch C:
    python -m pip install ziglang
Chạy (từ bất kỳ thư mục nào):
    python code/hr_spo2/test/run_tests.py
Ngưỡng đạt được chốt trước khi chạy, ghi ở đầu test_ppg.c và trong hàm tf_7 bên dưới.
"""
import os
import re
import subprocess
import sys

sys.stdout.reconfigure(encoding="utf-8", errors="replace")
TEST = os.path.dirname(os.path.abspath(__file__))
GOC = os.path.dirname(TEST)                       # code/hr_spo2
MAIN = os.path.join(GOC, "main")
STUBS = os.path.join(TEST, "stubs")
OUT = os.path.join(TEST, "build")
os.makedirs(OUT, exist_ok=True)

CC = [sys.executable, "-m", "ziglang", "cc"]
CHUNG = ["-std=c11", "-O2", "-ffp-contract=off", "-I", MAIN, "-I", STUBS]
NGHIEM = ["-Wall", "-Wextra", "-Werror"]
TO_HOP = [
    ("SSD1306, CSV bật", ["-DCONFIG_HRSPO2_OLED_SSD1306=1", "-DCONFIG_HRSPO2_CSV_OUTPUT=1"]),
    ("SSD1306, CSV tắt", ["-DCONFIG_HRSPO2_OLED_SSD1306=1"]),
    ("SH1106, CSV bật", ["-DCONFIG_HRSPO2_OLED_SH1106=1", "-DCONFIG_HRSPO2_CSV_OUTPUT=1"]),
    ("SH1106, CSV tắt", ["-DCONFIG_HRSPO2_OLED_SH1106=1"]),
]
TIEU_DE_CSV = "CSV,t_s,ngon_tay,hr_bpm,spo2_pct,R,ir,red"
KET_QUA = []


def chay(lenh, timeout=300):
    r = subprocess.run(lenh, capture_output=True, text=True, encoding="utf-8",
                       errors="replace", timeout=timeout)
    return r.returncode, (r.stdout or "") + (r.stderr or "")


def ghi(ma, dat, mo_ta):
    KET_QUA.append((ma, dat))
    print(f"[{'ĐẠT' if dat else 'LỖI'}] {ma}: {mo_ta}")


def tf_1_den_5():
    exe = os.path.join(OUT, "test_ppg.exe")
    rc, log = chay(CC + CHUNG + ["-Wall", "-Wno-unused-function",
                                 os.path.join(TEST, "test_ppg.c"), os.path.join(MAIN, "ppg.c"),
                                 os.path.join(TEST, "stubs_impl.c"), "-o", exe])
    if rc != 0:
        print(log)
        ghi("TF-1..5", False, "không biên dịch được test_ppg.c và ppg.c")
        return
    rc, log = chay([exe])
    print(log)
    ghi("TF-1..5", rc == 0, "chi tiết từng dòng ở trên")


def tf_6():
    # Biên dịch thật ra file .o (không dùng -fsyntax-only: zig cc trên Windows vẫn đi tìm file .obj
    # nên báo lỗi "failed to rename ... FileNotFound" dù code không sai; sửa ngày 10/12/2026).
    for i, (ten, d) in enumerate(TO_HOP):
        obj = os.path.join(OUT, f"tf6_main_{i}.o")
        rc, log = chay(CC + CHUNG + NGHIEM + d + ["-c", os.path.join(MAIN, "main.c"), "-o", obj])
        if rc:
            print(log)
        ghi("TF-6", rc == 0, f"biên dịch thử main.c ({ten}), -Wall -Wextra -Werror")
    obj = os.path.join(OUT, "tf6_ppg.o")
    rc, log = chay(CC + CHUNG + NGHIEM + ["-c", os.path.join(MAIN, "ppg.c"), "-o", obj])
    if rc:
        print(log)
    ghi("TF-6", rc == 0, "biên dịch thử ppg.c, -Wall -Wextra -Werror")


def mo_phong(ten, d):
    exe = os.path.join(OUT, f"sim_{ten}.exe")
    rc, log = chay(CC + CHUNG + ["-Wall"] + d + [os.path.join(MAIN, "main.c"),
                                                os.path.join(MAIN, "ppg.c"),
                                                os.path.join(TEST, "sim_hw.c"), "-o", exe])
    if rc:
        print(log)
        return None
    return chay([exe], timeout=120)


def tf_7():
    r = mo_phong("ssd1306_csv", TO_HOP[0][1])
    if r is None:
        ghi("TF-7", False, "không biên dịch được bản mô phỏng")
        return
    _, log = r
    dong = [l.strip() for l in log.splitlines()]
    tieu_de = [l for l in dong if l == TIEU_DE_CSV]
    csv, hong = [], 0
    for l in dong:
        if l.startswith("CSV,") and l != TIEU_DE_CSV:
            p = l.split(",")
            try:
                if len(p) != 8:
                    raise ValueError
                csv.append([float(x) for x in p[1:]])
            except ValueError:
                hong += 1
    ghi("TF-7a", len(tieu_de) == 1, f"dòng tiêu đề CSV: {len(tieu_de)} (cần đúng 1)")
    ghi("TF-7b", any(c[1] == 0 and c[0] < 12 for c in csv), "có dòng ngon_tay=0 trước giây 12")
    cuoi = [c for c in csv if c[0] >= 38]
    dat = bool(cuoi) and all(c[1] == 1 and abs(c[2] - 72) <= 2 and abs(c[3] - 95) <= 0.5 for c in cuoi)
    ghi("TF-7c", dat, "t ≥ 38 s: ngón tay = 1, |HR − 72| ≤ 2, |SpO2 − 95| ≤ 0,5 → " +
        "; ".join(f"t={c[0]:.1f} HR={c[2]:.1f} SpO2={c[3]:.1f} R={c[4]:.3f}" for c in cuoi[:3]))
    ghi("TF-7d", hong == 0 and len(csv) > 0, f"{len(csv)} dòng CSV đọc được, {hong} dòng sai dạng")
    m = re.search(r"SIM_KET_THUC t=([\d.]+) oled_byte=(\d+)", log)
    ghi("TF-7e", m is not None and "SIM_APP_MAIN_TRA_VE" not in log,
        "app_main chạy liên tục tới hết mô phỏng")
    ghi("TF-7f", m is not None and int(m.group(2)) > 0, f"OLED nhận {m.group(2) if m else 0} byte")
    print("   Mẫu log mô phỏng:")
    for l in [l for l in dong if l.startswith(("LOG", "CSV"))][:4] + [l for l in dong if l.startswith("CSV")][-2:]:
        print("     " + l)

    r = mo_phong("sh1106_khong_csv", TO_HOP[3][1])
    if r is None:
        ghi("TF-7g", False, "không biên dịch được bản mô phỏng SH1106")
        return
    _, log = r
    so_csv = sum(1 for l in log.splitlines() if l.startswith("CSV,"))
    m = re.search(r"oled_byte=(\d+)", log)
    ghi("TF-7g", so_csv == 0 and m is not None and int(m.group(1)) > 0,
        f"SH1106 + tắt CSV: {so_csv} dòng CSV (cần 0), OLED nhận {m.group(1) if m else 0} byte")


if __name__ == "__main__":
    print("== TF-1 … TF-5: thuật toán ==")
    tf_1_den_5()
    print("\n== TF-6: biên dịch thử với header giả ==")
    tf_6()
    print("\n== TF-7: chạy main.c trên phần cứng mô phỏng ==")
    tf_7()
    so_dat = sum(1 for _, d in KET_QUA if d)
    print(f"\nTỔNG KẾT: {so_dat}/{len(KET_QUA)} mục đạt")
    sys.exit(0 if so_dat == len(KET_QUA) else 1)
