// Bảng chuẩn tăng trưởng WHO (WHO Child Growth Standards), bé gái, theo tháng tuổi 0–24.
// Mỗi dòng: [P3, P15, P50 (trung vị), P85, P97]
// Cân nặng theo tuổi (kg): WHO simplified field tables, weight-for-age girls, percentiles.
// Chiều dài theo tuổi (cm): WHO simplified field tables, length-for-age girls 0–2 years, percentiles.
const WHO_WFA_GIRLS = [
  [2.4, 2.8, 3.2, 3.7, 4.2],
  [3.2, 3.6, 4.2, 4.8, 5.4],
  [4.0, 4.5, 5.1, 5.9, 6.5],
  [4.6, 5.1, 5.8, 6.7, 7.4],
  [5.1, 5.6, 6.4, 7.3, 8.1],
  [5.5, 6.1, 6.9, 7.8, 8.7],
  [5.8, 6.4, 7.3, 8.3, 9.2],
  [6.1, 6.7, 7.6, 8.7, 9.6],
  [6.3, 7.0, 7.9, 9.0, 10.0],
  [6.6, 7.3, 8.2, 9.3, 10.4],
  [6.8, 7.5, 8.5, 9.6, 10.7],
  [7.0, 7.7, 8.7, 9.9, 11.0],
  [7.1, 7.9, 8.9, 10.2, 11.3],
  [7.3, 8.1, 9.2, 10.4, 11.6],
  [7.5, 8.3, 9.4, 10.7, 11.9],
  [7.7, 8.5, 9.6, 10.9, 12.2],
  [7.8, 8.7, 9.8, 11.2, 12.5],
  [8.0, 8.8, 10.0, 11.4, 12.7],
  [8.2, 9.0, 10.2, 11.6, 13.0],
  [8.3, 9.2, 10.4, 11.9, 13.3],
  [8.5, 9.4, 10.6, 12.1, 13.5],
  [8.7, 9.6, 10.9, 12.4, 13.8],
  [8.8, 9.8, 11.1, 12.6, 14.1],
  [9.0, 9.9, 11.3, 12.8, 14.3],
  [9.2, 10.1, 11.5, 13.1, 14.6]
];

const WHO_LFA_GIRLS = [
  [45.6, 47.2, 49.1, 51.1, 52.7],
  [50.0, 51.7, 53.7, 55.7, 57.4],
  [53.2, 55.0, 57.1, 59.2, 60.9],
  [55.8, 57.6, 59.8, 62.0, 63.8],
  [58.0, 59.8, 62.1, 64.3, 66.2],
  [59.9, 61.7, 64.0, 66.3, 68.2],
  [61.5, 63.4, 65.7, 68.1, 70.0],
  [62.9, 64.9, 67.3, 69.7, 71.6],
  [64.3, 66.3, 68.7, 71.2, 73.2],
  [65.6, 67.6, 70.1, 72.6, 74.7],
  [66.8, 68.9, 71.5, 74.0, 76.1],
  [68.0, 70.2, 72.8, 75.4, 77.5],
  [69.2, 71.3, 74.0, 76.7, 78.9],
  [70.3, 72.5, 75.2, 77.9, 80.2],
  [71.3, 73.6, 76.4, 79.2, 81.4],
  [72.4, 74.7, 77.5, 80.3, 82.7],
  [73.3, 75.7, 78.6, 81.5, 83.9],
  [74.3, 76.7, 79.7, 82.6, 85.0],
  [75.2, 77.7, 80.7, 83.7, 86.2],
  [76.2, 78.7, 81.7, 84.8, 87.3],
  [77.0, 79.6, 82.7, 85.8, 88.4],
  [77.9, 80.5, 83.7, 86.8, 89.4],
  [78.7, 81.4, 84.6, 87.8, 90.5],
  [79.6, 82.2, 85.5, 88.8, 91.5],
  [80.3, 83.1, 86.4, 89.8, 92.5]
];

