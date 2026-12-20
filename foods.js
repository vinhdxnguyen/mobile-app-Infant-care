// Món ăn dặm: kết hợp bột/cháo truyền thống Việt Nam (đút thìa) và thức ăn cầm tay để bé tự ăn (baby-led weaning).
// Lượng nguyên liệu mỗi bữa theo Bảng 8, Hướng dẫn ăn bổ sung cho trẻ 6–23 tháng (Bộ Y tế / Viện Dinh dưỡng).

// Lượng tham khảo cho 1 bữa theo nhóm tuổi
const PORTION = {
  "6":    { label: "6 tháng",      vol: "khoảng 100 ml (bắt đầu 2–3 thìa con, tăng dần)", grain: "10 g", veg: "5 g", meat: "7–10 g", egg: "1 lòng đỏ", tofu: "30 g", oil: "2–3 ml (khoảng ½ thìa cà phê)" },
  "78":   { label: "7–8 tháng",    vol: "100–120 ml (khoảng ½ bát con)", grain: "10–15 g", veg: "10 g", meat: "10–15 g", egg: "1 lòng đỏ", tofu: "30 g", oil: "2–3 ml (khoảng ½ thìa cà phê)" },
  "911":  { label: "9–11 tháng",   vol: "150–170 ml (½–¾ bát con)", grain: "15–20 g", veg: "10–15 g", meat: "15–20 g", egg: "1 lòng đỏ", tofu: "30 g", oil: "2–4 ml (½–1 thìa cà phê)" },
  "1218": { label: "12–18 tháng",  vol: "170–200 ml (¾–1 bát con)", grain: "20–25 g", veg: "20–25 g", meat: "20–25 g", egg: "1 quả", tofu: "khoảng 50 g", oil: "3–5 ml (khoảng 1 thìa cà phê)" },
  "1923": { label: "19–24 tháng",  vol: "180–220 ml (khoảng 1 bát con)", grain: "25–30 g", veg: "20–30 g", meat: "20–25 g", egg: "1 quả", tofu: "khoảng 50 g", oil: "3–5 ml (khoảng 1 thìa cà phê)" }
};

function portionKey(m) {
  if (m < 7) return "6";
  if (m < 9) return "78";
  if (m < 12) return "911";
  if (m < 19) return "1218";
  return "1923";
}

// Số bữa theo tuổi (Bộ Y tế): 6 tháng 1 bữa; 7–8 tháng 2 bữa; 9–11 tháng 3 bữa (+1 bữa phụ nếu cần); 12–23 tháng 3 bữa + 2 bữa phụ.
function mealPlanFor(m) {
  if (m < 6) return { meals: 0, snacks: 0, times: [], snackTimes: [] };
  if (m < 7) return { meals: 1, snacks: 0, times: ["khoảng 10h"], snackTimes: [] };
  if (m < 9) return { meals: 2, snacks: 0, times: ["khoảng 10h", "khoảng 16h"], snackTimes: [] };
  if (m < 12) return { meals: 3, snacks: 1, times: ["khoảng 7h30", "khoảng 11h", "khoảng 17h"], snackTimes: ["khoảng 15h (nếu bé đói)"] };
  return { meals: 3, snacks: 2, times: ["khoảng 7h30", "khoảng 11h30", "khoảng 17h30"], snackTimes: ["khoảng 9h30", "khoảng 15h"] };
}

// Đạm (thịt, cá, trứng, đậu)
const PROTEINS = {
  bo:   { name: "thịt bò", color: "#8c3b2e", iron: true,  kind: "meat", prep: "Thịt bò nạc rửa sạch, bỏ gân, băm hoặc xay thật nhuyễn." },
  ga:   { name: "thịt gà", color: "#e3b98f", iron: false, kind: "meat", prep: "Thịt gà (ức hoặc đùi) bỏ da, bỏ xương, băm hoặc xay thật nhuyễn." },
  heo:  { name: "thịt heo nạc", color: "#d4907c", iron: false, kind: "meat", prep: "Thịt heo nạc rửa sạch, băm hoặc xay thật nhuyễn." },
  gan:  { name: "gan gà", color: "#6b2d2a", iron: true, kind: "meat", weekly: true, prep: "Gan gà rửa sạch, ngâm nước muối loãng rồi rửa lại, bỏ màng và gân, băm hoặc xay thật nhuyễn." },
  cahoi:{ name: "cá hồi", color: "#f08a5d", iron: false, kind: "meat", allergen: "cá", prep: "Cá hồi tươi (không ướp muối) hấp chín, gỡ thật kỹ hết xương và da, dằm nhuyễn." },
  caloc:{ name: "cá lóc", color: "#efe4d2", iron: false, kind: "meat", allergen: "cá", prep: "Cá lóc tươi hấp hoặc luộc chín, gỡ thật kỹ hết xương, dằm nhuyễn." },
  cadh: { name: "cá diêu hồng", color: "#f1dcc8", iron: false, kind: "meat", allergen: "cá", prep: "Cá diêu hồng tươi hấp chín, gỡ thật kỹ hết xương, dằm nhuyễn." },
  tom:  { name: "tôm", color: "#f4a07a", iron: false, kind: "meat", allergen: "tôm (hải sản có vỏ)", prep: "Tôm tươi bóc vỏ, bỏ chỉ đen, băm hoặc xay thật nhuyễn. Nấu chín kỹ." },
  trung:{ name: "trứng", color: "#f5c518", iron: true, kind: "egg", allergen: "trứng", prep: "" },
  dauphu:{ name: "đậu phụ", color: "#f3ead8", iron: true, kind: "tofu", allergen: "đậu nành", prep: "Đậu phụ non nghiền nhuyễn (với bé lớn hơn thì cắt hạt lựu nhỏ)." }
};

