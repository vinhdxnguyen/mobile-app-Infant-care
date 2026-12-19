(function () {
  "use strict";

  var KEY = "infantCare.v1";
  var DEFAULT_DOB = "2026-06-07";
  var DAY_NAMES = ["Thứ Hai", "Thứ Ba", "Thứ Tư", "Thứ Năm", "Thứ Sáu", "Thứ Bảy", "Chủ Nhật"];
  var DAY_SHORT = ["T2", "T3", "T4", "T5", "T6", "T7", "CN"];
  var DAYS_PER_MONTH = 30.4375;

  // ---------- Lưu trữ ----------
  function load() {
    try {
      var s = JSON.parse(localStorage.getItem(KEY));
      if (s && s.profile && Array.isArray(s.entries)) return s;
    } catch (e) {}
    return { profile: { name: "", dob: DEFAULT_DOB }, entries: [] };
  }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); }
    catch (e) { toast("Không lưu được dữ liệu trên trình duyệt này."); }
  }
  var state = load();

  // ---------- Tiện ích ----------
  function $(id) { return document.getElementById(id); }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function parseDate(s) {
    var p = String(s || "").split("-");
    if (p.length !== 3) return null;
    var d = new Date(+p[0], +p[1] - 1, +p[2]);
    return isNaN(d) ? null : d;
  }
  function todayStr() {
    var d = new Date();
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  }
  function fmtDate(s) {
    var d = parseDate(s);
    return d ? String(d.getDate()).padStart(2, "0") + "/" + String(d.getMonth() + 1).padStart(2, "0") + "/" + d.getFullYear() : s;
  }
  function daysBetween(a, b) {
    return Math.round((Date.UTC(b.getFullYear(), b.getMonth(), b.getDate()) - Date.UTC(a.getFullYear(), a.getMonth(), a.getDate())) / 86400000);
  }
  // Tuổi theo tháng (thập phân) tại một ngày
  function ageMonthsAt(dateStr) {
    var dob = parseDate(state.profile.dob), d = parseDate(dateStr);
    if (!dob || !d) return null;
    return daysBetween(dob, d) / DAYS_PER_MONTH;
  }
  // Tuổi dạng "x tháng y ngày"
  function ageText(dateStr) {
    var dob = parseDate(state.profile.dob), d = parseDate(dateStr);
    if (!dob || !d) return "";
    if (d < dob) return "chưa sinh";
    var m = (d.getFullYear() - dob.getFullYear()) * 12 + (d.getMonth() - dob.getMonth());
    var anchor = new Date(dob.getFullYear(), dob.getMonth() + m, dob.getDate());
    if (anchor > d) { m--; anchor = new Date(dob.getFullYear(), dob.getMonth() + m, dob.getDate()); }
    var days = daysBetween(anchor, d);
    if (m <= 0) return days + " ngày";
    return m + " tháng" + (days ? " " + days + " ngày" : "");
  }
  var toastTimer = null;
  function toast(msg) {
    var t = $("toast");
    t.textContent = msg; t.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.remove("show"); }, 3200);
  }
  // Chạm hai lần để xác nhận (không dùng hộp thoại của trình duyệt)
  var armed = null, armedTimer = null;
  function confirmTap(key, msg) {
    if (armed === key) { armed = null; clearTimeout(armedTimer); return true; }
    armed = key; toast(msg);
    clearTimeout(armedTimer);
    armedTimer = setTimeout(function () { armed = null; }, 4000);
    return false;
  }
  function weekdayIndex(d) { return (d.getDay() + 6) % 7; } // T2 = 0
  function num(v, digits) {
    return Number(v).toFixed(digits).replace(".", ",");
  }

  // ---------- Bảng WHO ----------
  function refAt(table, m) {
    if (m < 0 || m > 24) return null;
    var i = Math.floor(m), f = m - i;
    if (i >= 24) return table[24].slice();
    var a = table[i], b = table[i + 1];
    return a.map(function (v, k) { return v + (b[k] - v) * f; });
  }
  function classify(table, m, v) {
    var r = refAt(table, m);
    if (!r || v == null || v === "") return null;
    if (v < r[0]) return { label: "Dưới P3", cls: "out" };
    if (v < r[1]) return { label: "P3–P15", cls: "mid" };
    if (v <= r[3]) return { label: "P15–P85", cls: "ok" };
    if (v <= r[4]) return { label: "P85–P97", cls: "mid" };
    return { label: "Trên P97", cls: "out" };
  }
  function tagHtml(c) { return c ? '<span class="tag ' + c.cls + '">' + c.label + "</span>" : ""; }

  // ---------- Giai đoạn ----------
  function stageFor(m) {
    for (var i = 0; i < STAGES.length; i++) if (m >= STAGES[i].from && m < STAGES[i].to) return STAGES[i];
    return STAGES[STAGES.length - 1];
  }
  function stageInfoHtml(stage) {
    return '<div class="kv"><b>Độ đặc</b>' + stage.texture + "</div>" +
      '<div class="kv"><b>Số bữa</b>' + stage.meals + "</div>" +
      '<div class="kv"><b>Lượng mỗi bữa</b>' + stage.amount + "</div>" +
      '<div class="kv"><b>Đồ uống</b>' + stage.drinks + "</div>" +
      "<ul>" + stage.tips.map(function (t) { return "<li>" + t + "</li>"; }).join("") + "</ul>";
  }

  // ---------- Món ăn ----------
  function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  function findBy(list, id) { for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i]; return null; }

  function mainName(r, m) {
    var p = PROTEINS[r.p], v = VEGS[r.v];
    var pn = p.kind === "egg" ? (m < 12 ? "lòng đỏ trứng" : "trứng") : p.name;
    var base = m < 9 ? "Bột" : m < 12 ? "Cháo" : "Cháo/cơm nát";
    return base + " " + pn + " " + v.name + (r.x ? " thêm " + EXTRAS[r.x].name : "");
  }

  // Trả về món đã tính theo tuổi m: {title, svg, ing[], steps[], notes[], allergens[], iron, kind}
  function recipe(type, id, m) {
    var P = PORTION[portionKey(m)], r, out = { ing: [], steps: [], notes: [], allergens: [], kind: type, id: id };
    if (type === "main") {
      r = findBy(MAINS, id); if (!r) return null;
      var p = PROTEINS[r.p], v = VEGS[r.v], ex = r.x ? EXTRAS[r.x] : null;
      var fine = m < 7, bot = m < 9;
      out.title = mainName(r, m);
      out.iron = !!p.iron; out.weekly = !!p.weekly;
      if (p.allergen) out.allergens.push(p.allergen);
      if (ex) out.allergens.push(ex.allergen);
      var tops = [p.color, v.color];
      out.svg = Art.bowl(id + (bot ? "b" : "c"), bot ? Art.mix("#f6efe0", v.color, 0.35) : Art.mix("#efe6d2", v.color, 0.2), tops, { chunky: !bot });
      out.ing.push(bot ? "Bột gạo " + P.grain : m < 12 ? "Gạo tẻ " + P.grain + " (hoặc cơm nấu từ lượng gạo này)" : "Gạo " + P.grain + " (nấu cháo hoặc cơm nát)");
      out.ing.push(p.kind === "egg" ? "Trứng gà: " + P.egg : p.kind === "tofu" ? "Đậu phụ " + P.tofu : cap(p.name) + " " + P.meat);
      out.ing.push(cap(v.name) + " " + P.veg);
      out.ing.push("Dầu ăn " + P.oil);
      if (ex) out.ing.push(cap(ex.name) + ": " + ex.amount);
      out.ing.push("Thành phẩm: " + P.vol);
      out.steps.push("Rửa tay bằng xà phòng, rửa sạch dụng cụ; dùng dao, thớt riêng cho đồ sống và đồ chín.");
      if (p.kind === "egg") out.steps.push(m < 12 ? "Đập trứng, tách lấy lòng đỏ, đánh tan với 1 thìa nước." : "Đánh tan trứng với 1 thìa nước.");
      else if (p.kind === "tofu") out.steps.push(m < 12 ? p.prep.replace(" (với bé lớn hơn thì cắt hạt lựu nhỏ)", "") : "Đậu phụ cắt hạt lựu nhỏ.");
      else out.steps.push(m < 9 ? p.prep : p.prep.replace("băm hoặc xay thật nhuyễn", "băm nhỏ").replace("dằm nhuyễn", "tách nhỏ"));
      out.steps.push(v.prep + (fine ? " Xay hoặc nghiền thật mịn." : m < 9 ? " Nghiền nhuyễn (để hơi lợn cợn khi bé đã quen)." : " Băm nhỏ khoảng 2–3 mm."));
      var cooked = p.kind === "meat" && /hấp|luộc/.test(p.prep) && !/^Tôm/.test(p.prep);
      if (bot) {
        out.steps.push("Hòa bột gạo với khoảng 100 ml nước nguội, khuấy tan, đun sôi, khuấy đều tay, đậy vung để nhỏ lửa khoảng 5 phút.");
      } else {
        out.steps.push("Nấu cháo từ gạo đến khi nhừ và đặc (nếu nấu từ cơm: đun sôi, nhỏ lửa 15–20 phút, tắt bếp ủ thêm 7–8 phút).");
      }
      if (p.kind === "egg") out.steps.push("Đổ trứng vào nồi đang sôi, khuấy liên tục, đun đến khi trứng chín kỹ.");
      else if (p.kind === "tofu") out.steps.push("Cho đậu phụ vào, đun sôi lại 2–3 phút.");
      else if (cooked) out.steps.push("Cho cá đã gỡ xương vào, đun sôi lại 2–3 phút.");
      else out.steps.push("Cho " + p.name + " vào, khuấy cho tơi, đun thêm 5–7 phút đến khi chín kỹ.");
      out.steps.push("Cho " + v.name + " vào, đun sôi lại.");
      out.steps.push("Tắt bếp, thêm dầu ăn" + (ex ? " và " + ex.name + " giã mịn" : "") + ", khuấy đều. " + (m < 12 ? "Không nêm muối, đường, nước mắm, hạt nêm." : "Nêm thật nhạt hoặc không nêm; không cho đường."));
      out.steps.push((bot ? "Kiểm tra độ đặc: nghiêng thìa, bột không chảy thành dòng." : "Cháo đặc vừa, bé ăn bằng thìa được.") + " Để nguội vừa ăn rồi cho bé ăn ngay.");
      if (fine) out.notes.push("Những ngày đầu: bắt đầu 2–3 thìa con, tăng dần theo sức ăn của bé.");
      if (ex) out.notes.push(ex.note);
      if (p.weekly) out.notes.push("Gan rất giàu sắt và vitamin A; ứng dụng chỉ xếp gan khoảng 1 lần mỗi tuần.");
    } else if (type === "finger") {
      r = findBy(FINGERS, id); if (!r) return null;
      out.title = r.name; out.iron = !!r.iron;
      if (r.allergen) out.allergens.push(r.allergen);
      out.svg = Art.plate(id, r.color, r.shape);
      out.ing.push("Vài que hoặc miếng để bé tự cầm; bé ăn bao nhiêu là tùy bé, không ép.");
      out.steps.push("Rửa tay, rửa sạch thực phẩm.");
      out.steps.push(r.prep);
      out.steps.push(m < 9
        ? "Cắt que cỡ ngón tay người lớn (cỡ củ cà rốt baby nhỏ) để bé nắm cả bàn tay. Không cắt khoanh tròn."
        : "Bé đã biết nhón bằng hai ngón: cắt miếng nhỏ mềm, hoặc giữ dạng que nếu bé thích cầm.");
      out.steps.push("Kiểm tra độ mềm: ấn nhẹ giữa ngón cái và ngón trỏ thấy nát dễ (bé nghiền được bằng lợi).");
      out.steps.push("Để nguội, bày ra khay ghế ăn cho bé tự cầm, tự đưa vào miệng.");
      out.notes.push("Bé ngồi thẳng trên ghế ăn có đai; luôn có người lớn ngồi cạnh trông.");
    } else if (type === "snack") {
      r = findBy(SNACKS, id); if (!r) return null;
      out.title = r.name; out.svg = Art.plate(id, r.color, r.shape);
      if (r.allergen) out.allergens.push(r.allergen);
      out.ing.push("Lượng nhỏ, tùy bé.");
      out.steps.push(r.prep);
      out.steps.push("Cho bé tự cầm hoặc xúc; ngồi ăn tại ghế, có người lớn trông.");
    } else if (type === "family") {
      r = findBy(FAMILY, id); if (!r) return null;
      out.title = r.name; out.iron = !!r.iron; out.weekly = !!r.weekly;
      if (r.allergen) out.allergens.push(r.allergen);
      out.svg = Art.bowl(id, "#f4efe4", r.top, { chunky: true });
      out.ing = r.ing(P).concat(["Thành phẩm: " + P.vol]);
      out.steps = ["Rửa tay, rửa sạch dụng cụ; dao thớt riêng cho đồ sống và chín."].concat(r.steps, ["Lấy phần của bé ra trước khi nêm cho cả nhà. Để nguội vừa ăn."]);
      if (r.weekly) out.notes.push("Gan rất giàu sắt và vitamin A; ứng dụng chỉ xếp gan khoảng 1 lần mỗi tuần.");
    }
    out.allergens.forEach(function (a) {
      out.notes.push("Có " + a + ": " + (ALLERGEN_NOTE[a] || ALLERGEN_NOTE["default"]).replace("{EM}", emNum() + (state.profile.country === "vn" ? " (Việt Nam)" : " (Singapore)")));
    });
    return out;
  }

  // ---------- Thực đơn 30 ngày ----------
  function addDays(dateStr, n) {
    var d = parseDate(dateStr); d.setDate(d.getDate() + n);
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  }
  function generatePlan(start) {
    var days = [], mi = 0, fi = 0, si = 0, famI = 0, lastWeekly = -99;
    for (var k = 0; k < 30; k++) {
      var date = addDays(start, k), m = ageMonthsAt(date);
      var mp = mealPlanFor(m == null ? 0 : m), meals = [], usedP = {}, snacks = [];
      for (var j = 0; j < mp.meals; j++) {
        var main = null, type = "main";
        var useFamily = m >= 12 && (j % 2 === 0);
        for (var tries = 0; tries < 40 && !main; tries++) {
          if (useFamily) {
            var f = FAMILY[famI % FAMILY.length]; famI++;
            if (f.weekly && k - lastWeekly < 7) continue;
            main = f.id; type = "family"; if (f.weekly) lastWeekly = k;
          } else {
            var r = MAINS[mi % MAINS.length]; mi++;
            var pr = PROTEINS[r.p];
            if (usedP[r.p]) continue;
            if (pr.weekly && k - lastWeekly < 7) continue;
            main = r.id; usedP[r.p] = 1; if (pr.weekly) lastWeekly = k;
          }
        }
        var finger = null;
        for (var t2 = 0; t2 < 40 && !finger; t2++) {
          var fg = FINGERS[fi % FINGERS.length]; fi++;
          if (fg.minAge && m < fg.minAge) continue;
          finger = fg.id;
        }
        meals.push({ type: type, main: main, finger: finger, time: mp.times[j], done: false });
      }
      for (var s = 0; s < mp.snacks; s++) { snacks.push(SNACKS[si % SNACKS.length].id); si++; }
      days.push({ date: date, meals: meals, snacks: snacks, snackTimes: mp.snackTimes });
    }
    return { start: start, created: todayStr(), days: days };
  }
  function ensurePlan() {
    var t = todayStr();
    if (!state.plan || !state.plan.days || !state.plan.days.length || state.plan.days[state.plan.days.length - 1].date < t) {
      state.plan = generatePlan(t); save();
    }
  }
  function planDay(dateStr) {
    if (!state.plan) return null;
    for (var i = 0; i < state.plan.days.length; i++) if (state.plan.days[i].date === dateStr) return state.plan.days[i];
    return null;
  }

  function mealRowHtml(day, j, m) {
    var ml = day.meals[j];
    var a = recipe(ml.type, ml.main, m), b = ml.finger ? recipe("finger", ml.finger, m) : null;
    if (!a) return "";
    return '<div class="mealrow' + (ml.done ? " done" : "") + '">' +
      '<div class="mhead"><span class="mt">Bữa ' + (j + 1) + (ml.time ? " · " + ml.time : "") + '</span>' +
      '<button class="tick" data-done="' + day.date + "|" + j + '" aria-label="Đánh dấu đã ăn">' + (ml.done ? "✓ Đã ăn" : "Đã ăn?") + "</button></div>" +
      '<button class="dish" data-open="' + ml.type + "|" + ml.main + "|" + day.date + "|" + j + '|main">' +
      '<span class="thumb">' + a.svg + '</span><span><b>' + esc(a.title) + "</b>" +
      '<span class="small muted">Đút thìa' + (a.iron ? " · giàu sắt" : "") + (a.allergens.length ? " · có " + esc(a.allergens.join(", ")) : "") + "</span></span></button>" +
      (b ? '<button class="dish" data-open="finger|' + ml.finger + "|" + day.date + "|" + j + '|finger">' +
        '<span class="thumb">' + b.svg + '</span><span><b>' + esc(b.title) + '</b><span class="small muted">Bé tự cầm ăn' + (b.allergens.length ? " · có " + esc(b.allergens.join(", ")) : "") + "</span></span></button>" : "") +
      "</div>";
  }
  function snackRowHtml(day, m) {
    return day.snacks.map(function (id, i) {
      var r = recipe("snack", id, m);
      return '<button class="dish snack" data-open="snack|' + id + "|" + day.date + "|" + i + '|snack"><span class="thumb">' + r.svg +
        '</span><span><b>Bữa phụ: ' + esc(r.title) + '</b><span class="small muted">' + esc(day.snackTimes[i] || "") + "</span></span></button>";
    }).join("");
  }
  function dayHtml(day, isToday) {
    var m = ageMonthsAt(day.date), d = parseDate(day.date);
    var P = PORTION[portionKey(m)];
    var head = '<div class="dayhead"><div><b>' + DAY_NAMES[weekdayIndex(d)] + ", " + fmtDate(day.date) + "</b>" + (isToday ? ' <span class="tag ok">Hôm nay</span>' : "") +
      '<div class="small muted">Bé ' + ageText(day.date) + "</div></div>" +
      '<div class="count"><span class="big">' + day.meals.length + '</span> bữa' + (day.snacks.length ? "<br><span class=\"small\">+ " + day.snacks.length + " phụ</span>" : "") + "</div></div>";
    if (!day.meals.length) return '<div class="card day">' + head + "<p>Chưa đến tuổi ăn dặm: chỉ bú mẹ.</p></div>";
    return '<div class="card day' + (isToday ? " today" : "") + '" id="d-' + day.date + '">' + head +
      '<p class="small">Mỗi bữa: ' + P.vol + ". Bú mẹ theo nhu cầu" + (m < 12 ? ", cho bú sau bữa ăn dặm." : ".") + "</p>" +
      day.meals.map(function (_, j) { return mealRowHtml(day, j, m); }).join("") + snackRowHtml(day, m) + "</div>";
  }

  // ---------- Hôm nay ----------
  function renderHeader() {
    var name = state.profile.name ? esc(state.profile.name) : "Chăm bé";
    $("hdrName").innerHTML = name;
    var t = ageText(todayStr());
    $("hdrAge").textContent = t ? "Hôm nay bé " + t : "Nhập ngày sinh ở mục Thêm";
  }

  function renderToday() {
    var m = ageMonthsAt(todayStr());
    if (m == null) m = 0;
    var st = stageFor(m), mp = mealPlanFor(m);
    var over = m >= 24 ? '<p class="small muted">Bé đã qua 24 tháng; nội dung trong ứng dụng dành cho 0–24 tháng.</p>' : "";
    $("todayStage").innerHTML = "<h2>Giai đoạn " + st.name + "</h2>" + over +
      '<div class="kv"><b>Hôm nay</b>' + (mp.meals ? mp.meals + " bữa ăn dặm" + (mp.snacks ? " và " + mp.snacks + " bữa phụ" : "") + ", lượng mỗi bữa " + PORTION[portionKey(m)].vol : "Chỉ bú mẹ") + "</div>" +
      '<div class="kv"><b>Độ đặc</b>' + st.texture + "</div>" +
      '<button class="btn" data-go="food" data-fv="guide">Xem hướng dẫn ăn dặm</button>';
    var day = planDay(todayStr());
    $("todayMenuTitle").textContent = "Thực đơn hôm nay";
    $("todayMenu").innerHTML = day ? (day.meals.length ? day.meals.map(function (_, j) { return mealRowHtml(day, j, m); }).join("") + snackRowHtml(day, m) : "<p>Chưa đến tuổi ăn dặm: chỉ bú mẹ.</p>") : "<p>Chưa có thực đơn.</p>";

    var last = sortedEntries().slice(-1)[0];
    if (!last) {
      $("todayGrowth").innerHTML = "<h2>Tăng trưởng</h2><p>Chưa có số đo nào. Nhập cân nặng, chiều dài của bé để so với chuẩn WHO.</p>" +
        '<button class="btn primary" data-go="growth">Nhập số đo</button>';
    } else {
      var am = ageMonthsAt(last.date);
      var parts = [];
      if (last.w != null) parts.push("Cân nặng <b>" + num(last.w, 2) + " kg</b> " + tagHtml(classify(WHO_WFA_GIRLS, am, last.w)));
      if (last.l != null) parts.push("Chiều dài <b>" + num(last.l, 1) + " cm</b> " + tagHtml(classify(WHO_LFA_GIRLS, am, last.l)));
      $("todayGrowth").innerHTML = "<h2>Lần đo gần nhất</h2><p class=\"small muted\">" + fmtDate(last.date) + " · " + ageText(last.date) + "</p>" +
        "<p>" + parts.join("<br>") + "</p>" + '<button class="btn" data-go="growth">Xem biểu đồ</button>';
    }
  }

  // ---------- Ăn dặm ----------
  var fview = "plan", selStage = null, libAge = null, libType = "main";
  var LIB_AGES = [["6", 6.3, "6 tháng"], ["78", 7.5, "7–8 tháng"], ["911", 10, "9–11 tháng"], ["1218", 15, "12–18 tháng"], ["1923", 21, "19–24 tháng"]];
  var LIB_TYPES = [["main", "Đút thìa"], ["finger", "Bé tự cầm"], ["snack", "Bữa phụ"], ["family", "Cơm gia đình"]];

  function renderFood() {
    document.querySelectorAll("#foodSeg button").forEach(function (b) { b.classList.toggle("on", b.getAttribute("data-fview") === fview); });
    ["plan", "lib", "guide"].forEach(function (v) { $("fv-" + v).hidden = v !== fview; });
    var m = ageMonthsAt(todayStr()) || 0;
    // Thực đơn
    var t = todayStr(), p = state.plan;
    $("planHead").innerHTML = "<h2>Thực đơn 30 ngày</h2>" +
      '<p class="small">Từ ' + fmtDate(p.days[0].date) + " đến " + fmtDate(p.days[p.days.length - 1].date) +
      ". Số bữa theo tuổi của bé từng ngày (Bộ Y tế): 6 tháng 1 bữa, 7–8 tháng 2 bữa, 9–11 tháng 3 bữa, 12–24 tháng 3 bữa và 2 bữa phụ. Chạm vào món để xem cách làm hoặc đổi món.</p>" +
      '<button class="btn" id="btnNewPlan">Lập lại thực đơn từ hôm nay</button>' +
      '<p class="muted small">Thực đơn được lưu trên điện thoại. Bé chưa ăn quen món nào thì cho thử món đó trước, từng món một.</p>';
    $("planDays").innerHTML = p.days.map(function (d) { return dayHtml(d, d.date === t); }).join("");
    // Món ăn
    if (!libAge) libAge = portionKey(m);
    $("libAge").innerHTML = LIB_AGES.map(function (a) { return '<button data-libage="' + a[0] + '" class="' + (a[0] === libAge ? "on" : "") + '">' + a[2] + "</button>"; }).join("");
    $("libType").innerHTML = LIB_TYPES.map(function (a) { return '<button data-libtype="' + a[0] + '" class="' + (a[0] === libType ? "on" : "") + '">' + a[1] + "</button>"; }).join("");
    var am = LIB_AGES.filter(function (a) { return a[0] === libAge; })[0][1];
    var list = libType === "main" ? MAINS : libType === "finger" ? FINGERS : libType === "snack" ? SNACKS : FAMILY;
    var html;
    if ((libType === "snack" && am < 9) || (libType === "family" && am < 12)) {
      html = '<p class="card small">' + (libType === "snack" ? "Dưới 9 tháng bé chưa cần bữa phụ." : "Cơm gia đình dành cho bé từ 12 tháng.") + "</p>";
    } else {
      html = list.filter(function (r) { return !r.minAge || am >= r.minAge; }).map(function (r) {
        var x = recipe(libType, r.id, am);
        return '<button class="tile" data-open="' + libType + "|" + r.id + "|||lib|" + am + '"><span class="tart">' + x.svg + "</span><span>" + esc(x.title) + "</span></button>";
      }).join("");
    }
    $("libList").innerHTML = html;
    // Hướng dẫn
    if (!selStage) selStage = stageFor(m).id;
    $("stageSeg").innerHTML = STAGES.map(function (s) {
      return '<button data-stage="' + s.id + '" class="' + (s.id === selStage ? "on" : "") + '">' + s.name + "</button>";
    }).join("");
    var st = STAGES.filter(function (s) { return s.id === selStage; })[0];
    $("stageDetail").innerHTML = '<div class="card"><h2>' + st.name + "</h2>" + stageInfoHtml(st) + "</div>";
  }

  // ---------- Bảng công thức ----------
  var sheetCtx = null;
  function openRecipe(spec) {
    // spec: type|id|date|mealIndex|slot[|age]
    var a = spec.split("|"), type = a[0], id = a[1], date = a[2], j = a[3], slot = a[4];
    var m = a[5] ? +a[5] : (date ? ageMonthsAt(date) : ageMonthsAt(todayStr()));
    var r = recipe(type, id, m || 6);
    if (!r) return;
    sheetCtx = { type: type, id: id, date: date, j: j, slot: slot, m: m };
    var canSwap = date && slot !== "lib";
    $("sheetBody").innerHTML = '<div class="hero">' + r.svg + "</div>" +
      '<h2 id="sheetTitle">' + esc(r.title) + "</h2>" +
      '<p class="small muted">Lượng cho bé ' + (date ? ageText(date) : PORTION[portionKey(m)].label) + (r.iron ? " · giàu sắt" : "") + "</p>" +
      "<h3>Nguyên liệu</h3><ul>" + r.ing.map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + "</ul>" +
      "<h3>Cách làm</h3><ol>" + r.steps.map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + "</ol>" +
      (r.notes.length ? '<div class="notebox">' + r.notes.map(function (x) { return "<p>" + esc(x) + "</p>"; }).join("") + "</div>" : "") +
      (canSwap ? '<button class="btn primary" id="btnSwap">Đổi món khác</button>' : "") +
      '<p class="muted small">' + (type === "main" || type === "family" ? "Lượng theo Bảng 8, Hướng dẫn ăn bổ sung của Bộ Y tế; điều chỉnh theo sức ăn và sự phát triển của bé. " : "Cách chuẩn bị món tự cầm theo hướng dẫn của AAP về bé tự ăn. ") + "Hình minh họa được vẽ trong ứng dụng.</p>";
    $("sheet").hidden = false;
    document.body.classList.add("noscroll");
    $("sheetBody").parentNode.scrollTop = 0;
  }
  function closeSheet() { $("sheet").hidden = true; document.body.classList.remove("noscroll"); sheetCtx = null; }

  function swapCurrent() {
    if (!sheetCtx) return;
    var day = planDay(sheetCtx.date); if (!day) return;
    var m = ageMonthsAt(sheetCtx.date), j = +sheetCtx.j, slot = sheetCtx.slot;
    function nextOf(list, cur, ok) {
      var i = 0; while (i < list.length && list[i].id !== cur) i++;
      for (var k = 1; k <= list.length; k++) { var c = list[(i + k) % list.length]; if (ok(c)) return c.id; }
      return cur;
    }
    if (slot === "snack") {
      day.snacks[j] = nextOf(SNACKS, day.snacks[j], function () { return true; });
      sheetCtx.id = day.snacks[j];
    } else if (slot === "finger") {
      var ml = day.meals[j];
      ml.finger = nextOf(FINGERS, ml.finger, function (c) { return !c.minAge || m >= c.minAge; });
      sheetCtx.id = ml.finger;
    } else {
      var ml2 = day.meals[j];
      var others = day.meals.filter(function (_, k) { return k !== j && _.type === "main"; }).map(function (x) { var r = findBy(MAINS, x.main); return r && r.p; });
      if (ml2.type === "family") ml2.main = nextOf(FAMILY, ml2.main, function (c) { return !c.weekly; });
      else ml2.main = nextOf(MAINS, ml2.main, function (c) { return others.indexOf(c.p) < 0 && !PROTEINS[c.p].weekly; });
      sheetCtx.id = ml2.main;
    }
    save(); renderToday(); renderFood();
    openRecipe([sheetCtx.type === "family" || sheetCtx.type === "main" ? day.meals[j].type : sheetCtx.type, sheetCtx.id, sheetCtx.date, sheetCtx.j, slot].join("|"));
    toast("Đã đổi món.");
  }

  // ---------- Tăng trưởng ----------
  function sortedEntries() {
    return state.entries.slice().sort(function (a, b) { return a.date < b.date ? -1 : a.date > b.date ? 1 : 0; });
  }

  function chartSvg(table, yMin, yMax, yStep, key, unit) {
    var W = 340, H = 250, L = 34, R = 8, T = 10, B = 30;
    var pw = W - L - R, ph = H - T - B;
    function X(m) { return L + (m / 24) * pw; }
    function Y(v) { return T + ph - ((v - yMin) / (yMax - yMin)) * ph; }
    var s = '<svg viewBox="0 0 ' + W + " " + H + '" role="img" aria-label="Biểu đồ ' + key + '">';
    // lưới
    for (var v = yMin; v <= yMax + 1e-9; v += yStep) {
      s += '<line x1="' + L + '" x2="' + (W - R) + '" y1="' + Y(v) + '" y2="' + Y(v) + '" stroke="#eee7df" stroke-width="1"/>';
      s += '<text x="' + (L - 4) + '" y="' + (Y(v) + 4) + '" font-size="10" text-anchor="end" fill="#7a716a">' + v + "</text>";
    }
    for (var m = 0; m <= 24; m += 3) {
      s += '<line y1="' + T + '" y2="' + (T + ph) + '" x1="' + X(m) + '" x2="' + X(m) + '" stroke="#eee7df" stroke-width="1"/>';
      s += '<text x="' + X(m) + '" y="' + (H - 14) + '" font-size="10" text-anchor="middle" fill="#7a716a">' + m + "</text>";
    }
    s += '<text x="' + (L + pw / 2) + '" y="' + (H - 2) + '" font-size="10" text-anchor="middle" fill="#7a716a">Tháng tuổi</text>';
    s += '<text x="4" y="' + (T + 8) + '" font-size="10" fill="#7a716a">' + unit + "</text>";
    function band(lo, hi, color) {
      var pts = [];
      for (var i = 0; i <= 24; i++) pts.push(X(i) + "," + Y(table[i][hi]));
      for (var j = 24; j >= 0; j--) pts.push(X(j) + "," + Y(table[j][lo]));
      return '<polygon points="' + pts.join(" ") + '" fill="' + color + '"/>';
    }
    s += band(0, 4, "#f6e3e7");
    s += band(1, 3, "#eebcc7");
    var med = [];
    for (var k = 0; k <= 24; k++) med.push(X(k) + "," + Y(table[k][2]));
    s += '<polyline points="' + med.join(" ") + '" fill="none" stroke="#9b3550" stroke-width="1.6"/>';
    // nhãn P3/P97 ở cuối
    [[0, "P3"], [2, "P50"], [4, "P97"]].forEach(function (p) {
      s += '<text x="' + (X(24) - 2) + '" y="' + (Y(table[24][p[0]]) - 3) + '" font-size="9" text-anchor="end" fill="#9b3550">' + p[1] + "</text>";
    });
    // điểm của bé
    var pts = sortedEntries().filter(function (e) { return e[key] != null; }).map(function (e) {
      return { m: ageMonthsAt(e.date), v: e[key] };
    }).filter(function (p) { return p.m != null && p.m >= 0 && p.m <= 24; });
    if (pts.length > 1) {
      s += '<polyline points="' + pts.map(function (p) { return X(p.m) + "," + Y(Math.max(yMin, Math.min(yMax, p.v))); }).join(" ") +
        '" fill="none" stroke="#1f5fa8" stroke-width="1.8"/>';
    }
    pts.forEach(function (p) {
      s += '<circle cx="' + X(p.m) + '" cy="' + Y(Math.max(yMin, Math.min(yMax, p.v))) + '" r="3.6" fill="#1f5fa8" stroke="#fff" stroke-width="1.2"/>';
    });
    // vạch tuổi hôm nay
    var now = ageMonthsAt(todayStr());
    if (now != null && now >= 0 && now <= 24) {
      s += '<line x1="' + X(now) + '" x2="' + X(now) + '" y1="' + T + '" y2="' + (T + ph) + '" stroke="#1f5fa8" stroke-dasharray="3 3" stroke-width="1" opacity=".5"/>';
    }
    return s + "</svg>";
  }

  function renderGrowth() {
    $("chartW").innerHTML = chartSvg(WHO_WFA_GIRLS, 2, 15, 1, "w", "kg");
    $("chartL").innerHTML = chartSvg(WHO_LFA_GIRLS, 44, 94, 5, "l", "cm");
    var list = sortedEntries();
    if (!list.length) {
      $("growthTable").innerHTML = '<p class="muted">Chưa có số đo. Gợi ý: nhập cả số đo lúc sinh và các lần khám trước để thấy đường tăng trưởng.</p>';
    } else {
      $("growthTable").innerHTML = "<table><thead><tr><th>Ngày / tuổi</th><th>Cân nặng</th><th>Chiều dài</th><th></th></tr></thead><tbody>" +
        list.map(function (e) {
          var am = ageMonthsAt(e.date);
          return "<tr><td>" + fmtDate(e.date) + '<br><span class="muted small">' + ageText(e.date) + "</span>" +
            (e.note ? '<br><span class="small">' + esc(e.note) + "</span>" : "") + "</td>" +
            "<td>" + (e.w != null ? num(e.w, 2) + " kg<br>" + tagHtml(classify(WHO_WFA_GIRLS, am, e.w)) : "–") + "</td>" +
            "<td>" + (e.l != null ? num(e.l, 1) + " cm<br>" + tagHtml(classify(WHO_LFA_GIRLS, am, e.l)) : "–") + "</td>" +
            '<td class="acts"><button class="edit" data-edit="' + esc(e.id) + '">Sửa</button><button class="del" data-del="' + esc(e.id) + '" aria-label="Xóa">×</button></td></tr>';
        }).join("") + "</tbody></table>";
    }
    $("btnClearGrowth").hidden = !list.length;
    updateHint();
  }

  var editingId = null;
  function startEdit(id) {
    var e = state.entries.filter(function (x) { return x.id === id; })[0];
    if (!e) return;
    editingId = id;
    $("gDate").value = e.date;
    $("gWeight").value = e.w != null ? e.w : "";
    $("gLength").value = e.l != null ? e.l : "";
    $("gNote").value = e.note || "";
    $("gSubmit").textContent = "Cập nhật";
    $("gCancel").hidden = false;
    updateHint();
    $("growthForm").scrollIntoView && $("growthForm").scrollIntoView({ block: "center" });
    toast("Đang sửa lần đo ngày " + fmtDate(e.date) + ".");
  }
  function endEdit() {
    editingId = null;
    $("gWeight").value = ""; $("gLength").value = ""; $("gNote").value = "";
    $("gSubmit").textContent = "Lưu";
    $("gCancel").hidden = true;
  }

  // ---------- Khẩn cấp ----------
  function emNum() { return state.profile.country === "vn" ? "115" : "995"; }
  function renderEmergency() {
    var c = state.profile.country === "vn" ? "vn" : "sg", E = EMERGENCY[c];
    document.querySelectorAll(".em-num").forEach(function (el) { el.textContent = emNum(); });
    $("countrySeg").innerHTML = ["sg", "vn"].map(function (k) {
      return '<button data-country="' + k + '" class="' + (k === c ? "on" : "") + '">' + EMERGENCY[k].name + "</button>";
    }).join("");
    $("emergencyBody").innerHTML =
      '<div class="nums">' + E.numbers.map(function (n) {
        return '<div class="num"><span class="numv">' + esc(n.num) + '</span><span class="small">' + esc(n.text) + "</span></div>";
      }).join("") + "</div>" +
      (E.note ? '<p class="small muted">' + esc(E.note) + "</p>" : "") +
      "<h3>Bệnh viện có cấp cứu nhi</h3>" +
      E.hospitals.map(function (h) {
        var q = encodeURIComponent(h.name.replace(/ \(.*\)$/, "") + ", " + h.addr.split(". ")[0]);
        return '<div class="hosp"><b>' + esc(h.name) + "</b>" +
          '<div class="small">' + esc(h.addr) + "</div>" +
          (h.phone ? '<div class="small">Điện thoại: <span class="plain">' + esc(h.phone) + "</span></div>" : "") +
          '<div class="small links"><a href="https://www.google.com/maps/search/?api=1&amp;query=' + q + '" target="_blank" rel="noopener">Xem bản đồ</a> · <a href="' + h.src + '" target="_blank" rel="noopener">Nguồn</a></div></div>';
      }).join("");
  }

  function updateHint() {
    var d = $("gDate").value;
    var am = ageMonthsAt(d);
    if (am == null) { $("gHint").textContent = ""; return; }
    if (am < 0) { $("gHint").textContent = "Ngày đo trước ngày sinh."; return; }
    if (am > 24) { $("gHint").textContent = "Bảng tham chiếu trong ứng dụng chỉ đến 24 tháng."; return; }
    var w = refAt(WHO_WFA_GIRLS, am), l = refAt(WHO_LFA_GIRLS, am);
    $("gHint").innerHTML = "Tuổi khi đo: " + ageText(d) + ". Tham chiếu WHO (P3 – trung vị – P97): cân nặng " +
      num(w[0], 1) + " – " + num(w[2], 1) + " – " + num(w[4], 1) + " kg; chiều dài " +
      num(l[0], 1) + " – " + num(l[2], 1) + " – " + num(l[4], 1) + " cm.";
  }

  function parseNum(v) {
    if (v === "" || v == null) return null;
    var n = parseFloat(String(v).replace(",", "."));
    return isFinite(n) ? n : null;
  }

  // ---------- Thêm ----------
  function renderMore() {
    $("pName").value = state.profile.name || "";
    $("pDob").value = state.profile.dob || "";
    $("sourceList").innerHTML = SOURCES.map(function (s) {
      return '<li><a href="' + s.url + '" target="_blank" rel="noopener">' + esc(s.name) + "</a></li>";
    }).join("");
  }

  function exportText() { return JSON.stringify({ app: "cham-be", version: 1, exportedAt: new Date().toISOString(), data: state }, null, 2); }

  function importData(obj) {
    var d = obj && obj.data ? obj.data : obj;
    if (!d || !d.profile || !Array.isArray(d.entries)) throw new Error("bad");
    var entries = d.entries.filter(function (e) { return e && parseDate(e.date); }).map(function (e) {
      return { id: String(e.id || Math.random().toString(36).slice(2)), date: String(e.date), w: parseNum(e.w), l: parseNum(e.l), note: String(e.note || "").slice(0, 80) };
    });
    var plan = null;
    if (d.plan && Array.isArray(d.plan.days) && d.plan.days.every(function (x) { return x && parseDate(x.date) && Array.isArray(x.meals) && x.meals.every(function (ml) { return ml && (ml.type === "main" ? findBy(MAINS, ml.main) : findBy(FAMILY, ml.main)) && (!ml.finger || findBy(FINGERS, ml.finger)); }) && (x.snacks || []).every(function (id) { return findBy(SNACKS, id); }); })) {
      plan = { start: String(d.plan.start), created: String(d.plan.created || ""), days: d.plan.days.map(function (x) {
        return { date: String(x.date), meals: x.meals.map(function (ml) { return { type: ml.type === "family" ? "family" : "main", main: String(ml.main), finger: ml.finger ? String(ml.finger) : null, time: String(ml.time || ""), done: !!ml.done }; }),
          snacks: (x.snacks || []).map(String), snackTimes: (x.snackTimes || []).map(String) };
      }) };
    }
    state = { profile: { name: String(d.profile.name || "").slice(0, 40), dob: parseDate(d.profile.dob) ? String(d.profile.dob) : DEFAULT_DOB, country: d.profile.country === "vn" ? "vn" : "sg" }, entries: entries, plan: plan };
    save();
    renderAll();
  }

  // ---------- Điều hướng ----------
  function go(tab) {
    document.querySelectorAll(".tab").forEach(function (s) { s.classList.toggle("active", s.id === "tab-" + tab); });
    document.querySelectorAll(".tabs button").forEach(function (b) { b.classList.toggle("active", b.getAttribute("data-go") === tab); });
    window.scrollTo(0, 0);
    try { history.replaceState(null, "", "#" + tab); } catch (e) {}
  }

  function renderAll() { ensurePlan(); renderEmergency(); renderHeader(); renderToday(); renderFood(); renderGrowth(); renderMore(); }

  document.addEventListener("click", function (ev) {
    var t = ev.target.closest("[data-go],[data-stage],[data-del],[data-edit],[data-country],#btnClearGrowth,#gCancel,[data-fview],[data-libage],[data-libtype],[data-open],[data-done],[data-close],#btnSwap,#btnNewPlan");
    if (!t) return;
    if (t.hasAttribute("data-close")) { closeSheet(); return; }
    if (t.hasAttribute("data-edit")) { startEdit(t.getAttribute("data-edit")); return; }
    if (t.id === "gCancel") { endEdit(); updateHint(); return; }
    if (t.hasAttribute("data-country")) { state.profile.country = t.getAttribute("data-country"); save(); renderEmergency(); toast("Số cấp cứu trong ứng dụng: " + emNum() + "."); return; }
    if (t.id === "btnClearGrowth") {
      if (confirmTap("clearGrowth", "Chạm lần nữa để xóa hết " + state.entries.length + " lần đo. Không thể hoàn tác.")) {
        state.entries = []; endEdit(); save(); renderAll(); toast("Đã xóa hết các lần đo.");
      }
      return;
    }
    if (t.id === "btnSwap") { swapCurrent(); return; }
    if (t.id === "btnNewPlan") {
      if (confirmTap("newplan", "Chạm lần nữa để lập thực đơn 30 ngày mới từ hôm nay (thay thực đơn hiện tại).")) {
        state.plan = generatePlan(todayStr()); save(); renderToday(); renderFood(); toast("Đã lập thực đơn mới.");
      }
      return;
    }
    if (t.hasAttribute("data-open")) { openRecipe(t.getAttribute("data-open")); return; }
    if (t.hasAttribute("data-done")) {
      var q = t.getAttribute("data-done").split("|"), day = planDay(q[0]);
      if (day && day.meals[+q[1]]) { day.meals[+q[1]].done = !day.meals[+q[1]].done; save(); renderToday(); renderFood(); }
      return;
    }
    if (t.hasAttribute("data-go")) {
      if (t.getAttribute("data-fv")) fview = t.getAttribute("data-fv");
      go(t.getAttribute("data-go"));
      if (t.getAttribute("data-anchor")) { var an = $(t.getAttribute("data-anchor")); if (an && an.scrollIntoView) setTimeout(function () { an.scrollIntoView({ block: "start" }); window.scrollBy(0, -70); }, 0); }
      if (t.getAttribute("data-go") === "food") { renderFood(); scrollToToday(); }
      return;
    }
    if (t.hasAttribute("data-fview")) { fview = t.getAttribute("data-fview"); renderFood(); if (fview === "plan") scrollToToday(); return; }
    if (t.hasAttribute("data-libage")) { libAge = t.getAttribute("data-libage"); renderFood(); return; }
    if (t.hasAttribute("data-libtype")) { libType = t.getAttribute("data-libtype"); renderFood(); return; }
    if (t.hasAttribute("data-stage")) { selStage = t.getAttribute("data-stage"); renderFood(); return; }
    if (t.hasAttribute("data-del")) {
      var id = t.getAttribute("data-del");
      if (confirmTap("del:" + id, "Chạm × lần nữa để xóa lần đo này.")) {
        state.entries = state.entries.filter(function (e) { return e.id !== id; });
        if (editingId === id) endEdit();
        save(); renderAll(); toast("Đã xóa.");
      }
    }
  });
  document.addEventListener("keydown", function (ev) { if (ev.key === "Escape" && !$("sheet").hidden) closeSheet(); });
  function scrollToToday() {
    if (fview !== "plan") return;
    var el = document.getElementById("d-" + todayStr());
    if (el && el.scrollIntoView) setTimeout(function () { el.scrollIntoView({ block: "start" }); window.scrollBy(0, -70); }, 0);
  }

  $("growthForm").addEventListener("submit", function (ev) {
    ev.preventDefault();
    var date = $("gDate").value, w = parseNum($("gWeight").value), l = parseNum($("gLength").value);
    if (!parseDate(date)) { toast("Chọn ngày đo."); return; }
    if (w == null && l == null) { toast("Nhập cân nặng hoặc chiều dài."); return; }
    if (w != null && (w < 1 || w > 25)) { toast("Cân nặng cần trong khoảng 1–25 kg."); return; }
    if (l != null && (l < 35 || l > 110)) { toast("Chiều dài cần trong khoảng 35–110 cm."); return; }
    var am = ageMonthsAt(date);
    if (am != null && am < 0) { toast("Ngày đo trước ngày sinh."); return; }
    var note = $("gNote").value.trim().slice(0, 80), wasEdit = !!editingId;
    var cur = editingId ? state.entries.filter(function (x) { return x.id === editingId; })[0] : null;
    if (cur) { cur.date = date; cur.w = w; cur.l = l; cur.note = note; }
    else state.entries.push({ id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), date: date, w: w, l: l, note: note });
    save();
    endEdit();
    renderAll();
    toast(wasEdit ? "Đã cập nhật lần đo." : "Đã lưu số đo.");
  });
  $("gDate").addEventListener("change", updateHint);

  $("profileForm").addEventListener("submit", function (ev) {
    ev.preventDefault();
    if (!parseDate($("pDob").value)) { toast("Chọn ngày sinh."); return; }
    state.profile.name = $("pName").value.trim().slice(0, 40);
    var dobChanged = state.profile.dob !== $("pDob").value;
    state.profile.dob = $("pDob").value;
    if (dobChanged) state.plan = generatePlan(todayStr());
    save(); selStage = null; libAge = null; renderAll();
    $("backupMsg").textContent = "";
    toast("Đã lưu thông tin bé.");
  });

  $("btnExport").addEventListener("click", function () {
    var blob = new Blob([exportText()], { type: "application/json" });
    var a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "cham-be-" + todayStr() + ".json";
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 2000);
    $("backupMsg").textContent = "Đã tạo file sao lưu. Trên iPhone, chọn lưu vào ứng dụng Tệp.";
  });
  $("btnCopy").addEventListener("click", function () {
    var txt = exportText();
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(txt).then(function () { $("backupMsg").textContent = "Đã sao chép. Dán vào Ghi chú hoặc email để lưu."; },
        function () { $("backupMsg").textContent = "Không sao chép được trên trình duyệt này."; });
    } else { $("backupMsg").textContent = "Không sao chép được trên trình duyệt này."; }
  });
  $("fileImport").addEventListener("change", function (ev) {
    var f = ev.target.files && ev.target.files[0];
    if (!f) return;
    var r = new FileReader();
    r.onload = function () {
      try {
        importData(JSON.parse(r.result));
        $("backupMsg").textContent = "Đã nhập " + state.entries.length + " lần đo (thay cho dữ liệu cũ).";
      } catch (e) { toast("File không hợp lệ."); }
      ev.target.value = "";
    };
    r.readAsText(f);
  });
  $("btnReset").addEventListener("click", function () {
    if (!confirmTap("reset", "Chạm lần nữa để xóa toàn bộ số đo và thông tin bé. Không thể hoàn tác.")) return;
    state = { profile: { name: "", dob: DEFAULT_DOB }, entries: [], plan: null };
    save(); selStage = null; libAge = null; renderAll(); toast("Đã xóa toàn bộ dữ liệu.");
  });

  // ---------- Khởi động ----------
  $("gDate").value = todayStr();
  renderAll();
  var start = (location.hash || "").replace("#", "");
  if (["today", "food", "health", "growth", "more"].indexOf(start) >= 0) { go(start); if (start === "food") scrollToToday(); }

  if ("serviceWorker" in navigator && location.protocol === "https:") {
    navigator.serviceWorker.register("sw.js").catch(function () {});
  }
})();