// Giai đoạn ăn uống theo tuổi (số bữa và lượng theo Hướng dẫn ăn bổ sung của Bộ Y tế)
const STAGES = [
  {
    id: "s0", from: 0, to: 6, name: "0–6 tháng",
    texture: "Chưa ăn dặm. Bú mẹ hoàn toàn trong 6 tháng đầu (hoặc sữa công thức nếu không bú mẹ được).",
    meals: "Bú theo nhu cầu, cả ngày lẫn đêm.",
    amount: "Không cần nước, nước trái cây hay thức ăn khác.",
    drinks: "Chỉ sữa mẹ (hoặc sữa công thức).",
    tips: [
      "Dấu hiệu bé sẵn sàng ăn dặm (khoảng 6 tháng): ngồi vững khi có đỡ, giữ đầu tốt, thích thú với đồ ăn, không còn đẩy thìa ra bằng lưỡi.",
      "Ăn dặm quá sớm hoặc quá muộn đều có thể làm bé chậm tăng trưởng."
    ]
  },
  {
    id: "s1", from: 6, to: 9, name: "6–8 tháng",
    texture: "Bột hoặc cháo nấu nhừ, nghiền nhuyễn rồi thô dần. Đặc vừa: nghiêng thìa bột không chảy thành dòng. Thêm thức ăn mềm cắt que để bé tập tự cầm.",
    meals: "6 tháng: 1 bữa/ngày. 7–8 tháng: 2 bữa/ngày. Chưa cần bữa phụ. Vẫn bú mẹ theo nhu cầu.",
    amount: "Bắt đầu 2–3 thìa con, tăng dần đến khoảng ½ bát con (100–120 ml) mỗi bữa.",
    drinks: "Sữa mẹ là chính. Nước đun sôi để nguội khoảng 50–100 ml/ngày (Bộ Y tế), từng ngụm nhỏ bằng cốc, trong hoặc sau bữa ăn. Không cho sữa bò tươi làm đồ uống, không nước trái cây. Xem mục Uống nước.",
    tips: [
      "Mỗi bữa nên đủ 4 nhóm: tinh bột, đạm (thịt, cá, trứng, đậu), chất béo (dầu, mỡ, vừng, lạc), rau củ.",
      "Thử từng món mới một, cách nhau 2–3 ngày, để dễ nhận ra món gây phản ứng.",
      "Ưu tiên thực phẩm giàu sắt: thịt bò, gan, lòng đỏ trứng, cá, đậu phụ.",
      "Không cho đường; không nêm muối, nước mắm, hạt nêm.",
      "Cho ăn khi bé đói, dừng khi bé no (quay đi, ngậm miệng, đẩy thìa). Động viên, không ép.",
      "WHO cho phép 2–3 bữa ở 6–8 tháng. Ứng dụng theo mốc của Bộ Y tế: tăng từ 1 bữa lên 2 bữa khi bé được 7 tháng."
    ]
  },
  {
    id: "s2", from: 9, to: 12, name: "9–11 tháng",
    texture: "Cháo đặc đến cơm nát; thịt, rau băm nhỏ. Bé tập bốc, nhón miếng mềm tự ăn.",
    meals: "3 bữa/ngày, có thể thêm 1 bữa phụ nếu bé đói. Tiếp tục bú mẹ.",
    amount: "½ đến ¾ bát con (150–170 ml) mỗi bữa.",
    drinks: "Sữa mẹ là chính. Nước đun sôi để nguội khoảng 120–180 ml/ngày (Bộ Y tế; AAP: 120–240 ml), từng ngụm nhỏ. Chưa cho sữa bò tươi làm đồ uống, không nước trái cây. Xem mục Uống nước.",
    tips: [
      "Mỗi bữa đủ 4 nhóm thực phẩm; mỗi ngày có thịt, cá hoặc trứng.",
      "Cho bé tự cầm, tự bốc; tập cầm thìa, uống bằng cốc.",
      "Đồ ăn nấu xong cho ăn ngay; không để quá 2 giờ ở nhiệt độ phòng.",
      "Vẫn không nêm muối, đường vào đồ ăn của bé."
    ]
  },
  {
    id: "s3", from: 12, to: 25, name: "12–24 tháng",
    texture: "Thức ăn gia đình, cơm nát, thịt thái nhỏ; nấu nhạt.",
    meals: "3 bữa chính và 2 bữa phụ mỗi ngày. Tiếp tục bú mẹ đến 2 tuổi hoặc lâu hơn.",
    amount: "¾ đến 1 bát con (170–220 ml) mỗi bữa.",
    drinks: "Nếu không còn bú mẹ: thêm 2–3 cốc sữa mỗi ngày; sữa bò tươi tiệt trùng nguyên kem dùng được từ 12 tháng. Nước: khoảng 250–350 ml/ngày (Bộ Y tế; AAP: 240–960 ml). Không trà, cà phê, nước ngọt; hạn chế nước trái cây (ăn trái cây tốt hơn).",
    tips: [
      "Ngồi ăn cùng gia đình; cho bé tự xúc bằng thìa, uống bằng cốc thay bình bú.",
      "Lấy phần của bé ra trước khi nêm cho cả nhà; không cho thêm đường dưới 24 tháng.",
      "Mỗi ngày nên có: thịt/cá/trứng/đậu, rau củ, trái cây, tinh bột, sữa hoặc chế phẩm sữa.",
      "Bé có thể ăn ít hoặc kén ăn hơn ở tuổi này; theo dõi biểu đồ tăng trưởng thay vì ép ăn."
    ]
  }
];