// Rau củ
const VEGS = {
  bido:  { name: "bí đỏ", color: "#f39c34", prep: "Bí đỏ gọt vỏ, bỏ hạt, hấp chín mềm." },
  carot: { name: "cà rốt", color: "#f07f2a", prep: "Cà rốt gọt vỏ, hấp hoặc luộc thật mềm." },
  ngot:  { name: "rau ngót", color: "#4f8a3c", prep: "Rau ngót tuốt lá, rửa sạch, luộc chín." },
  boxoi: { name: "cải bó xôi", color: "#3f7d34", prep: "Cải bó xôi (rau chân vịt) lấy lá non, rửa sạch, luộc chín." },
  bongcai:{ name: "bông cải xanh", color: "#5c9a3a", prep: "Bông cải xanh lấy phần bông, rửa sạch, hấp chín mềm." },
  bixanh:{ name: "bí xanh", color: "#a8cf6f", prep: "Bí xanh gọt vỏ, bỏ ruột, hấp chín mềm." },
  den:   { name: "rau dền", color: "#9b2f5a", prep: "Rau dền lấy lá non, rửa sạch, luộc chín." },
  mongtoi:{ name: "mồng tơi", color: "#3d7a3a", prep: "Mồng tơi lấy lá non, rửa sạch, luộc chín." },
  klang: { name: "khoai lang", color: "#e98b3a", prep: "Khoai lang gọt vỏ, hấp chín mềm." },
  ktay:  { name: "khoai tây", color: "#e6cf86", prep: "Khoai tây gọt vỏ, bỏ mắt, hấp chín mềm." },
  susu:  { name: "su su", color: "#b5d77a", prep: "Su su gọt vỏ, bỏ hạt, hấp chín mềm." }
};

// Món đút thìa: bột (6–8 tháng) / cháo (9–11 tháng) / cháo hoặc cơm nát (12–24 tháng)
// p: đạm, v: rau, x: thêm chất béo dễ dị ứng (lạc, vừng)
const MAINS = [
  { id: "bo-bido", p: "bo", v: "bido" },
  { id: "ga-carot", p: "ga", v: "carot" },
  { id: "trung-ngot", p: "trung", v: "ngot" },
  { id: "cahoi-bixanh", p: "cahoi", v: "bixanh" },
  { id: "heo-boxoi", p: "heo", v: "boxoi" },
  { id: "dauphu-bido", p: "dauphu", v: "bido" },
  { id: "bo-bongcai", p: "bo", v: "bongcai" },
  { id: "caloc-den", p: "caloc", v: "den" },
  { id: "gan-carot", p: "gan", v: "carot" },
  { id: "ga-bido-lac", p: "ga", v: "bido", x: "lac" },
  { id: "tom-bido", p: "tom", v: "bido" },
  { id: "heo-mongtoi", p: "heo", v: "mongtoi" },
  { id: "bo-klang", p: "bo", v: "klang" },
  { id: "trung-bido", p: "trung", v: "bido" },
  { id: "cadh-susu", p: "cadh", v: "susu" },
  { id: "dauphu-ngot-vung", p: "dauphu", v: "ngot", x: "vung" },
  { id: "bo-ktay", p: "bo", v: "ktay" },
  { id: "ga-den", p: "ga", v: "den" },
  { id: "heo-carot", p: "heo", v: "carot" },
  { id: "cahoi-bido", p: "cahoi", v: "bido" }
];

const EXTRAS = {
  lac:  { name: "lạc (đậu phộng)", allergen: "lạc (đậu phộng)", amount: "khoảng ½ thìa cà phê bơ lạc mịn hoặc lạc rang giã thật mịn như bột", note: "Không bao giờ cho bé ăn hạt lạc nguyên hoặc giã thô." },
  vung: { name: "vừng (mè)", allergen: "vừng (mè)", amount: "khoảng ½ thìa cà phê vừng rang giã thật mịn", note: "Giã thật mịn, không để hạt nguyên." }
};

// Món tự cầm (baby-led weaning)
const FINGERS = [
  { id: "klang-que", name: "Khoai lang hấp cắt que", color: "#e98b3a", shape: "que", prep: "Khoai lang gọt vỏ, cắt que, hấp 10–15 phút đến khi thật mềm." },
  { id: "carot-que", name: "Cà rốt hấp mềm cắt que", color: "#f07f2a", shape: "que", prep: "Cà rốt gọt vỏ, cắt que, hấp hoặc luộc đến khi thật mềm (cà rốt sống rất dễ gây hóc)." },
  { id: "bongcai-cuong", name: "Bông cải xanh hấp (cầm phần cuống)", color: "#5c9a3a", shape: "bong", prep: "Cắt bông cải thành nhánh còn cuống dài để bé cầm, hấp đến khi mềm." },
  { id: "chuoi-que", nocook: true, name: "Chuối chín cắt que", color: "#f6d860", shape: "que", prep: "Chuối chín bóc vỏ, cắt đôi theo chiều dọc rồi cắt que. Có thể để lại một đoạn vỏ ở đầu để bé cầm đỡ trơn." },
  { id: "bo-que", nocook: true, name: "Quả bơ chín cắt que", color: "#9fc35a", shape: "que", prep: "Bơ thật chín, bỏ hạt và vỏ, cắt que dày." },
  { id: "bido-que", name: "Bí đỏ hấp cắt que", color: "#f39c34", shape: "que", prep: "Bí đỏ gọt vỏ, bỏ hạt, cắt que dày, hấp đến khi thật mềm." },
  { id: "ktay-que", name: "Khoai tây hấp cắt que", color: "#e6cf86", shape: "que", prep: "Khoai tây gọt vỏ, cắt que, hấp đến khi thật mềm." },
  { id: "tao-hap", name: "Táo hấp mềm cắt que", color: "#f2e3a8", shape: "que", prep: "Táo gọt vỏ, bỏ lõi và hạt, cắt que dày, hấp đến khi thật mềm. Không cho ăn táo sống cứng." },
  { id: "dudu-que", nocook: true, name: "Đu đủ chín cắt que", color: "#f6914a", shape: "que", prep: "Đu đủ chín mềm, bỏ hạt và vỏ, cắt que dày." },
  { id: "xoai-que", nocook: true, name: "Xoài chín cắt que", color: "#f8c33c", shape: "que", prep: "Xoài chín mềm, gọt vỏ, cắt que dày từ phần thịt quanh hạt." },
  { id: "ga-xe", name: "Thịt gà luộc xé sợi to", color: "#e3b98f", shape: "soi", prep: "Thịt gà (đùi bỏ da) luộc chín kỹ, xé thành sợi to theo thớ, mềm, không còn xương sụn.", iron: false },
  { id: "bo-ham-xe", name: "Thịt bò hầm mềm xé sợi", color: "#8c3b2e", shape: "soi", prep: "Thịt bò hầm thật lâu đến khi mềm nhừ, xé sợi to theo thớ.", iron: true },
  { id: "ca-hap-mieng", name: "Cá hấp gỡ xương thành miếng", color: "#f08a5d", shape: "mieng", prep: "Cá hồi tươi hấp chín, gỡ thật kỹ xương và da, tách thành miếng to mềm.", allergen: "cá" },
  { id: "dauphu-que", name: "Đậu phụ hấp cắt que", color: "#f3ead8", shape: "que", prep: "Đậu phụ loại vừa (không quá non), cắt que, hấp 5 phút.", allergen: "đậu nành", iron: true },
  { id: "susu-que", name: "Su su hấp mềm cắt que", color: "#b5d77a", shape: "que", prep: "Su su gọt vỏ, bỏ hạt, cắt que, hấp đến khi thật mềm." },
  { id: "trung-cuon", name: "Trứng tráng cuộn cắt que", color: "#f5c518", shape: "que", minAge: 12, prep: "Đánh tan 1 quả trứng, tráng mỏng với ít dầu đến khi chín kỹ, cuộn lại, cắt que.", allergen: "trứng", iron: true }
];

