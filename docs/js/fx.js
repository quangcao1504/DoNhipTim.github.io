/* Âm thanh và hiệu ứng động cho Thư viện Tim Tim.
   - Âm thanh tạo bằng Web Audio (không cần tệp âm thanh, không bản quyền). Mặc định bật, nhỏ; có nút 🔊/🔇.
   - Mọi hiệu ứng đều dùng chuyển động nhẹ (transform, opacity) và tắt khi người dùng bật "giảm chuyển động".
   - Mọi âm thanh đều có hiệu ứng hình đi kèm, nên tắt tiếng không mất thông tin. */
(function () {
  "use strict";
  /* Chế độ nhẹ: tắt hoạt hình để đỡ tốn CPU. Tự bật trên máy chỉ có 2 lõi trở xuống nếu người dùng chưa chọn. */
  var LKEY = "nhom08-lite", lite = false, litePref = null;
  try { litePref = localStorage.getItem(LKEY); } catch (e) {}
  if (litePref === "1") lite = true; else if (litePref === null && navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 2) lite = true;
  if (lite) document.documentElement.classList.add("lite");
  var reduce = lite || (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches);
  function mountLite(foot) {
    if (!foot || document.getElementById("litebtn")) return; var b = document.createElement("button"); b.id = "litebtn"; b.type = "button"; b.className = "btn litebtn";
    b.textContent = lite ? "Chế độ nhẹ: bật (bấm để tắt)" : "Chế độ nhẹ: tắt (bấm để bật)"; b.setAttribute("aria-pressed", lite ? "true" : "false");
    b.title = "Chế độ nhẹ tắt hoạt hình để máy đỡ nóng và đỡ tốn pin"; b.onclick = function () { try { localStorage.setItem(LKEY, lite ? "0" : "1"); } catch (e) {} location.reload(); }; foot.appendChild(b);
  }
  var SKEY = "nhom08-sound";
  var enabled = true;
  try { if (localStorage.getItem(SKEY) === "0") enabled = false; } catch (e) {}

  /* ---------- Âm thanh ---------- */
  var ctx = null, master = null;
  function ac() {
    if (!ctx) {
      var AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null;
      ctx = new AC(); master = ctx.createGain(); master.gain.value = 0.22; master.connect(ctx.destination);
    }
    if (ctx.state === "suspended") ctx.resume();
    return ctx;
  }
  function tone(freq, t0, dur, type, gain, slideTo) {
    var c = ac(); if (!c) return; var now = c.currentTime + (t0 || 0), o = c.createOscillator(), g = c.createGain();
    o.type = type || "sine"; o.frequency.setValueAtTime(freq, now); if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, now + dur);
    g.gain.setValueAtTime(0.0001, now); g.gain.exponentialRampToValueAtTime(gain || 0.4, now + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    o.connect(g); g.connect(master); o.start(now); o.stop(now + dur + 0.05);
  }
  function noise(t0, dur, f0, f1, gain) {
    var c = ac(); if (!c) return; var now = c.currentTime + (t0 || 0), len = Math.max(1, Math.floor(c.sampleRate * dur)), buf = c.createBuffer(1, len, c.sampleRate), d = buf.getChannelData(0);
    for (var i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
    var s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = buf; f.type = "bandpass"; f.Q.value = 1.2;
    f.frequency.setValueAtTime(f0, now); f.frequency.exponentialRampToValueAtTime(f1, now + dur); g.gain.setValueAtTime(gain || 0.3, now); g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    s.connect(f); f.connect(g); g.connect(master); s.start(now);
  }
  var PENT = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5];
  var SOUNDS = {
    pop: function () { tone(560, 0, 0.07, "sine", 0.3, 300); },
    coin: function () { tone(1318.5, 0, 0.09, "triangle", 0.45); tone(1975.5, 0.07, 0.18, "triangle", 0.4); },
    right: function (o) { var c = Math.min(Math.max(o && o.combo || 1, 1), 8), base = 523.25 * Math.pow(2, (c - 1) * 2 / 12); tone(base, 0, 0.13, "triangle", 0.45); tone(base * 1.498, 0.09, 0.22, "triangle", 0.45); if (c >= 3) tone(base * 2, 0.18, 0.25, "sine", 0.25); },
    wrong: function () { tone(246, 0, 0.2, "sine", 0.32, 160); },
    star: function (o) { var i = (o && o.i) || 1, f = [659.25, 783.99, 987.77][Math.min(i, 3) - 1]; tone(f, 0, 0.22, "triangle", 0.42); tone(f * 2, 0.02, 0.28, "sine", 0.16); },
    card: function () { noise(0, 0.28, 400, 2400, 0.25); [1046.5, 1318.5, 1568].forEach(function (f, k) { tone(f, 0.22 + k * 0.08, 0.3, "sine", 0.3); }); },
    badge: function () { [523.25, 659.25, 783.99, 1046.5].forEach(function (f, k) { tone(f, k * 0.09, 0.18, "triangle", 0.42); }); tone(1046.5, 0.4, 0.5, "sine", 0.3); tone(1318.5, 0.4, 0.5, "sine", 0.22); },
    tada: function () { noise(0, 0.16, 900, 300, 0.28); tone(880, 0, 0.12, "triangle", 0.25, 1760); },
    heart: function () { tone(78, 0, 0.14, "sine", 0.7, 48); tone(66, 0.15, 0.16, "sine", 0.4, 42); },
    flip: function () { noise(0, 0.12, 700, 1800, 0.14); }
  };
  function play(name, o) { if (!enabled) return; try { if (SOUNDS[name]) SOUNDS[name](o || {}); } catch (e) {} }
  document.addEventListener("visibilitychange", function () { if (ctx) { if (document.hidden) ctx.suspend(); } });

  /* Nút bật/tắt tiếng */
  function mountToggle(top) {
    if (!top || document.getElementById("sndbtn")) return;
    var b = document.createElement("button"); b.id = "sndbtn"; b.type = "button"; b.className = "sndbtn";
    function paint() { b.innerHTML = '<img src="img/icons/' + (enabled ? "ui-sound-on" : "ui-sound-off") + '.webp" alt="" width="26" height="26" data-e="' + (enabled ? "🔊" : "🔇") + '" onerror="icoErr(this)">'; b.setAttribute("aria-pressed", enabled ? "true" : "false"); b.setAttribute("aria-label", enabled ? "Âm thanh đang bật. Bấm để tắt" : "Âm thanh đang tắt. Bấm để bật"); b.title = enabled ? "Tắt tiếng" : "Bật tiếng"; }
    b.onclick = function () { enabled = !enabled; try { localStorage.setItem(SKEY, enabled ? "1" : "0"); } catch (e) {} paint(); if (enabled) play("pop"); };
    paint(); top.appendChild(b);
  }

  /* ---------- Số đếm tăng dần cho XP và xu ---------- */
  var lastBadge = null, tw = null, badgeTok = 0;
  /* Đầu trang có biểu tượng sao và xu: chỉ cập nhật các con số (span .bx .bl .bc), không dựng lại ảnh mỗi khung hình */
  function paintBadge(el, xp, lv, co) {
    if (!el.querySelector(".bx")) { el.innerHTML = window.badgeHTML({ xp: xp, lv: lv, co: co }); return; }
    el.querySelector(".bx").textContent = xp; el.querySelector(".bl").textContent = lv; el.querySelector(".bc").textContent = co;
  }
  function setBadge(el, cur) {
    var token = ++badgeTok; if (tw) { cancelAnimationFrame(tw); tw = null; }
    if (!lastBadge || reduce || (lastBadge.xp === cur.xp && lastBadge.co === cur.co)) { paintBadge(el, cur.xp, cur.lv, cur.co); lastBadge = cur; return; }
    var a = lastBadge, t0 = performance.now(), D = 650; lastBadge = cur;
    /* dự phòng: nếu trình duyệt tạm dừng hoạt hình (tab ẩn, không lấy nét), con số cuối cùng vẫn đúng */
    setTimeout(function () { if (token === badgeTok) { if (tw) cancelAnimationFrame(tw); tw = null; paintBadge(el, cur.xp, cur.lv, cur.co); } }, D + 250);
    (function f(now) {
      var k = Math.min(1, (now - t0) / D), e = 1 - Math.pow(1 - k, 3);
      paintBadge(el, Math.round(a.xp + (cur.xp - a.xp) * e), k < 1 ? a.lv : cur.lv, Math.round(a.co + (cur.co - a.co) * e));
      if (k < 1) tw = requestAnimationFrame(f); else { tw = null; paintBadge(el, cur.xp, cur.lv, cur.co); }
    })(t0);
  }
  function bump(el) { if (!el || reduce) return; el.classList.remove("bump"); void el.offsetWidth; el.classList.add("bump"); setTimeout(function () { el.classList.remove("bump"); }, 500); }

  /* ---------- Xu bay vào ví ---------- */
  function coinFly(n) {
    var badge = document.getElementById("xpbadge"); if (!badge) return; var r = badge.getBoundingClientRect(), cnt = Math.min(Math.max(n, 1), 4);
    if (reduce || !Element.prototype.animate) { play("coin"); bump(badge); return; }
    var sx = window.innerWidth / 2, sy = window.innerHeight * 0.42, tx = r.right - 16, ty = r.top + r.height / 2;
    for (var i = 0; i < cnt; i++) (function (i) {
      var c = document.createElement("div"); c.className = "flycoin"; c.innerHTML = '<img src="img/icons/coin.webp" alt="" width="34" height="34" data-e="🪙" onerror="icoErr(this)">'; c.style.left = sx + (i - (cnt - 1) / 2) * 26 + "px"; c.style.top = sy + "px"; document.body.appendChild(c);
      var dx = tx - parseFloat(c.style.left), dy = ty - sy, a = c.animate([
        { transform: "translate(0,0) scale(.6)", opacity: 0 }, { transform: "translate(" + dx * 0.18 + "px," + (-90 - i * 12) + "px) scale(1.25)", opacity: 1, offset: 0.35 },
        { transform: "translate(" + dx + "px," + dy + "px) scale(.7)", opacity: 1 }], { duration: 760 + i * 90, delay: 380 + i * 110, easing: "cubic-bezier(.5,0,.8,.6)", fill: "both" });
      a.onfinish = function () { c.remove(); play("coin"); bump(badge); };
    })(i);
  }

  /* ---------- Sao hiện lần lượt ---------- */
  function starsReveal(el) {
    if (el.getAttribute("data-fx")) return; el.setAttribute("data-fx", "1");
    var m = (el.getAttribute("aria-label") || "").match(/(\d)/), n = m ? +m[1] : el.querySelectorAll(".son").length, h = "";
    for (var i = 1; i <= 3; i++) h += '<span class="rs ' + (i <= n ? "on" : "off") + '" style="--d:' + ((i - 1) * 0.45).toFixed(2) + 's" aria-hidden="true">' + (window.starIcoHTML ? window.starIcoHTML(i <= n, 44) : "") + "</span>";
    el.innerHTML = h; if (!el.getAttribute("aria-label")) el.setAttribute("aria-label", n + " sao");
    for (var k = 1; k <= n; k++) (function (k) { setTimeout(function () { play("star", { i: k }); }, 260 + (k - 1) * 450); })(k);
  }

  /* ---------- Hiện dần theo tầng khi cuộn ---------- */
  var io = null;
  if (!reduce && "IntersectionObserver" in window) io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }); }, { rootMargin: "0px 0px -6% 0px" });
  function prepReveal(n) {
    if (!io || !document.querySelector("body[data-page=home],body[data-page=collection],body[data-page=games]")) return;
    var list = n.matches && n.matches(".room, .cmini, h2.sect, .stagesub") ? [n] : [].slice.call(n.querySelectorAll ? n.querySelectorAll(".room, .cmini, h2.sect, .stagesub") : []);
    list.forEach(function (el) { if (el.classList.contains("rv")) return; var sib = el.parentNode ? [].indexOf.call(el.parentNode.children, el) : 0; el.classList.add("rv"); el.style.setProperty("--i", Math.min(sib, 8)); io.observe(el); });
  }
  setTimeout(function () { [].forEach.call(document.querySelectorAll(".rv:not(.in)"), function (el) { el.classList.add("in"); }); }, 1400); /* an toàn nếu trình duyệt không báo giao điểm */

  /* ---------- Mascot phản ứng bằng tư thế thật ---------- */
  var MFILE = { happy: "happy", cheer: "cheer", wow: "wow", think: "think", torch: "torch", sad: "oops", camera: "camera", book: "book", trophy: "trophy", point: "point" };
  function mImg(mood) { return '<img class="mascot-img" src="img/mascot-' + (MFILE[mood] || "happy") + '.webp" alt="Tim Tim, nhân vật đồng hành" data-mood="' + mood + '" onerror="imgErr(this)">'; }
  var RX = { cheer: "jump", trophy: "jump", sad: "shake", wow: "wow", camera: "wow", think: "think", book: "think", torch: "torch", point: "torch" };
  function react(me, kind) {
    if (reduce || !me) return; me.className = me.className.replace(/\brx-\S+/g, "").trim(); void me.offsetWidth; me.classList.add("rx-" + kind);
    clearTimeout(me._rt); me._rt = setTimeout(function () { me.classList.remove("rx-" + kind); }, 1600);
  }
  function mascotReact(img) { var me = img.closest(".me"), kind = RX[img.getAttribute("data-mood")]; if (kind) react(me, kind); }
  /* Lúc rảnh: thỉnh thoảng vẫy tay, hoặc đổi sang tư thế suy nghĩ / cầm đèn pin một lát */
  var idleTimer = null;
  function idleLoop() { clearTimeout(idleTimer); idleTimer = setTimeout(function () { doIdle(); idleLoop(); }, 7000 + Math.random() * 6000); }
  function doIdle() {
    if (reduce || document.hidden) return; var me = document.querySelector("#buddy .me"), bub = document.querySelector("#buddy .bubble"), img = me && me.querySelector("img");
    if (!me || !img || img.getAttribute("data-mood") !== "happy" || (bub && !bub.classList.contains("hide"))) return;
    var k = Math.random(); if (k < 0.45) { react(me, "wave"); return; }
    var mood = k < 0.75 ? "think" : "torch"; me.innerHTML = mImg(mood);
    setTimeout(function () { var cur = me.querySelector("img"), b2 = document.querySelector("#buddy .bubble"); if (cur && cur.getAttribute("data-mood") === mood && (!b2 || b2.classList.contains("hide"))) me.innerHTML = mImg("happy"); }, 2000);
  }
  if (!reduce) { var bd = document.getElementById("buddy"); if (bd) { bd.classList.add("enter"); setTimeout(function () { bd.classList.remove("enter"); }, 1200); } setTimeout(idleLoop, 6000); }

  /* ---------- Mở khóa: vòng sáng, tia lấp lánh ---------- */
  function sparkBurst(cx, cy, n, spread) {
    if (reduce || !Element.prototype.animate) return; var cols = ["#ffc94d", "#e0527a", "#5ba7f5", "#3fb68b", "#ffffff"];
    for (var i = 0; i < n; i++) (function (i) {
      var s = document.createElement("div"); s.className = "spark"; s.textContent = i % 3 === 0 ? "✦" : (i % 3 === 1 ? "✧" : "●"); s.style.left = cx + "px"; s.style.top = cy + "px"; s.style.color = cols[i % cols.length]; s.style.fontSize = (10 + Math.random() * 12) + "px"; document.body.appendChild(s);
      var ang = Math.PI * 2 * i / n + Math.random() * 0.5, d = (spread || 110) * (0.6 + Math.random() * 0.7), x1 = Math.cos(ang) * d, y1 = Math.sin(ang) * d;
      var a = s.animate([{ transform: "translate(-50%,-50%) scale(.2)", opacity: 1 }, { transform: "translate(calc(-50% + " + x1 + "px), calc(-50% + " + y1 + "px)) scale(1.2) rotate(120deg)", opacity: 1, offset: 0.6 },
        { transform: "translate(calc(-50% + " + x1 * 1.15 + "px), calc(-50% + " + (y1 * 1.15 + 22) + "px)) scale(.4) rotate(220deg)", opacity: 0 }], { duration: 800 + Math.random() * 500, easing: "cubic-bezier(.2,.8,.3,1)" });
      a.onfinish = function () { s.remove(); };
    })(i);
  }
  function ring(cx, cy) {
    if (reduce || !Element.prototype.animate) return; var r = document.createElement("div"); r.className = "burstring"; r.style.left = cx + "px"; r.style.top = cy + "px"; document.body.appendChild(r);
    var a = r.animate([{ transform: "translate(-50%,-50%) scale(.2)", opacity: 0.9 }, { transform: "translate(-50%,-50%) scale(2.6)", opacity: 0 }], { duration: 750, easing: "ease-out" }); a.onfinish = function () { r.remove(); };
  }
  var seenCards = {};
  function unlockFX(card) {
    var t = card.querySelector(".tc-top b"), key = t ? t.textContent : ""; if (seenCards[key]) return; seenCards[key] = 1;   /* mỗi thẻ chỉ có màn mở khóa một lần mỗi lần tải trang */
    play("card");
    setTimeout(function () {
      var r = card.getBoundingClientRect(); if (r.width < 40 && card.parentNode) r = card.parentNode.getBoundingClientRect();   /* thẻ đang lật cạnh: dùng khung vùng chứa */
      if (!r.width) return; var cx = r.left + r.width / 2, cy = r.top + r.height / 2; ring(cx, cy); sparkBurst(cx, cy, 16, Math.max(90, Math.min(r.width, 520) / 2));
    }, 650);
  }

  /* ---------- Bắt sự kiện của trang ---------- */
  function handle(n) {
    var cl = n.classList; if (!cl) return;
    if (cl.contains("coinfloat")) coinFly(+(n.textContent.match(/\d+/) || [1])[0]);
    if (cl.contains("confetti-cv")) play("tada");
    if (cl.contains("toast") && /Huy hiệu/.test(n.textContent)) { play("badge"); var tr = n.getBoundingClientRect(); sparkBurst(tr.left + tr.width / 2, tr.top + tr.height / 2, 12, 90); }
    if (n.tagName === "IMG" && cl.contains("mascot-img") && n.closest && n.closest(".me")) mascotReact(n);
    if (cl.contains("fb")) { var c = +((n.textContent.match(/Combo ×(\d+)/) || [0, 1])[1]); play(cl.contains("ok") ? "right" : "wrong", { combo: c }); }
    var uc = (cl.contains("newcard") || cl.contains("opencard")) ? n : (n.querySelector ? n.querySelector(".newcard, .opencard") : null); if (uc) unlockFX(uc);
    if (cl.contains("heartbig") || (n.querySelector && n.querySelector(".heartbig"))) watchHeart(cl.contains("heartbig") ? n : n.querySelector(".heartbig"));
    var bigs = cl.contains("big") ? [n] : [].slice.call(n.querySelectorAll ? n.querySelectorAll(".result .big") : []); bigs.forEach(function (b) { if (b.parentNode && b.parentNode.classList.contains("result")) starsReveal(b); });
    prepReveal(n);
  }
  function watchHeart(hb) {
    if (!hb || hb.getAttribute("data-w")) return; hb.setAttribute("data-w", "1");
    new MutationObserver(function () { if (hb.classList.contains("beat")) play("heart"); }).observe(hb, { attributes: true, attributeFilter: ["class"] });
  }
  new MutationObserver(function (ms) { ms.forEach(function (m) { [].forEach.call(m.addedNodes, function (n) { if (n.nodeType === 1) handle(n); }); }); }).observe(document.body, { childList: true, subtree: true });

  /* Bấm: tiếng pop, nút nhún, hướng lật thẻ */
  document.addEventListener("click", function (e) {
    var t = e.target.closest ? e.target : e.target.parentNode, dirEl = t.closest && t.closest("#next, #prev, .dots button");
    if (dirEl) {
      var dir = "next"; if (dirEl.id === "prev") dir = "prev"; else if (dirEl.closest(".dots")) { var bs = [].slice.call(dirEl.parentNode.children), cur = bs.findIndex(function (b) { return b.classList.contains("cur"); }); dir = bs.indexOf(dirEl) < cur ? "prev" : "next"; }
      document.body.setAttribute("data-dir", dir); setTimeout(function () { document.body.removeAttribute("data-dir"); }, 700); play("flip");
    }
    var sq = t.closest && t.closest(".btn, .opt"); if (sq && !reduce) { sq.classList.remove("squash"); void sq.offsetWidth; sq.classList.add("squash"); setTimeout(function () { sq.classList.remove("squash"); }, 320); }
    if (!dirEl && t.closest && t.closest(".btn, .chip, .room, .fstep, .pair, .cmini, .tabs button, .me") && !t.closest("#sndbtn")) play("pop");
  }, true);

  /* Làm nóng bộ âm thanh ở lần bấm đầu tiên (trình duyệt chỉ cho phát tiếng sau khi người dùng bấm) */
  document.addEventListener("pointerdown", function () { if (enabled) ac(); }, { once: true, capture: true });

  /* Tự kiểm tra: chạy từng âm thanh và trả về danh sách lỗi (rỗng nghĩa là mọi âm thanh dựng được). Chỉ dùng khi thử. */
  function selfTest() { var errs = []; Object.keys(SOUNDS).forEach(function (k) { try { SOUNDS[k]({ combo: 5, i: 2 }); } catch (e) { errs.push(k + ": " + e.message); } }); return { sounds: Object.keys(SOUNDS), errors: errs, state: ctx ? ctx.state : "chưa tạo" }; }

  window.FX = { play: play, mountToggle: mountToggle, setBadge: setBadge, enabled: function () { return enabled; }, selfTest: selfTest, react: react, idle: doIdle, mountLite: mountLite, lite: function () { return lite; } };
})();