const SOURCES = [
  { key: "moh", name: "Bộ Y tế / Viện Dinh dưỡng – Hướng dẫn ăn bổ sung cho trẻ em từ 6 tháng tuổi đến 23 tháng tuổi (bản đăng trên viendinhduong.vn, chưa ghi số quyết định)", url: "https://viendinhduong.vn/storage/app/uploads/public/2026/07/18/quyet_dinh_hd_an_bo_sung.pdf" },
  { key: "unicefvn", name: "UNICEF Việt Nam – Thực đơn cho con từ 6 đến 12 tháng tuổi", url: "https://www.unicef.org/vietnam/vi/thuc-don-cho-con-tu-6-den-12-thang-tuoi" },
  { key: "aapblw", name: "AAP HealthyChildren – Baby-Led Weaning: Is It Safe?", url: "https://www.healthychildren.org/English/ages-stages/baby/feeding-nutrition/Pages/Baby-Led-Weaning-Is-It-Safe.aspx" },
  { key: "nhs6", name: "NHS – Weaning: from around 6 months", url: "https://www.nhs.uk/start-for-life/baby/weaning/what-to-feed-your-baby/from-around-6-months/" },
  { name: "NHS – Weaning: 7 to 9 months", url: "https://www.nhs.uk/start-for-life/baby/weaning/what-to-feed-your-baby/7-to-9-months/" },
  { name: "NHS – Foods and drinks to avoid giving babies", url: "https://www.nhs.uk/best-start-in-life/baby/weaning/safe-weaning/food-and-drinks-to-avoid/" },
  { name: "WHO – Child Growth Standards: Weight-for-age, bé gái (bảng bách phân vị)", url: "https://cdn.who.int/media/docs/default-source/child-growth/child-growth-standards/indicators/weight-for-age/sft-wfa-girls-p-0-5.pdf" },
  { name: "WHO – Child Growth Standards: Length-for-age, bé gái 0–2 tuổi (bảng bách phân vị)", url: "https://cdn.who.int/media/docs/default-source/child-growth/child-growth-standards/indicators/length-height-for-age/sft_lhfa_girls_p_0_2.pdf" },
  { key: "nhsfever", name: "NHS – High temperature (fever) in children", url: "https://www.nhs.uk/conditions/fever-in-children/" },
  { key: "nhsdv", name: "NHS – Diarrhoea and vomiting", url: "https://www.nhs.uk/conditions/diarrhoea-and-vomiting/" },
  { name: "SCDF – Emergency Medical Services (995, 70995, NurseFirst)", url: "https://scdf.gov.sg/home/about-us/information-on-ems/scdf-emergency-medical-services" },
  { name: "Bộ Y tế Singapore – 1777 ngừng hoạt động từ 01/01/2027", url: "https://www.moh.gov.sg/newsroom/1777-non-emergency-ambulance-hotline-to-cease--from-1-january-2027/" },
  { key: "whoiycf", name: "WHO – Infant and young child feeding (Fact sheet)", url: "https://www.who.int/news-room/fact-sheets/detail/infant-and-young-child-feeding" },
  { name: "WHO – Guideline for complementary feeding of infants and young children 6–23 months", url: "https://www.who.int/publications/i/item/9789240081864" },
  { name: "UNICEF – Feeding your baby after 6 months", url: "https://www.unicef.org/media/108431/file/Brochure%20Feeding%20After%206%20Months.pdf" },
  { key: "imci", name: "WHO/UNICEF – IMCI Chart Booklet (dấu hiệu nguy hiểm toàn thân)", url: "https://www.afro.who.int/sites/default/files/2017-06/chartbooklet.pdf" },
  { key: "aapfever", name: "AAP HealthyChildren – Fever: When to Call the Pediatrician", url: "https://www.healthychildren.org/English/health-issues/conditions/fever/Pages/When-to-Call-the-Pediatrician.aspx" },
  { key: "aapdrinks", name: "AAP HealthyChildren – Recommended Drinks for Young Children Ages 0–5", url: "https://www.healthychildren.org/English/healthy-living/nutrition/Pages/Recommended-Drinks-for-Young-Children-Ages-0-5.aspx" },
  { name: "AAP HealthyChildren – When to Introduce Egg, Peanut Butter and Other Common Food Allergens", url: "https://www.healthychildren.org/English/healthy-living/nutrition/Pages/When-to-Introduce-Egg-Peanut-Butter-and-Other-Common-Food-Allergens-to-Your-Baby-Food-Allergy-Prevention-Tips.aspx" },
  { key: "cdcavoid", name: "CDC – Foods and Drinks to Avoid or Limit (trẻ nhỏ)", url: "https://www.cdc.gov/infant-toddler-nutrition/foods-and-drinks/foods-and-drinks-to-avoid-or-limit.html" },
  { key: "cdcchoke", name: "CDC – Choking Hazards (nguy cơ hóc nghẹn)", url: "https://www.cdc.gov/infant-toddler-nutrition/foods-and-drinks/choking-hazards.html" },
  { key: "whopaho", name: "WHO/PAHO – Guiding principles for complementary feeding of the breastfed child (năng lượng cần từ ăn dặm theo tuổi)", url: "https://unhcr.org/uk/sites/uk/files/legacy-pdf/566957679.pdf" },
  { key: "nihfe", name: "NIH Office of Dietary Supplements – Iron: Fact Sheet for Health Professionals (nhu cầu sắt theo tuổi)", url: "https://ods.od.nih.gov/factsheets/Iron-HealthProfessional/" },
  { key: "matvare", name: "Matvaretabellen – Bảng thành phần thực phẩm của Cơ quan An toàn Thực phẩm Na Uy (Mattilsynet), giá trị trên 100 g", url: "https://www.matvaretabellen.no/en/" },
  { key: "theurich", name: "Theurich MA. Perspective: Novel Commercial Packaging and Devices for Complementary Feeding. Advances in Nutrition 2018;9:581–589 (về túi nhai, núm ăn dặm)", url: "https://alimentacionysalud.unam.mx/wp-content/uploads/2020/12/Perspective_-Novel-Commercial-Packaging-and-Devices-for-Complementary-Feeding.pdf" },
  { key: "cdcmom", name: "CDC – Maternal Diet and Breastfeeding", url: "https://www.cdc.gov/breastfeeding-special-circumstances/hcp/diet-micronutrients/maternal-diet.html" },
  { key: "nhsvit", name: "NHS – Breastfeeding vitamins", url: "https://www.nhs.uk/best-start-in-life/baby/feeding-your-baby/breastfeeding/healthy-diet-when-breastfeeding/breastfeeding-vitamins/" },
  { key: "hpbmom", name: "HPB Singapore – An eating guide for breastfeeding mothers", url: "https://hpb.gov.sg/article/an-eating-guide-for-breastfeeding-mothers" },
  { key: "ninmom", name: "Vinmec – Thực đơn cho bà mẹ nuôi con bú theo khuyến cáo của Viện Dinh dưỡng Quốc gia", url: "https://www.vinmec.com/vi/tin-tuc/thong-tin-suc-khoe/thuc-don-cho-ba-me-nuoi-con-bu-theo-khuyen-cao-cua-vien-dinh-duong-quoc-gia/" },
  { key: "nhsdrinks", name: "NHS – Drinks and cups for babies and young children", url: "https://www.nhs.uk/baby/weaning-and-feeding/drinks-and-cups-for-babies-and-young-children/" },
  { key: "kkhwean", name: "KK Women's and Children's Hospital (Singapore) – Feeding in the first year (weaning)", url: "https://www.kkh.com.sg/patient-care/areas-of-care/allied-health-services/Documents/nd-handouts/9.1.1%20Feeding%20In%20The%20First%20Year%20(Weaning)%20Eng%20_no%20QR_no%20PW.pdf" },
  { key: "pbbwater", name: "Pregnancy, Birth and Baby (Chính phủ Úc) – When can babies drink water?", url: "https://www.pregnancybirthbaby.org.au/when-can-babies-drink-water" },
  { key: "nhsdehyd", name: "NHS – Dehydration", url: "https://www.nhs.uk/conditions/dehydration/" },
  { key: "cdciron", name: "CDC – Iron (dinh dưỡng trẻ sơ sinh và trẻ nhỏ)", url: "https://www.cdc.gov/infant-toddler-nutrition/vitamins-minerals/iron.html" },
  { key: "cdcsolids", name: "CDC – When, What, and How to Introduce Solid Foods", url: "https://www.cdc.gov/infant-toddler-nutrition/foods-and-drinks/when-what-and-how-to-introduce-solid-foods.html" },
  { key: "fdacereal", name: "FDA – Healthy Food Choices for Your Baby Aged 6–12 Months (ngũ cốc ăn dặm, asen)", url: "https://www.fda.gov/food/environmental-contaminants-food/help-protect-children-environmental-contaminants-healthy-food-choices-your-baby-aged-6-12-months" },
  { key: "nhsstart", name: "NHS – How to start weaning your baby (đồ ăn đóng túi, đóng lọ)", url: "https://www.nhs.uk/best-start-in-life/baby/weaning/how-to-start-weaning-your-baby/" },
  { key: "nhsstore", name: "NHS – Storing and reheating food (bảo quản, hâm lại đồ ăn của bé)", url: "https://www.nhs.uk/best-start-in-life/baby/weaning/safe-weaning/storing-and-reheating-food/" },
  { key: "cdczinc", name: "CDC – Zinc (dinh dưỡng trẻ sơ sinh và trẻ nhỏ)", url: "https://www.cdc.gov/infant-toddler-nutrition/vitamins-minerals/zinc.html" },
  { key: "cdcvitd", name: "CDC – Vitamin D (dinh dưỡng trẻ sơ sinh và trẻ nhỏ)", url: "https://www.cdc.gov/infant-toddler-nutrition/vitamins-minerals/vitamin-d.html" },
  { key: "aasm", name: "Paruthi S và cộng sự. Recommended Amount of Sleep for Pediatric Populations: A Consensus Statement of the American Academy of Sleep Medicine. J Clin Sleep Med 2016;12(6):785–786 (được AAP công nhận)", url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC4877308/" },
  { key: "rcnsleep", name: "Raising Children Network (Úc) – Baby sleep: 2–12 months", url: "https://raisingchildren.net.au/babies/sleep/understanding-sleep/baby-sleep-2-12-months" },
  { key: "nhssleep", name: "NHS – Your baby's sleep patterns", url: "https://www.nhs.uk/best-start-in-life/baby/baby-basics/newborn-and-baby-sleeping-advice-for-parents/your-babys-sleep-patterns/" },
  { key: "kkhsleep", name: "KK Women's and Children's Hospital (Singapore) – Sleep: growing up", url: "https://www.kkh.com.sg/symptoms-treatments/sleep-growing-up" },
  { key: "kkhhabits", name: "KK Women's and Children's Hospital (Singapore) – Good sleep habits for children", url: "https://www.kkh.com.sg/symptoms-treatments/good-sleep-habits-for-children" },
];

// Số khẩn cấp và bệnh viện nhi (chỉ để xem, không có nút gọi)
const EMERGENCY = {
  sg: {
    name: "Singapore",
    numbers: [
      { num: "995", text: "Xe cứu thương cấp cứu (SCDF). Chỉ gọi khi nguy hiểm đến tính mạng, ví dụ ngừng tim, co giật, khó thở, chấn thương nặng." },
      { num: "70995", text: "Nhắn tin khẩn cấp SCDF, dành cho người khiếm thính hoặc khó nói." },
      { num: "6262 6262", text: "NurseFirst: y tá tư vấn khi bé bệnh nhưng không nguy kịch." }
    ],
    note: "Đường dây 1777 (xe cứu thương không khẩn cấp) ngừng hoạt động từ 01/01/2027.",
    hospitals: [
      { name: "KK Women's and Children's Hospital (KKH) – Children's Emergency", addr: "100 Bukit Timah Road, Singapore 229899. Cấp cứu nhi: tầng hầm 1 (Basement 1), Children's Tower.", phone: "+65 6225 5554", src: "https://www.kkh.com.sg/our-specialties/childrens-emergency" },
      { name: "National University Hospital (NUH) – Children's Emergency", addr: "5 Lower Kent Ridge Road, Singapore 119074. Cấp cứu nhi: Main Building, tầng 1. Mở 24 giờ.", phone: "+65 6908 2222 (tổng đài 24 giờ)", src: "https://www.nuh.com.sg/care-at-nuh/services/paediatrics/childrens-emergency" }
    ]
  },
  vn: {
    name: "Việt Nam",
    numbers: [
      { num: "115", text: "Cấp cứu y tế (xe cứu thương)." },
      { num: "114", text: "Cứu hỏa, cứu nạn cứu hộ." },
      { num: "113", text: "Công an." }
    ],
    note: "Tên phường, xã ở một số địa chỉ có thể đã đổi sau đợt sắp xếp đơn vị hành chính năm 2025; số nhà và tên đường giữ nguyên.",
    hospitals: [
      { name: "Bệnh viện Nhi Trung ương (Hà Nội)", addr: "18/879 La Thành, phường Láng, Hà Nội. Cấp cứu 24/24.", phone: "Đường dây nóng 24/24: 0967 95 1616. Điện thoại: 024 6273 8532", src: "https://nch.gov.vn/contact" },
      { name: "Bệnh viện Nhi Đồng 1 (TP.HCM)", addr: "341 Sư Vạn Hạnh, phường Vườn Lài, TP. Hồ Chí Minh.", phone: "(028) 3927 1119", src: "https://nhidong.org.vn/" },
      { name: "Bệnh viện Nhi Đồng 2 (TP.HCM)", addr: "14 Lý Tự Trọng, TP. Hồ Chí Minh (trung tâm thành phố, khu quận 1 cũ).", phone: "(028) 3829 5723", src: "https://hochiminhcity.mfa.gov.sg/consular-services/list-of-hospitals/" },
      { name: "Bệnh viện Nhi Đồng Thành phố (TP.HCM)", addr: "15 Võ Trần Chí, TP. Hồ Chí Minh (khu huyện Bình Chánh cũ).", phone: "", src: "https://bvndtp.org.vn/introduction/" }
    ]
  }
};

// Nước uống theo tuổi (ml/ngày, chưa tính sữa và nước trong thức ăn)
const WATER = [
  { from: 0, to: 6, label: "0–6 tháng", moh: null, aap: null, kkh: null },
  { from: 6, to: 9, label: "6–8 tháng", moh: "50–100 ml", aap: "120–240 ml", kkh: "60–120 ml (tối đa 240 ml)" },
  { from: 9, to: 12, label: "9–11 tháng", moh: "120–180 ml", aap: "120–240 ml", kkh: "60–120 ml (tối đa 240 ml)" },
  { from: 12, to: 25, label: "12–24 tháng", moh: "250–350 ml", aap: "240–960 ml", kkh: null }
];


// Giấc ngủ theo tuổi
// total: tổng giờ ngủ trong 24 giờ (gồm ngủ ngày), theo AASM; dưới 4 tháng AASM không đưa ra khuyến nghị
const SLEEP = [
  { from: 0, to: 4, total: null, info: "Bé dưới 4 tháng ngủ rất khác nhau: có bé ngủ khoảng 8 giờ, có bé tới khoảng 18 giờ mỗi ngày", infoRef: ["nhssleep"], naps: "Chưa có nếp ngủ cố định; bé thức dậy để bú cả ngày lẫn đêm.", napsRef: ["nhssleep"] },
  { from: 4, to: 12, total: [12, 16], info: "Tổng 12–16 giờ trong 24 giờ, tính cả ngủ ngày", infoRef: ["aasm"], night: "Ngủ đêm khoảng 10–14 giờ (3–11 tháng)", nightRef: ["kkhsleep"], naps: "Ngủ ngày 2–3 lần, mỗi lần từ 30 phút đến 2 giờ; số lần giảm dần khi gần 1 tuổi.", napsRef: ["rcnsleep", "kkhsleep"] },
  { from: 12, to: 25, total: [11, 14], info: "Tổng 11–14 giờ trong 24 giờ, tính cả ngủ ngày", infoRef: ["aasm", "kkhsleep"], night: "", nightRef: [], naps: "Khoảng 18 tháng, phần lớn bé còn ngủ ngày 1 lần, dài 1–3 giờ.", napsRef: ["kkhsleep"] }
];