// Bữa phụ (từ 9 tháng)
const SNACKS = [
  { id: "suachua", name: "Sữa chua không đường", color: "#f7f3ea", shape: "chen", allergen: "sữa", prep: "Sữa chua không đường (đã tiệt trùng), có thể trộn ít trái cây chín nghiền." },
  { id: "chuoi", name: "Chuối chín", color: "#f6d860", shape: "mieng", prep: "Chuối chín cắt miếng vừa nhón." },
  { id: "dudu", name: "Đu đủ chín", color: "#f6914a", shape: "mieng", prep: "Đu đủ chín cắt miếng nhỏ mềm." },
  { id: "thanhlong", name: "Thanh long", color: "#f2f2f2", shape: "mieng", prep: "Thanh long ruột trắng cắt miếng nhỏ." },
  { id: "dauhau", name: "Dưa hấu bỏ hạt", color: "#ef5b5b", shape: "mieng", prep: "Dưa hấu bỏ hết hạt, cắt miếng nhỏ." },
  { id: "klang-hap", name: "Khoai lang hấp", color: "#e98b3a", shape: "mieng", prep: "Khoai lang hấp mềm cắt miếng." },
  { id: "le", name: "Lê chín mềm", color: "#e8e3a0", shape: "mieng", prep: "Lê chín mềm gọt vỏ, bỏ lõi, cắt miếng nhỏ (lê còn cứng thì hấp)." },
  { id: "bo-nghien", name: "Bơ chín dằm", color: "#9fc35a", shape: "chen", prep: "Bơ chín dằm nhuyễn hoặc cắt miếng." }
];

