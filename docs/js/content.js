/* NỘI DUNG BÀI HỌC. Nhi chỉnh ở đây, không cần sửa giao diện.
   Kiểu khối: h (tiêu đề, mở thẻ mới), p, ul, table, box (k: safe|info|todo), fig, tool, check.
   Câu hỏi: có opts + ok (chỉ số đáp án đúng) thì tự chấm; không có thì là câu tự kiểm tra (xem đáp án).
   Nội dung khớp sách STEM của nhóm (bản 13/12/2026); nguồn tài liệu ghi trong mục Tài liệu tham khảo của sách. */
(function () {
  var UNV = "chưa kiểm chứng";

  /* HÀNH TRÌNH: các chặng đi lần lượt. Mỗi phòng thuộc một chặng. */
  var STAGES = [
    { n: 1, title: "Vì sao cần đo nhịp tim?", sub: "Từ chuyện đếm mạch của em đến chiếc máy của ông bà." },
    { n: 2, title: "Máy đo nhịp tim làm được gì?", sub: "Xem máy của nhóm làm việc và biết nó chưa làm được gì." },
    { n: 3, title: "Máy hoạt động như thế nào?", sub: "Từ ngón tay, ánh sáng, tín hiệu đến con số trên màn hình." },
    { n: 4, title: "Làm sao làm ra nó?", sub: "Chọn linh kiện, lắp mạch, lập trình và kiểm thử." },
    { n: 5, title: "Kiến thức cần biết", sub: "Những môn học và kỹ năng em dùng trong quá trình làm." },
    { n: 6, title: "Mở rộng", sub: "Từ breadboard sang PCB và những ý tưởng tiếp theo." }
  ];
  var ROOMS = [
    { id: "w1", stage: 1, icon: "👵", name: "Vì sao cần nhịp tim?", sub: "Đếm mạch, các loại máy, máy của bà" },
    { id: "w2", stage: 2, icon: "📟", name: "Máy làm được gì?", sub: "Chức năng và giới hạn" },
    { id: "w3", stage: 3, icon: "🗺️", name: "Bức tranh lớn", sub: "Máy hoạt động thế nào" },
    { id: "c2", stage: 3, icon: "💡", name: "Phòng Ánh sáng", sub: "Ánh sáng và mạch máu" },
    { id: "c3", stage: 4, icon: "🧰", name: "Xưởng Linh kiện", sub: "Chọn linh kiện" },
    { id: "c4", stage: 4, icon: "🔧", name: "Phòng Lắp ráp", sub: "Lắp mạch" },
    { id: "c5", stage: 4, icon: "💻", name: "Phòng Lập trình", sub: "Xử lý tín hiệu" },
    { id: "c6", stage: 4, icon: "🔬", name: "Phòng Thử nghiệm", sub: "Kiểm thử và chia sẻ" },
    { id: "k1", stage: 5, icon: "🎒", name: "Túi kiến thức", sub: "Môn học và kỹ năng" },
    { id: "c7", stage: 6, icon: "🚀", name: "Bệ phóng PCB", sub: "Từ breadboard sang PCB" },
    { id: "e1", stage: 6, icon: "🌟", name: "Ý tưởng mở rộng", sub: "Pin, không dây, assembly…" }
  ];

  var LESSONS = {
    w1: { title: "Vì sao cần đo nhịp tim?", stem: "HĐ1: Xác định vấn đề",
      lead: "Tim đập nhanh hay chậm mỗi lúc một khác. Vì sao người ta cần một chiếc máy để đếm giúp?",
      blocks: [
        { t: "fig", file: "ch1-hero.png", alt: "Tim Tim nhìn đầu ngón tay phát sáng nhẹ, bên cạnh có biểu tượng nhịp tim.", cap: "Tim Tim tò mò khi thấy đầu ngón tay phát sáng nhẹ." },
        { t: "h", x: "Nhịp tim là gì?" },
        { t: "p", x: "Nhịp tim là số lần tim đập trong một phút. Nhịp tim không cố định: khi em ngồi yên, chạy nhảy, hồi hộp hay đang ngủ thì mỗi lúc một khác." },
        { t: "box", k: "info", title: "Câu hỏi mở đầu", x: "Sau giờ thể dục, tim em đập nhanh hơn lúc ngồi học. Nhanh hơn bao nhiêu? Làm sao biết chắc?" },
        { t: "h", x: "Ngày xưa người ta đếm thế nào?" },
        { t: "fig", file: "w1-count.png", alt: "Bạn nhỏ áp hai ngón tay lên cổ tay để đếm mạch, bên cạnh có đồng hồ bấm giờ.", cap: "Đếm mạch bằng tay: cách quen thuộc nhất." },
        { t: "p", x: "Áp hai ngón tay lên cổ tay (phía gốc ngón cái), đếm số nhịp trong 15 giây rồi nhân 4. Chỉ làm khi em thấy khỏe. Em thử máy tính nhỏ bên dưới:" },
        { t: "tool", name: "count15" },
        { t: "h", x: "Vì sao cần một chiếc máy?" },
        { t: "ul", items: ["Đếm bằng tay thì mỏi, dễ nhầm, khó đếm lâu và khó ghi lại nhiều lần.", "Máy đếm liên tục mà không mệt.", "Máy hiện kết quả rõ ràng để nhìn ngay.", "Máy tiện cho người khó tự đếm mạch."] },
        { t: "h", x: "Các loại máy quanh em" },
        { t: "fig", file: "w1-devices.png", alt: "Ba loại máy đo mạch dễ thương: máy kẹp ngón tay, đồng hồ đeo tay và máy đo huyết áp bắp tay.", cap: "Ba loại máy hay gặp (hình vẽ chung, không phải hãng nào)." },
        { t: "table", head: ["Loại máy", "Hay thấy ở đâu", "Em quan sát gì? (em điền)"], rows: [
          ["Máy kẹp ngón tay", "Kẹp vào đầu ngón tay", "Có đèn sáng không? Hiện những số nào?"],
          ["Đồng hồ hoặc vòng đeo tay", "Đeo ở cổ tay", "Mặt sau có đèn nhỏ không?"],
          ["Máy đo huyết áp bắp tay", "Quấn quanh cánh tay", "Có hiện số nhịp mạch không?"]] },
        { t: "box", k: "info", title: "Máy kẹp ngón tay đo thế nào?", x: "Máy kẹp ngón tay có đèn LED chiếu ánh sáng qua ngón tay và một bộ thu ánh sáng ở phía bên kia. Lượng ánh sáng bị máu hấp thụ thay đổi theo mức oxy, từ đó máy tính ra SpO₂ (Tổ chức Y tế Thế giới, Pulse Oximetry Training Manual, 2011). Đồng hồ đeo tay và máy đo huyết áp đo theo cách nào thì em hãy tự tìm hiểu thêm." },
        { t: "h", x: "Thử thách: chiếc máy của bà" },
        { t: "fig", file: "w1-grandma.png", alt: "Bạn nhỏ ngồi cạnh một bà cụ hiền hậu, cùng nhìn chiếc máy đo kẹp ngón tay đặt trên bàn.", cap: "Cùng bà xem chiếc máy một cách tò mò." },
        { t: "p", x: "Nhà em có ai đang dùng máy đo nhịp tim không, ví dụ ông hoặc bà? Hãy xin phép rồi cùng xem chiếc máy đó." },
        { t: "check", items: ["Em đã xin phép bà (hoặc ông) trước khi cầm máy.", "Em đã xem máy hiện những con số nào.", "Em đã xem máy thuộc loại nào (kẹp ngón tay, đeo tay hay huyết áp).", "Em đã hỏi bà dùng máy vào lúc nào.", "Em đã ghi lại ít nhất ba điều em thấy thú vị."] },
        { t: "box", k: "safe", title: "Chỉ quan sát và hỏi", x: "Em không thay bà đánh giá sức khỏe và không tự kết luận gì về các con số. Nếu bà thấy không khỏe, hãy báo người lớn hoặc nhân viên y tế. Đừng tháo máy hay bấm lung tung nếu chưa hỏi bà." },
        { t: "h", x: "So sánh: máy của bà và máy của nhóm" },
        { t: "table", head: ["Tiêu chí", "Máy của bà (em điền)", "Máy của nhóm"], rows: [
          ["Dùng để làm gì", "", "Học tập, minh họa nguyên lý"],
          ["Cách đo", "", "Ánh sáng đỏ và hồng ngoại (cảm biến MAX30102)"],
          ["Màn hình", "", "OLED hai dòng chữ lớn"],
          ["Độ tin cậy", "", "Chưa hiệu chuẩn, không dùng cho y tế"]] }
      ],
      quiz: [
        { q: "Cách đếm mạch bằng tay có nhược điểm nào?", opts: ["Không đếm được", "Mỏi, dễ nhầm, khó đếm lâu và khó ghi lại nhiều lần", "Cần có điện", "Làm hại tim"], ok: 1, a: "Máy giúp đếm liên tục, hiện rõ và đo được nhiều lần." },
        { q: "Khi xem chiếc máy của bà, việc nào ĐÚNG?", opts: ["Xin phép bà rồi quan sát và hỏi", "Tự đo rồi kết luận bà có khỏe không", "Tháo máy ra xem bên trong", "Mang máy của bà đi nộp bài thay thiết bị của nhóm"], ok: 0, a: "Chỉ quan sát và hỏi, không thay bà đánh giá sức khỏe." },
        { q: "Máy của bà và máy của nhóm khác nhau ở điểm nào quan trọng nhất?", a: "Máy của bà là thiết bị dùng thật; máy của nhóm chỉ để học tập, chưa hiệu chuẩn và không dùng cho y tế." }
      ] },

    w2: { title: "Máy đo của nhóm làm được gì?", stem: "HĐ1: Xác định vấn đề",
      lead: "Cùng xem máy của nhóm làm việc: nó biết gì và chưa biết gì.",
      blocks: [
        { t: "fig", file: "w2-hero.png", alt: "Tim Tim đứng cạnh một chiếc máy nhỏ có màn hình hiện hình trái tim, một tay chỉ vào màn hình.", cap: "Cùng xem máy của nhóm làm việc." },
        { t: "h", x: "Máy của chúng ta làm được" },
        { t: "ul", items: ["Nhận ra đã đặt ngón tay lên cảm biến hay chưa.", "Hiện nhịp tim (lần/phút).", "Hiện SpO₂ ước lượng (%), chưa hiệu chuẩn.", "Báo trạng thái: đang chờ hay đang đo."] },
        { t: "h", x: "Máy của chúng ta chưa làm được" },
        { t: "ul", items: ["Chẩn đoán hay theo dõi sức khỏe.", "Cho kết quả đã được kiểm định (chưa hiệu chuẩn, chưa đo lặp).", "Lưu lại lịch sử các lần đo.", "Chạy bằng pin (hiện cấp điện qua cáp USB)."] },
        { t: "h", x: "Thử màn hình mô phỏng" },
        { t: "p", x: "Bấm các nút để xem màn hình OLED hiện gì ở từng trạng thái. Đây là mô phỏng: số trong đó không phải số đo thật." },
        { t: "sim", name: "oled" },
        { t: "h", x: "Ba bộ phận chính" },
        { t: "table", head: ["Bộ phận", "Nhóm chọn", "Việc làm"], rows: [
          ["Cảm biến", "MAX30102", "Chiếu ánh sáng vào ngón tay và thu ánh sáng quay về"],
          ["Bộ điều khiển", "ESP32", "Đọc tín hiệu, tính nhịp tim và SpO₂"],
          ["Màn hình", "OLED SSD1306", "Hiển thị kết quả và trạng thái"]] },
        { t: "box", k: "safe", title: "An toàn và giới hạn", x: "Thiết bị này không dùng để chẩn đoán hay theo dõi sức khỏe. Con số hiển thị có thể sai lệch." }
      ],
      quiz: [
        { q: "Màn hình hiện \"Đặt ngón tay vào cảm biến\". Điều đó nghĩa là gì?", opts: ["Máy bị hỏng", "Máy chưa nhận ra ngón tay", "Nhịp tim bằng 0", "Hết pin"], ok: 1, a: "Khi chưa có ngón tay, máy nhắc em đặt ngón tay vào cảm biến." },
        { q: "Máy của nhóm KHÔNG làm việc nào sau đây?", opts: ["Hiện nhịp tim", "Chẩn đoán bệnh", "Nhận ra ngón tay", "Hiện SpO₂ ước lượng"], ok: 1, a: "Máy chỉ để học tập, không chẩn đoán hay theo dõi sức khỏe." }
      ] },

    w3: { title: "Bức tranh lớn: máy hoạt động thế nào?", stem: "HĐ2: Nghiên cứu kiến thức nền",
      lead: "Từ ngón tay đến con số trên màn hình đi qua những trạm nào?",
      blocks: [
        { t: "fig", file: "w3-bigpicture.png", alt: "Năm trạm của máy nối nhau bằng mũi tên: ngón tay, ánh sáng, tín hiệu, ESP32 tính, màn hình.", cap: "Năm trạm của máy, từ ngón tay đến màn hình." },
        { t: "h", x: "Năm trạm của máy" },
        { t: "p", x: "Bấm từng trạm để xem nó làm việc gì." },
        { t: "flow", items: [
          { icon: "☝️", title: "Ngón tay", text: "Em đặt ngón tay lên cảm biến. Mỗi nhịp tim làm lượng máu trong ngón tay thay đổi." },
          { icon: "💡", title: "Ánh sáng", text: "Cảm biến chiếu ánh sáng đỏ và hồng ngoại vào ngón tay rồi thu phần ánh sáng quay về." },
          { icon: "📈", title: "Tín hiệu", text: "Ánh sáng thu được biến thành các con số lên xuống theo nhịp tim, gọi là tín hiệu." },
          { icon: "🧠", title: "ESP32 tính", text: "ESP32 lọc nhiễu, tìm các đỉnh sóng, rồi tính nhịp tim và SpO₂ ước lượng." },
          { icon: "📺", title: "Màn hình", text: "Màn hình OLED hiện kết quả, hoặc nhắc em đặt ngón tay vào." }] },
        { t: "h", x: "Hai câu hỏi lớn" },
        { t: "ul", items: ["Vì sao ánh sáng cho biết nhịp tim? Câu trả lời ở Phòng Ánh sáng.", "Chương trình tính ra con số bằng cách nào? Câu trả lời ở Phòng Lập trình."] },
        { t: "links", items: ["c2", "c5"] }
      ],
      quiz: [
        { q: "Trạm nào tính ra nhịp tim?", opts: ["Ngón tay", "Cảm biến", "ESP32", "Cáp USB"], ok: 2, a: "ESP32 lọc tín hiệu, tìm đỉnh và tính nhịp tim." },
        { q: "Thứ tự đúng của các trạm là?", opts: ["Ngón tay → ánh sáng → tín hiệu → ESP32 tính → màn hình", "Màn hình → ESP32 → ánh sáng → ngón tay", "Ánh sáng → màn hình → ngón tay → ESP32", "ESP32 → ngón tay → màn hình → tín hiệu"], ok: 0, a: "Dữ liệu đi từ ngón tay qua cảm biến, ESP32 rồi tới màn hình." }
      ] },

    c2: { title: "Nguyên lý: ánh sáng và mạch máu", stem: "HĐ2: Nghiên cứu kiến thức nền",
      lead: "Vì sao ánh sáng qua ngón tay biết được nhịp tim?",
      blocks: [
        { t: "fig", file: "ch2-light-finger.png", alt: "Hai mặt cắt ngón tay cho thấy mạch máu giãn và thu lại dưới ánh sáng đỏ và hồng ngoại.", cap: "Mạch máu giãn rồi thu lại theo nhịp. Tia tím nhạt đại diện cho ánh sáng hồng ngoại, vốn không nhìn thấy bằng mắt." },
        { t: "h", x: "Mục tiêu" },
        { t: "ul", items: ["Giải thích vì sao ánh sáng thu được thay đổi theo nhịp tim.", "Phân biệt phần DC (ổn định) và AC (dao động).", "Tính nhịp tim từ khoảng thời gian giữa hai nhịp.", "Nói được vì sao cần hai màu ánh sáng."] },
        { t: "h", x: "Ánh sáng và máu" },
        { t: "p", x: "Mỗi nhịp tim đẩy thêm máu vào ngón tay. Máu hấp thụ ánh sáng, nên ánh sáng quay về cảm biến giảm. Khi tim giãn ra, máu ít đi và ánh sáng quay về tăng. Cách đo này gọi là PPG." },
        { t: "h", x: "Phần DC và phần AC" },
        { t: "p", x: "Tín hiệu có phần DC lớn, ổn định và phần AC nhỏ, dao động theo nhịp. Giống mực nước hồ (DC) và những gợn sóng nhỏ trên mặt hồ (AC)." },
        { t: "fig", file: "ch2-ac-dc.png", alt: "Tim Tim đứng trên lá sen và nhìn gợn sóng trên mặt hồ.", cap: "Mực nước trung bình minh họa thành phần DC. Gợn sóng quanh mực nước ấy minh họa thành phần AC." },
        { t: "h", x: "Tính nhịp tim" },
        { t: "p", x: "Nhịp tim (lần/phút) = 60 ÷ T, với T là thời gian giữa hai đỉnh sóng (giây). Em thử bên dưới." },
        { t: "tool", name: "interval" },
        { t: "h", x: "Hai màu ánh sáng" },
        { t: "p", x: "Hemoglobin có dạng mang oxy và dạng không mang oxy. Hai dạng hấp thụ ánh sáng đỏ (khoảng 660 nm) và hồng ngoại (khoảng 880 nm) khác nhau. Tỉ số R của hai màu được đổi thành SpO₂ bằng công thức thực nghiệm." },
        { t: "box", k: "info", title: "Số liệu từ đâu?", x: "Ở ánh sáng đỏ (660 nm), dạng không mang oxy (Hb) hấp thụ mạnh hơn dạng mang oxy (HbO₂) khoảng 10 lần; ở hồng ngoại (880 nm), HbO₂ hấp thụ mạnh hơn Hb khoảng 1,6 lần. Số liệu lấy từ bảng hấp thụ của hemoglobin do S. Prahl tổng hợp (OMLC); xem Hình 2.2 trong sách." },
        { t: "box", k: "safe", title: "An toàn", x: "Không chiếu đèn mạnh vào mắt khi thử đèn pin lên ngón tay." }
      ],
      quiz: [
        { q: "Hai đỉnh sóng cách nhau 0,8 giây. Nhịp tim là bao nhiêu?", opts: ["48 lần/phút", "60 lần/phút", "75 lần/phút", "80 lần/phút"], ok: 2, a: "60 ÷ 0,8 = 75 lần/phút." },
        { q: "Trong ví dụ hồ nước, những gợn sóng nhỏ là phần nào?", opts: ["DC", "AC", "R", "FIFO"], ok: 1, a: "Gợn sóng dao động theo nhịp là phần AC; mực nước hồ là phần DC." },
        { q: "Vì sao cần hai màu ánh sáng để ước lượng SpO₂?", opts: ["Cho đẹp", "Hai dạng hemoglobin hấp thụ hai màu khác nhau", "Để cảm biến sáng hơn", "Để tiết kiệm điện"], ok: 1, a: "So sánh hai màu giúp ước lượng tỉ lệ giữa hai dạng hemoglobin." }
      ] },

    c3: { title: "Chọn linh kiện", stem: "HĐ2–3: Đề xuất và chọn giải pháp",
      lead: "Chọn linh kiện như chọn dụng cụ cho một công việc.",
      blocks: [
        { t: "fig", file: "ch3-parts.png", alt: "Sáu nhân vật lần lượt là bo điều khiển, cảm biến, màn hình OLED, breadboard, dây nối và cáp USB.", cap: "Sáu thành phần dùng để lắp mô hình đo nhịp tim." },
        { t: "h", x: "Ba câu hỏi khi chọn linh kiện" },
        { t: "ul", items: ["Nó làm được việc gì?", "Nó nối được với các phần khác không (cùng giao tiếp, cùng mức điện áp)?", "Tổng chi phí là bao nhiêu, gồm cả mạch phụ và thời gian viết lại chương trình?"] },
        { t: "h", x: "Các linh kiện của nhóm" },
        { t: "table", head: ["Bộ phận", "Nhóm chọn", "Vai trò", "Vì sao"], rows: [
          ["Bộ xử lý", "ESP32 DevKit", "Chạy chương trình, đọc cảm biến", "Tốc độ đến 240 MHz, SRAM 520 KB, có Wi-Fi và Bluetooth (theo datasheet ESP32)"],
          ["Cảm biến", "MAX30102", "Phát ánh sáng đỏ và hồng ngoại, thu ánh sáng quay về", "Có cả hai màu để ước lượng SpO₂"],
          ["Màn hình", "OLED SSD1306 0,96\"", "Hiển thị kết quả", "Đủ chỗ cho hai dòng chữ lớn"],
          ["Lắp thử", "Breadboard, dây Dupont", "Nối mạch không cần hàn", "Dễ tháo lắp, sửa sai"],
          ["Nạp và cấp nguồn", "Cáp USB có dữ liệu", "Nạp chương trình và cấp điện", "Cáp chỉ sạc không nạp được"]] },
        { t: "h", x: "Phương án thay thế" },
        { t: "p", x: "Pulse Sensor chỉ đo nhịp tim. Cảm biến tính sẵn kết quả thì em ít được tìm hiểu khâu xử lý. LCD1602 cần thêm mạch chuyển I²C. Thay linh kiện thì phải kiểm tra lại chương trình, nguồn và chân nối." },
        { t: "box", k: "safe", title: "Lưu ý điện áp", x: "Nguồn 5 V của cổng USB không có nghĩa chân vào/ra chấp nhận tín hiệu 5 V. Luôn xem tài liệu trước khi nối." },
        { t: "box", k: "todo", title: "Còn thiếu", x: "Thông số kỹ thuật đã đối chiếu datasheet của hãng (xem tài liệu tham khảo trong sách). Giá linh kiện chưa ghi tên cửa hàng nên chưa đưa vào trang này." }
      ],
      quiz: [
        { q: "Chương trình cần 4 mảng số thực, mỗi mảng 150 phần tử, mỗi số 4 byte. Cần bao nhiêu byte?", opts: ["600", "1200", "2400", "4800"], ok: 2, a: "4 × 150 × 4 = 2400 byte, lớn hơn 2048 byte SRAM của Arduino Uno R3." },
        { q: "Hai màn hình cùng kích thước 128 × 64 vẫn có thể cần mã khác nhau vì…", opts: ["Màu khác nhau", "Bộ điều khiển có thể khác (ví dụ SSD1306 và SH1106)", "Dây khác nhau", "Cáp USB khác nhau"], ok: 1, a: "Mỗi bộ điều khiển có bộ lệnh riêng." }
      ] },

    c4: { title: "Lắp ráp mạch", stem: "HĐ4: Chế tạo (lắp ráp)",
      lead: "Bản vẽ trước, lắp sau, kiểm tra sau mỗi bước.",
      blocks: [
        { t: "fig", file: "ch4-hero.png", alt: "Tim Tim cầm dây nối, đang lắp mạch trên breadboard cạnh bo ESP32 và cảm biến.", cap: "Lắp từng bước, kiểm tra sau mỗi bước." },
        { t: "fig", file: "ch4-wiring.png", alt: "Sơ đồ nối dây: ESP32 nối với MAX30102 và màn OLED bằng bốn dây nguồn, GND, SDA và SCL.", cap: "Sơ đồ nối dây theo bảng nối chân: đỏ là nguồn, đen là GND, xanh dương là SDA, vàng là SCL (Hình 4.1 trong sách)." },
        { t: "h", x: "Bảng nối chân" },
        { t: "table", head: ["Dây", "ESP32", "MAX30102", "OLED"], rows: [
          ["Nguồn dương", "chân 3V3 (đối chiếu nhãn module)", "VIN", "VCC"], ["Đất (GND)", "GND", "GND", "GND"],
          ["Dữ liệu SDA", "GPIO21", "SDA", "SDA"], ["Xung nhịp SCL", "GPIO22", "SCL", "SCL"], ["Ngắt INT", "không nối", "INT", "—"]] },
        { t: "box", k: "todo", title: "Chờ xác nhận", x: "Điện áp cấp cho từng module và thứ tự chân phải xem trên đúng module của nhóm. Nhóm kiểm trên mạch thật rồi ghi lại; chưa có ảnh mạch." },
        { t: "h", x: "Các bước lắp" },
        { t: "ul", items: ["Bước 0: rút cáp USB, đọc nhãn chân trên từng module.", "Bước 1: đặt ESP32 lên breadboard, kiểm tra còn đủ lỗ.", "Bước 2: cắm MAX30102, cửa sổ quang hướng lên.", "Bước 3: cắm OLED ở nơi dễ nhìn.", "Bước 4: nối nguồn và GND, kiểm tra hai cực không chung nhóm lỗ.", "Bước 5: nối SDA và SCL.", "Bước 6: soát lại bằng mắt và chụp ảnh."] },
        { t: "box", k: "safe", title: "An toàn", x: "Chỉ đổi dây khi đã rút cáp USB. Nếu module nóng hoặc có mùi lạ, rút cáp ngay và báo giáo viên." },
        { t: "h", x: "Kiểm tra trước khi cấp điện" },
        { t: "check", items: ["Đã rút cáp USB trước khi lắp hoặc đổi dây.", "Đã đối chiếu từng dây với bảng nối chân.", "Dây cắm chắc, không có hai chân chung một lỗ.", "Hai cực nguồn không bị nối chung một nhóm lỗ.", "Dùng cáp USB có truyền dữ liệu.", "Đã xem lại kết nối cơ học khi màn hình chập chờn."] },
        { t: "h", x: "Lỗi thường gặp" },
        { t: "table", head: ["Hiện tượng", "Có thể do", "Em thử"], rows: [
          ["Máy tính không thấy board", "Cáp chỉ sạc", "Thử cáp dữ liệu khác"],
          ["Không thấy thiết bị ở địa chỉ 0x57", "SDA, SCL sai hoặc lỏng; thiếu nguồn", "Rút nguồn, soát lại dây"],
          ["Màn hình chập chờn", "Tiếp xúc kém", "Kiểm tra kết nối cơ học trước"],
          ["Màn sáng nhưng chữ lệch, có cột rác ở mép", "Màn dùng bộ điều khiển SH1106", "Đổi lựa chọn màn hình trong idf.py menuconfig (Phòng Lập trình)"],
          ["Module nóng", "Nhầm điện áp hoặc đảo cực", "Rút cáp ngay, báo giáo viên"]] }
      ],
      quiz: [
        { q: "Dây đực–đực phù hợp để làm gì?", opts: ["Nối hai lỗ trên breadboard", "Nối hai module đều có ổ cái", "Cấp điện 220 V", "Thay cáp USB"], ok: 0, a: "Cả hai đầu cần chân kim loại để cắm vào lỗ breadboard." },
        { q: "Màn hình chập chờn. Em kiểm tra gì trước?", opts: ["Mua màn hình mới", "Kết nối cơ học: dây lỏng, tiếp xúc kém", "Đổi ESP32", "Tăng điện áp"], ok: 1, a: "Kiểm tra kết nối cơ học trước khi kết luận linh kiện hỏng." },
        { q: "Khi nào được đổi dây trên mạch?", opts: ["Khi mạch đang có điện", "Chỉ khi đã rút cáp USB", "Khi module nóng lên", "Lúc nào cũng được"], ok: 1, a: "Luôn ngắt nguồn trước khi đổi dây." }
      ] },

    c5: { title: "Lập trình và xử lý tín hiệu", stem: "HĐ4: Chế tạo (lập trình)",
      lead: "Từ những con số thô của cảm biến đến nhịp tim trên màn hình.",
      blocks: [
        { t: "fig", file: "ch5-flow.png", alt: "Tim Tim đi theo năm trạm từ trái sang phải: đọc tín hiệu, lọc nhiễu, tìm đỉnh, tính nhịp tim và hiển thị.", cap: "Đọc tín hiệu → Lọc nhiễu → Tìm đỉnh → Tính nhịp tim → Hiển thị." },
        { t: "box", k: "todo", title: "Chưa có kết quả đo", x: "Chương trình đã chạy thử trên máy tính với tín hiệu giả, nhưng chưa nạp lên board và chưa đo lặp. Phòng này mô tả cách chương trình hoạt động, chưa khẳng định nó đo đúng." },
        { t: "h", x: "Mục tiêu" },
        { t: "ul", items: ["Cài ESP-IDF, nạp và xem kết quả.", "Mô tả luồng: đọc cảm biến → lọc → tìm đỉnh → tính → hiển thị.", "Giải thích vì sao tần số lấy mẫu phải khớp.", "Biết SpO₂ chỉ là ước lượng chưa hiệu chuẩn."] },
        { t: "h", x: "Nạp chương trình bằng ESP-IDF" },
        { t: "p", x: "Cài ESP-IDF v5.2 trở lên, vì chương trình dùng thư viện I²C kiểu mới có từ bản v5.2. Chép thư mục dự án vào nơi không có dấu cách, ví dụ C:\\esp\\hr_spo2. Mở cửa sổ dòng lệnh của ESP-IDF rồi chạy lần lượt: idf.py set-target esp32; idf.py menuconfig (mục \"HR SpO2 STEM\": chọn màn SSD1306 hoặc SH1106); idf.py build; idf.py -p COM3 flash monitor (thay COM3 bằng cổng của em). Thoát phần theo dõi bằng Ctrl và ]." },
        { t: "h", x: "Luồng xử lý" },
        { t: "ul", items: ["Cảm biến ra 100 mẫu/giây, trung bình 4 mẫu còn 25 mẫu/giây (FS = 25).", "Cửa sổ 150 mẫu (6 giây), cập nhật mỗi 25 mẫu (khoảng 1 giây).", "Có ngón tay khi giá trị hồng ngoại trung bình từ 30000 trở lên.", "Tách phần AC (trung bình 4 mẫu trừ trung bình 25 mẫu), rồi tìm đỉnh: lớn hơn 0,35 lần giá trị lớn nhất và cách nhau ít nhất 8 mẫu.", "Nhịp tim = 60 × FS ÷ khoảng cách trung bình giữa các đỉnh (đơn vị: mẫu).", "SpO₂ ≈ 110 − 25 × R, chỉ dùng khi 0,2 < R < 1,6; công thức gần đúng, chưa hiệu chuẩn.", "Mỗi lần tính, chương trình in một dòng bắt đầu bằng \"CSV,\" để chép vào Excel."] },
        { t: "h", x: "Vì sao tần số phải khớp?" },
        { t: "p", x: "Chương trình đổi số mẫu sang giây bằng cách chia cho FS. Nếu cảm biến ra 100 mẫu/giây mà chương trình tưởng 25, thời gian bị tính nhầm 4 lần và nhịp tim sai. Em thử:" },
        { t: "tool", name: "samples" },
        { t: "box", k: "safe", title: "Lưu ý quan trọng", x: "Công thức SpO₂ chưa được hiệu chuẩn. Con số chỉ để minh họa, không dùng để đánh giá sức khỏe." }
      ],
      quiz: [
        { q: "FS = 25 mẫu/giây. Hai đỉnh cách nhau 25 mẫu. Nhịp tim là bao nhiêu?", opts: ["25 lần/phút", "50 lần/phút", "60 lần/phút", "100 lần/phút"], ok: 2, a: "25 mẫu = 1 giây, nên nhịp tim là 60 lần/phút." },
        { q: "Cảm biến thật ra ra 100 mẫu/giây nhưng chương trình tưởng 25. Nhịp tim hiển thị sẽ…", opts: ["Lớn hơn khoảng 4 lần", "Nhỏ hơn khoảng 4 lần", "Vẫn đúng", "Bằng 0"], ok: 1, a: "Thời gian bị tính dài gấp 4 lần nên nhịp tim nhỏ hơn khoảng 4 lần." },
        { q: "Vì sao cửa sổ cần dài khoảng 6 giây?", opts: ["Cần ít nhất 3 đỉnh để có hai khoảng cách", "Để màn hình sáng hơn", "Để tiết kiệm bộ nhớ", "Không có lý do"], ok: 0, a: "Một giây thường không đủ để có ba đỉnh." }
      ] },

    c6: { title: "Kiểm thử, đánh giá và chia sẻ", stem: "HĐ4–5: Thử nghiệm; chia sẻ, điều chỉnh",
      lead: "Một con số hiện ra chưa có nghĩa là nó đúng. Hãy kiểm tra!",
      blocks: [
        { t: "fig", file: "ch6-hero.png", alt: "Tim Tim cầm kính lúp và sổ ghi, cạnh đồng hồ bấm giờ và chiếc máy nhỏ.", cap: "Đo kỹ, ghi trung thực, so sánh công bằng." },
        { t: "fig", file: "ch6-chart.png", alt: "Biểu đồ nhịp tim máy đo và đếm tay", cap: "Hình 6.1 (chưa có): biểu đồ nhịp tim máy đo và đếm tay, vẽ từ số liệu thật của nhóm bằng tệp Excel bang_so_lieu_chuong6.xlsx." },
        { t: "box", k: "todo", title: "Chưa có số liệu", x: "Nhóm chưa đo thật. Bảng kết quả để trống; chỉ điền khi đã đo và ghi đúng điều kiện đo." },
        { t: "h", x: "Kế hoạch đo" },
        { t: "ul", items: ["Dùng cùng một ngón, cùng một tay; đặt nhẹ, đều, giữ yên.", "Đo ở cùng nơi, tránh ánh sáng mạnh chiếu vào cảm biến.", "Ghi rõ đang nghỉ hay vừa vận động, và thời gian chờ cho số ổn định.", "Đo ít nhất 3 lần.", "Giá trị tham chiếu: một bạn đếm mạch cổ tay trong đúng 60 giây, cùng lúc với thiết bị.", "Tiêu chí đạt (chốt trước khi đo): mỗi lần, nhịp tim máy lệch đếm tay không quá 5 lần/phút. SpO₂ chỉ để tham khảo."] },
        { t: "h", x: "Phiếu ghi số liệu" },
        { t: "p", x: "Điền khi đo thật. Ô nào chưa đo thì ghi \"chưa xác định\"." },
        { t: "table", head: ["Lần", "Điều kiện", "HR thiết bị", "HR tham chiếu", "Ghi chú"], rows: [["1", "", "", "", ""], ["2", "", "", "", ""], ["3", "", "", "", ""]] },
        { t: "h", x: "Tính sai lệch" },
        { t: "p", x: "Sai lệch = |thiết bị − tham chiếu|. Sai lệch tương đối (%) = sai lệch ÷ tham chiếu × 100. Em tập tính với số của em:" },
        { t: "tool", name: "error" },
        { t: "h", x: "Chia sẻ và điều chỉnh" },
        { t: "ul", items: ["Trình bày cho một nhóm khác: thiết bị làm gì, đo thế nào, kết quả và hạn chế.", "Nhận ít nhất hai góp ý, chọn một điều chỉnh, đo lại.", "So sánh trước và sau, giữ điều kiện đo giống nhau."] },
        { t: "box", k: "safe", title: "Giới hạn sử dụng", x: "Dù kết quả kiểm thử tốt đến đâu, thiết bị này chỉ để học tập." }
      ],
      quiz: [
        { q: "Thiết bị hiện 72, đếm tay ra 75. Sai lệch tương đối là bao nhiêu? (số giả định để luyện tính)", opts: ["3%", "4%", "5%", "75%"], ok: 1, a: "Sai lệch 3; 3 ÷ 75 × 100 = 4%." },
        { q: "Hai lần đo ra hai số khác nhau. Em làm gì?", opts: ["Chọn số đẹp hơn", "Đo thêm, giữ điều kiện cố định và tìm nguyên nhân", "Sửa tham số cho đến khi giống", "Bỏ qua"], ok: 1, a: "Tìm nguyên nhân thay vì chỉnh tham số cho đẹp." }
      ] },

    k1: { title: "Túi kiến thức: em cần biết gì?", stem: "HĐ2: Nghiên cứu kiến thức nền",
      lead: "Làm một chiếc máy cần kiến thức của nhiều môn. Mở túi ra xem nhé!",
      blocks: [
        { t: "fig", file: "k1-knowledge.png", alt: "Bốn ngăn kiến thức: khoa học, công nghệ, tin học, toán; bạn nhỏ ôm chồng sách.", cap: "Bốn ngăn của túi kiến thức." },
        { t: "h", x: "Bốn ngăn của túi" },
        { t: "table", head: ["Môn", "Kiến thức em dùng", "Dùng ở phòng"], rows: [
          ["Khoa học tự nhiên", "Ánh sáng, hấp thụ ánh sáng, máu và oxy", "Phòng Ánh sáng"],
          ["Công nghệ", "Mạch điện, nguồn, an toàn điện, cảm biến, vi điều khiển", "Xưởng Linh kiện, Phòng Lắp ráp"],
          ["Tin học", "Thuật toán, lập trình, dữ liệu", "Phòng Lập trình"],
          ["Toán", "Nhịp mỗi phút, trung bình, tỉ lệ, sai lệch phần trăm", "Phòng Ánh sáng, Lập trình, Thử nghiệm"]] },
        { t: "box", k: "todo", title: "Cần đối chiếu", x: "Bảng này là đề xuất của nhóm; cần đối chiếu với chương trình môn học lớp 8–9." },
        { t: "h", x: "Kỹ năng cần có" },
        { t: "ul", items: ["Đọc nhãn chân và tài liệu của linh kiện trước khi nối.", "Ghi chép trung thực: số liệu chưa đo thì ghi \"chưa xác định\".", "Làm việc nhóm: ai làm phần nào thì ghi lại.", "An toàn: ngắt nguồn trước khi đổi dây."] },
        { t: "h", x: "Công cụ tra cứu" },
        { t: "p", x: "Gặp từ khó thì tra từ điển. Muốn tính nhanh thì dùng hộp công cụ. Muốn biết thêm về linh kiện thì mở bộ sưu tập thẻ." },
        { t: "links", items: ["@glossary", "@tools", "@collection"] }
      ],
      quiz: [
        { q: "Em cần đọc nhãn chân và tài liệu của linh kiện để làm gì?", opts: ["Để nối đúng và tránh hỏng linh kiện", "Để máy sáng hơn", "Để tiết kiệm dây", "Không cần thiết"], ok: 0, a: "Mỗi hãng có thứ tự chân và điện áp khác nhau." },
        { q: "Số liệu chưa đo thì em ghi gì?", opts: ["Một con số ước chừng", "Chưa xác định", "Số của bạn bên cạnh", "Bỏ trống rồi quên"], ok: 1, a: "Ghi chép trung thực: chưa đo thì ghi \"chưa xác định\"." }
      ] },

    e1: { title: "Ý tưởng mở rộng", stem: "HĐ5: Điều chỉnh, mở rộng",
      lead: "Máy đã chạy rồi, ta có thể làm gì thêm? Đây đều là ý tưởng; nhóm chưa làm.",
      blocks: [
        { t: "fig", file: "e1-ideas.png", alt: "Bạn nhỏ trước biển chỉ đường bốn hướng: pin, điện thoại, chip có dòng mã, bảng mạch in.", cap: "Bốn hướng mở rộng." },
        { t: "h", x: "Bốn hướng mở rộng" },
        { t: "table", head: ["Ý tưởng", "Cần thêm gì", "Mức độ (nhận định)"], rows: [
          ["Chạy bằng pin", "Pin, mạch sạc, mạch bảo vệ, mạch hạ áp", "Khó hơn, cần người lớn hướng dẫn"],
          ["Xem kết quả qua điện thoại", "ESP32 có Wi-Fi và Bluetooth; cần viết thêm chương trình", "Vừa"],
          ["Viết lại bằng assembly và so sánh với mã C", "Đo tốc độ, kích thước mã, bộ nhớ; chờ chốt với giảng viên", "Khó"],
          ["Bảng mạch in (PCB)", "Phần mềm thiết kế và nơi chế tạo (mức A của nhóm)", "Vừa"]] },
        { t: "box", k: "safe", title: "Pin cần cẩn thận", x: "Pin lithium (ví dụ 18650) cần mạch sạc và mạch bảo vệ phù hợp. Không nối pin tùy ý vào chân của mạch. Việc này cần người lớn hướng dẫn." },
        { t: "h", x: "Em chọn hướng nào?" },
        { t: "p", x: "Chọn một hướng và viết ba điều em cần tìm hiểu thêm. Nhớ rằng: chưa làm thì ghi là ý tưởng, không ghi là đã làm." },
        { t: "links", items: ["c7", "@collection"] }
      ],
      quiz: [
        { q: "Vì sao dùng pin lithium cần có mạch bảo vệ?", opts: ["Để pin đẹp hơn", "Để tránh sạc hoặc dùng sai gây nguy hiểm", "Để pin nhẹ hơn", "Không cần mạch bảo vệ"], ok: 1, a: "Dùng sai pin lithium có thể nguy hiểm, nên cần mạch phù hợp và người lớn hướng dẫn." },
        { q: "Ý tưởng so sánh mã C và assembly cần làm gì trước tiên?", opts: ["Chốt hướng với giảng viên", "Mua pin", "Vẽ thêm hình", "Xóa mã C"], ok: 0, a: "Phần này đang chờ chốt với giảng viên." }
      ] },

    c7: { title: "Mở rộng: từ breadboard sang PCB", stem: "HĐ5: Điều chỉnh, mở rộng",
      lead: "Sản phẩm thật dùng bảng mạch in. Vì sao?",
      blocks: [
        { t: "fig", file: "ch7-pcb.png", alt: "Tim Tim vẫy tay khi breadboard được thay bằng bảng mạch in.", cap: "Từ mạch thử trên breadboard đến bảng mạch in gọn hơn." },
        { t: "h", x: "Mục tiêu" },
        { t: "ul", items: ["Giải thích vì sao sản phẩm thật dùng PCB.", "Mô tả các bước từ sơ đồ nguyên lý đến bảng mạch.", "Nêu mức A (bảng đế) mà nhóm đã chọn."] },
        { t: "h", x: "Các bước làm PCB" },
        { t: "ul", items: ["Sơ đồ nguyên lý.", "Chọn kiểu chân (footprint).", "Bố trí và đi dây.", "Kiểm tra ERC và DRC.", "Xuất tệp chế tạo.", "Lắp và kiểm tra."] },
        { t: "h", x: "Cần chú ý" },
        { t: "ul", items: ["Hai đường SDA và SCL dùng chung cho cảm biến và màn hình.", "Điện áp từng module phải xem tài liệu.", "Tụ lọc nguồn gần chân nguồn của module.", "Cảm biến đặt gần mép bảng để dễ đặt ngón tay.", "Đổ đồng GND liền."] },
        { t: "box", k: "safe", title: "An toàn", x: "Hàn linh kiện cần người lớn hướng dẫn; không đổi dây khi mạch đang có điện." },
        { t: "box", k: "todo", title: "Chưa làm", x: "Nhóm chưa vẽ mạch, chưa chọn linh kiện cụ thể, chưa đặt làm PCB." }
      ],
      quiz: [
        { q: "Lý do nào đúng khi dùng PCB thay breadboard?", opts: ["Kết nối chắc, gọn, lặp lại được nhiều bản", "Để thiết bị chạy nhanh gấp đôi", "Để khỏi cần nguồn điện", "Vì breadboard không dùng được"], ok: 0, a: "PCB cho kết nối chắc chắn, gọn hơn và lắp được nhiều bản giống nhau." },
        { q: "ERC kiểm tra điều gì?", opts: ["Lỗi điện trên sơ đồ nguyên lý", "Màu của bảng mạch", "Giá linh kiện", "Tốc độ Wi-Fi"], ok: 0, a: "ERC kiểm tra lỗi điện trên sơ đồ; DRC kiểm tra quy tắc thiết kế trên bảng mạch." }
      ] }
  };

  /* THỰC HÀNH: ẢNH THỰC TẾ. Cuối mỗi bài (sau lý thuyết và hình minh họa) có một thẻ để xem ảnh thật.
     Mỗi ô ảnh: id (tên tệp, lưu ở img/photos/<id>.jpg), title, ask (cần chụp gì), who (ai chụp).
     Chưa có ảnh thì trang hiện hướng dẫn chụp; có ảnh thì tự hiện. Danh sách ảnh cần chụp: PHOTOS_CHECKLIST.md. */
  var PHOTO_RULE = { t: "box", k: "info", title: "Quy tắc khi chụp ảnh", x: "Không chụp mặt người. Hỏi ý người thân trước khi chụp. Tắt vị trí (GPS) của điện thoại. Chỉ đưa ảnh thật của nhóm, không dùng ảnh lấy trên mạng." };
  var PRACTICE = {
    w1: [
      { t: "p", x: "Em đã đọc và xem hình vẽ rồi. Giờ là lúc nhìn đồ thật! Hãy xin phép bà (hoặc ông) rồi cùng chụp chiếc máy đo để so với hình minh họa." },
      { t: "photos", items: [
        { id: "w1-grandma-device", title: "Chiếc máy đo của bà (hoặc ông)", ask: "Chụp riêng chiếc máy đặt trên bàn, thấy rõ mặt trước và màn hình. Không chụp mặt người.", who: "Em, sau khi xin phép bà" },
        { id: "w1-device-detail", title: "Cận cảnh phần có đèn hoặc cảm biến", ask: "Chụp gần phần có đèn nhỏ hoặc chỗ kẹp ngón tay (nếu có). Chỉ nhìn, không tháo máy.", who: "Em" }] },
      PHOTO_RULE,
      { t: "p", x: "So sánh: chiếc máy thật giống và khác hình vẽ ở đâu? Em ghi lại hai điều." },
      { t: "check", items: ["Em đã xin phép trước khi chụp.", "Em đã so sánh máy thật với hình minh họa."] }
    ],
    w2: [
      { t: "p", x: "Xem máy của nhóm khi chạy thật, rồi so với màn hình mô phỏng ở trên: giống và khác ở đâu?" },
      { t: "photos", items: [
        { id: "w2-no-finger", title: "Màn hình khi chưa đặt ngón tay", ask: "Chụp OLED lúc đang nhắc đặt ngón tay vào cảm biến.", who: "Phần cứng (Quang)" },
        { id: "w2-measuring", title: "Màn hình khi đang đo", ask: "Chụp OLED lúc đang đo, có ngón tay đặt trên cảm biến. Không chụp mặt người.", who: "Phần cứng (Quang)" },
        { id: "w2-whole-device", title: "Cả máy nhìn từ trên xuống", ask: "Chụp ESP32, cảm biến và OLED trên breadboard, đủ sáng, thấy rõ các bộ phận.", who: "Phần cứng (Quang)" }] },
      PHOTO_RULE
    ],
    w3: [
      { t: "p", x: "Tìm trên ảnh thật năm trạm của máy: ngón tay, ánh sáng, tín hiệu, ESP32, màn hình. Trạm nào em nhìn thấy được, trạm nào chỉ có trong chương trình?" },
      { t: "photos", items: [{ id: "w3-parts-linked", title: "Các bộ phận thật nối với nhau", ask: "Chụp ESP32, cảm biến, OLED và dây nối trong một khung hình. Có thể dán nhãn giấy cho từng bộ phận.", who: "Phần cứng (Quang)" }] }
    ],
    c2: [
      { t: "p", x: "Thử thật nhé: so ảnh em chụp với hình vẽ ở phần đầu bài. Ánh sáng trong ảnh thật đi vào ngón tay giống hình vẽ ở chỗ nào?" },
      { t: "photos", items: [
        { id: "c2-flashlight", title: "Thí nghiệm đèn pin soi ngón tay", ask: "Trong phòng tối, áp đèn pin điện thoại vào đầu ngón tay rồi chụp đầu ngón tay sáng đỏ hồng. Không chiếu vào mắt.", who: "Em hoặc nhóm" },
        { id: "c2-led-closeup", title: "Cận cảnh cửa sổ quang của cảm biến", ask: "Chụp cận cảnh hai đèn và bộ thu ánh sáng trên MAX30102, lúc chưa cấp điện.", who: "Phần cứng (Quang)" }] },
      PHOTO_RULE
    ],
    c3: [
      { t: "p", x: "Đây là các linh kiện thật nhóm đã chọn. So với hình vẽ dễ thương: hình dạng, số chân, cổng cắm giống và khác ở đâu?" },
      { t: "photos", items: [
        { id: "c3-all-parts", title: "Tất cả linh kiện bày trên bàn", ask: "Bày ESP32, cảm biến, OLED, breadboard, dây và cáp USB, chụp từ trên xuống.", who: "Phần cứng (Quang)" },
        { id: "c3-esp32", title: "Bo ESP32 thật", ask: "Chụp mặt trước, thấy rõ nhãn chân và cổng USB.", who: "Phần cứng (Quang)" },
        { id: "c3-sensor", title: "Module cảm biến thật", ask: "Chụp mặt có cửa sổ quang và mặt có nhãn chân.", who: "Phần cứng (Quang)" },
        { id: "c3-oled", title: "Màn hình OLED thật", ask: "Chụp mặt trước và nhãn chân bốn chân.", who: "Phần cứng (Quang)" }] },
      PHOTO_RULE
    ],
    c4: [
      { t: "p", x: "Đối chiếu từng ảnh thật với bảng nối chân ở trên. Mỗi ảnh nên thấy rõ nhãn chân và màu dây." },
      { t: "photos", items: [
        { id: "c4-step1", title: "Bước 1: ESP32 trên breadboard", ask: "Chụp từ trên xuống, thấy ESP32 đã đặt đúng chỗ.", who: "Phần cứng (Quang)" },
        { id: "c4-step2", title: "Bước 2: gắn cảm biến và OLED", ask: "Chụp hai module đã cắm, cửa sổ quang hướng lên.", who: "Phần cứng (Quang)" },
        { id: "c4-step3", title: "Bước 3: nối nguồn và GND", ask: "Chụp hai dây nguồn và GND đã nối.", who: "Phần cứng (Quang)" },
        { id: "c4-step4", title: "Bước 4: nối SDA và SCL", ask: "Chụp hai dây SDA và SCL, thấy rõ nối tới đâu.", who: "Phần cứng (Quang)" },
        { id: "c4-done", title: "Mạch hoàn chỉnh nhìn từ trên xuống", ask: "Chụp toàn bộ mạch, đủ sáng, khi chưa cấp điện.", who: "Phần cứng (Quang)" },
        { id: "c4-mistake", title: "Một lỗi nhóm đã gặp và cách sửa", ask: "Chụp ảnh lỗi (ví dụ dây lỏng, cắm nhầm) và ảnh sau khi sửa. Nếu chưa gặp lỗi thì bỏ ô này.", who: "Cả nhóm" }] },
      { t: "check", items: ["Mỗi ảnh đều thấy rõ nhãn chân.", "Em đã đối chiếu ảnh với bảng nối chân."] },
      PHOTO_RULE
    ],
    c5: [
      { t: "p", x: "Chỉ đưa ảnh vào đây khi chương trình đã chạy thật. Chưa chạy thì để ô trống, đừng dùng ảnh của nơi khác." },
      { t: "photos", items: [
        { id: "c5-build", title: "Cửa sổ lệnh khi nạp chương trình", ask: "Chụp màn hình lúc chạy idf.py build hoặc flash. Che thông tin cá nhân nếu có.", who: "Phần cứng (Quang)" },
        { id: "c5-monitor", title: "Dòng chữ chương trình in ra", ask: "Chụp màn hình phần theo dõi (monitor) khi cảm biến đang làm việc.", who: "Phần cứng (Quang)" },
        { id: "c5-oled-result", title: "OLED hiện kết quả khi đo", ask: "Chụp OLED lúc hiện nhịp tim, ghi rõ điều kiện đo. Không chụp mặt người.", who: "Phần cứng (Quang)" }] },
      PHOTO_RULE
    ],
    c6: [
      { t: "p", x: "Ảnh giúp người khác tin kết quả của nhóm: họ thấy em đo thế nào. Số liệu thì chỉ điền khi đã đo thật." },
      { t: "photos", items: [
        { id: "c6-setup", title: "Cách đặt ngón tay khi đo", ask: "Chụp cận cảnh ngón tay đặt nhẹ, che kín cửa sổ quang. Không chụp mặt người.", who: "Phần cứng (Quang)" },
        { id: "c6-table", title: "Phiếu ghi số liệu đã điền", ask: "Chụp phiếu ghi tay hoặc bảng nhóm đã ghi, rõ chữ.", who: "Cả nhóm" },
        { id: "c6-team", title: "Nhóm đang đo và so sánh", ask: "Chụp bàn đo (máy, đồng hồ bấm giờ, phiếu ghi). Không chụp mặt người.", who: "Cả nhóm" }] },
      PHOTO_RULE
    ],
    c7: [
      { t: "p", x: "Xem thiết kế PCB thật của nhóm. So với hình vẽ: bảng thật có gì khác so với tưởng tượng?" },
      { t: "photos", items: [
        { id: "c7-schematic", title: "Sơ đồ nguyên lý trong KiCad", ask: "Chụp màn hình sơ đồ nguyên lý của nhóm.", who: "Người vẽ PCB" },
        { id: "c7-layout", title: "Bản vẽ PCB trong KiCad", ask: "Chụp màn hình bản vẽ bố trí và đi dây.", who: "Người vẽ PCB" },
        { id: "c7-pcb-real", title: "Bảng mạch thật nhóm nhận được", ask: "Chụp bảng mạch sau khi nhận (nếu có). Nếu chưa làm thì để trống.", who: "Người vẽ PCB" }] }
    ]
  };
  Object.keys(PRACTICE).forEach(function (id) {
    var L = LESSONS[id]; if (!L) return;
    L.blocks.push({ t: "h", x: "Thực hành: xem ảnh thực tế" });
    PRACTICE[id].forEach(function (b) { L.blocks.push(b); });
  });

  /* THẺ LINH KIỆN. Thẻ "room" mở khi hoàn thành phòng đó; thẻ "cost" đổi bằng xu.
     Thông số lấy từ khảo sát của nhóm, chưa đối chiếu datasheet (unv: true). */
  var CARDS = [
    { id: "pulse-clip", icon: "📎", name: "Máy kẹp ngón tay", kind: "Thiết bị", room: "w1", unv: true,
      what: "Kẹp vào đầu ngón tay và thường dùng ánh sáng để ước lượng nhịp mạch và SpO₂ (có nhiều loại). Đây là thiết bị dùng thật; máy của nhóm chỉ để học tập.",
      fun: "Máy kẹp thường cho ánh sáng đi xuyên qua đầu ngón tay, còn cảm biến của nhóm thu phần ánh sáng phản xạ quay về.", related: ["Cảm biến MAX30102", "Giá trị tham chiếu"] },
    { id: "oled", icon: "📺", name: "Màn hình OLED SSD1306", kind: "Linh kiện", room: "w2", unv: true,
      what: "Màn hình 0,96 inch, 128 × 64 điểm ảnh, trò chuyện qua I²C với bộ điều khiển SSD1306. Mỗi điểm ảnh tự phát sáng.",
      fun: "Điểm ảnh đen thì không phát sáng, nên chữ sáng trên nền đen nhìn rất rõ.", related: ["LCD1602", "OLED 1,3 inch dùng SH1106"] },
    { id: "max30102", icon: "🔦", name: "Cảm biến MAX30102", kind: "Linh kiện", room: "w3", unv: true,
      what: "Có LED đỏ, LED hồng ngoại, bộ thu ánh sáng và bộ chuyển đổi 18 bit. Trò chuyện qua I²C, địa chỉ 0x57 trong mã của nhóm.",
      fun: "Cảm biến có một hàng chờ FIFO chứa được 32 mẫu để ESP32 đến lấy.", related: ["Pulse Sensor", "MAX86150", "DFRobot SEN0518"] },
    { id: "led-pd", icon: "💡", name: "LED và bộ thu ánh sáng", kind: "Linh kiện", room: "c2",
      what: "LED phát ánh sáng. Bộ thu ánh sáng (photodiode) biến ánh sáng thu được thành dòng điện rất nhỏ để mạch đo.",
      fun: "Hồng ngoại là ánh sáng mắt người không nhìn thấy, nên trong hình ta vẽ bằng màu tím nhạt.", related: ["Cảm biến MAX30102", "ADC"] },
    { id: "esp32", icon: "🧠", name: "ESP32 DevKit", kind: "Linh kiện", room: "c3", unv: true,
      what: "Vi điều khiển của hãng Espressif, chạy chương trình của nhóm. Theo khảo sát: tối đa 240 MHz, SRAM 520 KB, có Wi-Fi và Bluetooth, chân vào/ra mức 3,3 V.",
      fun: "Hai chân I²C mặc định là GPIO21 (SDA) và GPIO22 (SCL).", related: ["Arduino Uno R3", "STM32F103 Blue Pill", "SRAM"] },
    { id: "breadboard", icon: "🧱", name: "Breadboard", kind: "Dụng cụ", room: "c4",
      what: "Bảng lắp thử mạch không cần hàn. Các lỗ được nối sẵn theo nhóm bên dưới; hai bên rãnh giữa không tự nối với nhau.",
      fun: "Dấu + và − chỉ là chỉ dẫn, không tự tạo ra điện áp.", related: ["Dây Dupont", "Bảng mạch in (PCB)"] },
    { id: "adc", icon: "🔢", name: "ADC (bộ chuyển đổi tương tự–số)", kind: "Khái niệm", room: "c5",
      what: "Biến một giá trị liên tục (như lượng ánh sáng) thành một con số để vi điều khiển xử lý. MAX30102 có ADC 18 bit.",
      fun: "18 bit nghĩa là mỗi mẫu là một số từ 0 đến 262143, tức là 2^18 = 262144 giá trị.", related: ["Cảm biến MAX30102", "Pulse Sensor"] },
    { id: "ref", icon: "⚖️", name: "Giá trị tham chiếu", kind: "Khái niệm", room: "c6",
      what: "Để biết con số có đúng không, ta so với một thứ đã biết: đếm mạch bằng tay, hoặc một máy đo thương mại nếu có.",
      fun: "Không máy nào đúng tuyệt đối, nên ta luôn ghi rõ là so với cái gì.", related: ["Máy kẹp ngón tay"] },
    { id: "pullup", icon: "🪢", name: "Điện trở kéo lên (pull-up)", kind: "Linh kiện", room: "k1", unv: true,
      what: "Hai đường I²C (SDA và SCL) cần điện trở kéo lên để trở về mức cao khi không ai kéo xuống. Nhiều module đã có sẵn.",
      fun: "Nối thêm mà không kiểm tra module thật thì có thể bị thừa hoặc thiếu.", related: ["Bảng mạch in (PCB)", "Cảm biến MAX30102"] },
    { id: "pcb", icon: "🟩", name: "Bảng mạch in (PCB)", kind: "Linh kiện", room: "c7",
      what: "Tấm mạch có các đường đồng nối linh kiện, giúp kết nối chắc, gọn và làm được nhiều bản giống nhau.",
      fun: "Kiểu chân của linh kiện trên PCB gọi là footprint; chọn sai footprint là lỗi hay gặp của người mới.", related: ["Breadboard", "Tụ lọc nguồn"] },
    { id: "battery", icon: "🔋", name: "Pin 18650", kind: "Linh kiện", room: "e1", unv: true,
      what: "Pin lithium. Theo khảo sát của nhóm, đầy khoảng 4,2 V và yếu khi còn khoảng 3 V trở xuống. Cần mạch sạc và mạch bảo vệ phù hợp.",
      fun: "Ý tưởng của nhóm: hai pin nối tiếp (khoảng 7,4 đến 8,4 V) qua mạch hạ áp xuống 5 V cho ESP32. Cần người lớn hướng dẫn.", related: ["Mạch hạ áp (buck)"] },

    { id: "dupont", icon: "🌈", name: "Dây Dupont", kind: "Dụng cụ", cost: 5,
      what: "Dây nối có đầu đực (chân kim loại) hoặc đầu cái (ổ cắm). Đực–đực nối hai lỗ breadboard; đực–cái nối module có chân đực.",
      fun: "Màu dây chỉ để dễ nhìn; điểm đầu và điểm cuối mới quyết định chức năng.", related: ["Breadboard", "Cáp USB"] },
    { id: "usb", icon: "🔌", name: "Cáp USB", kind: "Dụng cụ", cost: 5,
      what: "Vừa cấp nguồn vừa nạp chương trình. Cần cáp có truyền dữ liệu và đầu cắm khớp cổng board (Micro-USB hoặc USB-C).",
      fun: "Cáp chỉ sạc làm đèn nguồn sáng nhưng không nạp được chương trình.", related: ["ESP32 DevKit", "Dây Dupont"] },
    { id: "cap", icon: "🥫", name: "Tụ lọc nguồn", kind: "Linh kiện", cost: 5, unv: true,
      what: "Giúp điện áp nguồn ổn định, thường đặt sát chân nguồn của chip hoặc module.",
      fun: "Giá trị cụ thể phải xem tài liệu hoặc sơ đồ mẫu của hãng; nhóm chưa chốt giá trị nào.", related: ["Bảng mạch in (PCB)", "ESP32 DevKit"] },
    { id: "sram", icon: "🗃️", name: "SRAM", kind: "Khái niệm", cost: 5, unv: true,
      what: "Vùng nhớ làm việc khi chương trình chạy. Theo khảo sát: ESP32 có 520 KB, Arduino Uno R3 chỉ có 2 KB.",
      fun: "Chương trình của nhóm cần 4 × 150 × 4 = 2400 byte cho các mảng số, đã lớn hơn 2 KB của Uno.", related: ["ESP32 DevKit", "Arduino Uno R3"] },
    { id: "pulse-sensor", icon: "🟢", name: "Pulse Sensor", kind: "Linh kiện", cost: 5, unv: true,
      what: "Cảm biến nhịp tim dùng ánh sáng xanh, cho tín hiệu tương tự nên cần ADC để đọc. Chỉ đo nhịp tim, không có SpO₂.",
      fun: "Chỉ có ba chân và rất dễ dùng, nhưng dễ bị nhiễu.", related: ["ADC", "Cảm biến MAX30102"] },
    { id: "uno", icon: "🅰️", name: "Arduino Uno R3", kind: "Linh kiện", cost: 5, unv: true,
      what: "Board dùng chip ATmega328P, 16 MHz, SRAM 2 KB, mức logic 5 V. Rất phổ biến cho người mới học.",
      fun: "Nhóm không chọn Uno vì ít bộ nhớ và không có không dây.", related: ["ESP32 DevKit", "SRAM"] },
    { id: "stm32", icon: "🧮", name: "STM32F103 (Blue Pill)", kind: "Linh kiện", cost: 5, unv: true,
      what: "Vi điều khiển lõi Cortex-M, tối đa 72 MHz, SRAM 20 KB, Flash 64 KB, không có Wi-Fi hay Bluetooth. Cần mạch nạp riêng.",
      fun: "Là lựa chọn nếu nhóm làm phần so sánh mã C và assembly trong môn Vi xử lý.", related: ["ESP32 DevKit", "SRAM"] },
    { id: "lcd1602", icon: "🔤", name: "LCD1602", kind: "Linh kiện", cost: 5, unv: true,
      what: "Màn hình ký tự 2 dòng, mỗi dòng 16 ký tự. Loại song song cần nhiều dây; muốn dùng I²C phải thêm mạch chuyển.",
      fun: "Thay màn hình thì phải viết lại phần hiển thị trong chương trình.", related: ["Màn hình OLED SSD1306"] },
    { id: "buck", icon: "⬇️", name: "Mạch hạ áp (buck)", kind: "Linh kiện", cost: 5, unv: true,
      what: "Đổi điện áp cao xuống điện áp thấp hơn, ví dụ từ khoảng 7,4–8,4 V xuống 5 V.",
      fun: "Dùng nó cần biết rõ điện áp vào và ra; việc nối sai có thể làm hỏng mạch. Hãy hỏi người lớn.", related: ["Pin 18650", "ESP32 DevKit"] }
  ];

  /* HUY HIỆU: điều kiện được kiểm tra trong app.js */
  var BADGES = [
    { id: "first", icon: "🌱", name: "Bước đầu tiên", desc: "Hoàn thành phòng học đầu tiên." },
    { id: "star3", icon: "⭐", name: "Ba sao đầu tiên", desc: "Đạt 3 sao ở một phòng." },
    { id: "half", icon: "🧗", name: "Đi được nửa đường", desc: "Hoàn thành 6 phòng." },
    { id: "all", icon: "🏆", name: "Về đích", desc: "Hoàn thành tất cả các phòng." },
    { id: "beat3", icon: "❤️", name: "Nhịp tim chuẩn", desc: "Đạt 3 sao ở trò Bắt nhịp." },
    { id: "bugs3", icon: "🐞", name: "Thợ săn lỗi", desc: "Đạt 3 sao ở trò Thợ săn lỗi." },
    { id: "match3", icon: "🧩", name: "Bậc thầy thuật ngữ", desc: "Đạt 3 sao ở trò Nối thuật ngữ." },
    { id: "combo5", icon: "🔥", name: "Combo 5", desc: "Trả lời đúng liên tiếp 5 câu." },
    { id: "rich", icon: "🪙" /* dự phòng khi thiếu ảnh img/badges/rich */, name: "Túi đầy xu", desc: "Kiếm được tổng cộng 30 xu." },
    { id: "collector", icon: "🗂️", name: "Người sưu tầm", desc: "Mở được 10 thẻ linh kiện." },
    { id: "kysu", icon: "🛠️", name: "Kỹ sư nhí", desc: "Đạt cấp Kỹ sư nhí." }
  ];

  var GLOSSARY = [
    ["Nhịp tim", "Số lần tim đập trong một phút."],
    ["SpO₂", "Tỉ lệ phần trăm hemoglobin trong máu đang mang oxy."],
    ["Hemoglobin", "Chất trong hồng cầu có nhiệm vụ mang oxy."],
    ["PPG", "Dùng ánh sáng để ghi lại sự thay đổi thể tích máu."],
    ["DC / AC", "DC là phần tín hiệu ổn định; AC là phần dao động nhỏ chồng lên."],
    ["Tỉ số R", "Tỉ lệ giữa mức dao động tương đối của màu đỏ và màu hồng ngoại."],
    ["Vi điều khiển", "Chip nhỏ chạy chương trình để đọc cảm biến và điều khiển thiết bị."],
    ["Module", "Bảng mạch nhỏ gắn chip cùng linh kiện hỗ trợ."],
    ["GPIO", "Chân vào/ra có thể cấu hình trong chương trình."],
    ["I²C", "Cách hai linh kiện trao đổi dữ liệu qua hai dây SDA và SCL."],
    ["FIFO", "Hàng chờ vào trước, ra trước, nơi cảm biến lưu các mẫu mới."],
    ["ESP-IDF", "Bộ công cụ chính thức của Espressif để lập trình ESP32."],
    ["Breadboard", "Bảng lắp thử mạch không cần hàn."],
    ["PCB", "Bảng mạch in: tấm mạch có đường nối điện in sẵn bằng đồng."],
    ["Footprint", "Kiểu chân của linh kiện trên PCB."],
    ["ERC / DRC", "Kiểm tra lỗi điện trên sơ đồ (ERC) và lỗi thiết kế trên bảng mạch (DRC)."]
  ];

  var BUGS = [
    { img: "bug-1.png", q: "Máy tính không nhìn thấy board ESP32 khi cắm USB. Em thử gì trước?", opts: ["Thay ESP32 mới", "Thử một cáp USB có truyền dữ liệu khác", "Đổi breadboard", "Nhấn nút reset liên tục"], ok: 1, a: "Cáp chỉ sạc làm đèn nguồn sáng nhưng không có đường truyền dữ liệu." },
    { img: "bug-2.png", q: "Chương trình không thấy cảm biến ở địa chỉ 0x57. Em làm gì đầu tiên?", opts: ["Rút nguồn rồi soát dây SDA, SCL, nguồn và GND", "Viết lại cả chương trình", "Mua cảm biến khác", "Cấp điện áp cao hơn"], ok: 0, a: "Phần lớn là do dây SDA, SCL sai chỗ hoặc lỏng, hoặc thiếu nguồn." },
    { img: "bug-3.png", q: "Màn hình lúc sáng lúc tắt khi em chạm vào mạch. Nguyên nhân dễ nhất?", opts: ["Linh kiện đã hỏng", "Tiếp xúc kém trên breadboard", "Chương trình quá dài", "ESP32 quá nhanh"], ok: 1, a: "Kiểm tra kết nối cơ học trước khi kết luận linh kiện hỏng." },
    { img: "bug-4.png", q: "Một module nóng lên bất thường. Việc đầu tiên?", opts: ["Sờ tay giữ cho nguội", "Rút cáp USB ngay và báo giáo viên", "Chờ xem có hết nóng không", "Tăng tốc độ chương trình"], ok: 1, a: "Có thể nhầm điện áp hoặc đảo cực. Ngắt nguồn ngay trước khi tìm nguyên nhân." }
  ];

  var TIPS = [
    "Nhớ rút cáp USB trước khi đổi dây nhé!",
    "Số liệu chưa đo thì mình ghi \"chưa xác định\", không đoán bừa đâu.",
    "Thiết bị này chỉ để học tập, không dùng cho y tế nha.",
    "Cùng tên chip chưa chắc dùng thay nhau được. Phải xem tài liệu!",
    "Hai chân SDA và SCL là cặp bạn thân của I²C đó.",
    "Muốn tin một con số, hãy đo nhiều lần rồi so sánh!",
    "Ánh sáng mạnh chiếu vào cảm biến có thể làm số đo nhảy lung tung."
  ];

  window.CONTENT = { STAGES: STAGES, ROOMS: ROOMS, LESSONS: LESSONS, CARDS: CARDS, BADGES: BADGES, GLOSSARY: GLOSSARY, BUGS: BUGS, TIPS: TIPS };
})();
