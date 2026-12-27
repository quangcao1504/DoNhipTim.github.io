"""Tạo mẫu Excel chương 6: code/hr_spo2/tools/bang_so_lieu_chuong6.xlsx (không chứa số đo nào)."""
import sys
from openpyxl import Workbook
from openpyxl.chart import BarChart, Reference
from openpyxl.comments import Comment
from openpyxl.styles import Alignment, Border, Font, PatternFill, Side

OUT = sys.argv[1]
N_CSV = 1000                     # số dòng dán CSV (khoảng 16 phút, mỗi giây 1 dòng)
LAN = 5                          # số lần đo có sẵn ô (cần ít nhất 3)

F = "Arial"
F_THUONG = Font(name=F, size=10)
F_DAM = Font(name=F, size=10, bold=True)
F_TIEU_DE = Font(name=F, size=13, bold=True)
F_NHAP = Font(name=F, size=10, color="0000FF")
NEN_NHAP = PatternFill("solid", fgColor="FFFF00")
NEN_DAU = PatternFill("solid", fgColor="D9E1F2")
VIEN = Border(*(Side(style="thin", color="999999"),) * 4)
GOI = Alignment(wrap_text=True, vertical="top")

wb = Workbook()

# ---------------------------------------------------------------- Huong_dan
hd = wb.active
hd.title = "Huong_dan"
hd.column_dimensions["A"].width = 110
dong = [
    ("Bảng số liệu chương 6: so sánh nhịp tim đo bằng máy với đếm mạch tay", F_TIEU_DE),
    ("Thiết bị chỉ dùng cho học tập, không dùng để chẩn đoán y tế. Tệp này chưa có số đo nào: nhóm tự điền sau khi đo.", F_DAM),
    ("", None),
    ("CÁCH ĐỌC MÀU", F_DAM),
    ("• Ô nền vàng, chữ xanh: nhóm tự nhập. Mọi ô khác là công thức, không sửa.", None),
    ("", None),
    ("CÁC BƯỚC", F_DAM),
    ("1. Nạp firmware (bật 'In so lieu CSV qua Serial' trong menuconfig, mặc định đã bật) và mở cửa sổ theo dõi: idf.py -p COMx monitor.", None),
    ("2. Đặt ngón tay lên cảm biến, ngồi yên. Chờ khoảng 15–20 giây cho số ổn định.", None),
    ("3. Bạn thứ hai bắt mạch cổ tay người đo và đếm số nhịp trong đúng 60 giây (dùng đồng hồ bấm giờ).", None),
    ("   Lúc bắt đầu đếm, ghi giá trị t_s của dòng CSV mới nhất; hết 60 giây, ghi t_s lần nữa.", None),
    ("4. Lặp lại ít nhất 3 lần (nên đo cả 3 lần trong cùng một lần chạy, không bấm nút reset, để t_s không quay về 0).", None),
    ("5. Chép toàn bộ chữ trong cửa sổ theo dõi, dán vào ô A2 của trang CSV (mỗi dòng một ô). Dòng không bắt đầu bằng 'CSV,' sẽ tự bị bỏ qua.", None),
    ("6. Trang Do_HR: nhập t_s bắt đầu/kết thúc, số nhịp đếm tay, (nếu có) SpO₂ của máy kẹp ngón. Máy tự tính HR trung bình trong khoảng đó, sai lệch và Đạt/Không đạt.", None),
    ("   Nếu không lấy được CSV, đọc HR trên màn hình rồi nhập vào cột 'HR máy đọc trên màn hình'; cột này được ưu tiên hơn CSV.", None),
    ("7. Biểu đồ trên trang Do_HR là Hình 6.1. Chép biểu đồ sang sách (chuột phải → Sao chép → dán vào Word dưới dạng hình).", None),
    ("", None),
    ("TIÊU CHÍ ĐẠT (chốt trước khi đo, không sửa sau khi thấy kết quả)", F_DAM),
    ("• Mỗi lần đo: |HR máy − HR đếm tay| ≤ 5 nhịp/phút. Ngưỡng do nhóm chốt ngày 10/12/2026, nằm ở ô C4 trang Do_HR.", None),
    ("• Cả bài: đo ít nhất 3 lần và lần nào cũng đạt.", None),
    ("• SpO₂ chỉ để tham khảo: công thức SpO₂ = 110 − 25·R chưa được hiệu chuẩn, nên không dùng để kết luận đạt hay không.", None),
    ("", None),
    ("Ý NGHĨA CÁC CỘT CSV (một dòng mỗi lần tính, khoảng 1 giây)", F_DAM),
    ("t_s: thời gian từ lúc bật máy (giây) · ngon_tay: 1 = có ngón tay, 0 = chưa có · hr_bpm, spo2_pct, R: kết quả của lần tính đó (cửa sổ 6 giây), chưa làm mượt; 0 = chưa có số", None),
    ("ir, red: giá trị thô mới nhất của kênh hồng ngoại và kênh đỏ. Màn hình hiện số đã làm mượt (0,7 số cũ + 0,3 số mới) nên có thể lệch nhẹ so với cột hr_bpm.", None),
    ("", None),
    ("VÍ DỤ CÁCH ĐIỀN (chỉ là ví dụ định dạng, KHÔNG phải số đo của nhóm)", F_DAM),
    ("Lần 1 · ghi chú: 'Lan đo, ngón trỏ tay trái, ngồi' · t_s bắt đầu 35 · t_s kết thúc 95 · HR đếm tay 74 · SpO₂ máy kẹp: để trống nếu không có.", None),
]
for i, (chu, font) in enumerate(dong, 1):
    c = hd.cell(i, 1, chu)
    c.font = font or F_THUONG
    c.alignment = GOI