// Món gia đình cho bé 12–24 tháng
const FAMILY = [
  { id: "f-ca-kho", name: "Cơm nát, cá lóc kho nhạt, canh bí đỏ", color: "#f39c34", top: ["#efe4d2", "#f39c34"], allergen: "cá", iron: false,
    ing: (P) => ["Cơm nát nấu từ " + P.grain + " gạo", "Cá lóc " + P.meat + " (bỏ hết xương)", "Bí đỏ " + P.veg, "Dầu ăn " + P.oil],
    steps: ["Nấu cơm mềm hơn của người lớn (nhiều nước hơn).", "Cá lóc rửa sạch, kho với ít nước, hành và rất ít nước mắm; lấy phần của bé ra trước khi nêm cho cả nhà. Gỡ thật kỹ xương.", "Bí đỏ cắt miếng nhỏ nấu canh, nêm nhạt.", "Dằm cá và bí nhỏ, trộn với cơm và chút nước canh cho mềm."] },
  { id: "f-rau-ngot", name: "Cơm nát, canh rau ngót thịt băm, trứng hấp", color: "#4f8a3c", top: ["#d4907c", "#f5c518", "#4f8a3c"], allergen: "trứng", iron: true,
    ing: (P) => ["Cơm nát nấu từ " + P.grain + " gạo", "Thịt heo nạc băm " + P.meat, "Rau ngót " + P.veg, "Trứng: " + P.egg, "Dầu ăn " + P.oil],
    steps: ["Nấu cơm mềm.", "Phi thơm thịt băm với ít dầu, cho nước, sôi thì cho rau ngót thái nhỏ, nấu chín, nêm nhạt.", "Đánh tan trứng với chút nước, hấp 10 phút đến khi chín kỹ.", "Cho bé ăn cơm với canh và trứng hấp cắt nhỏ."] },
  { id: "f-ga-bongcai", name: "Cơm nát, gà xào bông cải thái nhỏ", color: "#5c9a3a", top: ["#e3b98f", "#5c9a3a"], iron: false,
    ing: (P) => ["Cơm nát nấu từ " + P.grain + " gạo", "Thịt gà " + P.meat, "Bông cải xanh " + P.veg, "Dầu ăn " + P.oil],
    steps: ["Nấu cơm mềm.", "Thịt gà thái nhỏ, bông cải hấp mềm rồi thái nhỏ.", "Xào gà với ít dầu đến khi chín kỹ, cho bông cải và chút nước, đảo đều, nêm rất nhạt.", "Trộn với cơm; bông cải có thể để bé tự cầm."] },
  { id: "f-dauphu-ca", name: "Cơm nát, đậu phụ sốt cà chua, canh cải", color: "#e2553a", top: ["#f3ead8", "#e2553a", "#3f7d34"], allergen: "đậu nành", iron: true,
    ing: (P) => ["Cơm nát nấu từ " + P.grain + " gạo", "Đậu phụ " + P.tofu, "Cà chua chín (bỏ vỏ, bỏ hạt) 1 quả nhỏ", "Rau cải " + P.veg, "Dầu ăn " + P.oil],
    steps: ["Nấu cơm mềm.", "Cà chua trần nước sôi, bóc vỏ, bỏ hạt, băm nhỏ.", "Xào cà chua với ít dầu đến khi nhừ, cho đậu phụ cắt hạt lựu nhỏ, om 5 phút.", "Nấu canh cải thái nhỏ, nêm nhạt. Cho bé ăn cùng cơm."] },
  { id: "f-bun-ga", name: "Bún mềm thịt gà, nước dùng nhạt", color: "#efe9dc", top: ["#e3b98f", "#4f8a3c"], iron: false,
    ing: (P) => ["Bún tươi khoảng ½ bát con (cắt ngắn)", "Thịt gà " + P.meat, "Rau xanh (cải, mồng tơi) " + P.veg],
    steps: ["Luộc gà chín kỹ, xé nhỏ; lấy nước luộc làm nước dùng (không nêm cho phần của bé, hoặc rất nhạt).", "Trần bún qua nước sôi, cắt ngắn khoảng 2–3 cm.", "Cho bún, gà, rau thái nhỏ vào nước dùng, nấu sôi lại."] },
  { id: "f-tom-rim", name: "Cơm nát, tôm rim nhạt, canh mồng tơi", color: "#f4a07a", top: ["#f4a07a", "#3d7a3a"], allergen: "tôm (hải sản có vỏ)", iron: false,
    ing: (P) => ["Cơm nát nấu từ " + P.grain + " gạo", "Tôm bóc vỏ " + P.meat, "Mồng tơi " + P.veg, "Dầu ăn " + P.oil],
    steps: ["Nấu cơm mềm.", "Tôm bóc vỏ, bỏ chỉ, thái nhỏ, rim với ít dầu và nước đến khi chín kỹ, nêm rất nhạt.", "Nấu canh mồng tơi thái nhỏ.", "Cho bé ăn cơm với tôm và canh."] },
  { id: "f-trung-thit", name: "Cơm nát, trứng hấp thịt băm, canh bí xanh", color: "#f5c518", top: ["#f5c518", "#d4907c", "#a8cf6f"], allergen: "trứng", iron: true,
    ing: (P) => ["Cơm nát nấu từ " + P.grain + " gạo", "Trứng: " + P.egg, "Thịt heo nạc băm " + P.meat, "Bí xanh " + P.veg],
    steps: ["Nấu cơm mềm.", "Trộn trứng đánh tan với thịt băm và chút nước, hấp 15 phút đến khi chín kỹ.", "Nấu canh bí xanh thái nhỏ, nêm nhạt.", "Cắt trứng hấp thành miếng nhỏ cho bé."] },
  { id: "f-nui-bo", name: "Nui mềm thịt bò sốt cà chua", color: "#d9543b", top: ["#8c3b2e", "#e2553a"], allergen: "lúa mì", iron: true,
    ing: (P) => ["Nui nhỏ khoảng " + P.grain + " (khô)", "Thịt bò băm " + P.meat, "Cà chua chín bỏ vỏ, bỏ hạt 1 quả nhỏ", "Cà rốt băm " + P.veg, "Dầu ăn " + P.oil],
    steps: ["Luộc nui thật mềm.", "Xào thịt bò băm với ít dầu đến khi chín kỹ, cho cà chua và cà rốt băm, thêm nước, om nhừ.", "Trộn nui với sốt, nêm rất nhạt."] },
  { id: "f-gan", name: "Cháo gan gà rau ngót", color: "#6b2d2a", top: ["#6b2d2a", "#4f8a3c"], iron: true, weekly: true,
    ing: (P) => ["Gạo " + P.grain, "Gan gà " + P.meat, "Rau ngót " + P.veg, "Dầu ăn " + P.oil],
    steps: ["Nấu cháo từ gạo đến khi nhừ.", "Gan gà rửa sạch, bỏ gân, băm nhỏ, cho vào cháo nấu thêm 5–7 phút đến khi chín kỹ.", "Cho rau ngót thái nhỏ, sôi lại, tắt bếp, thêm dầu."] },
  { id: "f-ca-hoi", name: "Cơm nát, cá hồi áp chảo, canh cà rốt", color: "#f08a5d", top: ["#f08a5d", "#f07f2a"], allergen: "cá", iron: false,
    ing: (P) => ["Cơm nát nấu từ " + P.grain + " gạo", "Cá hồi " + P.meat, "Cà rốt " + P.veg, "Dầu ăn " + P.oil],
    steps: ["Nấu cơm mềm.", "Cá hồi áp chảo với ít dầu đến khi chín kỹ, gỡ thật kỹ xương, tách miếng nhỏ.", "Nấu canh cà rốt thái nhỏ, nêm nhạt."] }
];

// Ghi chú dị ứng
const ALLERGEN_NOTE = {
  "trứng": "Lần đầu: cho lượng nhỏ, theo dõi 2–3 ngày. Hướng dẫn của Bộ Y tế dùng lòng đỏ cho trẻ dưới 12 tháng; AAP khuyên cho thử trứng nấu chín kỹ sớm để giảm nguy cơ dị ứng. Hỏi bác sĩ nếu bé bị chàm nặng.",
  "default": "Nếu đây là lần đầu bé ăn món này: cho lượng nhỏ, không thử thêm món mới khác trong 2–3 ngày, theo dõi mẩn đỏ, nôn, tiêu chảy. Sưng môi, mặt hoặc khó thở: gọi {EM} ngay."
};

