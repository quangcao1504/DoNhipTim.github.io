/* Thư viện Tim Tim: mã dùng chung cho mọi trang. Không cần cài đặt, không gửi dữ liệu đi đâu. */
(function () {
  "use strict";
  var C = window.CONTENT;
  var reduce = (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches) || document.documentElement.classList.contains("lite");
  function $(s, r) { return (r || document).querySelector(s); }
  function esc(s) { var d = document.createElement("div"); d.textContent = s == null ? "" : String(s); return d.innerHTML; }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function roomById(id) { return C.ROOMS.filter(function (r) { return r.id === id; })[0]; }
  /* Biểu tượng ảnh (img/icons, badges, cards, ui). Thiếu tệp thì tự về emoji, trang không hỏng. */
  function pic(folder, file, emoji, size) { return '<img class="uiico" src="img/' + folder + "/" + file + (folder === "ui" ? ".png" : ".webp") + '" alt="" width="' + size + '" height="' + size + '" data-e="' + esc(emoji) + '" onerror="icoErr(this)">'; }
  /* sao và xu: ảnh img/icons/star|coin, lỗi thì về ký tự dự phòng */
  function starIco(on, size) { return '<span class="' + (on ? "son" : "off") + '">' + pic("icons", "star", on ? "★" : "☆", size) + "</span>"; }
  function bigStars(n) { var h = ""; for (var i = 1; i <= 3; i++) h += starIco(i <= n, 44); return h; }
  function coinIco(size) { return pic("icons", "coin", "🪙", size || 20); }
  window.starIcoHTML = starIco;
  window.icoErr = function (img) {
    var s = img.getAttribute("src") || ""; if (/\.webp$/.test(s)) { img.src = s.replace(/\.webp$/, ".png"); return; }
    var t = document.createElement("span"); t.className = "uiico-e"; t.setAttribute("aria-hidden", "true"); t.textContent = img.getAttribute("data-e") || ""; img.replaceWith(t);
  };
  var GAME_ICO = { "❤️": "game-beat", "🐞": "game-bugs", "🧩": "game-match", "🧮": "game-tools", "🗂️": "ui-collection", "📖": "ui-glossary" };
  /* Ảnh banner đầu trang (img/banner-*.webp): thiếu thì ẩn, không hiện khung chờ */
  function banner(name, alt) { return '<figure class="banner"><img src="img/' + name + '.webp" alt="' + esc(alt) + '" data-opt="1" onerror="imgErr(this)"></figure>'; }
  var FLOW_ICO = ["flow-finger", "flow-light", "flow-signal", "flow-brain", "flow-screen"];
  function gIco(e, size) { return GAME_ICO[e] ? pic("icons", GAME_ICO[e], e, size || 56) : e; }
  window.badgeHTML = function (o) { return pic("icons", "star", "⭐", 22) + ' <span class="bx">' + o.xp + '</span> XP · <span class="bl">' + esc(o.lv) + "</span> · " + pic("icons", "coin", "🪙", 22) + ' <span class="bc">' + o.co + "</span>"; };

  /* ---------- Lưu tiến độ và phần thưởng (có thể bị chặn: luôn bọc try/catch) ---------- */
  var KEY = "nhom08-thuvien-v2";
  var S = { stars: {}, best: {}, checks: {}, coins: 0, earned: 0, cards: {}, badges: {}, qdone: {}, read: {}, bestCombo: 0 };
  try { var raw = localStorage.getItem(KEY); if (raw) { var o = JSON.parse(raw); for (var k0 in S) if (o[k0] != null) S[k0] = o[k0]; } } catch (e) {}
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }
  function sum(obj) { var x = 0; for (var k in obj) x += obj[k]; return x; }
  function xp() { return sum(S.stars) * 10 + sum(S.best) * 10; }
  var LEVELS = [[0, "Học trò mới"], [50, "Thợ tập sự"], [120, "Thợ lắp ráp"], [220, "Kỹ sư nhí"], [330, "Bậc thầy nhịp tim"]];
  function levelName() { var n = LEVELS[0][1], x = xp(); LEVELS.forEach(function (l) { if (x >= l[0]) n = l[1]; }); return n; }
  function roomsDone() { return C.ROOMS.filter(function (r) { return S.stars[r.id] > 0; }).length; }
  function cardsCount() { return C.CARDS.filter(function (c) { return S.cards[c.id]; }).length; }
  function starsHTML(n) { var h = ""; for (var i = 1; i <= 3; i++) h += starIco(i <= n, 20); return '<span class="stars" aria-label="' + n + ' trên 3 sao">' + h + "</span>"; }

  /* ---------- Phần thưởng: xu, thẻ, huy hiệu ---------- */
  function toast(msg, truoc) {
    var t = document.createElement("div"); t.className = "toast"; t.setAttribute("role", "status"); t.textContent = msg; if (truoc) t.insertAdjacentHTML("afterbegin", truoc + " "); document.body.appendChild(t);
    setTimeout(function () { t.remove(); }, 3200);
  }
  function floatCoin(n) {
    if (reduce) return; var f = document.createElement("div"); f.className = "coinfloat"; f.innerHTML = "+" + n + " " + coinIco(36); document.body.appendChild(f);
    setTimeout(function () { f.remove(); }, 1300);
  }
  function addCoins(n) { if (n <= 0) return; S.coins += n; S.earned += n; save(); floatCoin(n); refreshBadge(); }
  function award(kind, key, n) { var bag = kind === "best" ? S.best : S.stars; var prev = bag[key] || 0; if (n > prev) { bag[key] = n; save(); } refreshBadge(); return Math.max(0, n - prev); }
  function unlockCardForRoom(roomId) {
    var c = C.CARDS.filter(function (x) { return x.room === roomId; })[0];
    if (c && !S.cards[c.id]) { S.cards[c.id] = true; save(); return c; } return null;
  }
  var BADGE_COND = {
    first: function () { return roomsDone() >= 1; }, star3: function () { return C.ROOMS.some(function (r) { return S.stars[r.id] === 3; }); },
    half: function () { return roomsDone() >= 6; }, all: function () { return roomsDone() >= C.ROOMS.length; },
    beat3: function () { return S.best.beat === 3; }, bugs3: function () { return S.best.bugs === 3; }, match3: function () { return S.best.match === 3; },
    combo5: function () { return S.bestCombo >= 5; }, rich: function () { return S.earned >= 30; }, collector: function () { return cardsCount() >= 10; },
    kysu: function () { return xp() >= 220; }
  };
  function checkBadges() {
    var fresh = [];
    C.BADGES.forEach(function (b) { if (!S.badges[b.id] && BADGE_COND[b.id] && BADGE_COND[b.id]()) { S.badges[b.id] = true; fresh.push(b); } });
    if (fresh.length) { save(); fresh.forEach(function (b, i) { setTimeout(function () { toast("Huy hiệu mới: " + b.name, pic("badges", b.id, b.icon, 28)); }, i * 900); }); confetti(); say("Em vừa nhận huy hiệu mới!", "cheer", 5000); }
    return fresh;
  }

  /* ---------- Mascot: dùng hình trong img/ nếu có, không thì vẽ bằng SVG ---------- */
  var MOODS = { happy: "mascot-happy.png", cheer: "mascot-cheer.png", wow: "mascot-wow.png", think: "mascot-think.png", torch: "mascot-torch.png", sad: "mascot-oops.png",
    camera: "mascot-camera.png", book: "mascot-book.png", trophy: "mascot-trophy.png", point: "mascot-point.png" };
  function mascot(mood) { mood = mood || "happy"; return '<img class="mascot-img" src="img/' + (MOODS[mood] || MOODS.happy).replace(".png", ".webp") + '" alt="Tim Tim, nhân vật đồng hành" data-mood="' + mood + '" onerror="imgErr(this)">'; }
  /* Hình ưu tiên WebP (nhẹ); lỗi thì thử PNG; vẫn lỗi thì mascot vẽ bằng mã hoặc khung "Hình đang chờ". */
  window.imgErr = function (img) { var s = img.getAttribute("src") || ""; if (/\.webp$/.test(s)) { img.src = s.replace(/\.webp$/, ".png"); return; } if (img.hasAttribute("data-opt")) { var f = img.closest("figure"); (f || img).remove(); return; } if (img.hasAttribute("data-mood")) window.mascotFallback(img); else window.figMissing(img); };
  window.mascotFallback = function (img) { var m = img.getAttribute("data-mood"); var w = document.createElement("span"); w.className = "mascot-fb"; w.innerHTML = mascotSVG(m === "torch" ? "happy" : m); img.replaceWith(w); };
  function mascotSVG(mood) {
    mood = mood || "happy"; var P = mood === "think" ? 45 : 48;
    var eyes = '<g class="eye"><circle cx="45" cy="' + P + '" r="8" fill="#2a2220"/><circle cx="42.5" cy="' + (P - 3) + '" r="2.8" fill="#fff"/></g><g class="eye"><circle cx="75" cy="' + P + '" r="8" fill="#2a2220"/><circle cx="72.5" cy="' + (P - 3) + '" r="2.8" fill="#fff"/></g>';
    var mouth = { happy: '<path d="M50 63 Q60 74 70 63" stroke="#2a2220" stroke-width="3.5" fill="none" stroke-linecap="round"/>', wow: '<ellipse cx="60" cy="68" rx="6" ry="8" fill="#7a1f3a"/>',
      think: '<path d="M52 68 Q60 64 68 68" stroke="#2a2220" stroke-width="3.5" fill="none" stroke-linecap="round"/>', cheer: '<path d="M47 62 Q60 84 73 62 Z" fill="#7a1f3a" stroke="#2a2220" stroke-width="2.5" stroke-linejoin="round"/>',
      sad: '<path d="M51 71 Q60 63 69 71" stroke="#2a2220" stroke-width="3.5" fill="none" stroke-linecap="round"/>' }[mood] || "";
    var up = mood === "cheer";
    var armL = up ? '<ellipse cx="12" cy="40" rx="9" ry="7" transform="rotate(-50 12 40)"' : '<ellipse cx="14" cy="68" rx="9" ry="7"';
    var armR = up ? '<ellipse cx="108" cy="40" rx="9" ry="7" transform="rotate(50 108 40)"' : '<ellipse cx="106" cy="68" rx="9" ry="7"';
    var arms = armL + ' fill="#e0527a" stroke="#b02a53" stroke-width="3"/>' + armR + ' fill="#e0527a" stroke="#b02a53" stroke-width="3"/>';
    return '<svg class="mascot" viewBox="0 0 120 118" role="img" aria-label="Tim Tim, nhân vật đồng hành"><g class="whole"><ellipse cx="44" cy="108" rx="11" ry="6" fill="#b02a53"/><ellipse cx="76" cy="108" rx="11" ry="6" fill="#b02a53"/>' + arms +
      '<g class="body"><path d="M60 104 C8 68 4 30 30 14 C46 5 59 14 60 27 C61 14 74 5 90 14 C116 30 112 68 60 104 Z" fill="#e0527a" stroke="#b02a53" stroke-width="3.5" stroke-linejoin="round"/>' +
      '<ellipse cx="38" cy="28" rx="8" ry="5" transform="rotate(-30 38 28)" fill="#fff" opacity=".45"/><circle cx="34" cy="62" r="6" fill="#ffb3c8" opacity=".85"/><circle cx="86" cy="62" r="6" fill="#ffb3c8" opacity=".85"/>' + eyes + mouth + "</g></g></svg>";
  }
  function heartSVG() { return '<svg viewBox="0 0 120 112" aria-hidden="true"><path d="M60 104 C8 68 4 30 30 14 C46 5 59 14 60 27 C61 14 74 5 90 14 C116 30 112 68 60 104 Z" fill="#e0527a" stroke="#b02a53" stroke-width="4" stroke-linejoin="round"/><ellipse cx="38" cy="30" rx="9" ry="5" transform="rotate(-30 38 30)" fill="#fff" opacity=".45"/></svg>'; }

  /* ---------- Hiệu ứng ---------- */
  /* Pháo giấy tròn và elip: bắn lên từ hai góc dưới, rồi rơi có trọng lực, lực cản không khí, đung đưa và lật. */
  var confettiOn = null;
  function confetti() {
    if (reduce || confettiOn) { return; }
    var cv = document.createElement("canvas"), dpr = Math.min(window.devicePixelRatio || 1, 2), W = window.innerWidth, H = window.innerHeight;
    cv.className = "confetti-cv"; cv.width = W * dpr; cv.height = H * dpr; document.body.appendChild(cv);
    var ctx = cv.getContext("2d"); ctx.scale(dpr, dpr); confettiOn = cv;
    var colors = ["#e0527a", "#ffc94d", "#3fb68b", "#5ba7f5", "#ff86a6", "#9b7bf0"], P = [], S = Math.max(0.7, Math.min(1.3, H / 800)), Sx = Math.min(1, W / 900), N = W < 640 ? 70 : 110;
    for (var i = 0; i < N; i++) {
      var left = i % 2 === 0, ang = (left ? 1 : -1) * (Math.PI / 180) * (18 + Math.random() * 30), sp = (1500 + Math.random() * 1000) * S, r = 3 + Math.random() * 4.5;
      P.push({ x: left ? 8 : W - 8, y: H - 8, vx: Math.sin(ang) * sp * Sx, vy: -Math.cos(ang) * sp, r: r, ratio: Math.random() < 0.5 ? 1 : 0.55 + Math.random() * 0.25,
        rot: Math.random() * 6.28, vr: (Math.random() - 0.5) * 8, flip: Math.random() * 6.28, vf: 3 + Math.random() * 5, sway: Math.random() * 6.28, vs: 2 + Math.random() * 2.5, sa: 14 + Math.random() * 26,
        drag: 1.8 + Math.random() * 1.4, col: pick(colors) });
    }
    var G = 700, last = performance.now(), simT = 0;
    function step(now) {
      var dt = Math.min(0.05, (now - last) / 1000); last = now; simT += dt; ctx.clearRect(0, 0, W, H); var alive = 0, age = simT;   /* thời gian mô phỏng: máy chậm vẫn rơi đủ */
      P.forEach(function (p) {
        p.vy += G * dt; var k = Math.exp(-p.drag * dt); p.vx *= k; p.vy = p.vy * k + 0; // lực cản: vận tốc rơi tiến tới giá trị cuối
        p.sway += p.vs * dt; p.x += (p.vx + Math.cos(p.sway) * p.sa) * dt; p.y += p.vy * dt; p.rot += p.vr * dt; p.flip += p.vf * dt;
        if (p.y < H + 20 && age < 5) alive++;
        var a = age > 3.2 ? Math.max(0, 1 - (age - 3.2) / 1.6) : 1; if (a <= 0 || p.y > H + 20) return;
        var sy = p.ratio * (0.35 + 0.65 * Math.abs(Math.cos(p.flip)));   // elip lật khi rơi
        ctx.save(); ctx.globalAlpha = a; ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.fillStyle = p.col; ctx.beginPath(); ctx.ellipse(0, 0, p.r, p.r * sy, 0, 0, 6.2832); ctx.fill(); ctx.restore();
      });
      if (alive && age < 5) requestAnimationFrame(step); else { cv.remove(); confettiOn = null; }
    }
    requestAnimationFrame(step);
  }
  function bubblesBG() {
    if (reduce) return; var b = document.createElement("div"); b.className = "bubbles";
    for (var i = 0; i < 6; i++) { var e = document.createElement("i"), sz = 20 + Math.random() * 60; e.style.cssText = "width:" + sz + "px;height:" + sz + "px;left:" + Math.random() * 100 + "%;animation-duration:" + (18 + Math.random() * 22) + "s;animation-delay:-" + Math.random() * 30 + "s"; b.appendChild(e); }
    document.body.insertBefore(b, document.body.firstChild);
  }

  /* ---------- Vỏ trang ---------- */
  var PAGE = document.body.getAttribute("data-page");
  function refreshBadge() { var b = $("#xpbadge"); if (!b) return; var o = { xp: xp(), lv: levelName(), co: S.coins }; if (window.FX && FX.setBadge) FX.setBadge(b, o); else b.innerHTML = window.badgeHTML(o); }
  function renderShell() {
    var nav = [["index.html", "Hành trình", "home"], ["games.html", "Trò chơi", "games"], ["collection.html", "Bộ sưu tập", "collection"], ["glossary.html", "Từ điển", "glossary"]];
    $("#top").innerHTML = '<a class="logo" href="index.html"><span class="logoimg">' + mascot("happy") + "</span><span>Thư viện Tim Tim</span></a><nav aria-label='Menu chính'>" +
      nav.map(function (n) { return '<a href="' + n[0] + '"' + (PAGE === n[2] ? ' aria-current="page"' : "") + ">" + n[1] + "</a>"; }).join("") + '</nav><span class="xpbadge" id="xpbadge"></span>';
    refreshBadge(); if (window.FX && FX.mountToggle) FX.mountToggle($("#top"));
    $("#foot").innerHTML = "<strong>Chỉ để học tập.</strong> Thiết bị minh họa nguyên lý kỹ thuật, không dùng để chẩn đoán hay theo dõi sức khỏe. Nhóm chưa có số liệu đo thật; ô nào chưa đo đều ghi rõ là chưa có số. " +
      "Tiến độ và phần thưởng chỉ lưu trên máy của em. " +
      '<button class="btn" id="resetbtn" type="button" style="margin-left:6px;padding:4px 12px">Xóa tiến độ</button>'; if (window.FX && FX.mountLite) FX.mountLite($("#foot"));
    $("#resetbtn").onclick = function () { if (confirm("Xóa toàn bộ tiến độ và phần thưởng đã lưu trên máy này?")) { try { localStorage.removeItem(KEY); } catch (e) {} location.reload(); } };
  }
  var buddyTimer;
  function initBuddy() {
    var b = $("#buddy"); b.innerHTML = '<div class="bubble hide" role="status" aria-live="polite"></div><button class="me" type="button" aria-label="Tim Tim: bấm để nghe một mẹo">' + mascot("happy") + "</button>";
    $(".me", b).onclick = function () { say(pick(C.TIPS), "happy"); };
  }
  function say(text, mood, ms) {
    var b = $("#buddy"); if (!b) return; var bub = $(".bubble", b), me = $(".me", b);
    bub.textContent = text; bub.classList.remove("hide"); me.innerHTML = mascot(mood || "happy");
    clearTimeout(buddyTimer); buddyTimer = setTimeout(function () { bub.classList.add("hide"); me.innerHTML = mascot("happy"); }, ms || 6500);
  }

  /* ---------- Công cụ nhỏ ---------- */
  function vn(s) { return String(s).replace(/(\d)\.(\d)/g, "$1,$2"); }
  function num(v) { var n = parseFloat(String(v).replace(",", ".")); return isFinite(n) ? n : NaN; }
  var TOOLS = {
    count15: { title: "Máy tính: đếm 15 giây", fields: [["n", "Số nhịp em đếm trong 15 giây"]], calc: function (v) { var n = num(v.n); if (!(n > 0)) return "Nhập một số lớn hơn 0."; return "Nhịp tim ≈ " + (n * 4).toFixed(0) + " lần/phút."; } },
    interval: { title: "Máy tính: thời gian giữa hai đỉnh", fields: [["T", "T = thời gian giữa hai đỉnh liên tiếp (giây)"]], calc: function (v) { var t = num(v.T); if (!(t > 0)) return "Nhập T lớn hơn 0."; return "Nhịp tim = 60 ÷ " + t + " = " + (60 / t).toFixed(1) + " lần/phút."; } },
    samples: { title: "Máy tính: khoảng cách giữa hai đỉnh (đơn vị: mẫu), FS = 25", fields: [["m", "Khoảng cách giữa hai đỉnh (số mẫu)"]], calc: function (v) { var m = num(v.m); if (!(m > 0)) return "Nhập số mẫu lớn hơn 0."; return "T = " + (m / 25).toFixed(2) + " giây; nhịp tim = 60 × 25 ÷ " + m + " = " + (1500 / m).toFixed(1) + " lần/phút."; } },
    error: { title: "Máy tính: sai lệch (luyện tập, dùng số của em)", fields: [["d", "Nhịp tim thiết bị"], ["r", "Nhịp tim tham chiếu"]], calc: function (v) { var d = num(v.d), r = num(v.r); if (!(d >= 0) || !(r > 0)) return "Nhập hai số hợp lệ (tham chiếu lớn hơn 0)."; var s = Math.abs(d - r); return "Sai lệch = " + s.toFixed(1) + " lần/phút; tương đối = " + (s / r * 100).toFixed(1) + "%."; } }
  };
  function renderTool(name) {
    var T = TOOLS[name], id = "tool-" + name, h = '<div class="tool" id="' + id + '"><strong>' + esc(T.title) + "</strong>";
    T.fields.forEach(function (f) { h += '<label for="' + id + "-" + f[0] + '">' + esc(f[1]) + '</label><input type="text" inputmode="decimal" id="' + id + "-" + f[0] + '">'; });
    return h + '<div class="res" id="' + id + '-res" aria-live="polite"></div></div>';
  }
  function wireTools(root) {
    Object.keys(TOOLS).forEach(function (name) {
      var T = TOOLS[name], id = "tool-" + name; if (!$("#" + id, root)) return;
      function upd() { var v = {}; T.fields.forEach(function (f) { v[f[0]] = $("#" + id + "-" + f[0], root).value; }); var any = T.fields.some(function (f) { return v[f[0]] !== ""; }); $("#" + id + "-res", root).textContent = any ? vn(T.calc(v)) : ""; }
      T.fields.forEach(function (f) { $("#" + id + "-" + f[0], root).addEventListener("input", upd); });
    });
  }

  /* ---------- Khối nội dung ---------- */
  var chk = { n: 0 };
  var OLED = { none: ["Dat ngon tay vao", "cam bien..."], wait: ["HR:-- bpm", "SpO2:--"], ok: ["HR:75.0 bpm", "SpO2:xx.x %"] };
  function linkChip(id) {
    if (id === "@glossary") return '<a class="chip" href="glossary.html">📖 Từ điển</a>';
    if (id === "@tools") return '<a class="chip" href="games.html#tools">🧮 Hộp công cụ</a>';
    if (id === "@collection") return '<a class="chip" href="collection.html">🗂️ Bộ sưu tập</a>';
    var r = roomById(id); return r ? '<a class="chip" href="lesson.html?c=' + r.id + '">' + pic("icons", "room-" + r.id, r.icon, 26) + " " + esc(r.name) + "</a>" : "";
  }
  function block(b, sid) {
    switch (b.t) {
      case "p": return "<p>" + esc(b.x) + "</p>";
      case "ul": return "<ul>" + b.items.map(function (i) { return "<li>" + esc(i) + "</li>"; }).join("") + "</ul>";
      case "table": return '<table class="t"><thead><tr>' + b.head.map(function (c) { return "<th>" + esc(c) + "</th>"; }).join("") + "</tr></thead><tbody>" + b.rows.map(function (r) { return "<tr>" + r.map(function (c) { return "<td>" + esc(c) + "</td>"; }).join("") + "</tr>"; }).join("") + "</tbody></table>";
      case "box": return '<div class="box ' + b.k + '"><strong class="t">' + pic("icons", "box-" + b.k, "", 28) + " " + esc(b.title) + "</strong>" + esc(b.x) + "</div>";
      case "fig": return '<figure class="fig"><img src="img/' + esc(b.file.replace(/\.png$/, ".webp")) + '" alt="' + esc(b.alt) + '" loading="lazy" onerror="imgErr(this)"><figcaption>' + esc(b.cap) + "</figcaption></figure>";
      case "tool": return renderTool(b.name);
      case "photos": return '<div class="photos">' + b.items.map(photoItem).join("") + "</div>";
      case "links": return '<div class="chips">' + b.items.map(linkChip).join("") + "</div>";
      case "flow": return '<div class="flow" role="group" aria-label="Các trạm của máy"><div class="fsteps">' + b.items.map(function (s, i) { return '<button type="button" class="fstep" data-i="' + i + '" aria-pressed="false"><span class="fi" aria-hidden="true">' + pic("icons", FLOW_ICO[i], s.icon, 34) + "</span><span>" + (i + 1) + ". " + esc(s.title) + "</span></button>"; }).join('<span class="farrow" aria-hidden="true">→</span>') + '</div><div class="fpanel" aria-live="polite"></div><script type="application/json" class="fdata">' + JSON.stringify(b.items).replace(/</g, "\\u003c") + "<\/script></div>";
      case "sim": return '<div class="sim"><div class="oledwrap"><div class="oled" role="img" aria-label="Màn hình OLED mô phỏng"><div class="l1"></div><div class="l2"></div><span class="wm">MÔ PHỎNG</span></div></div><div class="navrow" style="justify-content:flex-start"><button class="btn" type="button" data-s="none">Chưa đặt ngón tay</button><button class="btn" type="button" data-s="wait">Đang đo</button><button class="btn" type="button" data-s="ok">Có kết quả</button></div><p class="simnote">Số 75 chỉ để minh họa. \"xx.x\" nghĩa là chỗ hiện SpO₂; mô phỏng không hiển thị số SpO₂ cụ thể.</p></div>';
      case "check": return b.items.map(function (c) { var id = sid + "-" + chk.n++; return '<label class="check"><input type="checkbox" data-id="' + id + '"' + (S.checks[id] ? " checked" : "") + "><span>" + esc(c) + "</span></label>"; }).join("");
    }
    return "";
  }
  function wireBlocks(root) {
    wireTools(root);
    root.querySelectorAll(".flow").forEach(function (f) {
      var data = JSON.parse($(".fdata", f).textContent), panel = $(".fpanel", f), btns = f.querySelectorAll(".fstep");
      function sel(i) { btns.forEach(function (b, k) { b.setAttribute("aria-pressed", k === i ? "true" : "false"); b.classList.toggle("on", k === i); }); panel.innerHTML = "<b>" + pic("icons", FLOW_ICO[i], data[i].icon, 30) + " " + esc(data[i].title) + "</b><br>" + esc(data[i].text); }
      btns.forEach(function (b) { b.onclick = function () { sel(+b.getAttribute("data-i")); }; }); sel(0);
    });
    root.querySelectorAll(".sim").forEach(function (s) {
      function show(k) { $(".l1", s).textContent = OLED[k][0]; $(".l2", s).textContent = OLED[k][1]; s.querySelectorAll("[data-s]").forEach(function (b) { b.classList.toggle("go", b.getAttribute("data-s") === k); }); }
      s.querySelectorAll("[data-s]").forEach(function (b) { b.onclick = function () { show(b.getAttribute("data-s")); }; }); show("none");
    });
    root.querySelectorAll("input[type=checkbox]").forEach(function (cb) { cb.onchange = function () { S.checks[cb.getAttribute("data-id")] = cb.checked; save(); }; });
  }
  /* Ô ảnh thật: thử img/photos/<id>.jpg, .jpeg, .webp, .png; không có thì hiện hướng dẫn chụp. */
  var PHOTO_EXT = ["jpg", "jpeg", "webp", "png"];
  function photoItem(p) {
    return '<figure class="photo" data-id="' + esc(p.id) + '" data-title="' + esc(p.title) + '" data-ask="' + esc(p.ask) + '" data-who="' + esc(p.who) + '"><div class="pf"><img src="img/photos/' + esc(p.id) + '.jpg" alt="' + esc(p.title) + '" loading="lazy" data-t="0" onerror="photoMissing(this)"></div><figcaption>' + pic("icons", "ui-camera", "📷", 22) + " " + esc(p.title) + ' <span class="real">Ảnh thật</span></figcaption></figure>';
  }
  window.photoMissing = function (img) {
    var fig = img.closest("figure"), id = fig.getAttribute("data-id"), t = +img.getAttribute("data-t") + 1;
    if (t < PHOTO_EXT.length) { img.setAttribute("data-t", t); img.src = "img/photos/" + id + "." + PHOTO_EXT[t]; return; }
    fig.className = "photo wait";
    fig.innerHTML = '<div class="photoph"><span class="cam" aria-hidden="true">' + mascot("camera") + '</span><b>Chỗ dành cho ảnh thật</b><span class="pt">' + esc(fig.getAttribute("data-title")) + '</span><p class="ask">Gợi ý: ' + esc(fig.getAttribute("data-ask")) + '</p><p class="meta">Người chụp: ' + esc(fig.getAttribute("data-who")) + '<br>Lưu ảnh vào: <code>img/photos/' + esc(id) + '.jpg</code></p><span class="stt">' + pic("icons", "ui-hourglass", "⏳", 18) + ' Chờ ảnh thật</span></div>';
  };
  window.figMissing = function (img) {
    var d = document.createElement("div"); d.className = "figph"; d.innerHTML = '<span class="phimg">' + mascot("think") + "</span><span>Hình đang chờ: " + esc(img.getAttribute("src")) + "</span>";
    img.parentNode.insertBefore(d, img); img.remove();
  };

  /* ---------- Thẻ linh kiện ---------- */
  function cardFace(c) {
    return '<div class="tcard"><div class="tc-top"><span class="tc-ico" aria-hidden="true">' + pic("cards", c.id, c.icon, 84) + '</span><div><b>' + esc(c.name) + '</b><br><small>' + esc(c.kind) + "</small></div></div><p>" + esc(c.what) + '</p><p class="fun">💡 Em có biết? ' + esc(c.fun) + "</p>" +
      (c.related && c.related.length ? '<p class="rel">Liên quan: ' + c.related.map(esc).join(" · ") + "</p>" : "") + (c.unv ? '<p class="unv">Thông tin từ khảo sát của nhóm, chưa đối chiếu datasheet.</p>' : "") + "</div>";
  }

  /* ---------- Trình chạy câu hỏi (bài học và trò Thợ săn lỗi) ---------- */
  function runQuiz(root, items, opt, onDone) {
    var i = 0, right = 0, combo = 0, coinsGot = 0;
    function show() {
      var q = items[i], pct = Math.round(100 * i / items.length);
      var h = '<div class="bar" aria-hidden="true"><div style="width:' + pct + '%"></div></div><p class="lead">Câu ' + (i + 1) + "/" + items.length + ' <span id="combo" class="combo"></span></p>' + (q.img ? '<figure class="fig scene"><img src="img/' + esc(q.img.replace(/\.png$/, ".webp")) + '" alt="" data-opt="1" onerror="imgErr(this)"></figure>' : "") + '<h3>' + esc(q.q) + "</h3>";
      if (q.opts) {
        var order = opt.shuffle ? shuffle(q.opts.map(function (t, k) { return k; })) : q.opts.map(function (t, k) { return k; });
        h += '<div class="opts">' + order.map(function (k) { return '<button class="opt" type="button" data-k="' + k + '">' + esc(q.opts[k]) + "</button>"; }).join("") + "</div>";
      } else h += '<details class="self"><summary>Xem đáp án (hãy tự trả lời trước)</summary><p>' + esc(q.a) + '</p></details><div class="navrow" style="justify-content:flex-start"><button class="btn good" data-self="1" type="button">Em trả lời đúng</button><button class="btn" data-self="0" type="button">Chưa đúng, em sẽ xem lại</button></div>';
      h += '<div id="qfb"></div><div id="qnext"></div>'; root.innerHTML = h;
      if (combo >= 2) $("#combo", root).innerHTML = pic("icons", "ui-flame", "🔥", 22) + " Combo ×" + combo;
      function after(ok, msg) {
        var gained = 0;
        if (ok) { right++; combo++; if (combo > S.bestCombo) { S.bestCombo = combo; save(); }
          var key = opt.keyPrefix + ":" + q._k; if (!S.qdone[key]) { S.qdone[key] = 1; save(); gained = 1; coinsGot++; addCoins(1); } }
        else combo = 0;
        var fb = $("#qfb", root); fb.innerHTML = '<div class="fb ' + (ok ? "ok" : "no") + '" role="status">' + (ok ? "Đúng rồi! " : "Chưa đúng. ") + esc(msg) + (gained ? " <b>+1 " + coinIco(20) + "</b>" : (ok ? " (câu này em đã nhận xu rồi)" : "")) + (ok && combo >= 2 ? " <b>" + pic("icons", "ui-flame", "🔥", 22) + " Combo ×" + combo + "</b>" : "") + "</div>";
        say(ok ? (combo >= 3 ? "Combo " + combo + "! Em siêu quá!" : pick(["Giỏi quá!", "Chuẩn luôn!", "Em làm tốt lắm!"])) : pick(["Không sao, mình thử lại sau nhé!", "Đọc lời giải rồi cố lên nào!"]), ok ? "cheer" : "sad", 3500);
        checkBadges(); $("#qnext", root).innerHTML = '<button class="btn go" id="qn" type="button">' + (i + 1 < items.length ? "Câu tiếp →" : "Xem kết quả") + "</button>";
        $("#qn", root).focus(); $("#qn", root).onclick = function () { i++; if (i < items.length) show(); else onDone({ right: right, total: items.length, coins: coinsGot }); };
      }
      if (q.opts) root.querySelectorAll(".opt").forEach(function (btn) {
        btn.onclick = function () { var k = +btn.getAttribute("data-k"), ok = k === q.ok; root.querySelectorAll(".opt").forEach(function (b2) { b2.disabled = true; if (+b2.getAttribute("data-k") === q.ok) b2.classList.add("right"); }); if (!ok) btn.classList.add("wrong"); after(ok, q.a); };
      }); else root.querySelectorAll("[data-self]").forEach(function (btn) { btn.onclick = function () { root.querySelectorAll("[data-self]").forEach(function (b2) { b2.disabled = true; }); after(btn.getAttribute("data-self") === "1", q.a); }; });
    }
    show();
  }
  function starsFor(right, total) { return right === total ? 3 : right >= Math.ceil(total / 2) ? 2 : 1; }
  function withKeys(list) { return list.map(function (q, i) { var c = {}; for (var k in q) c[k] = q[k]; c._k = i; return c; }); }

  /* ---------- Trang: Hành trình (trang chủ) ---------- */
  function roomCard(r) {
    var n = S.stars[r.id] || 0; return '<a class="room' + (n ? " done" : "") + '" href="lesson.html?c=' + r.id + '">' + (n ? '<span class="tag">Đã xong</span>' : "") + '<span class="ico" aria-hidden="true">' + pic("icons", "room-" + r.id, r.icon, 60) + "</span><b>" + esc(r.name) + "</b><small>" + esc(r.sub) + "</small>" + starsHTML(n) + "</a>";
  }
  function pageHome() {
    var done = roomsDone(), pct = Math.round(100 * done / C.ROOMS.length), next = C.ROOMS.filter(function (r) { return !(S.stars[r.id] > 0); })[0], played = S.best.beat != null;
    var cta = !played ? '<a class="btn go big" href="games.html#beat">▶ Chơi thử: đếm nhịp tim!</a>' : next ? '<a class="btn go big" href="lesson.html?c=' + next.id + '">Tiếp tục: ' + esc(next.name) + " →</a>" : '<a class="btn good big" href="collection.html">🗂️ Xem bộ sưu tập</a>';
    var h = '<section class="hero"><div><h1>Thư viện Tim Tim</h1><p>Hành trình biết nhịp tim là gì, máy đo hoạt động ra sao và làm ra nó thế nào. Đi từng chặng, làm thử thách, gom sao, xu và thẻ linh kiện!</p><p>' + cta + '</p>' +
      '<div class="bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + pct + '" aria-label="Số phòng đã hoàn thành"><div style="width:' + pct + '%"></div></div><small>' + done + "/" + C.ROOMS.length + " phòng · " + cardsCount() + "/" + C.CARDS.length + ' thẻ linh kiện</small></div><span class="heroimg"><img src="img/home-hero.webp" width="1200" height="800" alt="Tim Tim chỉ vào cửa thư viện đang mở, bên cạnh có một trái tim nhỏ." data-mood="cheer" onerror="imgErr(this)"></span></section>';
    h += '<h2 class="sect">Mở màn · Chơi thử</h2><div class="rooms"><a class="room' + (played ? " done" : "") + '" href="games.html#beat"><span class="ico" aria-hidden="true">' + gIco("❤️", 60) + '</span><b>Đếm nhịp tim</b><small>Bấm theo nhịp tim ẩn, xem em lệch bao nhiêu</small>' + starsHTML(S.best.beat || 0) + "</a></div>";
    C.STAGES.forEach(function (st) {
      var rooms = C.ROOMS.filter(function (r) { return r.stage === st.n; });
      h += '<h2 class="sect">' + pic("icons", "stage-" + st.n, "", 40) + '<span class="stagen">Chặng ' + st.n + "</span> " + esc(st.title) + "</h2><p class=\"stagesub\">" + esc(st.sub) + '</p><div class="rooms">' + rooms.map(roomCard).join("") + "</div>";
    });
    h += '<h2 class="sect">Chơi và sưu tầm</h2><div class="row3">' + [["games.html#bugs", "🐞", "Thợ săn lỗi", "Tìm cách xử lý đúng khi mạch gặp sự cố."], ["games.html#match", "🧩", "Nối thuật ngữ", "Nối từ với ý nghĩa của nó."], ["games.html#tools", "🧮", "Hộp công cụ", "Các máy tính nhỏ."], ["collection.html", "🗂️", "Bộ sưu tập", "Thẻ linh kiện và huy hiệu của em."], ["glossary.html", "📖", "Từ điển", "Tra cứu thuật ngữ."]]
      .map(function (g) { return '<a class="room" href="' + g[0] + '"><span class="ico" aria-hidden="true">' + gIco(g[1], 60) + "</span><b>" + g[2] + "</b><small>" + g[3] + "</small></a>"; }).join("") + "</div>";
    $("#app").innerHTML = h;
    setTimeout(function () { say(!played ? "Chào em! Mình là Tim Tim. Mình thử đếm nhịp tim trước nhé?" : done ? "Chào mừng em quay lại! Mình đi tiếp nhé?" : "Chào em! Mình vào phòng nào trước nhỉ?", "cheer", 7000); }, 700);
  }

  /* ---------- Trang: Bài học ---------- */
  function toCards(blocks) { var cards = [{ intro: true, blocks: [] }], cur = cards[0]; blocks.forEach(function (b) { if (b.t === "h") { cur = { title: b.x, blocks: [] }; cards.push(cur); } else cur.blocks.push(b); }); return cards; }
  function pageLesson() {
    var id = new URLSearchParams(location.search).get("c"), L = C.LESSONS[id], app = $("#app");
    if (!L) { app.innerHTML = '<div class="card"><h2>Không tìm thấy phòng này</h2><a class="btn go" href="index.html">Về hành trình</a></div>'; return; }
    var order = C.ROOMS.map(function (r) { return r.id; }), room = C.ROOMS[order.indexOf(id)], nextId = order[order.indexOf(id) + 1], stage = C.STAGES.filter(function (s) { return s.n === room.stage; })[0];
    var cards = toCards(L.blocks), total = cards.length + 1, idx = 0;
    document.title = room.name + " · Thư viện Tim Tim";
    function dots() { var h = ""; for (var k = 0; k < total; k++) h += '<button type="button" class="' + (k <= idx ? "on" : "") + (k === idx ? " cur" : "") + '" data-i="' + k + '" aria-label="Thẻ ' + (k + 1) + "/" + total + '"' + (k === idx ? ' aria-current="step"' : "") + "></button>"; return h; }
    function goto(k) { if (k === total - 1 && idx === cards.length - 1 && !S.read[id]) { S.read[id] = 1; save(); addCoins(1); toast("Em đọc xong bài này rồi!", "+1 " + coinIco(22)); } idx = k; draw(); window.scrollTo({ top: 0 }); }
    function finish(res) {
      var q = $("#quiz"), prev = S.stars[id] || 0, st = starsFor(res.right, res.total), gainStars = award("stars", id, st); if (gainStars) addCoins(gainStars);
      var card = unlockCardForRoom(id), bonus = res.coins + gainStars; var fresh = checkBadges(); if (st === 3 || card) confetti();
      var rewards = '<div class="reward"><h3>' + pic("icons", "ui-gift", "🎁", 32) + ' Phần thưởng</h3><ul class="rlist"><li>' + pic("icons", "coin", "🪙", 24) + ' Xu nhận ở thử thách này: <b>+' + bonus + "</b> (tổng: " + S.coins + ")</li>" + (gainStars ? "<li>" + pic("icons", "star", "⭐", 24) + " Sao mới: <b>+" + gainStars + "</b></li>" : "<li>" + pic("icons", "star", "⭐", 24) + " Chưa có sao mới; thử lại để lấy nhiều sao hơn!</li>") + (fresh.length ? "<li>" + pic("icons", "ui-medal", "🏅", 24) + " Huy hiệu mới: " + fresh.map(function (b) { return pic("badges", b.id, b.icon, 22) + " " + esc(b.name); }).join(", ") + "</li>" : "") + "</ul>" +
        (card ? '<p><b>Thẻ linh kiện mới!</b></p><div class="newcard">' + cardFace(card) + '</div><p><a class="btn" href="collection.html">Xem bộ sưu tập →</a></p>' : "<p>Em đã có thẻ của phòng này rồi.</p>") + "</div>";
      q.innerHTML = '<div class="result"><div class="big" aria-label="' + st + ' sao">' + bigStars(st) + "</div><h3>Em đúng " + res.right + "/" + res.total + " câu</h3><p>" + (st === 3 ? "Tuyệt vời! Em nhận 3 sao!" : "Em nhận " + st + " sao. Đọc lại bài rồi thử lần nữa để lấy thêm sao nhé!") + "</p>" + rewards +
        '<div class="navrow" style="justify-content:center"><button class="btn" id="again" type="button">Làm lại thử thách</button>' + (nextId ? '<a class="btn go" href="lesson.html?c=' + nextId + '">Phòng tiếp theo →</a>' : "") + '<a class="btn good" href="index.html">Về hành trình</a></div></div>';
      say(st === 3 ? "Hoan hô! Em giỏi lắm!" : "Cố lên, em làm được mà!", st === 3 ? "trophy" : "happy", 6000); $("#again").onclick = function () { draw(); };
    }
    function draw() {
      chk.n = 0; var h = '<p class="crumbs"><a href="index.html">Hành trình</a> › Chặng ' + stage.n + " › " + esc(room.name) + '</p><div class="dots">' + dots() + '</div><div class="card" id="card">';
      if (idx < cards.length) { var c = cards[idx];
        if (c.intro) h += '<span class="stem">' + esc(L.stem) + "</span><h2>" + pic("icons", "room-" + room.id, room.icon, 44) + " " + esc(L.title) + '</h2><p class="lead">' + esc(L.lead) + "</p>"; else h += "<h2>" + esc(c.title) + "</h2>";
        h += c.blocks.map(function (b) { return block(b, id); }).join("");
      } else h += '<h2>' + pic("icons", "ui-target", "🎯", 44) + ' Thử thách của phòng</h2><p class="lead">Trả lời đúng để nhận xu, sao và thẻ linh kiện!</p><div id="quiz"></div>';
      h += "</div>";
      if (idx < cards.length) h += '<div class="navrow"><button class="btn" id="prev" type="button"' + (idx === 0 ? " disabled" : "") + '>← Trước</button><button class="btn go" id="next" type="button">' + (idx === cards.length - 1 ? "Vào thử thách 🎯" : "Tiếp →") + "</button></div>";
      app.innerHTML = h;
      app.querySelectorAll(".dots button").forEach(function (b) { b.onclick = function () { goto(+b.getAttribute("data-i")); }; }); wireBlocks(app);
      if (idx < cards.length) { $("#prev").onclick = function () { goto(idx - 1); }; $("#next").onclick = function () { goto(idx + 1); };
        var bl = cards[idx].blocks; if (bl.some(function (b) { return b.t === "photos"; })) say("Chụp ảnh thật rồi bỏ vào đây nhé!", "camera", 5500); else if (bl.some(function (b) { return b.t === "box" && b.k === "safe"; })) say("Chú ý lưu ý an toàn này nha!", "wow", 5000); else if (bl.some(function (b) { return b.t === "tool" || b.t === "sim" || b.t === "flow"; })) say("Thử bấm và gõ thử nhé!", "torch", 5000);
      } else { runQuiz($("#quiz"), withKeys(L.quiz), { shuffle: true, keyPrefix: id }, finish); say("Thử thách đây! Sai thì thử lại được.", "happy", 4000); }
    }
    document.addEventListener("keydown", function (e) { if (/input|textarea|select/i.test(e.target.tagName || "")) return; if (e.key === "ArrowRight" && idx < cards.length - 1) goto(idx + 1); else if (e.key === "ArrowLeft" && idx > 0) goto(idx - 1); });
    draw();
  }

  /* ---------- Trang: Trò chơi ---------- */
  var cleanup = null;
  function gameShell(title, inner) { return '<p class="crumbs"><a href="games.html">Trò chơi</a> › ' + esc(title) + '</p><div class="gamebox"><h2>' + title + "</h2>" + inner + "</div>"; }
  function bestReward(key, st) { var gain = award("best", key, st); if (gain) { addCoins(gain); toast("Em lập kỷ lục mới!", "+" + gain + " " + coinIco(22)); } checkBadges(); }

  function gameBeat() {
    var bpm = pick([62, 68, 72, 78, 84, 90, 96, 104]), period = 60000 / bpm, taps = [], timer = null, phase = "idle", watch = 0, app = $("#app");
    app.innerHTML = gameShell("❤️ Đếm nhịp tim", "<p>Tim sẽ đập 6 nhịp cho em xem. Sau đó tim mờ đi: em hãy bấm nút (hoặc phím Cách) đều theo nhịp đó <b>8 lần</b>. Trò chơi đo xem em lệch bao nhiêu so với nhịp thật.</p>" +
      '<div class="heartbig" id="hb"><img class="h-small" src="img/ui/heart-small.png" alt="" width="200" height="200" data-e="❤️" onerror="icoErr(this)"><img class="h-big" src="img/ui/heart-big.png" alt="" width="200" height="200" data-e="" onerror="icoErr(this)"></div><p class="lead" id="bmsg" role="status" aria-live="polite">Bấm "Bắt đầu" khi em sẵn sàng.</p><div class="navrow" style="justify-content:flex-start"><button class="btn go" id="bstart" type="button">Bắt đầu</button><button class="btn good" id="btap" type="button" disabled>Bấm theo nhịp!</button></div><div id="bres"></div>');
    var hb = $("#hb"), msg = $("#bmsg");
    var pulseT;
    function pulse() { clearTimeout(pulseT); hb.classList.remove("beat"); void hb.offsetWidth; hb.classList.add("beat"); pulseT = setTimeout(function () { hb.classList.remove("beat"); }, 170); }   /* tim to hiện 0,17 giây rồi co lại (không cần hoạt hình nên chế độ nhẹ vẫn thấy nhịp) */
    function start() {
      clearInterval(timer); taps = []; watch = 1; phase = "watch"; hb.classList.remove("faint"); $("#bres").innerHTML = ""; $("#btap").disabled = true; $("#bstart").disabled = true; msg.textContent = "Xem nhịp: 1/6"; pulse();
      timer = setInterval(function () { if (watch < 6) { watch++; msg.textContent = "Xem nhịp: " + watch + "/6"; pulse(); } else { clearInterval(timer); phase = "tap"; hb.classList.add("faint"); msg.textContent = "Tim mờ rồi! Bấm đều theo nhịp: 0/8"; $("#btap").disabled = false; $("#btap").focus(); } }, period);
    }
    function tap() {
      if (phase !== "tap") return; taps.push(performance.now()); pulse(); msg.textContent = "Bấm đều theo nhịp: " + taps.length + "/8";
      if (taps.length >= 8) {
        phase = "done"; $("#btap").disabled = true; $("#bstart").disabled = false; $("#bstart").textContent = "Chơi lại"; hb.classList.remove("faint");
        var s = 0; for (var k = 1; k < taps.length; k++) s += taps[k] - taps[k - 1]; var mine = 60000 / (s / (taps.length - 1)), err = Math.abs(mine - bpm) / bpm * 100, st = err <= 5 ? 3 : err <= 10 ? 2 : 1;
        if (st === 3) confetti(); bestReward("beat", st);
        $("#bres").innerHTML = vn('<div class="result"><div class="big">' + bigStars(st) + "</div><p>Nhịp thật: <b>" + bpm + "</b> lần/phút. Em bắt được: <b>" + mine.toFixed(0) + "</b> lần/phút.<br>Sai lệch = " + Math.abs(mine - bpm).toFixed(1) + " lần/phút, tức " + err.toFixed(1) + "% (sai lệch ÷ giá trị thật × 100).</p><small>Đây là trò chơi, không phải phép đo tim thật.</small>" +
          '<p style="margin-top:12px"><a class="btn go" href="lesson.html?c=w1">Tiếp: vì sao cần đo nhịp tim? →</a></p></div>');
        say(st === 3 ? "Em bắt nhịp siêu đỉnh!" : "Thử lại để lệch ít hơn nhé!", st === 3 ? "trophy" : "happy", 6000);
      }
    }
    $("#bstart").onclick = start; $("#btap").onclick = tap;
    function key(e) { if (e.code === "Space" && phase === "tap") { e.preventDefault(); tap(); } }
    document.addEventListener("keydown", key); cleanup = function () { clearInterval(timer); document.removeEventListener("keydown", key); };
  }
  function gameBugs() {
    var app = $("#app"); app.innerHTML = gameShell("🐞 Thợ săn lỗi", '<p>Mạch của em gặp sự cố! Chọn cách xử lý đúng nhất.</p><div id="q"></div>');
    runQuiz($("#q"), shuffle(withKeys(C.BUGS)), { shuffle: true, keyPrefix: "bugs" }, function (res) {
      var st = starsFor(res.right, res.total); if (st === 3) confetti(); bestReward("bugs", st);
      $("#q").innerHTML = '<div class="result"><div class="big">' + bigStars(st) + "</div><h3>Đúng " + res.right + "/" + res.total + '</h3><button class="btn go" id="again" type="button">Chơi lại</button></div>'; $("#again").onclick = gameBugs;
    });
  }
  function gameMatch() {
    var app = $("#app"), set = shuffle(C.GLOSSARY).slice(0, 5), L = shuffle(set.map(function (g, k) { return k; })), R = shuffle(set.map(function (g, k) { return k; })), sel = null, found = 0, mistakes = 0, gap = "<div style='height:8px'></div>";
    app.innerHTML = gameShell("🧩 Nối thuật ngữ", '<p>Bấm một thuật ngữ, rồi bấm ý nghĩa của nó.</p><div class="pairs"><div>' + L.map(function (k) { return '<button class="pair" type="button" data-s="l" data-k="' + k + '">' + esc(set[k][0]) + "</button>"; }).join(gap) + "</div><div>" + R.map(function (k) { return '<button class="pair" type="button" data-s="r" data-k="' + k + '">' + esc(set[k][1]) + "</button>"; }).join(gap) + '</div></div><div id="mres"></div>');
    app.querySelectorAll(".pair").forEach(function (b) {
      b.onclick = function () {
        if (b.classList.contains("ok")) return; if (!sel) { sel = b; b.classList.add("sel"); return; } if (sel === b) { b.classList.remove("sel"); sel = null; return; }
        if (sel.getAttribute("data-s") === b.getAttribute("data-s")) { sel.classList.remove("sel"); sel = b; b.classList.add("sel"); return; }
        if (sel.getAttribute("data-k") === b.getAttribute("data-k")) { sel.classList.remove("sel"); sel.classList.add("ok"); b.classList.add("ok"); sel = null; found++; say("Nối đúng rồi!", "cheer", 2500);
          if (found === set.length) { var st = mistakes <= 1 ? 3 : mistakes <= 3 ? 2 : 1; if (st === 3) confetti(); bestReward("match", st); $("#mres").innerHTML = '<div class="result"><div class="big">' + bigStars(st) + "</div><p>Em nối sai " + mistakes + ' lần.</p><button class="btn go" id="again" type="button">Chơi lại</button></div>'; $("#again").onclick = gameMatch; } }
        else { mistakes++; var s0 = sel; b.classList.add("bad"); s0.classList.add("bad"); setTimeout(function () { b.classList.remove("bad"); s0.classList.remove("bad", "sel"); }, 450); sel = null; say("Chưa đúng, thử cặp khác nhé!", "sad", 2500); }
      };
    });
  }
  function pageGames() {
    function route() {
      if (cleanup) { cleanup(); cleanup = null; } var g = location.hash.replace("#", ""), app = $("#app"); window.scrollTo({ top: 0 });
      if (g === "beat") return gameBeat(); if (g === "bugs") return gameBugs(); if (g === "match") return gameMatch();
      if (g === "tools") { app.innerHTML = '<p class="crumbs"><a href="games.html">Trò chơi</a> › Hộp công cụ</p><div class="gamebox"><h2>🧮 Hộp công cụ</h2><p>Các máy tính nhỏ để luyện tập. Kết quả chỉ để học, không phải số đo thật.</p>' + ["count15", "interval", "samples", "error"].map(renderTool).join("") + "</div>"; wireTools(app); return; }
      app.innerHTML = banner("banner-games", "Tim Tim cùng trái tim đập, bọ rùa, mảnh ghép và máy tính bỏ túi.") + '<h1>Trò chơi và công cụ</h1><p class="lead">Chơi để nhận sao và xu. Kỷ lục mới còn được thưởng thêm xu!</p><div class="row3">' + [["#beat", "❤️", "Đếm nhịp tim", "beat", "Bấm theo nhịp tim ẩn, đo độ lệch của em."], ["#bugs", "🐞", "Thợ săn lỗi", "bugs", "Chọn cách xử lý đúng khi mạch gặp sự cố."], ["#match", "🧩", "Nối thuật ngữ", "match", "Nối từ với ý nghĩa của nó."], ["#tools", "🧮", "Hộp công cụ", "", "Máy tính nhịp tim, sai lệch…"]]
        .map(function (g2) { return '<a class="room" href="' + g2[0] + '"><span class="ico" aria-hidden="true">' + gIco(g2[1], 60) + "</span><b>" + g2[2] + "</b><small>" + g2[4] + "</small>" + (g2[3] ? starsHTML(S.best[g2[3]] || 0) : "") + "</a>"; }).join("") + "</div>";
      say("Chọn một trò chơi nào!", "cheer", 4000);
    }
    window.addEventListener("hashchange", route); route();
  }

  /* ---------- Trang: Bộ sưu tập ---------- */
  function pageCollection() {
    var app = $("#app"), tab = "cards", openId = null;
    function draw() {
      var lvIdx = 1; LEVELS.forEach(function (l, k) { if (xp() >= l[0]) lvIdx = k + 1; });
      var h = banner("banner-collection", "Tim Tim ôm chồng thẻ, vài huy hiệu bay quanh.") + '<h1>' + pic("icons", "ui-collection", "🗂️", 44) + ' Bộ sưu tập</h1><div class="sumrow"><span class="pill">' + pic("icons", "coin", "🪙", 24) + " <b>" + S.coins + "</b> xu</span><span class=\"pill\">" + pic("icons", "ui-collection", "🗂️", 24) + " <b>" + cardsCount() + "/" + C.CARDS.length + '</b> thẻ</span><span class="pill">' + pic("icons", "ui-medal", "🏅", 24) + " <b>" + Object.keys(S.badges).length + "/" + C.BADGES.length + '</b> huy hiệu</span><span class="pill">' + pic("icons", "level-" + lvIdx, "🛠️", 28) + " <b>" + esc(levelName()) + "</b></span></div>" +
        '<div class="tabs" role="tablist"><button type="button" role="tab" data-t="cards" aria-selected="' + (tab === "cards") + '">Thẻ linh kiện</button><button type="button" role="tab" data-t="badges" aria-selected="' + (tab === "badges") + '">Huy hiệu</button></div>';
      if (tab === "cards") {
        h += '<p class="lead">Hoàn thành mỗi phòng để mở thẻ của phòng đó. Thẻ có ' + coinIco(20) + ' đổi bằng xu em kiếm được khi trả lời đúng.</p>';
        var open = openId && C.CARDS.filter(function (c) { return c.id === openId; })[0]; if (open && S.cards[open.id]) h += '<div class="opencard" id="opencard">' + cardFace(open) + '<button class="btn" id="closecard" type="button">Đóng thẻ</button></div>';
        h += '<div class="cgrid">' + C.CARDS.map(function (c) {
          if (S.cards[c.id]) return '<button type="button" class="cmini got" data-open="' + c.id + '"><span class="ci" aria-hidden="true">' + pic("cards", c.id, c.icon, 84) + "</span><b>" + esc(c.name) + "</b><small>" + esc(c.kind) + "</small></button>";
          if (c.room) { var r = roomById(c.room); return '<div class="cmini lock"><span class="ci" aria-hidden="true">' + pic("ui", "card-back", "🔒", 84) + '</span><b>Thẻ bí mật</b><small>Hoàn thành: ' + esc(r.name) + "</small></div>"; }
          var can = S.coins >= c.cost; return '<div class="cmini lock bonus"><span class="ci" aria-hidden="true">' + pic("ui", "card-back", "🔒", 84) + '</span><b>Thẻ thưởng</b><small>' + c.cost + ' xu</small><button type="button" class="btn ' + (can ? "go" : "") + '" data-buy="' + c.id + '"' + (can ? "" : " disabled") + ">" + (can ? "Đổi thẻ" : "Chưa đủ xu") + "</button></div>";
        }).join("") + "</div>";
      } else {
        h += '<div class="cgrid">' + C.BADGES.map(function (b) { var on = !!S.badges[b.id]; return '<div class="cmini ' + (on ? "got" : "lock") + '"><span class="ci" aria-hidden="true">' + pic("badges", b.id, b.icon, 84) + "</span><b>" + esc(b.name) + "</b><small>" + esc(b.desc) + "</small></div>"; }).join("") + "</div>";
      }
      app.innerHTML = h;
      app.querySelectorAll("[data-t]").forEach(function (b) { b.onclick = function () { tab = b.getAttribute("data-t"); draw(); }; });
      app.querySelectorAll("[data-open]").forEach(function (b) { b.onclick = function () { openId = b.getAttribute("data-open"); draw(); var oc = $("#opencard"); if (oc) oc.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "center" }); }; });
      var cl = $("#closecard"); if (cl) cl.onclick = function () { openId = null; draw(); };
      app.querySelectorAll("[data-buy]").forEach(function (b) { b.onclick = function () {
        var c = C.CARDS.filter(function (x) { return x.id === b.getAttribute("data-buy"); })[0]; if (!c || S.coins < c.cost || S.cards[c.id]) return;
        S.coins -= c.cost; S.cards[c.id] = true; save(); refreshBadge(); confetti(); openId = c.id; checkBadges(); say("Em vừa đổi được thẻ mới!", "cheer", 4000); draw(); }; });
    }
    draw(); say(cardsCount() ? "Bộ sưu tập của em đẹp quá!" : "Chưa có thẻ nào. Mình vào học để mở thẻ nhé!", cardsCount() ? "happy" : "point", 5000);
  }

  /* ---------- Trang: Từ điển ---------- */
  function pageGlossary() {
    var app = $("#app");
    app.innerHTML = banner("banner-glossary", "Tim Tim đọc quyển sách lớn, quanh có vài bong bóng từ khóa.") + '<h1>' + pic("icons", "ui-glossary", "📖", 44) + ' Từ điển thuật ngữ</h1><label for="gq" style="font-weight:800">Tìm thuật ngữ</label><br><input id="gq" type="search" style="font:inherit;padding:8px 12px;border-radius:12px;border:3px solid var(--line);width:100%;max-width:360px;background:var(--panel);color:var(--text)" autocomplete="off"><div id="gl"></div><div class="box todo"><strong class="t">Lưu ý</strong>Định nghĩa đã đơn giản hóa cho học sinh; nhóm kiểm tra lại với tài liệu.</div>';
    function draw(q) { q = (q || "").toLowerCase(); var rows = C.GLOSSARY.filter(function (g) { return !q || g[0].toLowerCase().indexOf(q) >= 0 || g[1].toLowerCase().indexOf(q) >= 0; });
      $("#gl").innerHTML = rows.length ? '<table class="t"><thead><tr><th>Thuật ngữ</th><th>Ý nghĩa</th></tr></thead><tbody>' + rows.map(function (g) { return "<tr><td><b>" + esc(g[0]) + "</b></td><td>" + esc(g[1]) + "</td></tr>"; }).join("") + "</tbody></table>" : "<p>Không tìm thấy.</p>"; }
    $("#gq").addEventListener("input", function (e) { draw(e.target.value); }); draw(""); say("Gặp từ khó thì tra ở đây nha!", "book", 4500);
  }

  /* ---------- Khởi động ---------- */
  bubblesBG(); renderShell(); initBuddy();
  ({ home: pageHome, lesson: pageLesson, games: pageGames, glossary: pageGlossary, collection: pageCollection }[PAGE] || function () {})();
})();