# ---------------------------------------------------------------- CSV
cs = wb.create_sheet("CSV")
tieu_de = ["Dán dòng CSV vào đây (mỗi dòng một ô)", "t_s", "ngon_tay", "hr_bpm", "spo2_pct", "R", "ir", "red"]
for j, t in enumerate(tieu_de, 1):
    c = cs.cell(1, j, t)
    c.font = F_DAM
    c.fill = NEN_DAU
    c.border = VIEN
    c.alignment = Alignment(wrap_text=True, vertical="center")
cs.column_dimensions["A"].width = 46
for col in "BCDEFGH":
    cs.column_dimensions[col].width = 10
cs.freeze_panes = "B2"
cs["A1"].comment = Comment("Dán chữ chép từ cửa sổ theo dõi Serial vào ô A2 trở xuống. "
                           "Các cột B–H tự tách số; dòng log thường và dòng tiêu đề bị bỏ qua.", "Mẫu")
for r in range(2, N_CSV + 2):
    a = cs.cell(r, 1)
    a.fill = NEN_NHAP
    a.font = F_NHAP
    for k in range(1, 8):          # trường thứ k sau chữ "CSV"
        truong = f'TRIM(MID(SUBSTITUTE(CLEAN($A{r}),",",REPT(" ",100)),{k * 100 + 1},100))'
        # MID(1/2,2,1) là dấu thập phân của máy ("." hoặc ","), để VALUE đọc đúng ở mọi cài đặt vùng
        cs.cell(r, k + 1, f'=IF(LEFT(TRIM(CLEAN($A{r})),4)<>"CSV,","",'
                          f'IFERROR(VALUE(SUBSTITUTE({truong},".",MID(1/2,2,1))),""))')
        cs.cell(r, k + 1).font = F_THUONG
        cs.cell(r, k + 1).number_format = "0.000" if k == 5 else ("0" if k in (2, 6, 7) else "0.0")

# ---------------------------------------------------------------- Do_HR
d = wb.create_sheet("Do_HR")
d["A1"] = "So sánh nhịp tim: máy đo và đếm mạch tay 60 giây (Hình 6.1)"
d["A1"].font = F_TIEU_DE
d["A2"] = "Ô vàng: nhóm nhập. Ô khác: công thức. Chưa có số đo thì để trống, không điền số giả."
d["A2"].font = F_THUONG
d["B4"] = "Ngưỡng đạt (nhịp/phút)"
d["B4"].font = F_DAM
d["C4"] = 5
d["C4"].font = F_NHAP
d["C4"].comment = Comment("Đạt khi |HR máy − HR đếm tay| không vượt quá số này. Ngưỡng do nhóm chốt ngày 10/12/2026 trước khi đo. Không sửa sau khi đã thấy kết quả.", "Mẫu")

H = 6
cot = ["Lần đo", "Ghi chú (ai đo, ngón nào, tư thế)", "t_s bắt đầu đếm (giây)", "t_s kết thúc đếm (giây)",
       "HR máy từ CSV (bpm)", "HR máy đọc trên màn hình (nếu không có CSV)", "HR máy dùng để so (bpm)",
       "HR đếm tay 60 giây (nhịp/phút)", "Sai lệch máy − tay (bpm)", "Đạt?",
       "SpO₂ máy từ CSV (%)", "SpO₂ máy kẹp ngón (nếu có, %)", "Chênh SpO₂ (tham khảo)"]
rong = [7, 30, 11, 11, 11, 14, 11, 12, 11, 10, 11, 12, 11]
for j, (t, w) in enumerate(zip(cot, rong), 1):
    c = d.cell(H, j, t)
    c.font = F_DAM
    c.fill = NEN_DAU
    c.border = VIEN
    c.alignment = Alignment(wrap_text=True, vertical="center", horizontal="center")
    d.column_dimensions[c.column_letter].width = w
d.row_dimensions[H].height = 58