// Hàm lượng dinh dưỡng trên 100 g phần ăn được (Matvaretabellen, Cơ quan An toàn Thực phẩm Na Uy – Mattilsynet).
// [năng lượng kcal, đạm g, sắt mg]
const NUTR = {
  rice:   { kcal: 357, prot: 6.4,  fe: 0.2, name: "gạo trắng (chưa nấu)" },
  beef:   { kcal: 131, prot: 22,   fe: 2.1, name: "thịt bò sống" },
  chicken:{ kcal: 111, prot: 23,   fe: 0.4, name: "phi lê gà bỏ da sống" },
  pork:   { kcal: 112, prot: 23.1, fe: 0.8, name: "thịt thăn heo sống" },
  liver:  { kcal: 133, prot: 19.1, fe: 9.2, name: "gan gà sống" },
  salmon: { kcal: 223, prot: 19.9, fe: 0.3, name: "cá hồi nuôi sống" },
  catfish:{ kcal: 97,  prot: 18.6, fe: 0.2, name: "cá da trơn sống (dùng ước tính cho cá thịt trắng)" },
  shrimp: { kcal: 102, prot: 21,   fe: 0.2, name: "tôm sống" },
  yolk:   { kcal: 321, prot: 16,   fe: 5.3, name: "lòng đỏ trứng sống", unit: 18 },
  egg:    { kcal: 149, prot: 13,   fe: 2,   name: "trứng gà sống", unit: 55 },
  tofu:   { kcal: 133, prot: 13.4, fe: 2.4, name: "đậu phụ" },
  oil:    { kcal: 892, prot: 0.2,  fe: 0,   name: "dầu ăn", density: 0.9 }
};
// Đạm trong món → khóa NUTR
const PROTEIN_NUTR = { bo: "beef", ga: "chicken", heo: "pork", gan: "liver", cahoi: "salmon", caloc: "catfish", cadh: "catfish", tom: "shrimp", trung: "egg", dauphu: "tofu" };
// Món cơm gia đình: thành phần dùng để ước tính (null = chưa có số liệu)
const FAMILY_NUTR = {
  "f-ca-kho": ["catfish"], "f-rau-ngot": ["pork", "egg"], "f-ga-bongcai": ["chicken"], "f-dauphu-ca": ["tofu"],
  "f-bun-ga": null, "f-tom-rim": ["shrimp"], "f-trung-thit": ["egg", "pork"], "f-nui-bo": null, "f-gan": ["liver"], "f-ca-hoi": ["salmon"]
};
// Nhu cầu mỗi ngày của bé
const BABY_NEEDS = [
  { from: 6, to: 9, kcal: 200, fe: 11 },
  { from: 9, to: 12, kcal: 300, fe: 11 },
  { from: 12, to: 25, kcal: 550, fe: 7 }
];

// Độ đặc của bột / cháo theo tuổi (Bộ Y tế)
const TEXTURE = {
  bot6: "Bột loãng vừa, mịn: nghiêng thìa không chảy thành dòng.",
  chao6: "Cháo nấu thật nhừ rồi rây hoặc xay nhuyễn, mịn như bột.",
  bot78: "Bột đặc dần.",
  chao78: "Cháo nhừ nghiền, để lợn cợn dần (tăng độ thô).",
  chao911: "Cháo đặc, hạt to dần đến cơm nát; thịt, rau băm nhỏ 2–3 mm.",
  chao12: "Cháo hạt hoặc cơm nát; thịt thái nhỏ."
};

// Túi nhai (núm ăn dặm)
const FEEDER = { id: "tui-nhai", name: "Trái cây chín mềm trong túi nhai (núm ăn dặm)", color: "#f6d860", shape: "tui", maxAge: 9,
  prep: "Cho miếng chuối hoặc xoài chín mềm vào túi nhai sạch, đóng chặt. Rửa và tiệt trùng túi theo hướng dẫn của nhà sản xuất sau mỗi lần dùng; bỏ túi khi lưới hoặc núm bị rách." };

