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
  if (!state.sleep || typeof state.sleep !== "object") state.sleep = {};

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

  // ---------- Tham khảo ----------
  function refNo(key) { for (var i = 0; i < SOURCES.length; i++) if (SOURCES[i].key === key) return i + 1; return 0; }
  function ref() {
    var ns = Array.prototype.slice.call(arguments).map(refNo).filter(Boolean);
    return ns.length ? ' <span class="refs">' + ns.map(function (n) { return '<a href="#src-' + n + '" class="ref" data-ref="' + n + '">[' + n + "]</a>"; }).join("") + "</span>" : "";
  }

  // ---------- Món ăn ----------
  function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  function findBy(list, id) { for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i]; return null; }
  function mid(str) {
    var m = String(str).match(/(\d+(?:[.,]\d+)?)(?:\s*–\s*(\d+(?:[.,]\d+)?))?/);
    if (!m) return 0;
    var a = parseFloat(m[1].replace(",", ".")), b = m[2] ? parseFloat(m[2].replace(",", ".")) : a;
    return (a + b) / 2;
  }
  function needsFor(m) { for (var i = 0; i < BABY_NEEDS.length; i++) if (m >= BABY_NEEDS[i].from && m < BABY_NEEDS[i].to) return BABY_NEEDS[i]; return BABY_NEEDS[BABY_NEEDS.length - 1]; }
  function addN(tot, key, grams) {
    var n = NUTR[key]; if (!n || !grams) return;
    tot.kcal += n.kcal * grams / 100; tot.prot += n.prot * grams / 100; tot.fe += n.fe * grams / 100;
  }
  function fmtN(n) {
    return "≈ " + Math.round(n.kcal) + " kcal · " + num(n.prot, 1) + " g đạm · " + num(n.fe, 1) + " mg sắt";
  }

  function mainName(r, m, base) {
    var p = PROTEINS[r.p], v = VEGS[r.v];
    var pn = p.kind === "egg" ? (m < 12 ? "lòng đỏ trứng" : "trứng") : p.name;
    var b = m < 9 ? (base === "bot" ? "Bột" : "Cháo") : m < 12 ? "Cháo" : "Cháo hoặc cơm nát";
    return b + " " + pn + " " + v.name + (r.x ? " thêm " + EXTRAS[r.x].name : "");
  }
  function textureFor(m, base) {
    if (m < 7) return base === "bot" ? TEXTURE.bot6 : TEXTURE.chao6;
    if (m < 9) return base === "bot" ? TEXTURE.bot78 : TEXTURE.chao78;
    if (m < 12) return TEXTURE.chao911;
    return TEXTURE.chao12;
  }

  // opt: {t: main|family|finger|feeder|snack|mom, id, base}
  function recipe(opt, m) {
    var t = opt.t, id = opt.id, P = PORTION[portionKey(m)], r;
    var out = { ing: [], steps: [], notes: [], allergens: [], kind: t, id: id, nutr: null, nutrNote: "" };
    if (t === "main") {
      r = findBy(MAINS, id); if (!r) return null;
      var base = m < 9 ? (opt.base === "bot" ? "bot" : "chao") : "chao";
      var p = PROTEINS[r.p], v = VEGS[r.v], ex = r.x ? EXTRAS[r.x] : null;
      var fine = m < 7;
      out.title = mainName(r, m, base);
      out.iron = !!p.iron; out.weekly = !!p.weekly; out.pkey = r.p;
      out.texture = textureFor(m, base);
      if (p.allergen) out.allergens.push(p.allergen);
      if (ex) out.allergens.push(ex.allergen);
      var bot = base === "bot";
      out.svg = Art.bowl(id + base + (m < 9 ? "s" : "c"), bot ? Art.mix("#f6efe0", v.color, 0.35) : Art.mix("#efe6d2", v.color, 0.25), [p.color, v.color], { chunky: m >= 9, grains: !bot });
      out.ing.push(bot ? "Bột gạo " + P.grain : "Gạo tẻ " + P.grain + (m >= 9 ? " (hoặc cơm nấu từ lượng gạo này)" : ""));
      out.ing.push(p.kind === "egg" ? "Trứng gà: " + P.egg : p.kind === "tofu" ? "Đậu phụ " + P.tofu : cap(p.name) + " " + P.meat);
      out.ing.push(cap(v.name) + " " + P.veg);
      out.ing.push("Dầu ăn " + P.oil);
      if (ex) out.ing.push(cap(ex.name) + ": " + ex.amount);
      out.ing.push("Thành phẩm: " + P.vol);
      out.steps.push("Rửa tay bằng xà phòng, rửa sạch dụng cụ; dùng dao, thớt riêng cho đồ sống và đồ chín.");
      if (p.kind === "egg") out.steps.push(m < 12 ? "Đập trứng, tách lấy lòng đỏ, đánh tan với 1 thìa nước." : "Đánh tan trứng với 1 thìa nước.");
      else if (p.kind === "tofu") out.steps.push(m < 12 ? "Đậu phụ non nghiền nhuyễn." : "Đậu phụ cắt hạt lựu nhỏ.");
      else out.steps.push(m < 9 ? p.prep : p.prep.replace("băm hoặc xay thật nhuyễn", "băm nhỏ").replace("dằm nhuyễn", "tách nhỏ"));
      out.steps.push(v.prep + (fine ? " Xay hoặc nghiền thật mịn." : m < 9 ? " Nghiền nhuyễn (để hơi lợn cợn khi bé đã quen)." : " Băm nhỏ khoảng 2–3 mm."));
      var cooked = p.kind === "meat" && /hấp|luộc/.test(p.prep) && !/^Tôm/.test(p.prep);
      if (bot) out.steps.push("Hòa bột gạo với khoảng 100 ml nước nguội, khuấy tan, đun sôi, khuấy đều tay, đậy vung để nhỏ lửa khoảng 5 phút.");
      else if (m < 9) out.steps.push("Vo gạo, nấu cháo với nhiều nước đến khi hạt gạo nở nhừ (hoặc nấu từ cơm: đun sôi, nhỏ lửa 15–20 phút, tắt bếp ủ thêm 7–8 phút). " + (fine ? "Rây hoặc xay cháo thật mịn." : "Nghiền cháo, để hơi lợn cợn khi bé đã quen."));
      else out.steps.push("Nấu cháo từ gạo đến khi nhừ và đặc (nếu nấu từ cơm: đun sôi, nhỏ lửa 15–20 phút, tắt bếp ủ thêm 7–8 phút).");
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
      var tot = { kcal: 0, prot: 0, fe: 0 };
      addN(tot, "rice", mid(P.grain));
      var nk = PROTEIN_NUTR[r.p];
      if (p.kind === "egg") addN(tot, m < 12 ? "yolk" : "egg", m < 12 ? NUTR.yolk.unit : NUTR.egg.unit);
      else if (p.kind === "tofu") addN(tot, "tofu", mid(P.tofu));
      else addN(tot, nk, mid(P.meat));
      addN(tot, "oil", mid(P.oil) * NUTR.oil.density);
      out.nutr = tot;
      out.nutrNote = "Tính từ gạo, " + (p.kind === "egg" ? (m < 12 ? "lòng đỏ trứng" : "trứng") : p.name) + " và dầu ăn theo lượng ở trên; chưa tính rau" + (ex ? " và " + ex.name : "") + "." + (/catfish/.test(nk) ? " Cá thịt trắng được ước tính theo cá da trơn." : "");
    } else if (t === "family") {
      r = findBy(FAMILY, id); if (!r) return null;
      out.title = r.name; out.iron = !!r.iron; out.weekly = !!r.weekly; out.pkey = id;
      out.texture = TEXTURE.chao12;
      if (r.allergen) out.allergens.push(r.allergen);
      out.svg = Art.bowl(id, "#f4efe4", r.top, { chunky: true });
      out.ing = r.ing(P).concat(["Thành phẩm: " + P.vol]);
      out.steps = ["Rửa tay, rửa sạch dụng cụ; dao thớt riêng cho đồ sống và chín."].concat(r.steps, ["Lấy phần của bé ra trước khi nêm cho cả nhà. Để nguội vừa ăn."]);
      if (r.weekly) out.notes.push("Gan rất giàu sắt và vitamin A; ứng dụng chỉ xếp gan khoảng 1 lần mỗi tuần.");
      var spec = FAMILY_NUTR[id];
      if (spec) {
        var t2 = { kcal: 0, prot: 0, fe: 0 };
        addN(t2, "rice", mid(P.grain));
        spec.forEach(function (k) { addN(t2, k, k === "egg" ? NUTR.egg.unit : k === "tofu" ? mid(P.tofu) : mid(P.meat)); });
        addN(t2, "oil", mid(P.oil) * NUTR.oil.density);
        out.nutr = t2;
        out.nutrNote = "Tính từ gạo, phần đạm chính và dầu ăn; chưa tính rau, canh và gia vị.";
      } else out.nutrNote = "Chưa có số liệu cho món này trong bảng thành phần thực phẩm ứng dụng dùng.";
    } else if (t === "quick") {
      r = findBy(QUICK, id); if (!r) return null;
      out.title = r.name; out.iron = !!r.cereal; out.pkey = id; out.quick = true;
      out.svg = Art.bowl(id, r.color, r.top, { chunky: m >= 9 && !!r.batch, grains: !!r.batch });
      if (r.cereal) {
        out.texture = m < 7 ? "Pha mịn, sánh vừa (rất mịn ở giai đoạn đầu)." : "Pha đặc dần theo tuổi; vẫn theo đúng hướng dẫn trên bao bì.";
        out.ing.push("Bột ngũ cốc ăn dặm có bổ sung sắt: lượng theo hướng dẫn trên bao bì");
        out.ing.push("Sữa mẹ, sữa công thức hoặc nước đun sôi để nguội để pha");
        if (r.fruit) out.ing.push("1–2 thìa " + r.fruit + " nghiền");
        if (r.meat) out.ing.push("Thịt bò xay đã nấu chín " + P.meat + " (nấu sẵn, chia khay, cấp đông)");
        out.steps.push("Rửa tay, dùng bát thìa sạch.");
        if (r.meat) out.steps.push("Rã đông một phần thịt bò trong tủ lạnh từ tối hôm trước, hoặc bằng chế độ rã đông của lò vi sóng; hâm thật nóng đều rồi để nguội.");
        out.steps.push("Pha bột đúng theo hướng dẫn trên bao bì; không pha loãng hơn hay đặc hơn mức hướng dẫn.");
        out.steps.push(r.fruit ? "Trộn " + r.fruit + " nghiền vào bột." : "Trộn thịt bò vào bột, khuấy đều.");
        out.steps.push("Cho bé ăn bằng thìa ngay. Bột đã pha dùng trong 2 giờ; phần bé ăn dở thì bỏ, không để dành.");
        out.notes.push("Chọn bột có ghi bổ sung sắt trên nhãn, không thêm đường hoặc ít đường; xem nguồn gốc, hạn dùng, nhãn phụ tiếng Việt với hàng nhập khẩu.");
        out.notes.push("Nên đổi nhiều loại hạt (yến mạch, lúa mạch, nhiều loại hạt), không chỉ dùng bột gạo, để giảm nguy cơ phơi nhiễm asen.");
        out.notes.push("Bột ngũ cốc chủ yếu là tinh bột; trong ngày vẫn cần thịt, cá, trứng hoặc đậu ở bữa khác.");
        if (r.fruit === "đu đủ chín") out.notes.push("Đu đủ giàu vitamin C, giúp bé hấp thu sắt từ bột ngũ cốc tốt hơn.");
        out.nutrNote = "Lượng sắt và năng lượng tùy từng loại bột; xem bảng dinh dưỡng trên bao bì.";
        out.refKeys = ["cdciron", "cdcsolids", "fdacereal", "moh"];
      } else {
        out.texture = textureFor(m, "chao");
        out.ing.push(r.dish || "Nấu một nồi cháo thịt rau theo công thức trong mục Món ăn (lượng cho nhiều bữa)");
        out.ing.push("Hộp hoặc khay nhỏ có nắp, dùng cho thực phẩm, chia mỗi hộp vừa một bữa: " + P.vol);
        out.steps.push(r.dish ? "Nấu món, để nguội bớt rồi chia hộp, mỗi hộp vừa một bữa." : "Nấu cháo theo công thức, đúng độ đặc theo tuổi của bé.");
        out.steps.push("Làm nguội nhanh và cho vào tủ lạnh hoặc tủ đông trong vòng 1 giờ (với cơm, cháo).");
        out.steps.push("Tủ lạnh dưới 5°C: dùng trong 24 giờ với món có gạo. Tủ đông dưới -18°C: ghi ngày trên hộp.");
        out.steps.push("Rã đông trong tủ lạnh hoặc bằng chế độ rã đông của lò vi sóng, không để ở nhiệt độ phòng. Dùng trong 24 giờ sau khi rã đông; không cấp đông lại.");
        out.steps.push("Hâm thật nóng đều (trên 70°C), chỉ hâm một lần, để nguội vừa ăn rồi cho bé ăn. Phần bé ăn dở thì bỏ.");
        out.nutrNote = "Hàm lượng dinh dưỡng như món cháo bạn đã nấu (xem công thức tương ứng).";
        out.refKeys = ["nhsstore", "moh"];
      }
    } else if (t === "finger" || t === "feeder") {
      r = t === "feeder" ? FEEDER : findBy(FINGERS, id); if (!r) return null;
      out.title = r.name; out.iron = !!r.iron; out.nocook = !!r.nocook;
      if (r.allergen) out.allergens.push(r.allergen);
      out.svg = Art.plate(id, r.color, r.shape);
      out.ing.push(t === "feeder" ? "Một túi nhai sạch; vài miếng trái cây chín mềm." : "Vài que hoặc miếng để bé tự cầm; bé ăn bao nhiêu là tùy bé, không ép.");
      out.steps.push("Rửa tay, rửa sạch thực phẩm.");
      out.steps.push(r.prep);
      if (t === "finger") {
        out.steps.push(m < 9
          ? "Cắt que cỡ ngón tay người lớn (cỡ củ cà rốt baby nhỏ) để bé nắm cả bàn tay. Không cắt khoanh tròn."
          : "Bé đã biết nhón bằng hai ngón: cắt miếng nhỏ mềm, hoặc giữ dạng que nếu bé thích cầm.");
        out.steps.push("Kiểm tra độ mềm: ấn nhẹ giữa ngón cái và ngón trỏ thấy nát dễ (bé nghiền được bằng lợi).");
        out.steps.push("Để nguội, bày ra khay ghế ăn cho bé tự cầm, tự đưa vào miệng.");
      } else {
        out.notes.push("Túi nhai chỉ là một cách cho bé làm quen vị. Bé không tập nhai và nuốt miếng thức ăn thật, và chưa có bằng chứng túi nhai giúp giảm hóc. Nên dùng thỉnh thoảng, không thay món tự cầm hay bột, cháo.");
      }
      out.notes.push("Bé ngồi thẳng trên ghế ăn có đai; luôn có người lớn ngồi cạnh trông.");
    } else if (t === "snack") {
      r = findBy(SNACKS, id); if (!r) return null;
      out.title = r.name; out.svg = Art.plate(id, r.color, r.shape);
      if (r.allergen) out.allergens.push(r.allergen);
      out.ing.push("Lượng nhỏ, tùy bé.");
      out.steps.push(r.prep);
      out.steps.push("Cho bé tự cầm hoặc xúc; ngồi ăn tại ghế, có người lớn trông.");
    } else if (t === "mom") {
      r = momFind(id); if (!r) return null;
      out.title = r.name; out.tags = r.tags; out.weekly = !!r.weekly;
      out.svg = r.shape ? Art.plate(id, r.color, r.shape) : Art.bowl(id, Art.mix("#f4efe4", r.color, 0.25), r.top || [r.color], { chunky: true });
      out.ing = r.ing.slice(); out.steps = r.steps.slice();
      out.nutrNote = "Chưa tính số liệu dinh dưỡng cho từng món của mẹ; xem nhu cầu cả ngày ở đầu mục Mẹ.";
    }
    out.allergens.forEach(function (a) {
      out.notes.push("Có " + a + ": " + (ALLERGEN_NOTE[a] || ALLERGEN_NOTE["default"]).replace("{EM}", emNum() + (state.profile.country === "vn" ? " (Việt Nam)" : " (Singapore)")));
    });
    return out;
  }
  function momFind(id) { return findBy(MOM.sang, id) || findBy(MOM.chinh, id) || findBy(MOM.phu, id); }

  // ---------- Lập thực đơn ----------
  function addDays(dateStr, n) {
    var d = parseDate(dateStr); d.setDate(d.getDate() + n);
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  }
  // Món đã chọn, hoặc cả hai lựa chọn nếu chưa chọn
  function slotIds(slot) { return slot.c == null ? slot.opts.map(function (o) { return o.id; }) : [slot.opts[slot.c].id]; }
  function dayIds(day) {
    var ids = [];
    (day.meals || []).forEach(function (ml) { ids = ids.concat(slotIds(ml.main), slotIds(ml.side)); });
    (day.snacks || []).forEach(function (s) { ids = ids.concat(slotIds(s)); });
    return ids;
  }
  function dayHasChoice(day) {
    return (day.meals || []).some(function (ml) { return ml.main.c != null || ml.side.c != null; }) || (day.snacks || []).some(function (s) { return s.c != null; });
  }
  function isWeekly(o) { if (o.t === "quick") return false; return (o.t === "main" && PROTEINS[findBy(MAINS, o.id).p].weekly) || (o.t === "family" && findBy(FAMILY, o.id).weekly) || (o.t === "mom" && momFind(o.id).weekly); }
  var FAMILY_P = { "f-ca-kho": "caloc", "f-rau-ngot": "trung", "f-ga-bongcai": "ga", "f-dauphu-ca": "dauphu", "f-bun-ga": "ga", "f-tom-rim": "tom", "f-trung-thit": "trung", "f-nui-bo": "bo", "f-gan": "gan", "f-ca-hoi": "cahoi" };
  function pOf(o) { if (o.t === "quick") { var q = findBy(QUICK, o.id); return q && q.meat ? q.meat : o.id; } return o.t === "main" ? findBy(MAINS, o.id).p : o.t === "family" ? (FAMILY_P[o.id] || o.id) : o.id; }
  function nutOf(o) {
    var out = [];
    var add = function (arr) { (arr || []).forEach(function (k) { if (out.indexOf(k) < 0) out.push(k); }); };
    if (o.t === "main") { var r = findBy(MAINS, o.id); if (r) { add(NUT_P[r.p]); add(NUT_V[r.v]); } }
    else if (o.t === "family") add(NUT_P[FAMILY_P[o.id]]);
    else add(NUT_ITEM[o.id]);
    if (isIron(o) && out.indexOf("fe") < 0) out.unshift("fe");
    return out;
  }
  function isIron(o) { if (o.t === "quick") return !!findBy(QUICK, o.id).cereal; return o.t === "main" ? !!PROTEINS[findBy(MAINS, o.id).p].iron : o.t === "family" ? !!findBy(FAMILY, o.id).iron : false; }

  // Chọn 2 lựa chọn khác nhau từ danh sách, tránh món gần đây
  function pickTwo(cands, avoid, usedP, weeklyOk, k, preferIron) {
    var n = cands.length, start = (k * 5) % n, list = [];
    for (var i = 0; i < n; i++) list.push(cands[(start + i) % n]);
    function ok(o, strict) {
      if (isWeekly(o) && !weeklyOk) return false;
      if (strict && (avoid.indexOf(o.id) >= 0 || avoid.indexOf("p:" + pOf(o)) >= 0)) return false;
      if (usedP && usedP.indexOf(pOf(o)) >= 0) return false;
      return true;
    }
    var a = null, b = null;
    for (var pass = 0; pass < 2 && !a; pass++) {
      for (var j = 0; j < list.length && !a; j++) if (ok(list[j], pass === 0) && (!preferIron || isIron(list[j]))) a = list[j];
      if (!a) for (j = 0; j < list.length && !a; j++) if (ok(list[j], pass === 0)) a = list[j];
    }
    for (pass = 0; pass < 2 && !b; pass++) {
      for (j = 0; j < list.length && !b; j++) {
        var o = list[j];
        if (o.id === a.id || (usedP && pOf(o) === pOf(a))) continue;
        if (isWeekly(o) && isWeekly(a)) continue;
        if (ok(o, pass === 0)) b = o;
      }
    }
    return [a, b || list[(list.indexOf(a) + 1) % n]];
  }

  function buildBabyDay(date, k, prevDays) {
    var m = ageMonthsAt(date); if (m == null) m = 0;
    var mp = mealPlanFor(m), day = { date: date, meals: [], snacks: [] };
    var avoid = [];
    prevDays.slice(-2).forEach(function (d) { avoid = avoid.concat(dayIds(d)); });
    // Đạm của món đã chọn hôm trước: hôm nay ưu tiên loại đạm khác
    prevDays.slice(-1).forEach(function (d) { d.meals.forEach(function (ml) { if (ml.main.c != null) avoid.push("p:" + pOf(ml.main.opts[ml.main.c])); }); });
    var weeklyOk = !prevDays.slice(-6).some(function (d) { return dayIds(d).some(function (id) { return id === "gan-carot" || id === "f-gan"; }); });
    var usedP = [];
    var mains = MAINS.map(function (r) { return { t: "main", id: r.id }; });
    var fams = FAMILY.map(function (r) { return { t: "family", id: r.id }; });
    var fingers = FINGERS.filter(function (f) { return !f.minAge || m >= f.minAge; }).map(function (r) { return { t: "finger", id: r.id }; });
    for (var j = 0; j < mp.meals; j++) {
      var pool = m >= 12 ? (j % 2 === 0 ? fams.concat(mains) : mains.concat(fams)) : mains;
      var two = pickTwo(pool, avoid, usedP, weeklyOk, k * 3 + j, true);
      two.forEach(function (o) { usedP.push(pOf(o)); if (isWeekly(o)) weeklyOk = false; });
      var opts = two.map(function (o, i) {
        var c = { t: o.t, id: o.id };
        if (o.t === "main" && m < 9) c.base = ((k + j + i) % 2 === 0) ? "bot" : "chao";
        return c;
      });
      // Mỗi ngày có một bữa mà phương án B là lựa chọn nhanh (đổi bữa theo ngày)
      if (j === k % mp.meals) {
        var qok = function (q, av) { var qp = pOf({ t: "quick", id: q.id }); return (!q.maxAge || m < q.maxAge) && (!q.minAge || m >= q.minAge) && av.indexOf(q.id) < 0 && av.indexOf("p:" + qp) < 0 && usedP.indexOf(qp) < 0; };
        var qs = QUICK.filter(function (q) { return qok(q, avoid); });
        if (!qs.length) { var av1 = prevDays.length ? dayIds(prevDays[prevDays.length - 1]) : []; qs = QUICK.filter(function (q) { return qok(q, av1); }); }
        if (!qs.length) qs = QUICK.filter(function (q) { return qok(q, []); });
        if (qs.length) {
          // ưu tiên lựa chọn nhanh lâu chưa xuất hiện
          var last = function (id) { for (var x = prevDays.length - 1; x >= 0; x--) if (dayIds(prevDays[x]).indexOf(id) >= 0) return x; return -1; };
          qs.sort(function (a, b) { return last(a.id) - last(b.id); });
          opts[1] = { t: "quick", id: qs[0].id }; usedP.push(pOf(opts[1]));
        }
      }
      var side = pickTwo(fingers, avoid, null, true, k * 2 + j * 3, false).map(function (o) { return { t: "finger", id: o.id }; });
      if (m < 9 && (k + j) % 5 === 4) side[1] = { t: "feeder", id: FEEDER.id };
      day.meals.push({ time: mp.times[j], main: { opts: opts, c: null }, side: { opts: side, c: null }, done: false });
    }
    // Mỗi ngày có ít nhất một món giàu vitamin C (giúp hấp thu sắt từ thực vật)
    if (day.meals.length) {
      var hasC = day.meals.some(function (ml) { return ml.main.opts.concat(ml.side.opts).some(function (o) { return nutOf(o).indexOf("c") >= 0; }); });
      if (!hasC) {
        var cf = fingers.filter(function (f) { return nutOf(f).indexOf("c") >= 0 && avoid.indexOf(f.id) < 0; });
        if (!cf.length) cf = fingers.filter(function (f) { return nutOf(f).indexOf("c") >= 0; });
        var lm = day.meals[day.meals.length - 1];
        if (cf.length && lm.side.opts[0].id !== cf[k % cf.length].id) lm.side.opts[1] = { t: "finger", id: cf[k % cf.length].id };
      }
    }
    var snacks = SNACKS.map(function (r) { return { t: "snack", id: r.id }; });
    for (var s = 0; s < mp.snacks; s++) {
      day.snacks.push({ time: mp.snackTimes[s], opts: pickTwo(snacks, avoid, null, true, k * 2 + s * 3, false).map(function (o) { return { t: "snack", id: o.id }; }), c: null });
    }
    return day;
  }
  function generatePlan(start) {
    var days = [];
    for (var k = 0; k < 30; k++) days.push(buildBabyDay(addDays(start, k), k, days));
    return { v: 2, q: 3, start: start, days: days };
  }
  function regenAfter(plan, idx, builder) {
    for (var i = idx + 1; i < plan.days.length; i++) {
      if (dayHasChoiceAny(plan.days[i])) continue;
      plan.days[i] = builder(plan.days[i].date, i, plan.days.slice(0, i));
    }
  }
  function dayHasChoiceAny(d) { return d.mom ? d.mom.some(function (s) { return s.c != null; }) : dayHasChoice(d); }

  // Mẹ
  function buildMomDay(date, k, prevDays) {
    var avoid = [];
    prevDays.slice(-2).forEach(function (d) { d.mom.forEach(function (s) { avoid = avoid.concat(slotIds(s)); }); });
    var weeklyOk = !prevDays.slice(-6).some(function (d) { return d.mom.some(function (s) { return slotIds(s).indexOf("m-gan-xao") >= 0; }); });
    var used = [];
    var day = { date: date, mom: [] };
    MOM_SLOTS.forEach(function (sl, j) {
      var pool = MOM[sl[0]].filter(function (r) { return used.indexOf(r.id) < 0; }).map(function (r) { return { t: "mom", id: r.id }; });
      var two = pickTwo(pool, avoid, null, weeklyOk, k * 3 + j * 2, false);
      two.forEach(function (o) { used.push(o.id); if (isWeekly(o)) weeklyOk = false; });
      day.mom.push({ slot: j, opts: two.map(function (o) { return { t: "mom", id: o.id }; }), c: null });
    });
    return day;
  }
  function generateMom(start) {
    var days = [];
    for (var k = 0; k < 30; k++) days.push(buildMomDay(addDays(start, k), k, days));
    return { start: start, days: days };
  }

  function validPlan(p) { return p && p.v === 2 && Array.isArray(p.days) && p.days.length; }
  function ensurePlan() {
    var t = todayStr();
    if (!validPlan(state.plan) || state.plan.days[state.plan.days.length - 1].date < t) { state.plan = generatePlan(t); save(); }
    else if (state.plan.q !== 3) { regenAfter(state.plan, -1, buildBabyDay); state.plan.q = 3; save(); }
    if (!state.momPlan || !state.momPlan.days || state.momPlan.days[state.momPlan.days.length - 1].date < t) { state.momPlan = generateMom(t); save(); }
  }
  function findDay(plan, dateStr) {
    if (!plan) return -1;
    for (var i = 0; i < plan.days.length; i++) if (plan.days[i].date === dateStr) return i;
    return -1;
  }

  // Lịch sử 30 ngày
  function recordHistory(date) {
    state.history = state.history || {};
    var bi = findDay(state.plan, date), mi = findDay(state.momPlan, date), h = { baby: [], mom: [] };
    if (bi >= 0) {
      var d = state.plan.days[bi], m = ageMonthsAt(date);
      d.meals.forEach(function (ml) {
        [ml.main, ml.side].forEach(function (s) { if (s.c != null) { var r = recipe(s.opts[s.c], m); if (r) h.baby.push(r.title); } });
      });
      d.snacks.forEach(function (s) { if (s.c != null) { var r = recipe(s.opts[s.c], m); if (r) h.baby.push(r.title); } });
    }
    if (mi >= 0) state.momPlan.days[mi].mom.forEach(function (s) { if (s.c != null) h.mom.push(momFind(s.opts[s.c].id).name); });
    if (h.baby.length || h.mom.length) state.history[date] = h; else delete state.history[date];
    var cut = addDays(todayStr(), -92), cutMom = addDays(todayStr(), -30);
    Object.keys(state.history).forEach(function (k) {
      if (k < cut) delete state.history[k];
      else if (k < cutMom && state.history[k].mom && state.history[k].mom.length) { state.history[k].mom = []; if (!state.history[k].baby.length) delete state.history[k]; }
    });
  }

  // ---------- Hiển thị lựa chọn ----------
  function optCard(o, m, sel, path, idx) {
    var r = recipe(o, m); if (!r) return "";
    var chosen = sel === idx;
    var info = r.nutr ? '<span class="small muted">' + Math.round(r.nutr.kcal) + " kcal · " + num(r.nutr.fe, 1) + " mg sắt</span>" :
      (r.tags ? '<span class="small muted">' + esc(r.tags.join(", ")) + "</span>" : "");
    return '<div class="opt' + (chosen ? " chosen" : sel != null ? " other" : "") + '">' +
      '<button class="optpic" data-open="' + path + "|" + idx + '" aria-label="Xem cách làm ' + esc(r.title) + '">' + r.svg + '<span class="ab">' + (idx === 0 ? "A" : "B") + "</span></button>" +
      '<div class="optname">' + esc(r.title) + "</div>" + info +
      (r.iron ? '<span class="tag ok">' + (r.quick ? "có bổ sung sắt" : "giàu sắt") + "</span>" : "") +
      (r.quick ? '<span class="tag mid">nhanh</span>' : "") + (r.nocook ? '<span class="tag mid">không cần nấu</span>' : "") +
      nutLine(o) +
      '<button class="pick" data-pick="' + path + "|" + idx + '">' + (chosen ? "✓ Đã chọn" : "Chọn") + "</button></div>";
  }
  function nutLine(o) {
    var ks = nutOf(o).filter(function (k) { return k !== "fe"; });
    return ks.length ? '<span class="small nutl">Có ' + ks.map(function (k) { return NUT_LABEL[k]; }).join(", ") + "</span>" : "";
  }
  // Ghi chú dinh dưỡng của ngày: món nào cung cấp chất gì
  function dayNutNote(day, m) {
    if (!day.meals.length) return "";
    var names = { fe: [], zn: [], d: [], c: [] };
    day.meals.forEach(function (ml, j) {
      [["Món chính", ml.main], ["Tự cầm", ml.side]].forEach(function (pair) {
        pair[1].opts.forEach(function (o, i) {
          var r = recipe(o, m); if (!r) return;
          nutOf(o).forEach(function (k) { if (names[k]) names[k].push((day.meals.length > 1 ? "bữa " + (j + 1) + ", " : "") + pair[0].toLowerCase() + " " + (i ? "B" : "A") + " (" + esc(r.title) + ")"); });
        });
      });
    });
    var rows = [];
    rows.push("<li><b>Sắt</b>" + ref("cdciron") + ": " + (names.fe.length ? names.fe.join("; ") : "hôm nay chưa có món giàu sắt") + ". Mỗi bữa nên chọn ít nhất một món giàu sắt.</li>");
    if (names.c.length) rows.push("<li><b>Vitamin C</b> giúp hấp thu sắt từ thực vật" + ref("cdciron") + ": " + names.c.join("; ") + ".</li>");
    if (names.zn.length) rows.push("<li><b>Kẽm</b>" + ref("cdczinc") + ": " + names.zn.join("; ") + ".</li>");
    if (names.d.length) rows.push("<li><b>Vitamin D</b>" + ref("cdcvitd") + ": " + names.d.join("; ") + ".</li>");
    if (m >= 12) rows.push("<li><b>Vitamin D</b>: sữa bò tươi nguyên kem không đường, khoảng 2 cốc mỗi ngày" + ref("cdcvitd", "aapdrinks") + ".</li>");
    return '<div class="nutnote small"><b>Vì sao có các món này:</b> giai đoạn này bé cần chú trọng sắt, kẽm, vitamin D, và vitamin C đi kèm' + ref("cdciron", "cdczinc", "cdcvitd") + '.<ul>' + rows.join("") + "</ul></div>";
  }
  function slotHtml(title, hint, slot, m, path) {
    return '<div class="slot"><div class="slothead"><b>' + title + "</b> " + '<span class="small muted">' + hint + "</span></div>" +
      '<div class="opts">' + slot.opts.map(function (o, i) { return optCard(o, m, slot.c, path, i); }).join('<div class="or">hoặc</div>') + "</div></div>";
  }
  function dayTotals(day, m) {
    var tot = { kcal: 0, prot: 0, fe: 0 }, any = false, missing = false;
    day.meals.forEach(function (ml) {
      if (ml.main.c == null) return;
      var r = recipe(ml.main.opts[ml.main.c], m);
      if (r && r.nutr) { any = true; tot.kcal += r.nutr.kcal; tot.prot += r.nutr.prot; tot.fe += r.nutr.fe; } else missing = true;
    });
    return any ? { tot: tot, missing: missing } : null;
  }
  function babyDayHtml(di) {
    var day = state.plan.days[di], m = ageMonthsAt(day.date), P = PORTION[portionKey(m)];
    var path = "b|" + di;
    if (!day.meals.length) return "<p>Chưa đến tuổi ăn dặm: chỉ bú mẹ.</p>";
    var nd = needsFor(m), dt = dayTotals(day, m);
    var head = '<div class="dayinfo"><div><span class="big">' + day.meals.length + "</span> bữa ăn dặm" + (day.snacks.length ? " + " + day.snacks.length + " bữa phụ" : "") +
      ' <span class="small muted">· bé ' + ageText(day.date) + "</span></div>" +
      '<div class="small">Mỗi bữa: ' + P.vol + ". Bú mẹ theo nhu cầu" + (m < 12 ? ", cho bú sau bữa ăn dặm." : ".") + ref("moh") + "</div>" +
      '<div class="small">' + waterLine(m) + "</div>" +
      '<div class="small">Mỗi bữa chọn <b>1 món chính</b> (A hoặc B) và <b>1 món tập tự cầm</b> (A hoặc B). Món tự cầm chỉ là vài que nhỏ ăn kèm trong cùng bữa, không phải bữa riêng.</div>' +
      '<div class="needs small"><b>Nhu cầu mỗi ngày:</b> năng lượng từ ăn dặm khoảng ' + nd.kcal + " kcal" + ref("whopaho") + "; sắt " + nd.fe + " mg (tính cả sữa mẹ và thức ăn)" + ref("nihfe") + "." +
      (m < 7 ? "<br>Mốc năng lượng áp dụng cho cả giai đoạn 6–8 tháng; tháng đầu bé ăn ít và sữa mẹ vẫn là nguồn chính" + ref("moh") + "." : "") +
      "<br>Theo WHO/PAHO, thức ăn ăn dặm thông thường khó đáp ứng đủ lượng sắt khuyến nghị" + ref("whopaho") + ". Bạn có thể hỏi bác sĩ nhi về nguồn sắt cho bé.";
    if (dt) head += "<br><b>Các món chính đã chọn:</b> " + fmtN(dt.tot) + ref("matvare") + (dt.missing ? " (có món chưa có số liệu)" : "") + ".";
    head += "</div></div>";
    var html = head + dayNutNote(day, m);
    day.meals.forEach(function (ml, j) {
      html += '<div class="mealblock' + (ml.done ? " done" : "") + '"><div class="mhead"><span class="mt">Bữa ' + (j + 1) + (ml.time ? " · " + ml.time : "") + "</span>" +
        '<button class="tick" data-done="' + di + "|" + j + '">' + (ml.done ? "✓ Đã ăn" : "Đã ăn?") + "</button></div>" +
        slotHtml("Món chính", "chọn A hoặc B" + (m < 9 ? " (bột hoặc cháo)" : ""), ml.main, m, path + "|m" + j) +
        slotHtml("Tập tự cầm ăn", "chọn A hoặc B, ăn kèm trong bữa", ml.side, m, path + "|s" + j) + "</div>";
    });
    day.snacks.forEach(function (s, j) {
      html += '<div class="mealblock">' + slotHtml("Bữa phụ" + (s.time ? " · " + s.time : ""), "chọn A hoặc B", s, m, path + "|n" + j) + "</div>";
    });
    return html;
  }
  function momDayHtml(di) {
    var day = state.momPlan.days[di];
    return day.mom.map(function (s, j) {
      var sl = MOM_SLOTS[s.slot];
      return '<div class="mealblock">' + slotHtml(sl[1] + " · " + sl[2], "chọn A hoặc B", s, 0, "m|" + di + "|x" + j) + "</div>";
    }).join("");
  }
  function getSlot(path) {
    // path: b|di|m0 / b|di|s0 / b|di|n0 / m|di|x0
    var a = path.split("|"), plan = a[0] === "b" ? state.plan : state.momPlan, day = plan.days[+a[1]], kind = a[2][0], j = +a[2].slice(1);
    var slot = a[0] === "m" ? day.mom[j] : kind === "m" ? day.meals[j].main : kind === "s" ? day.meals[j].side : day.snacks[j];
    return { plan: plan, di: +a[1], day: day, slot: slot, who: a[0] };
  }

  function dateStrip(plan, sel, attr) {
    var t = todayStr();
    return '<div class="strip">' + plan.days.map(function (d, i) {
      var dd = parseDate(d.date);
      return '<button ' + attr + '="' + i + '" class="' + (i === sel ? "on" : "") + (d.date === t ? " today" : "") + '"><span class="small">' + DAY_SHORT[weekdayIndex(dd)] + "</span><b>" + dd.getDate() + "/" + (dd.getMonth() + 1) + "</b>" + (dayHasChoiceAny(d) ? '<span class="dot"></span>' : "") + "</button>";
    }).join("") + "</div>";
  }
  var histView = "all";
  function babyHistHtml() {
    var h = state.history || {}, sp = state.sleep || {}, t = todayStr(), cut = addDays(t, -92);
    var keys = Object.keys(h).filter(function (k) { return (h[k].baby || []).length; }).concat(Object.keys(sp)).filter(function (k) { return k >= cut; }).sort();
    var seg = '<div class="seg">' + [["all", "Tất cả"], ["food", "Món ăn"], ["sleep", "Giấc ngủ"]].map(function (x) { return '<button data-hview="' + x[0] + '" class="' + (histView === x[0] ? "on" : "") + '">' + x[1] + "</button>"; }).join("") + "</div>";
    if (!keys.length) return seg + '<p class="muted small">Chưa có dữ liệu. Món bạn chọn trong thực đơn và giấc ngủ bạn nhập ở mục Hôm nay sẽ lưu ở đây trong 3 tháng.</p>';
    var rows = [], d = t;
    while (d >= keys[0]) {
      var food = h[d] && h[d].baby && h[d].baby.length ? h[d].baby.map(esc).join("; ") : "";
      var s = sp[d], line = "";
      if (histView !== "sleep") line += '<div class="small"><b>Món ăn:</b> ' + (food || '<span class="muted">—</span>') + "</div>";
      if (histView !== "food") {
        if (s) { var c = sleepCalc(s, ageMonthsAt(d) || 0); line += '<div class="small"><b>Giấc ngủ:</b> ngủ ' + (s.bed || "—") + " " + tagHtml(c.bedC) + ", dậy " + (s.wake || "—") + (c.total != null ? ", tổng " + fmtH(c.total) + " " + tagHtml(c.totC) : c.night != null ? ", ngủ đêm " + fmtH(c.night) : "") + "</div>"; }
        else line += '<div class="small"><b>Giấc ngủ:</b> <span class="muted">—</span></div>';
      }
      rows.push('<li><b>' + DAY_NAMES[weekdayIndex(parseDate(d))] + ", " + fmtDate(d) + "</b>" + line + "</li>");
      d = addDays(d, -1);
    }
    return seg + '<ul class="hist hist3">' + rows.join("") + "</ul>";
  }
  function historyHtml(which) {
    var h = state.history || {}, keys = Object.keys(h).filter(function (k) { return (h[k][which] || []).length; }).sort().reverse();
    if (!keys.length) return '<p class="muted small">Chưa có món nào được chọn. Món bạn chọn sẽ lưu ở đây trong 30 ngày.</p>';
    return "<ul class=\"hist\">" + keys.map(function (k) {
      return "<li><b>" + DAY_NAMES[weekdayIndex(parseDate(k))] + ", " + fmtDate(k) + ":</b> " + h[k][which].map(esc).join("; ") + "</li>";
    }).join("") + "</ul>";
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
      '<div class="kv"><b>Hôm nay</b>' + (mp.meals ? mp.meals + " bữa ăn dặm" + (mp.snacks ? " và " + mp.snacks + " bữa phụ" : "") + ", lượng mỗi bữa " + PORTION[portionKey(m)].vol : "Chỉ bú mẹ") + ref("moh") + "</div>" +
      '<div class="kv"><b>Độ đặc</b>' + st.texture + "</div>" +
      '<div class="kv"><b>Cần chú trọng</b>' + nutriFor(m).items.map(function (it) { return it.t.replace(" (quan trọng nhất)", ""); }).join(", ") + ref("cdciron", "cdczinc", "cdcvitd") + "</div>" +
      '<button class="btn" data-go="food" data-fv="guide">Xem hướng dẫn ăn dặm</button> <button class="btn" data-go="food" data-fv="guide" data-anchor="nutriCard">Lời khuyên dinh dưỡng</button>';
    renderSleep();
    var di = findDay(state.plan, todayStr());
    $("todayMenuTitle").textContent = "Thực đơn hôm nay của bé";
    $("todayMenu").innerHTML = di >= 0 ? babyDayHtml(di) : "<p>Chưa có thực đơn.</p>";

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

  // ---------- Giấc ngủ ----------
  function sleepFor(m) { for (var i = 0; i < SLEEP.length; i++) if (m >= SLEEP[i].from && m < SLEEP[i].to) return SLEEP[i]; return SLEEP[SLEEP.length - 1]; }
  function hm(v) { var a = /^(\d{1,2}):(\d{2})$/.exec(v || ""); if (!a) return null; var h = +a[1], mi = +a[2]; return h < 24 && mi < 60 ? h * 60 + mi : null; }
  function fmtH(x) { var h = Math.floor(x + 1e-9), mi = Math.round((x - h) * 60); if (mi === 60) { h++; mi = 0; } return h + " giờ" + (mi ? " " + mi + " phút" : ""); }
  // Mốc màu của ứng dụng (không phải con số của nguồn): xanh trước 21:00, cam 21:00–21:59, đỏ từ 22:00
  function bedClass(m, bed) {
    var t = hm(bed); if (t == null || m < 4) return null;
    if (t < 12 * 60) t += 1440;
    if (t < 21 * 60) return { cls: "ok", label: "Giờ ngủ tốt" };
    if (t < 22 * 60) return { cls: "mid", label: "Hơi muộn" };
    return { cls: "out", label: "Ngủ quá muộn" };
  }
  function sleepCalc(rec, m) {
    var b = hm(rec.bed), w = hm(rec.wake), out = { night: null, total: null, bedC: bedClass(m, rec.bed), totC: null };
    if (b != null && w != null) { out.night = ((w - b + 1440) % 1440) / 60; }
    if (out.night != null && rec.nap != null) {
      out.total = out.night + rec.nap;
      var r = sleepFor(m).total;
      if (r) {
        var diff = out.total < r[0] ? r[0] - out.total : out.total > r[1] ? out.total - r[1] : 0;
        out.totC = diff === 0 ? { cls: "ok", label: "Đủ giấc" } : diff <= 2 ? { cls: "mid", label: out.total < r[0] ? "Hơi thiếu" : "Hơi nhiều" } : { cls: "out", label: out.total < r[0] ? "Thiếu ngủ" : "Ngủ nhiều bất thường" };
      }
    }
    return out;
  }
  function sleepRowHtml(date, rec) {
    var m = ageMonthsAt(date) || 0, c = sleepCalc(rec, m);
    return '<div class="srow"><div><b>Đêm ' + DAY_NAMES[weekdayIndex(parseDate(date))] + ", " + fmtDate(date) + "</b></div>" +
      '<div class="small">Ngủ ' + (rec.bed || "—") + " " + tagHtml(c.bedC) + " · dậy " + (rec.wake || "—") +
      (c.night != null ? " · ngủ đêm " + fmtH(c.night) : "") + (rec.nap != null ? " · ngủ ngày " + fmtH(rec.nap) : "") +
      (c.total != null ? " · tổng " + fmtH(c.total) + " " + tagHtml(c.totC) : "") + "</div>" +
      '<div class="srowbtn"><button class="edit" data-sedit="' + date + '">Sửa</button><button class="edit" data-sdel="' + date + '" aria-label="Xóa">×</button></div></div>';
  }
  function defaultSleepDate() { var d = new Date(); return d.getHours() < 12 ? addDays(todayStr(), -1) : todayStr(); }
  function renderSleep() {
    var m = ageMonthsAt(todayStr()) || 0, sl = sleepFor(m);
    var html = '<div class="kv"><b>Tổng giờ ngủ</b>' + sl.info + ref.apply(null, sl.infoRef) + (sl.total ? "" : ". Với bé dưới 4 tháng chưa có khuyến nghị chung" + ref("aasm")) + ".</div>";
    if (sl.night) html += '<div class="kv"><b>Ngủ đêm</b>' + sl.night + ref.apply(null, sl.nightRef) + "</div>";
    html += '<div class="kv"><b>Ngủ ngày</b>' + sl.naps + ref.apply(null, sl.napsRef) + "</div>";
    if (m >= 4) {
      html += '<div class="kv"><b>Giờ đi ngủ</b>Gợi ý cho bé đi ngủ tối <b>trước 21:00</b>. Phần lớn bé 6–12 tháng sẵn sàng đi ngủ trong khoảng 18:00–22:00' + ref("rcnsleep") + "; bác sĩ KKH khuyên cho trẻ nhỏ đi ngủ sớm, trẻ 2–5 tuổi khoảng 20:00–21:00" + ref("kkhhabits", "kkhsleep") + ".</div>" +
        '<div class="kv"><b>Giờ dậy</b>Không có nguồn nào đưa ra giờ dậy cụ thể. Ví dụ: bé ngủ 20:00 và ngủ đêm 10–12 giờ thì thường dậy khoảng 6:00–8:00' + ref("kkhsleep", "nhssleep") + ". Giữ giờ ngủ và giờ dậy đều đặn mỗi ngày" + ref("kkhhabits") + ".</div>" +
        '<p class="small muted">Màu là mốc tham khảo của ứng dụng, không phải con số của nguồn: giờ đi ngủ trước 21:00 màu xanh, 21:00–21:59 màu cam, từ 22:00 màu đỏ (muộn hơn khoảng 18:00–22:00 mà phần lớn bé đi ngủ). Tổng giờ ngủ trong khoảng khuyến nghị màu xanh, lệch tới 2 giờ màu cam, lệch hơn 2 giờ màu đỏ.</p>';
    }
    $("sleepInfo").innerHTML = html;
    if (!$("sDate").value) $("sDate").value = defaultSleepDate();
    var sp = state.sleep || {}, keys = Object.keys(sp).sort().reverse().slice(0, 7);
    $("sleepList").innerHTML = keys.length ? keys.map(function (k) { return sleepRowHtml(k, sp[k]); }).join("") + '<button class="btn" data-go="food" data-fv="hist">Xem lịch sử 3 tháng</button>' :
      '<p class="small muted">Chưa có giấc ngủ nào được nhập. Dữ liệu lưu trên điện thoại trong 3 tháng.</p>';
  }
  function pruneOld() {
    var cut = addDays(todayStr(), -92);
    Object.keys(state.sleep || {}).forEach(function (k) { if (k < cut) delete state.sleep[k]; });
  }

  // ---------- Ăn dặm ----------
  var fview = "plan", selStage = null, libAge = null, libType = "main", libBase = "chao", selDayB = null, selDayM = null;
  var LIB_AGES = [["6", 6.3, "6 tháng"], ["78", 7.5, "7–8 tháng"], ["911", 10, "9–11 tháng"], ["1218", 15, "12–18 tháng"], ["1923", 21, "19–24 tháng"]];
  var LIB_TYPES = [["main", "Bột, cháo"], ["quick", "Nhanh"], ["finger", "Bé tự cầm"], ["snack", "Bữa phụ"], ["family", "Cơm gia đình"]];

  function renderFood() {
    document.querySelectorAll("#foodSeg button").forEach(function (b) { b.classList.toggle("on", b.getAttribute("data-fview") === fview); });
    ["plan", "lib", "guide", "hist"].forEach(function (v) { $("fv-" + v).hidden = v !== fview; });
    var m = ageMonthsAt(todayStr()) || 0, p = state.plan;
    if (selDayB == null || selDayB >= p.days.length) selDayB = Math.max(0, findDay(p, todayStr()));
    var d = p.days[selDayB];
    $("planHead").innerHTML = "<h2>Thực đơn 30 ngày của bé</h2>" +
      '<p class="small">Mỗi ngày có 2 lựa chọn cho mỗi món. Bấm "Chọn" để chọn món; các ngày sau (chưa chọn món) tự đổi để tránh trùng và vẫn có món giàu sắt. Bấm vào hình để xem cách làm.</p>' +
      dateStrip(p, selDayB, "data-bday") +
      '<h3 class="dayttl">' + DAY_NAMES[weekdayIndex(parseDate(d.date))] + ", " + fmtDate(d.date) + "</h3>";
    $("planDays").innerHTML = '<div class="card">' + babyDayHtml(selDayB) + "</div>" +
      '<div class="card"><button class="btn" id="btnNewPlan">Lập lại thực đơn từ hôm nay</button><p class="muted small">Thực đơn và món đã chọn được lưu trên điện thoại.</p></div>';
    // Thư viện
    if (!libAge) libAge = portionKey(m);
    $("libAge").innerHTML = LIB_AGES.map(function (a) { return '<button data-libage="' + a[0] + '" class="' + (a[0] === libAge ? "on" : "") + '">' + a[2] + "</button>"; }).join("");
    $("libType").innerHTML = LIB_TYPES.map(function (a) { return '<button data-libtype="' + a[0] + '" class="' + (a[0] === libType ? "on" : "") + '">' + a[1] + "</button>"; }).join("");
    var am = LIB_AGES.filter(function (a) { return a[0] === libAge; })[0][1];
    $("libBase").innerHTML = libType === "main" && am < 9 ? ["bot", "chao"].map(function (b) { return '<button data-libbase="' + b + '" class="' + (b === libBase ? "on" : "") + '">' + (b === "bot" ? "Nấu dạng bột" : "Nấu dạng cháo") + "</button>"; }).join("") : "";
    var html;
    if ((libType === "snack" && am < 9) || (libType === "family" && am < 12)) {
      html = '<p class="card small">' + (libType === "snack" ? "Dưới 9 tháng bé chưa cần bữa phụ." : "Cơm gia đình dành cho bé từ 12 tháng.") + "</p>";
    } else {
      var list = libType === "main" ? MAINS : libType === "quick" ? QUICK.filter(function (q) { return !q.maxAge || am < q.maxAge; }) : libType === "finger" ? FINGERS.concat(am < 9 ? [FEEDER] : []) : libType === "snack" ? SNACKS : FAMILY;
      html = list.filter(function (r) { return !r.minAge || am >= r.minAge; }).map(function (r) {
        var o = { t: r === FEEDER ? "feeder" : libType, id: r.id, base: libBase };
        var x = recipe(o, am);
        return '<button class="tile" data-openlib="' + o.t + "|" + r.id + "|" + libBase + "|" + am + '"><span class="tart">' + x.svg + "</span><span>" + esc(x.title) + "</span>" +
          (x.nutr ? '<span class="small muted">' + Math.round(x.nutr.kcal) + " kcal · " + num(x.nutr.fe, 1) + " mg sắt</span>" : "") + "</button>";
      }).join("");
    }
    $("libList").innerHTML = html;
    // Hướng dẫn
    if (!selStage) selStage = stageFor(m).id;
    $("stageSeg").innerHTML = STAGES.map(function (s) {
      return '<button data-stage="' + s.id + '" class="' + (s.id === selStage ? "on" : "") + '">' + s.name + "</button>";
    }).join("");
    var st = STAGES.filter(function (s) { return s.id === selStage; })[0];
    $("stageDetail").innerHTML = '<div class="card"><h2>' + st.name + "</h2>" + stageInfoHtml(st) + '<p class="small muted">Nguồn:' + ref("moh", "whoiycf") + "</p></div>" + nutriStageHtml(st);
    // Lịch sử
    $("histBaby").innerHTML = babyHistHtml();
  }

  // ---------- Dinh dưỡng theo giai đoạn ----------
  function nutriFor(m) { for (var i = 0; i < NUTRI_STAGES.length; i++) if (m >= NUTRI_STAGES[i].from && m < NUTRI_STAGES[i].to) return NUTRI_STAGES[i]; return NUTRI_STAGES[NUTRI_STAGES.length - 1]; }
  function dishesFor(k, am) {
    var out = [];
    var push = function (t, list) {
      list.forEach(function (r) {
        if ((r.minAge && am < r.minAge) || (r.maxAge && am >= r.maxAge)) return;
        var o = { t: t, id: r.id }; if (nutOf(o).indexOf(k) >= 0) out.push(o);
      });
    };
    if (am >= 12) push("family", FAMILY); else push("main", MAINS);
    push("quick", QUICK); push("finger", FINGERS); if (am >= 9) push("snack", SNACKS);
    return out;
  }
  function nutriStageHtml(st) {
    var am = st.from < 6 ? 3 : st.from + 0.5, ns = nutriFor(am);
    var html = '<div class="card" id="nutriCard"><h2>Dinh dưỡng cần chú trọng: ' + st.name + "</h2>";
    ns.items.forEach(function (it) {
      html += '<div class="nutitem"><h3>' + it.t + "</h3><p>" + it.why + ref.apply(null, it.refs) + "</p>";
      if (it.foods) html += '<p class="small"><b>Thực phẩm:</b> ' + it.foods + ref.apply(null, it.foodRefs) + "</p>";
      if (NUT_LABEL[it.k] && am >= 6) {
        var ds = dishesFor(it.k, am);
        var mains = ds.filter(function (o) { return o.t === "main" || o.t === "family" || o.t === "quick"; }).slice(0, 6);
        var sides = ds.filter(function (o) { return o.t === "finger" || o.t === "snack"; }).slice(0, 5);
        var chip = function (o) { var r = recipe(o, am); return r ? '<button class="chip" data-openlib="' + o.t + "|" + o.id + "|chao|" + am + '">' + esc(r.title) + "</button>" : ""; };
        if (mains.length) html += '<p class="small"><b>Món chính gợi ý:</b></p><div class="chips">' + mains.map(chip).join("") + "</div>";
        if (sides.length) html += '<p class="small"><b>Món phụ, tự cầm gợi ý:</b></p><div class="chips">' + sides.map(chip).join("") + "</div>";
      }
      html += "</div>";
    });
    html += '<p class="small muted">Bấm vào tên món để xem cách làm. Thực đơn 30 ngày đã xếp các món này và ghi rõ mỗi ngày món nào có sắt, kẽm, vitamin D, vitamin C. Ứng dụng không ghi liều thuốc hay viên bổ sung; hãy hỏi bác sĩ.</p></div>';
    return html;
  }

  // ---------- Uống nước ----------
  function waterFor(m) { for (var i = 0; i < WATER.length; i++) if (m >= WATER[i].from && m < WATER[i].to) return WATER[i]; return WATER[WATER.length - 1]; }
  function waterLine(m) {
    var w = waterFor(m);
    if (!w.moh) return "Nước: bé dưới 6 tháng bú mẹ hoàn toàn không cần uống thêm nước" + ref("nhsdrinks", "kkhwean") + ".";
    return "Nước: khoảng " + w.moh + "/ngày (Bộ Y tế" + ref("moh") + "), uống từng ngụm nhỏ bằng cốc, trong hoặc sau bữa ăn.";
  }
  function renderWater() {
    var m = ageMonthsAt(todayStr()) || 0, cur = waterFor(m);
    var rows = WATER.map(function (w) {
      return "<tr" + (w === cur ? ' class="cur"' : "") + "><td><b>" + w.label + "</b></td><td>" + (w.moh || "Không cho uống nước") + "</td><td>" + (w.aap || "–") + "</td><td>" + (w.kkh || "–") + "</td></tr>";
    }).join("");
    $("waterBody").innerHTML =
      '<p class="small">Lượng nước uống mỗi ngày, chưa tính sữa mẹ và nước trong bột, cháo. Các nguồn đưa ra con số khác nhau, ứng dụng ghi cả ba để bạn so sánh.</p>' +
      '<div class="scroll"><table class="wt"><thead><tr><th>Tuổi</th><th>Bộ Y tế' + ref("moh") + "</th><th>AAP (Mỹ)" + ref("aapdrinks") + "</th><th>KKH (Singapore)" + ref("kkhwean") + "</th></tr></thead><tbody>" + rows + "</tbody></table></div>" +
      "<h3>Dưới 6 tháng</h3><ul>" +
      "<li>Bé bú mẹ hoàn toàn không cần uống thêm nước; trời nóng bé có thể đòi bú nhiều hơn" + ref("nhsdrinks") + ".</li>" +
      "<li>Bé bú sữa công thức có thể cần vài ngụm nước đun sôi để nguội khi trời nóng" + ref("nhsdrinks") + ".</li></ul>" +
      "<h3>Mấy lần, mỗi lần bao nhiêu?</h3><ul>" +
      "<li>Bộ Y tế: cho uống từng ngụm nhỏ, nhiều lần trong ngày; chia lượng cả ngày thành nhiều lần nhỏ; cho theo nhu cầu, không ép" + ref("moh") + ".</li>" +
      "<li>Không nguồn nào nêu số lần mỗi ngày hay số ml mỗi lần, nên ứng dụng không tự đặt con số.</li></ul>" +
      "<h3>Uống lúc nào: trong hay sau bữa ăn?</h3><ul>" +
      "<li>Bộ Y tế: uống nhiều lần trong ngày, nhất là sau bữa ăn, khi trời nóng hoặc bé vận động nhiều" + ref("moh") + ".</li>" +
      "<li>NHS và KKH: cho vài ngụm nước trong bữa ăn" + ref("nhsdrinks", "kkhwean") + ".</li>" +
      "<li>Hai cách đều được: cho bé vài ngụm trong bữa và sau bữa. Sữa mẹ vẫn là đồ uống chính dưới 12 tháng" + ref("nhsdrinks") + ".</li></ul>" +
      "<h3>Cách cho uống</h3><ul>" +
      "<li>Dùng cốc hở, cốc có ống hút hoặc thìa từ khoảng 6 tháng; không dùng bình có van" + ref("nhsdrinks", "kkhwean", "aapdrinks") + ".</li>" +
      "<li>Dùng nước sạch đun sôi để nguội" + ref("moh") + "; chính phủ Úc khuyên đun sôi để nguội đến khi bé 12 tháng" + ref("pbbwater") + ". Cốc của bé dùng riêng, rửa sạch, phơi khô" + ref("moh") + ".</li>" +
      "<li>Khi bé ốm (sốt, tiêu chảy): cho bú và uống nhiều hơn; dung dịch bù điện giải pha đúng hướng dẫn" + ref("moh") + ".</li></ul>" +
      "<h3>Không cho bé uống</h3><ul>" +
      "<li>Nước ép trái cây (kể cả nguyên chất), nước ngọt, đồ uống có đường, trà, cà phê trước 12 tháng" + ref("moh", "aapdrinks", "kkhwean", "nhsdrinks") + ".</li>" +
      "<li>Không thêm đường vào nước uống" + ref("moh") + ". Sữa bò tươi chưa dùng làm đồ uống trước 12 tháng" + ref("nhsdrinks") + ".</li></ul>" +
      "<h3>Bé uống đủ chưa?</h3><ul>" +
      "<li>Bộ Y tế: nước tiểu nhạt màu, đi tiểu từ 3–4 lần/ngày trở lên, bé tỉnh táo" + ref("moh") + ".</li>" +
      "<li>Chính phủ Úc: 6–8 tã ướt mỗi 24 giờ, nước tiểu nhạt màu" + ref("pbbwater") + ". Hai nguồn nêu số lần khác nhau.</li>" +
      "<li>Dấu hiệu thiếu nước, cần đi khám: thóp lõm, mắt trũng, khóc ít hoặc không có nước mắt, ít tã ướt hơn bình thường, nước tiểu vàng sẫm, lừ đừ hoặc quấy" + ref("nhsdehyd") + ".</li></ul>";
  }

  // ---------- Mẹ ----------
  function renderMom() {
    var p = state.momPlan;
    if (selDayM == null || selDayM >= p.days.length) selDayM = Math.max(0, findDay(p, todayStr()));
    var d = p.days[selDayM];
    $("momNeeds").innerHTML =
      "<h2>Mẹ cho con bú cần gì mỗi ngày?</h2><ul>" +
      "<li><b>Năng lượng:</b> thêm khoảng 330–400 kcal" + ref("cdcmom") + " đến khoảng 500 kcal mỗi ngày" + ref("hpbmom", "ninmom") + " so với lúc không cho con bú.</li>" +
      "<li><b>Đạm:</b> khoảng 73 g/ngày khi bé đã trên 6 tháng; đạm động vật nên chiếm ít nhất 30%" + ref("ninmom") + ".</li>" +
      "<li><b>Canxi:</b> 1.300 mg/ngày (khoảng 6–7 đơn vị sữa; 1 đơn vị = 100 ml sữa, 15 g phô mai hoặc 1 hộp sữa chua 100 g)" + ref("ninmom") + ".</li>" +
      "<li><b>Sắt:</b> 9 mg/ngày (phụ nữ 19–50 tuổi đang cho con bú)" + ref("nihfe") + ".</li>" +
      "<li><b>I-ốt:</b> 290 µg/ngày" + ref("cdcmom") + ".</li>" +
      "<li><b>Rau và trái cây:</b> ít nhất 400 g/ngày" + ref("ninmom") + ".</li>" +
      "<li><b>Cá:</b> ăn cá ít nhất 3 lần/tuần" + ref("ninmom") + "; chọn cá ít thủy ngân như cá hồi, cá rô phi, cá basa, tôm, khoảng 2–3 bữa (225–340 g) mỗi tuần" + ref("cdcmom") + ". Tránh cá mập, cá kiếm, cá kình" + ref("hpbmom") + ".</li>" +
      "<li><b>Nước:</b> 2–2,5 lít/ngày" + ref("ninmom") + " (HPB: ít nhất 1,5–2 lít" + ref("hpbmom") + ").</li>" +
      "<li><b>Hạn chế:</b> cà phê, trà đặc (caffeine dưới 200 mg/ngày" + ref("hpbmom") + "; CDC: không quá 300 mg" + ref("cdcmom") + "); tránh rượu bia" + ref("hpbmom", "ninmom") + ".</li>" +
      "<li>Chia 3–6 bữa/ngày, ăn đa dạng, không kiêng khem quá mức" + ref("ninmom") + ".</li></ul>";
    $("momVit").innerHTML =
      "<h2>Vitamin và chất bổ sung</h2><ul>" +
      "<li>Chỉ ăn uống có thể chưa đủ vi chất cho mẹ cho con bú; bác sĩ sẽ quyết định cần bổ sung gì" + ref("cdcmom") + ".</li>" +
      "<li>NHS khuyên mẹ cho con bú cân nhắc dùng vitamin D mỗi ngày" + ref("nhsvit") + ".</li>" +
      "<li>Viện Dinh dưỡng: duy trì viên sắt hoặc đa vi chất ít nhất 1 tháng đầu sau sinh; sắt, kẽm, vitamin D bổ sung theo chỉ định của thầy thuốc" + ref("ninmom") + ".</li>" +
      "<li>Mẹ ăn chay hoàn toàn: sữa mẹ có thể ít vitamin B12, cần hỏi bác sĩ về bổ sung" + ref("cdcmom") + ".</li>" +
      "<li>Dùng thuốc (nhất là kháng sinh, nội tiết, thuốc thần kinh) chỉ khi có chỉ định" + ref("ninmom") + ".</li>" +
      '</ul><p class="small muted">Ứng dụng không ghi liều. Hỏi bác sĩ hoặc dược sĩ trước khi dùng bất kỳ viên bổ sung nào.</p>';
    $("momHead").innerHTML = "<h2>Thực đơn 30 ngày của mẹ</h2>" +
      '<p class="small">Mỗi bữa có 2 lựa chọn A hoặc B. Bấm "Chọn" để lưu; các ngày sau tự đổi để tránh trùng. Bấm vào hình để xem nguyên liệu và cách làm.</p>' +
      dateStrip(p, selDayM, "data-mday") + '<h3 class="dayttl">' + DAY_NAMES[weekdayIndex(parseDate(d.date))] + ", " + fmtDate(d.date) + "</h3>";
    $("momDay").innerHTML = momDayHtml(selDayM);
    $("histMom").innerHTML = historyHtml("mom");
  }

  // ---------- Bảng công thức ----------
  var sheetCtx = null;
  function openRecipe(o, m, ctxLabel) {
    var r = recipe(o, m || 6);
    if (!r) return;
    $("sheetBody").innerHTML = '<div class="hero">' + r.svg + "</div>" +
      '<h2 id="sheetTitle">' + esc(r.title) + "</h2>" +
      (o.t === "mom" ? (r.tags ? '<p class="small muted">' + esc(r.tags.join(", ")) + "</p>" : "") : '<p class="small muted">' + esc(ctxLabel || "") + (r.iron ? (r.quick ? " · có bổ sung sắt" : " · giàu sắt") : "") + (r.quick ? " · nhanh" : "") + (r.nocook ? " · không cần nấu" : "") + "</p>") +
      (r.texture ? '<p class="small"><b>Độ đặc:</b> ' + esc(r.texture) + ref("moh") + "</p>" : "") +
      (r.nutr ? '<div class="nutrbox"><b>Ước tính mỗi bữa:</b> ' + fmtN(r.nutr) + ref("matvare") + '<br><span class="small muted">' + esc(r.nutrNote) + "</span></div>" :
        (r.nutrNote ? '<p class="small muted">' + esc(r.nutrNote) + "</p>" : "")) +
      "<h3>Nguyên liệu</h3><ul>" + r.ing.map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + "</ul>" +
      "<h3>Cách làm</h3><ol>" + r.steps.map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + "</ol>" +
      (r.notes.length ? '<div class="notebox">' + r.notes.map(function (x) { return "<p>" + esc(x) + "</p>"; }).join("") + "</div>" : "") +
      (o.t === "main" || o.t === "family" ? '<p class="muted small">Lượng theo Bảng 8, Hướng dẫn ăn bổ sung của Bộ Y tế' + ref("moh") + '; điều chỉnh theo sức ăn của bé. Hình minh họa được vẽ trong ứng dụng.</p>' :
        o.t === "finger" ? '<p class="muted small">Cách chuẩn bị món tự cầm theo hướng dẫn của AAP' + ref("aapblw") + ". Hình minh họa được vẽ trong ứng dụng.</p>" :
        o.t === "quick" ? '<p class="muted small">Nguồn:' + ref.apply(null, r.refKeys) + ". Hình minh họa được vẽ trong ứng dụng.</p>" :
        o.t === "feeder" ? '<p class="muted small">Nguồn:' + ref("theurich") + ". Hình minh họa được vẽ trong ứng dụng.</p>" : '<p class="muted small">Hình minh họa được vẽ trong ứng dụng.</p>');
    $("sheet").hidden = false;
    document.body.classList.add("noscroll");
    $("sheetBody").parentNode.scrollTop = 0;
  }
  function closeSheet() { $("sheet").hidden = true; document.body.classList.remove("noscroll"); }

  function pickOption(path, idx) {
    var g = getSlot(path);
    g.slot.c = g.slot.c === idx ? null : idx;
    if (g.who === "b") regenAfter(g.plan, g.di, buildBabyDay); else regenAfter(g.plan, g.di, buildMomDay);
    recordHistory(g.day.date);
    save();
    renderToday(); renderFood(); renderMom();
    toast(g.slot.c == null ? "Đã bỏ chọn." : "Đã chọn. Các ngày sau đã được cập nhật.");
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
    $("sourceList").innerHTML = SOURCES.map(function (s, i) {
      return '<li id="src-' + (i + 1) + '"><a href="' + s.url + '" target="_blank" rel="noopener">' + esc(s.name) + "</a></li>";
    }).join("");
  }

  function exportText() { return JSON.stringify({ app: "cham-be", version: 1, exportedAt: new Date().toISOString(), data: state }, null, 2); }

  function importData(obj) {
    var d = obj && obj.data ? obj.data : obj;
    if (!d || !d.profile || !Array.isArray(d.entries)) throw new Error("bad");
    var entries = d.entries.filter(function (e) { return e && parseDate(e.date); }).map(function (e) {
      return { id: String(e.id || Math.random().toString(36).slice(2)), date: String(e.date), w: parseNum(e.w), l: parseNum(e.l), note: String(e.note || "").slice(0, 80) };
    });
    function cleanPlan(pl, who) {
      try {
        if (!pl || !Array.isArray(pl.days) || !pl.days.length) return null;
        var okOpt = function (o) { return o && typeof o.id === "string" && recipe({ t: String(o.t), id: o.id, base: o.base }, 10) && true; };
        var okSlot = function (sl) { return sl && Array.isArray(sl.opts) && sl.opts.length === 2 && sl.opts.every(okOpt) && (sl.c == null || sl.c === 0 || sl.c === 1); };
        var good = pl.days.every(function (d) {
          if (!parseDate(d.date)) return false;
          if (who === "m") return Array.isArray(d.mom) && d.mom.every(okSlot);
          return Array.isArray(d.meals) && d.meals.every(function (ml) { return okSlot(ml.main) && okSlot(ml.side); }) && Array.isArray(d.snacks) && d.snacks.every(okSlot);
        });
        return good ? JSON.parse(JSON.stringify(pl)) : null;
      } catch (e) { return null; }
    }
    var plan = cleanPlan(d.plan, "b"), momPlan = cleanPlan(d.momPlan, "m");
    if (plan) plan.v = 2;
    var history = {};
    if (d.history && typeof d.history === "object") Object.keys(d.history).forEach(function (k) {
      var h = d.history[k];
      if (parseDate(k) && h) history[k] = { baby: (h.baby || []).map(String).slice(0, 20), mom: (h.mom || []).map(String).slice(0, 20) };
    });
    var sleep = {};
    if (d.sleep && typeof d.sleep === "object") Object.keys(d.sleep).forEach(function (k) {
      var r = d.sleep[k]; if (!parseDate(k) || !r || typeof r !== "object") return;
      var nap = r.nap == null || r.nap === "" ? null : parseNum(r.nap);
      var rec = { bed: hm(String(r.bed || "")) != null ? String(r.bed) : "", wake: hm(String(r.wake || "")) != null ? String(r.wake) : "", nap: nap != null && nap >= 0 && nap <= 12 ? nap : null };
      if (rec.bed || rec.wake || rec.nap != null) sleep[k] = rec;
    });
    state = { profile: { name: String(d.profile.name || "").slice(0, 40), dob: parseDate(d.profile.dob) ? String(d.profile.dob) : DEFAULT_DOB, country: d.profile.country === "vn" ? "vn" : "sg" }, entries: entries, plan: plan, momPlan: momPlan, history: history, sleep: sleep };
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

  function renderAll() { ensurePlan(); renderEmergency(); renderHeader(); renderToday(); renderFood(); renderMom(); renderWater(); renderGrowth(); renderMore(); fillRefs(); }
  function fillRefs() { document.querySelectorAll("[data-refs]").forEach(function (el) { el.innerHTML = ref.apply(null, el.getAttribute("data-refs").split(",")); }); }

  document.addEventListener("click", function (ev) {
    var t = ev.target.closest("[data-hview],[data-sedit],[data-sdel],#sCancel,[data-go],[data-stage],[data-del],[data-edit],[data-country],#btnClearGrowth,#gCancel,[data-fview],[data-libage],[data-libtype],[data-libbase],[data-open],[data-openlib],[data-pick],[data-bday],[data-mday],[data-ref],[data-done],[data-close],#btnNewPlan");
    if (!t) return;
    if (t.hasAttribute("data-close")) { closeSheet(); return; }
    if (t.hasAttribute("data-ref")) {
      ev.preventDefault(); closeSheet(); go("more");
      var li = $("src-" + t.getAttribute("data-ref"));
      if (li) { li.classList.add("hl"); setTimeout(function () { li.classList.remove("hl"); }, 2500); if (li.scrollIntoView) setTimeout(function () { li.scrollIntoView({ block: "center" }); }, 0); }
      return;
    }
    if (t.hasAttribute("data-edit")) { startEdit(t.getAttribute("data-edit")); return; }
    if (t.id === "gCancel") { endEdit(); updateHint(); return; }
    if (t.hasAttribute("data-country")) { state.profile.country = t.getAttribute("data-country"); save(); renderEmergency(); toast("Số cấp cứu trong ứng dụng: " + emNum() + "."); return; }
    if (t.id === "btnClearGrowth") {
      if (confirmTap("clearGrowth", "Chạm lần nữa để xóa hết " + state.entries.length + " lần đo. Không thể hoàn tác.")) {
        state.entries = []; endEdit(); save(); renderAll(); toast("Đã xóa hết các lần đo.");
      }
      return;
    }
    if (t.id === "btnNewPlan") {
      if (confirmTap("newplan", "Chạm lần nữa để lập thực đơn 30 ngày mới cho bé từ hôm nay (món đã chọn vẫn còn trong lịch sử).")) {
        state.plan = generatePlan(todayStr()); selDayB = null; save(); renderToday(); renderFood(); toast("Đã lập thực đơn mới.");
      }
      return;
    }
    if (t.hasAttribute("data-pick")) { var pk = t.getAttribute("data-pick"), cut = pk.lastIndexOf("|"); pickOption(pk.slice(0, cut), +pk.slice(cut + 1)); return; }
    if (t.hasAttribute("data-open")) {
      var op = t.getAttribute("data-open"), ci = op.lastIndexOf("|"), g = getSlot(op.slice(0, ci)), o = g.slot.opts[+op.slice(ci + 1)];
      var mm = g.who === "b" ? ageMonthsAt(g.day.date) : 0;
      openRecipe(o, mm, g.who === "b" ? "Lượng cho bé " + ageText(g.day.date) : "");
      return;
    }
    if (t.hasAttribute("data-openlib")) {
      var q = t.getAttribute("data-openlib").split("|");
      openRecipe({ t: q[0], id: q[1], base: q[2] }, +q[3], "Lượng cho bé " + PORTION[portionKey(+q[3])].label);
      return;
    }
    if (t.hasAttribute("data-bday")) { selDayB = +t.getAttribute("data-bday"); renderFood(); return; }
    if (t.hasAttribute("data-mday")) { selDayM = +t.getAttribute("data-mday"); renderMom(); return; }
    if (t.hasAttribute("data-done")) {
      var dq = t.getAttribute("data-done").split("|"), dd = state.plan.days[+dq[0]];
      if (dd && dd.meals[+dq[1]]) { dd.meals[+dq[1]].done = !dd.meals[+dq[1]].done; save(); renderToday(); renderFood(); }
      return;
    }
    if (t.hasAttribute("data-go")) {
      if (t.getAttribute("data-fv")) fview = t.getAttribute("data-fv");
      go(t.getAttribute("data-go"));
      if (t.getAttribute("data-anchor")) { var an = $(t.getAttribute("data-anchor")); if (an && an.scrollIntoView) setTimeout(function () { an.scrollIntoView({ block: "start" }); window.scrollBy(0, -70); }, 0); }
      if (t.getAttribute("data-go") === "food") renderFood();
      return;
    }
    if (t.hasAttribute("data-hview")) { histView = t.getAttribute("data-hview"); renderFood(); return; }
    if (t.hasAttribute("data-sedit")) {
      var sd = t.getAttribute("data-sedit"), rec = (state.sleep || {})[sd]; if (!rec) return;
      $("sDate").value = sd; $("sBed").value = rec.bed || ""; $("sWake").value = rec.wake || ""; $("sNap").value = rec.nap != null ? rec.nap : "";
      $("sCancel").hidden = false; go("today"); var f = $("sleepForm"); if (f.scrollIntoView) f.scrollIntoView({ block: "start" }); return;
    }
    if (t.id === "sCancel") { $("sleepForm").reset(); $("sDate").value = defaultSleepDate(); t.hidden = true; return; }
    if (t.hasAttribute("data-sdel")) {
      var dd = t.getAttribute("data-sdel");
      if (!confirmTap("sdel:" + dd, "Bấm lần nữa để xóa giấc ngủ này")) return;
      delete state.sleep[dd]; save(); renderToday(); renderFood(); toast("Đã xóa giấc ngủ."); return;
    }
    if (t.hasAttribute("data-fview")) { fview = t.getAttribute("data-fview"); renderFood(); return; }
    if (t.hasAttribute("data-libage")) { libAge = t.getAttribute("data-libage"); renderFood(); return; }
    if (t.hasAttribute("data-libtype")) { libType = t.getAttribute("data-libtype"); renderFood(); return; }
    if (t.hasAttribute("data-libbase")) { libBase = t.getAttribute("data-libbase"); renderFood(); return; }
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
  $("sleepForm").addEventListener("submit", function (ev) {
    ev.preventDefault();
    var date = $("sDate").value, bed = $("sBed").value, wake = $("sWake").value, napRaw = $("sNap").value.trim();
    if (!parseDate(date)) { toast("Chọn ngày."); return; }
    if (date > todayStr()) { toast("Ngày không được sau hôm nay."); return; }
    if (date < addDays(todayStr(), -92)) { toast("Ứng dụng chỉ lưu giấc ngủ trong 3 tháng gần nhất."); return; }
    if (hm(bed) == null && hm(wake) == null && napRaw === "") { toast("Nhập giờ ngủ, giờ dậy hoặc giờ ngủ ngày."); return; }
    var nap = napRaw === "" ? null : parseNum(napRaw);
    if (napRaw !== "" && (nap == null || nap < 0 || nap > 12)) { toast("Giờ ngủ ngày cần trong khoảng 0–12 giờ."); return; }
    state.sleep[date] = { bed: hm(bed) != null ? bed : "", wake: hm(wake) != null ? wake : "", nap: nap };
    pruneOld(); save();
    $("sleepForm").reset(); $("sDate").value = defaultSleepDate(); $("sCancel").hidden = true;
    renderToday(); renderFood();
    var c = sleepCalc(state.sleep[date], ageMonthsAt(date) || 0);
    toast(c.bedC && c.bedC.cls === "out" ? "Đã lưu. Bé đi ngủ quá muộn so với gợi ý." : c.bedC && c.bedC.cls === "mid" ? "Đã lưu. Bé đi ngủ hơi muộn." : "Đã lưu giấc ngủ.");
  });

  $("profileForm").addEventListener("submit", function (ev) {
    ev.preventDefault();
    if (!parseDate($("pDob").value)) { toast("Chọn ngày sinh."); return; }
    state.profile.name = $("pName").value.trim().slice(0, 40);
    var dobChanged = state.profile.dob !== $("pDob").value;
    state.profile.dob = $("pDob").value;
    if (dobChanged) { state.plan = generatePlan(todayStr()); selDayB = null; }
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
    state = { profile: { name: "", dob: DEFAULT_DOB, country: state.profile.country }, entries: [], plan: null, momPlan: null, history: {}, sleep: {} };
    save(); selStage = null; libAge = null; renderAll(); toast("Đã xóa toàn bộ dữ liệu.");
  });

  // ---------- Khởi động ----------
  $("gDate").value = todayStr();
  renderAll();
  var start = (location.hash || "").replace("#", "");
  if (["today", "food", "mom", "health", "growth", "more"].indexOf(start) >= 0) { go(start); }

  if ("serviceWorker" in navigator && location.protocol === "https:") {
    navigator.serviceWorker.register("sw.js").catch(function () {});
  }
})();