TB = f"CSV!$B$2:$B${N_CSV + 1}"
for i in range(LAN):
    r = H + 1 + i
    d.cell(r, 1, f"Lần {i + 1}")
    for col in "BCDFHL":
        d[f"{col}{r}"].fill = NEN_NHAP
        d[f"{col}{r}"].font = F_NHAP
    trung_binh = lambda cot_csv: (f'=IF(OR(C{r}="",D{r}=""),"",IFERROR(AVERAGEIFS(CSV!${cot_csv}$2:${cot_csv}${N_CSV + 1},'
                                  f'{TB},">="&C{r},{TB},"<="&D{r},CSV!${cot_csv}$2:${cot_csv}${N_CSV + 1},">0"),""))')
    d[f"E{r}"] = trung_binh("D")
    d[f"G{r}"] = f'=IF(F{r}<>"",F{r},E{r})'
    d[f"I{r}"] = f'=IF(OR(G{r}="",H{r}=""),"",G{r}-H{r})'
    d[f"J{r}"] = f'=IF(I{r}="","",IF(ABS(I{r})<=$C$4,"Đạt","Không đạt"))'
    d[f"K{r}"] = trung_binh("E")
    d[f"M{r}"] = f'=IF(OR(K{r}="",L{r}=""),"",K{r}-L{r})'
    for j in range(1, 14):
        c = d.cell(r, j)
        c.border = VIEN
        if c.font != F_NHAP:
            c.font = F_THUONG
        if j in (3, 4, 5, 6, 7, 9, 11, 12, 13):
            c.number_format = "0.0"
        if j == 8:
            c.number_format = "0"

dau, cuoi = H + 1, H + LAN
t = cuoi + 2
tong = [
    ("Số lần đo đủ số liệu", f"=COUNT(I{dau}:I{cuoi})", "0"),
    ("Số lần đạt", f'=COUNTIF(J{dau}:J{cuoi},"Đạt")', "0"),
    ("Sai lệch lớn nhất (bpm)", f'=IF(COUNT(I{dau}:I{cuoi})=0,"",MAX(MAX(I{dau}:I{cuoi}),-MIN(I{dau}:I{cuoi})))', "0.0"),
    ("Kết luận", f'=IF(B{t}<3,"Chưa đủ 3 lần đo",IF(B{t + 1}=B{t},"ĐẠT","CHƯA ĐẠT"))', "@"),
]
for i, (nhan, ct, fmt) in enumerate(tong):
    d.cell(t + i, 1, nhan).font = F_DAM
    # nhãn dài nằm ở cột A (hẹp) nên tràn sang phải; giá trị đặt ở cột B? -> đặt nhãn ở A, giá trị ở cột H cho dễ nhìn
for i, (nhan, ct, fmt) in enumerate(tong):
    d.cell(t + i, 1).value = None
    d.cell(t + i, 2, nhan).font = F_DAM
    c = d.cell(t + i, 3, ct)
    c.font = F_DAM
    c.number_format = fmt
    c.border = VIEN
# sửa tham chiếu kết luận cho đúng cột C
d.cell(t + 3, 3).value = f'=IF(C{t}<3,"Chưa đủ 3 lần đo",IF(C{t + 1}=C{t},"ĐẠT","CHƯA ĐẠT"))'

ch = BarChart()
ch.type = "col"
ch.grouping = "clustered"
ch.title = "Hình 6.1. Nhịp tim: máy đo và đếm tay"
ch.y_axis.title = "Nhịp tim (nhịp/phút)"
ch.x_axis.title = "Lần đo"
ch.add_data(Reference(d, min_col=7, min_row=H, max_row=cuoi), titles_from_data=True)
ch.add_data(Reference(d, min_col=8, min_row=H, max_row=cuoi), titles_from_data=True)
ch.set_categories(Reference(d, min_col=1, min_row=dau, max_row=cuoi))
ch.series[0].tx.strRef = None
ch.series[1].tx.strRef = None
from openpyxl.chart.series import SeriesLabel
ch.series[0].tx = SeriesLabel(v="Máy đo")
ch.series[1].tx = SeriesLabel(v="Đếm tay 60 giây")
ch.roundedCorners = False
ch.legend.position = "b"
ch.legend.overlay = False
ch.title.overlay = False
ch.x_axis.title.overlay = False
ch.y_axis.title.overlay = False
ch.x_axis.delete = False
ch.y_axis.delete = False
ch.width, ch.height = 20, 10
ch.y_axis.scaling.min = 0
from openpyxl.chart.label import DataLabelList
ch.dataLabels = DataLabelList()
ch.dataLabels.showVal = True
ch.dataLabels.showSerName = False
ch.dataLabels.showCatName = False
ch.dataLabels.showLegendKey = False
ch.dataLabels.showPercent = False
d.add_chart(ch, f"B{t + 6}")
d.freeze_panes = f"B{H + 1}"

wb.active = wb.index(hd)
wb.save(OUT)
print("saved", OUT)