// Thực đơn mẹ cho con bú
const MOM = {
  sang: [
    { id: "m-pho-bo", name: "Phở bò (nhiều rau thơm)", color: "#e9d8b4", top: ["#8c3b2e", "#4f8a3c"], tags: ["đạm", "sắt"], ing: ["Bánh phở", "Thịt bò chín hoặc tái chín kỹ", "Hành, rau thơm, giá"], steps: ["Trụng bánh phở, xếp thịt bò.", "Chan nước dùng nóng, thêm rau.", "Ăn ít mặn; hạn chế ớt nếu bé phản ứng."] },
    { id: "m-chao-ca", name: "Cháo cá hồi rau cải", color: "#efe6d2", top: ["#f08a5d", "#4f8a3c"], tags: ["đạm", "DHA (cá béo)"], ing: ["Gạo", "Cá hồi", "Rau cải", "Hành, gừng"], steps: ["Nấu cháo nhừ.", "Cho cá hồi đã gỡ xương vào, đun chín.", "Thêm rau cải thái nhỏ, nêm vừa."] },
    { id: "m-xoi-trung", name: "Xôi đậu xanh và trứng luộc", color: "#f3e6b0", top: ["#f5c518", "#a8cf6f"], tags: ["đạm", "năng lượng"], ing: ["Gạo nếp", "Đậu xanh", "Trứng gà"], steps: ["Ngâm gạo nếp và đậu xanh, đồ chín.", "Luộc trứng chín kỹ (10 phút)."] },
    { id: "m-banhmi-sua", name: "Bánh mì trứng ốp, cà chua, một ly sữa", color: "#e7c48a", top: ["#f5c518", "#e2553a"], tags: ["đạm", "canxi"], ing: ["Bánh mì", "Trứng", "Cà chua, dưa leo", "Sữa tươi tiệt trùng hoặc sữa đậu nành"], steps: ["Ốp trứng chín kỹ, kẹp bánh mì với rau.", "Uống kèm 1 ly sữa."] },
    { id: "m-bun-ca", name: "Bún cá rô phi, rau cải", color: "#efe9dc", top: ["#f1dcc8", "#4f8a3c", "#e2553a"], tags: ["đạm", "cá ít thủy ngân"], ing: ["Bún", "Cá rô phi (diêu hồng)", "Cà chua, rau cải"], steps: ["Chiên hoặc hấp cá, gỡ xương.", "Nấu nước dùng với cà chua, cho bún, cá, rau."] },
    { id: "m-yenmach", name: "Yến mạch nấu sữa, chuối, hạt", color: "#efe1c4", top: ["#f6d860", "#a0703f"], tags: ["canxi", "chất xơ"], ing: ["Yến mạch", "Sữa", "Chuối", "Hạnh nhân hoặc óc chó"], steps: ["Nấu yến mạch với sữa 3–5 phút.", "Thêm chuối thái lát và hạt."] },
    { id: "m-mien-ga", name: "Miến gà", color: "#efe6d2", top: ["#e3b98f", "#4f8a3c"], tags: ["đạm"], ing: ["Miến dong", "Thịt gà", "Nấm, hành, rau răm"], steps: ["Luộc gà, xé sợi; lấy nước luộc làm nước dùng.", "Trụng miến, cho gà, nấm, chan nước dùng."] },
    { id: "m-banh-cuon", name: "Bánh cuốn, chả, một ly sữa đậu nành", color: "#f3efe6", top: ["#d4907c", "#4f8a3c"], tags: ["năng lượng", "canxi (nếu sữa có bổ sung)"], ing: ["Bánh cuốn nhân thịt", "Chả lụa", "Rau thơm", "Sữa đậu nành"], steps: ["Ăn kèm rau thơm, nước chấm ít mặn.", "Uống kèm sữa đậu nành."] }
  ],
  chinh: [
    { id: "m-ca-hoi-kho", name: "Cơm, cá hồi kho, canh rau ngót, rau luộc", color: "#f08a5d", top: ["#f08a5d", "#4f8a3c"], tags: ["đạm", "DHA (cá béo)"], ing: ["Cơm", "Cá hồi", "Rau ngót, thịt băm", "Rau luộc"], steps: ["Kho cá hồi với nước mắm, hành, tiêu, ít đường.", "Nấu canh rau ngót thịt băm.", "Luộc thêm một đĩa rau."] },
    { id: "m-bo-bongcai", name: "Cơm, bò xào bông cải, canh bí đỏ", color: "#5c9a3a", top: ["#8c3b2e", "#5c9a3a", "#f39c34"], tags: ["đạm", "sắt"], ing: ["Cơm", "Thịt bò", "Bông cải xanh", "Bí đỏ"], steps: ["Xào bò nhanh tay, để riêng; xào bông cải rồi trộn lại.", "Nấu canh bí đỏ."] },
    { id: "m-ga-mongtoi", name: "Cơm, gà luộc, canh mồng tơi, đậu bắp luộc", color: "#3d7a3a", top: ["#e3b98f", "#3d7a3a"], tags: ["đạm"], ing: ["Cơm", "Thịt gà", "Mồng tơi", "Đậu bắp"], steps: ["Luộc gà chín kỹ, chặt miếng.", "Nấu canh mồng tơi với tôm khô hoặc thịt băm.", "Luộc đậu bắp."] },
    { id: "m-dauphu-trung", name: "Cơm, đậu phụ sốt cà, trứng chiên, canh cải", color: "#e2553a", top: ["#f3ead8", "#e2553a", "#f5c518"], tags: ["đạm", "canxi"], ing: ["Cơm", "Đậu phụ", "Cà chua", "Trứng", "Cải xanh"], steps: ["Sốt cà chua, cho đậu phụ om 5 phút.", "Chiên trứng chín kỹ.", "Nấu canh cải."] },
    { id: "m-tom-canhchua", name: "Cơm, tôm rim, canh chua cá basa", color: "#f4a07a", top: ["#f4a07a", "#efe4d2", "#e2553a"], tags: ["đạm", "cá ít thủy ngân"], ing: ["Cơm", "Tôm", "Cá basa", "Thơm (dứa), cà chua, bạc hà, giá"], steps: ["Rim tôm với hành, nước mắm.", "Nấu canh chua cá basa với thơm, cà chua, rau."] },
    { id: "m-suon-bixanh", name: "Cơm, sườn heo rim, canh bí xanh", color: "#a8cf6f", top: ["#b26a4a", "#a8cf6f"], tags: ["đạm"], ing: ["Cơm", "Sườn heo", "Bí xanh"], steps: ["Rim sườn với hành tỏi, nước mắm.", "Nấu canh bí xanh với tôm khô."] },
    { id: "m-gan-xao", name: "Cơm, gan heo xào hành, canh rau dền", color: "#6b2d2a", top: ["#6b2d2a", "#9b2f5a"], tags: ["sắt", "vitamin A"], weekly: true, ing: ["Cơm", "Gan heo", "Hành tây", "Rau dền"], steps: ["Rửa sạch gan, thái mỏng, xào chín kỹ với hành tây.", "Nấu canh rau dền."] },
    { id: "m-ca-ro-phi", name: "Cơm, cá diêu hồng hấp gừng, canh cải bó xôi", color: "#f1dcc8", top: ["#f1dcc8", "#3f7d34"], tags: ["đạm", "cá ít thủy ngân"], ing: ["Cơm", "Cá diêu hồng", "Gừng, hành", "Cải bó xôi"], steps: ["Hấp cá với gừng, hành 15–20 phút.", "Nấu canh cải bó xôi."] },
    { id: "m-thit-kho-trung", name: "Cơm, thịt kho trứng, dưa leo, canh bầu", color: "#b26a4a", top: ["#b26a4a", "#f5c518", "#a8cf6f"], tags: ["đạm", "sắt"], ing: ["Cơm", "Thịt ba chỉ hoặc nạc vai", "Trứng", "Dưa leo", "Bầu"], steps: ["Kho thịt với trứng, nước dừa, nêm vừa.", "Nấu canh bầu, ăn kèm dưa leo."] },
    { id: "m-ca-ngu-sot", name: "Cơm, cá trích sốt cà, rau muống luộc", color: "#d9543b", top: ["#9aa7b0", "#e2553a", "#4f8a3c"], tags: ["đạm", "DHA (cá béo)", "cá ít thủy ngân"], ing: ["Cơm", "Cá trích", "Cà chua", "Rau muống"], steps: ["Chiên sơ cá, sốt với cà chua.", "Luộc rau muống."] },
    { id: "m-dau-hu-nam", name: "Cơm, đậu phụ non hấp nấm, thịt băm, canh rau ngót", color: "#f3ead8", top: ["#f3ead8", "#a0703f", "#4f8a3c"], tags: ["đạm", "canxi"], ing: ["Cơm", "Đậu phụ non", "Nấm", "Thịt băm", "Rau ngót"], steps: ["Xào thịt băm với nấm, rưới lên đậu phụ, hấp 10 phút.", "Nấu canh rau ngót."] },
    { id: "m-bo-ham", name: "Cơm, bò hầm cà rốt khoai tây, rau cải luộc", color: "#c8642c", top: ["#8c3b2e", "#f07f2a", "#e6cf86"], tags: ["đạm", "sắt"], ing: ["Cơm", "Thịt bò", "Cà rốt, khoai tây", "Rau cải"], steps: ["Hầm bò đến mềm, cho cà rốt, khoai tây hầm tiếp.", "Luộc rau cải."] }
  ],
  phu: [
    { id: "m-sua-chua", name: "Sữa chua và trái cây", color: "#f7f3ea", shape: "chen", tags: ["canxi"], ing: ["Sữa chua", "Trái cây chín"], steps: ["Ăn kèm trái cây cắt miếng."] },
    { id: "m-sua", name: "Một ly sữa (hoặc sữa đậu nành có bổ sung canxi)", color: "#f7f3ea", shape: "chen", tags: ["canxi"], ing: ["Sữa tươi tiệt trùng hoặc sữa đậu nành"], steps: ["Uống 1 ly khoảng 200–250 ml."] },
    { id: "m-cam", name: "Cam hoặc bưởi", color: "#f8a33c", shape: "mieng", tags: ["vitamin C"], ing: ["Cam hoặc bưởi"], steps: ["Ăn tép, hoặc vắt nước uống không thêm đường."] },
    { id: "m-khoai-lang", name: "Khoai lang luộc", color: "#e98b3a", shape: "mieng", tags: ["năng lượng", "chất xơ"], ing: ["Khoai lang"], steps: ["Luộc hoặc hấp chín."] },
    { id: "m-hat", name: "Một nắm hạt (óc chó, hạnh nhân)", color: "#a0703f", shape: "mieng", tags: ["chất béo tốt"], ing: ["Óc chó, hạnh nhân không muối"], steps: ["Một nắm nhỏ."] },
    { id: "m-che-dau-do", name: "Chè đậu đỏ ít đường", color: "#8e3b3b", shape: "chen", tags: ["năng lượng", "chất xơ"], ing: ["Đậu đỏ", "Ít đường"], steps: ["Nấu đậu nhừ, cho rất ít đường."] },
    { id: "m-chuoi", name: "Chuối và một ly sữa đậu nành", color: "#f6d860", shape: "mieng", tags: ["năng lượng"], ing: ["Chuối", "Sữa đậu nành"], steps: ["Ăn kèm."] },
    { id: "m-du-du", name: "Đu đủ chín", color: "#f6914a", shape: "mieng", tags: ["vitamin A, C"], ing: ["Đu đủ chín"], steps: ["Cắt miếng."] }
  ]
};
const MOM_SLOTS = [["sang", "Bữa sáng", "khoảng 7h"], ["chinh", "Bữa trưa", "khoảng 12h"], ["phu", "Bữa phụ chiều", "khoảng 15h30"], ["chinh", "Bữa tối", "khoảng 18h30"], ["phu", "Bữa phụ tối", "khoảng 21h"]];

