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
  { id: "chuoi-que", name: "Chuối chín cắt que", color: "#f6d860", shape: "que", prep: "Chuối chín bóc vỏ, cắt đôi theo chiều dọc rồi cắt que. Có thể để lại một đoạn vỏ ở đầu để bé cầm đỡ trơn." },
  { id: "bo-que", name: "Quả bơ chín cắt que", color: "#9fc35a", shape: "que", prep: "Bơ thật chín, bỏ hạt và vỏ, cắt que dày." },
  { id: "bido-que", name: "Bí đỏ hấp cắt que", color: "#f39c34", shape: "que", prep: "Bí đỏ gọt vỏ, bỏ hạt, cắt que dày, hấp đến khi thật mềm." },
  { id: "ktay-que", name: "Khoai tây hấp cắt que", color: "#e6cf86", shape: "que", prep: "Khoai tây gọt vỏ, cắt que, hấp đến khi thật mềm." },
  { id: "tao-hap", name: "Táo hấp mềm cắt que", color: "#f2e3a8", shape: "que", prep: "Táo gọt vỏ, bỏ lõi và hạt, cắt que dày, hấp đến khi thật mềm. Không cho ăn táo sống cứng." },
  { id: "dudu-que", name: "Đu đủ chín cắt que", color: "#f6914a", shape: "que", prep: "Đu đủ chín mềm, bỏ hạt và vỏ, cắt que dày." },
  { id: "xoai-que", name: "Xoài chín cắt que", color: "#f8c33c", shape: "que", prep: "Xoài chín mềm, gọt vỏ, cắt que dày từ phần thịt quanh hạt." },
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