// Lựa chọn nhanh khi ít thời gian nấu
const QUICK = [
  { id: "q-cereal-dudu", name: "Bột ngũ cốc tăng cường sắt pha sữa mẹ, trộn đu đủ chín nghiền", color: "#f3d9b0", top: ["#f6914a", "#f6914a"], maxAge: 12, cereal: true, fruit: "đu đủ chín" },
  { id: "q-cereal-chuoi", name: "Bột ngũ cốc tăng cường sắt pha sữa mẹ, trộn chuối chín nghiền", color: "#f3e2b0", top: ["#f6d860", "#f6d860"], maxAge: 12, cereal: true, fruit: "chuối chín" },
  { id: "q-cereal-bo", name: "Bột ngũ cốc tăng cường sắt trộn thịt bò xay nấu sẵn", color: "#efdcc0", top: ["#8c3b2e", "#8c3b2e"], maxAge: 12, cereal: true, meat: "bo" },
  { id: "q-batch-chao", name: "Cháo thịt rau nấu sẵn, cấp đông, hâm lại", color: "#efe6d2", top: ["#d4907c", "#4f8a3c"], batch: true },
  { id: "q-batch-thitsot", name: "Thịt heo băm sốt cà chua nấu sẵn, cấp đông, ăn với cơm nát", color: "#f1e3cf", top: ["#c9483a", "#d4907c"], batch: true, minAge: 12, meat: "heo", dish: "Nấu một nồi thịt heo nạc băm sốt cà chua, nêm thật nhạt (lượng cho nhiều bữa); khi ăn dùng với cơm nát nấu mới" }
];


// Chất dinh dưỡng cần chú trọng (theo CDC): fe sắt, zn kẽm, d vitamin D, c vitamin C (giúp hấp thu sắt từ thực vật)
const NUT_LABEL = { fe: "sắt", zn: "kẽm", d: "vitamin D", c: "vitamin C" };
const NUT_P = {
  bo: ["fe", "zn"], heo: ["zn"], ga: [], gan: ["fe"], cahoi: ["zn", "d"], caloc: ["zn"], cadh: ["zn"], tom: ["zn"], trung: ["fe", "d"], dauphu: ["fe"]
};
const NUT_V = { bongcai: ["c"], klang: ["c"] };
const NUT_ITEM = {
  "bo-ham-xe": ["fe", "zn"], "ca-hap-mieng": ["zn"], "trung-cuon": ["fe", "d"], "dauphu-que": ["fe"],
  "bongcai-cuong": ["c"], "klang-que": ["c"], "klang-hap": ["c"], "dudu-que": ["c"], "dudu": ["c"], "suachua": ["zn"],
  "q-cereal-dudu": ["fe", "zn", "c"], "q-cereal-chuoi": ["fe", "zn"], "q-cereal-bo": ["fe", "zn"], "q-batch-thitsot": ["zn", "c"]
};
// Lời khuyên theo giai đoạn
const NUTRI_STAGES = [
  { from: 0, to: 6, items: [
    { k: "milk", t: "Sữa mẹ", why: "Bú mẹ hoàn toàn trong 6 tháng đầu, chưa cần ăn uống thêm.", refs: ["whoiycf", "moh"] },
    { k: "d", t: "Vitamin D", why: "Sữa mẹ thường không có đủ vitamin D cho bé. Hãy hỏi bác sĩ nhi về việc bổ sung vitamin D và liều dùng.", refs: ["cdcvitd"] },
    { k: "fe", t: "Sắt", why: "Hỏi bác sĩ xem bé có cần bổ sung sắt trước 6 tháng không.", refs: ["cdciron"] }
  ] },
  { from: 6, to: 12, items: [
    { k: "fe", t: "Sắt (quan trọng nhất)", why: "Sắt giúp não và hệ miễn dịch phát triển. Từ khoảng 6 tháng, bé cần sắt từ thức ăn; nhu cầu 7–12 tháng là 11 mg/ngày, và thức ăn thông thường khó đáp ứng đủ.", refs: ["cdciron", "nihfe", "whopaho"],
      foods: "Thịt đỏ, gan, trứng, cá, thịt gà (sắt dễ hấp thu); bột ngũ cốc tăng cường sắt, đậu phụ, rau lá xanh đậm (sắt từ thực vật).", foodRefs: ["cdciron"] },
    { k: "c", t: "Vitamin C đi kèm", why: "Ăn kèm thực phẩm giàu vitamin C giúp bé hấp thu sắt từ thực vật tốt hơn.", refs: ["cdciron"],
      foods: "Bông cải xanh, khoai lang, đu đủ, cà chua, cam.", foodRefs: ["cdciron"] },
    { k: "zn", t: "Kẽm", why: "Kẽm giúp bé lớn và tăng miễn dịch. Kẽm trong sữa mẹ giảm dần trong 6 tháng đầu, nên từ 6 tháng bé cần thức ăn có kẽm; nhu cầu 7–24 tháng là 3 mg/ngày.", refs: ["cdczinc"],
      foods: "Thịt bò, thịt heo, cá, tôm cua, sữa chua, bột ngũ cốc tăng cường kẽm, các loại đậu.", foodRefs: ["cdczinc"] },
    { k: "d", t: "Vitamin D", why: "Vitamin D giúp xương chắc khỏe. Khi bé ăn dặm, nên có thức ăn chứa vitamin D. Việc bổ sung vitamin D hãy hỏi bác sĩ.", refs: ["cdcvitd"],
      foods: "Cá hồi, trứng.", foodRefs: ["cdcvitd"] }
  ] },
  { from: 12, to: 25, items: [
    { k: "fe", t: "Sắt", why: "Bé vẫn cần sắt; nhu cầu 1–3 tuổi là 7 mg/ngày. Khoảng 12 tháng, bác sĩ thường xét nghiệm thiếu máu cho bé.", refs: ["nihfe", "cdciron"],
      foods: "Thịt đỏ, gan, trứng, cá, thịt gà; đậu phụ, rau lá xanh đậm ăn kèm trái cây giàu vitamin C.", foodRefs: ["cdciron"] },
    { k: "d", t: "Vitamin D", why: "Từ 12 tháng, sữa bò tươi tiệt trùng nguyên kem, không đường là nguồn vitamin D tốt; khoảng 2 cốc mỗi ngày.", refs: ["cdcvitd", "aapdrinks"],
      foods: "Sữa bò tươi nguyên kem không đường, cá hồi, trứng, sữa chua.", foodRefs: ["cdcvitd"] },
    { k: "zn", t: "Kẽm", why: "Nhu cầu 7–24 tháng là 3 mg/ngày.", refs: ["cdczinc"],
      foods: "Thịt bò, thịt heo, cá, tôm cua, sữa chua, phô mai, các loại đậu.", foodRefs: ["cdczinc"] },
    { k: "c", t: "Vitamin C đi kèm", why: "Giúp hấp thu sắt từ thực vật.", refs: ["cdciron"],
      foods: "Bông cải xanh, khoai lang, đu đủ, cà chua, cam.", foodRefs: ["cdciron"] }
  ] }
];
