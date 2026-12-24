**Phiên bản 1.4.1 · Đặc tả triển khai PORT-002 · UI-PF-008 · 24/12/2026**

# design.md · Chuẩn thiết kế portfolio Dao The Vinh

Chủ trì thiết kế duy trì tài liệu này. [Quy tắc thay đổi](AGENTS.md) áp dụng cho cả bản đầu lẫn lần chỉnh nhỏ sau này. Tra [nội dung](docs/content.md) để lấy dữ kiện và [QA](docs/qa.md) để xác định bằng chứng. Mã D01–D10 phải ổn định qua các phiên. Chuẩn này áp dụng cho preview VI/EN theo [hợp đồng PORT-002-04-C02 v1.1](exports/port-002-run/contract.md). Dùng [bản chữ đã khóa](exports/port-002-run/01/copy.md) §1–3 cùng điều chỉnh trong hợp đồng. Các trường tương thích còn lưu khi dựng mẫu không quyết định phần hiển thị. D08 tách phạm vi mẫu và tích hợp.

## D01 · Ý đồ và thứ tự đọc

Người đọc đầu tiên là người tuyển BA. Trong màn hình đầu họ cần thấy tên, vị trí, lĩnh vực, một câu chứng minh năng lực và lối vào dự án. Người phỏng vấn có thể đi thẳng từ liên kết tới bài phân tích để hỏi về phạm vi cá nhân và cách làm. Trình bày như một hồ sơ nghề nghiệp có thể đọc nhanh.

- Giữ bản sắc bản Git `ec6924ad` gồm nền trắng, cam `#FB6A1A`, Open Sans, khung ảnh dọc 4:5, số mục và nút ngôn ngữ bo tròn. Nâng cấp bằng nhịp chữ rõ hơn, sơ đồ có ý nghĩa và chuyển động nhỏ. Bản đầu ưu tiên giao diện sáng, đặt color-scheme light. Không tự chuyển tối theo hệ điều hành. Nếu bổ sung theme sau, định nghĩa đủ biến và nghiệm thu lại trước khi bật.
- Lấy từ trang vonhi ý tưởng điều hướng bám theo nội dung và tương tác gọn. Không đưa terminal, nền neon, vòng sáng, hiệu ứng gõ tên, bảng kỹ năng tự chấm điểm, cột nút nổi hoặc chỉ số giả lên trang.
- Một điểm nhấn mỗi vùng. Hero dùng chân dung thật, H7 giúp chọn bài bằng nghiệp vụ, phần việc và lời mời đọc. Bài chi tiết trình bày sơ đồ phạm vi hoặc bảng quyết định. Giữ chữ nằm trên nền phẳng. Không đổ bóng thẻ. Không dùng nền kính mờ (glassmorphism), gradient trang trí hay chip tĩnh giả bộ lọc. Ba chủ đề Digital Banking, AI và Data phải có ví dụ đi kèm theo C1–C4. Giữ chức danh duy nhất Business Analyst ở đầu trang.
- Không sao chép ảnh, nội dung, logo, mã hay số liệu của website tham khảo. Màu cam của video GRIT.AI chỉ thuộc nội dung trong khung phát. Không đổi màu website theo poster.

### Nhịp biên tập

Căn trái từ tên đến các mục Dự án → Kinh nghiệm → Năng lực → Học vấn → Liên hệ. Ở 1440×900 phải thấy trọn hai tên Mobile Customer App và Mobile Field System trước khi cuộn. Hai bài cùng một vị trí SmartSotek đứng cạnh nhau từ 1100px, dưới mốc này đọc lần lượt theo đúng thứ tự trên. Tiếp theo là GRIT.AI, dự án cá nhân có poster mở bài. H8 nêu bối cảnh công việc, H9 dẫn thẳng tới bằng chứng, HA ưu tiên học vấn. HB kết trang bằng email trên nền `--soft`.

Mỗi mục lớn trang chủ bắt đầu bằng đường chia mảnh 1px `--rule` toàn khung, cách hàng tiêu đề 24px. Đặt số mục trước H2, cách 12px, căn giữa với dòng đầu. Ghép cố định H7 **01**, H8 **02**, H9 **03**, HA **04**, HB **05** ở cả VI/EN. Cả năm số dùng pill một dòng 40×29px, chữ `--deep` 14/21 đậm 600, `font-variant-numeric: tabular-nums`. Số 01–04 dùng nền `--soft`, đệm 4×12px. Riêng **05** trong dải Liên hệ / Contact nền `--soft` dùng nền `--bg`, viền `1px solid var(--rule)`, đệm 3×11px để giữ nguyên kích thước ngoài. Đây là dấu định vị trang trí, ẩn với công nghệ hỗ trợ, không focus, không hover. Không mang số thứ tự trang chủ sang HB đứng riêng trên bài hoặc 404.

**Số mục 01–05 (CR-M01).** Hàng tiêu đề dùng flex, căn đầu hàng. Bọc riêng phần chữ H2 để nó tự xuống dòng cạnh số. Dùng cùng cấu trúc cho cả năm mục, kể cả HB ở chân trang chủ. Chỉ áp dụng kiểu pill cho số, không dùng selector chung cho mọi `span` trong H2.

```css
.section-number {
  flex: 0 0 auto;
  white-space: nowrap;
  min-inline-size: 40px;
  text-align: center;
  font-variant-numeric: tabular-nums;
}
.section-title {
  min-inline-size: 0;
  white-space: normal;
}
```

Ở 320px, 390px và khi zoom, số `02` luôn một dòng, căn theo dòng đầu của “Kinh nghiệm / Experience”. Cho tên công ty ở hàng nội dung bên dưới tự xuống dòng.

## D02 · Màu và biến giao diện

Tên dưới đây là hợp đồng biến CSS đặt tại `src/styles/tokens.css` khi triển khai. Mã màu chỉ khai báo tại đó. Thành phần tham chiếu biến theo chức năng, kể cả SVG, focus, thông báo, lựa chọn ngôn ngữ và trang lỗi. Việc thay màu có ảnh hưởng toàn cục phải qua D10.

| Biến | Giá trị | Ứng dụng |
|---|---|---|
| `--bg` | `#FFFFFF` | Nền trang, header, bài đọc và nút phụ |
| `--panel` | `#FAFAFA` | Vùng sơ đồ, dải thông tin |
| `--raised` | `#F5F5F5` | Hover nút phụ và nền bộ đổi ngôn ngữ |
| `--soft` | `#FFF3EC` | Nền số mục, mục lục đang đọc, điểm nhấn ảnh |
| `--ink` | `#0A0A0A` | H1–H3, thân bài và nội dung nút chính |
| `--muted` | `#525252` | Dẫn nhập, mô tả phụ, ngày, chú thích |
| `--accent` | `#FB6A1A` | Nền CTA chính, mảng nhấn và nét trang trí |
| `--accent-hover` | `#FF853E` | Nền CTA khi trỏ |
| `--accent-pressed` | `#EF6012` | Nền CTA khi nhấn |
| `--accent-ink` | `#C2410C` | Link gạch chân trên nền trắng, viền CTA, nét sơ đồ |
| `--deep` | `#9A340A` | Chữ cam trên nền nhạt và link khi hover |
| `--rule` | `#E5E5E5` | Đường chia trang trí, không dùng để nhận diện nút |
| `--control` | `#737373` | Viền điều khiển phụ, đường có ý nghĩa |
| `--focus` | `#005A89` | Vòng focus bàn phím, cách viền 3px bằng nền trắng |
| `--error` | `#B42318` | Chữ báo lỗi kèm hướng xử lý |

Các cặp đã tính bằng độ chói tương đối trên `--soft` cho chữ chính 18,18:1, chữ phụ 7,18:1, cam đậm `--deep` 6,72:1, viền điều khiển 4,35:1. Link `--accent-ink` trên trắng 5,18:1. Chữ `--ink` trên CTA thường 6,77:1, hover 8,18:1, nhấn 5,99:1. Tránh trắng trên cam thương hiệu vì chỉ đạt 2,93:1. Viền CTA dùng accent-ink để phân biệt với nền trắng. Mục tiêu chữ thường ≥ 4,5:1, chữ lớn và nét điều khiển ≥ 3:1 sau khi ghép lớp.

Giữ đúng 15 màu. Dùng `--accent` cho CTA chính và hai thanh Hero, `--accent-ink` cho đoạn chỉ mục đang đọc và nét nhấn nghiệp vụ. Nền `--soft` phân biệt vùng liên hệ với thân trang. Dùng `--rule` cho đường phân nhóm và viền trang trí của số 05. H0 dùng nền `--bg` đặc, chữ `--ink`, viền dưới `--rule` và một vòng `--focus` quanh nhãn. Trong H7, tên dùng `--ink`, lời mời dùng `--accent-ink` trên trắng và `--deep` khi hover hoặc focus bàn phím. Cả hai có gạch dưới. Nhãn nghiệp vụ và câu đóng góp phải đủ phân biệt hai bài khi bỏ màu. Poster có nền dự phòng `--panel` và chữ `--ink`.

## D03 · Chữ, khoảng cách và hình khối

### Full Open Sans 100%

Tự lưu đúng sáu tệp WOFF2 biến thiên từ nguồn M0 tại `public/fonts/`, theo mẫu `open-sans-{normal,italic}-{latin,latin-ext,vietnamese}.woff2`. Khai báo sáu `@font-face` cùng họ `'Open Sans'`, mỗi tệp một kiểu và dải `unicode-range` đúng theo tập ký tự nguồn, `font-weight: 300 800`, `font-display: swap`. Trỏ URL tới `/fonts/`, không dùng CDN, `local()`, font biểu tượng hay kiểu nghiêng giả. Chỉ nạp tập ký tự cần dùng.

| Kiểu | latin | latin-ext | vietnamese |
|---|---|---|---|
| normal | `open-sans-normal-latin.woff2` | `open-sans-normal-latin-ext.woff2` | `open-sans-normal-vietnamese.woff2` |
| italic | `open-sans-italic-latin.woff2` | `open-sans-italic-latin-ext.woff2` | `open-sans-italic-vietnamese.woff2` |

- Đặt cả `--font-sans` và `--font-mono` bằng `'Open Sans', system-ui, sans-serif`. Cấm Plus Jakarta Sans và mọi font phụ. Hai tên hệ thống cuối chỉ dự phòng lúc chờ hoặc lỗi tải. Dùng 400/600/700 cho nội dung, nhãn và tiêu đề. Không ép chữ hoa cả câu tiếng Việt.
- Áp dụng cho `html`, `body`, `button`, trường nhập, `summary`, `code`, `pre`, H3 VI/EN, mọi trang kể cả E1/404, SVG `text` và `tspan`, transcript và `video::cue` của WebVTT. Điều khiển kế thừa font trang. Với cue đặt trực tiếp cùng chuỗi font, chữ trắng trên nền `--ink`, kiểm tra cả toàn màn hình. Tôn trọng cài đặt phụ đề của người xem. D09 áp dụng cùng họ cho PDF và OG.
- Dùng `font-variant-numeric: tabular-nums` cho số mục, ngày, số trang và cột số. So chữ thường, đậm và nghiêng với “Đăng ký khoản vay”, “Quy trình xác minh” và “Thuongmai University”. Kiểm tra font thực sự vẽ dấu sau khi tải xong.

### Thang chữ

Bảng ghi cỡ chữ / chiều cao dòng bằng px ở zoom 100%, triển khai bằng rem với gốc 16px. Với tên, vai trò và dẫn nhập Hero, hai cột cuối là mốc đầu và cuối của phép nội suy D04, không đổi cỡ tại 1100px. Luôn cho phép xuống dòng và phóng to.

| Vai trò | 320–767 | 768–1099 | ≥1100 | Độ đậm |
|---|---|---|---|---|
| H1 tên | 38/46 | 48/58 | 64/74 | 700 |
| H1 bài | 32/41 | 42/52 | 50/60 | 700 |
| Vai trò Hero | 24/32 → 28/36 | 32/42 | 38/48 | 700 |
| H2 | 28/36 | 32/42 | 38/48 | 700 |
| H3 dự án, công ty và nhóm năng lực H7–H9 | 21/29 | 22/30 | 24/32 | 700 |
| H3 khác | 21/29 | 22/30 | 24/32 | 600 |
| Dẫn nhập | 17/27 | 18/29 | 20/32 | 400 |
| Thân bài | 16/26 | 17/28 | 18/30 | 400 |
| Điều hướng, nút | 15/22 | 15/22 | 16/24 | 600 |
| Metadata, nhãn số | 14/21 | 14/21 | 14/21 | 600 |

### Biến dùng chung

Khai báo các biến sau cùng 15 màu D02 tại `src/styles/tokens.css`. Giá trị px là kích thước thiết kế ở 100%. Thành phần dùng biến chung, kể cả khung lỗi, trạng thái bàn phím và SVG.

| Nhóm | Biến và giá trị |
|---|---|
| Chữ | `--font-sans: 'Open Sans', system-ui, sans-serif` và `--font-mono: 'Open Sans', system-ui, sans-serif` |
| Khoảng nhỏ | `--s1: 4px`, `--s2: 8px`, `--s3: 12px`, `--s4: 16px`, `--s5: 20px`, `--s6: 24px` |
| Khoảng lớn | `--s7: 32px`, `--s8: 40px`, `--s9: 48px`, `--s10: 64px`, `--s11: 80px`, `--s12: 96px` |
| Bo góc | `--radius-node: 8px`, `--radius-button: 10px`, `--radius-menu: 12px`, `--radius-media: 16px`, `--radius-pill: 999px` |
| Chuyển động | `--duration-link: 120ms`, `--duration-press: 140ms`, `--duration-nav: 160ms`, `--duration-portrait: 280ms`, `--ease-out: ease-out` |
| Thứ tự lớp | `--z-base: 0`, `--z-toc: 10`, `--z-header: 20`, `--z-menu: 30`, `--z-skip: 40`. Giữ H0 trên menu khi focus |
| Chiều rộng | `--container-page: 1120px`, `--container-prose: 68ch`, `--container-toc: 220px`, `--container-intro: 52ch` |
| Nét và phân cách | `--hero-stroke: 3px`, `--artifact-stroke: 1.5px`, `--hairline: 1px`, `--project-space: var(--s7)` |

Theo mặc định, cách icon và chữ 8px, nhãn và tiêu đề 12px, tiêu đề và mô tả 16px, trước CTA 24px, giữa nhóm con 32px. Dùng khe riêng của H7–HA tại D05 trong phạm vi từng mục. Trừ khoảng sau Hero và P6 theo D04–D05, giữa hai mục lớn dùng 64/80/96px theo ba mốc của thang chữ, tính đến đường chia kế tiếp. Không cố định chiều cao đoạn văn. Icon điều khiển dùng nét 1,75px trong khung 20px, màu `currentColor`. Riêng biểu tượng nghiệp vụ dùng nét `--artifact-stroke` trong khung 20px, không co nét. Vùng bấm tối thiểu 44×44px. Chân dung, poster và khung sơ đồ dùng `--radius-media`, số mục và bộ đổi ngôn ngữ dùng `--radius-pill`. Chỉ menu nổi được dùng bóng đen 24% với độ lệch 0 12px, độ nhòe 32px.

## D04 · Lưới và điểm chuyển bố cục

| Khung | Lề ngang tối thiểu | Lưới | Header | Hero và nội dung |
|---|---|---|---|---|
| 320–479 | 16 | 4 cột, khe 12 | 64 | 1 cột, ảnh 72×90 → 80×100 cạnh vai trò trước H1. Hai CTA xếp dọc rộng hết cột |
| 480–767 | 24 | 4 cột, khe 16 | 64 | 1 cột, ảnh 112×140, nút tự xuống hàng |
| 768–1099 | 32 → 39,5 | 8 cột, khe 20 | 72 | Hero 5/3, ảnh theo thang liên tục bên dưới. Dự án xếp dọc |
| ≥1100 | 39,5 → 48 | 12 cột, khe 24 | 76 | Khung tối đa 1120, Hero 7/5, ảnh tối đa 304×380. Hai thẻ ngân hàng 6/6 |

- Tính điểm chuyển theo chiều rộng viewport bằng CSS px. Khung trang căn giữa, rộng bằng phần còn lại sau hai lề, tối đa `--container-page`. Cột co được tới 0, chữ dài tự ngắt. Từ 1100px, H7.1 và H7.2 đứng cạnh nhau, H7.3 có chữ trái và poster phải. Dưới 1100px xếp ba bài thành một cột, poster sau lời mời. Mốc 640px chỉ đổi cách trình bày dẫn chứng P5. Dưới 640px dùng danh sách bốn mục ở BANK-01, hai danh sách 3+4 ở BANK-02 và bốn thẻ quyết định ở GRIT.AI. Kiểm cả 639 và 640px.
- Header sticky trên cùng, đường dưới 1px, nền bg đục. Chiều cao trong bảng là tối thiểu. Khi zoom hoặc chữ dài, chuyển menu thu gọn trước khi chữ đè nhau. Đo lại `--header-h` sau khi menu đóng, font đổi hoặc đổi cỡ. Đặt `scroll-padding-top: calc(var(--header-h) + var(--s4))` đúng một lần, kể cả vào thẳng bằng hash. Không cộng tiếp cùng khoảng vào scroll-margin.
- Từ 1100 dùng điều hướng đầy đủ nếu vừa, nhỏ hơn dùng menu thu gọn trong luồng. Khi menu chiếm phần lớn màn hình, giới hạn chiều cao theo viewport động và cho cuộn bên trong. Không khóa cuộn cả trang cho menu thường.
- Hero căn giữa hai cột theo trục dọc, không đặt `min-height: 100vh`. Ở 1440×900 và 390×844 phải thấy tên, vai trò, ba trọng tâm và trọn hai nút dự án, CV khi tải ở 100% zoom, cả VI và EN. 320px cho phép cuộn dọc.
- Bài dài tối đa 68ch, cột mục lục bên trái 220px từ 1100, khe 48px. Nhỏ hơn dùng danh sách mục có thể mở ngay sau dẫn nhập. Không để đường phân cách cắt qua chữ, không căn đều hai lề. URL dài được ngắt từ. Nếu phóng to riêng chữ làm nhãn vượt ô dù đã xuống dòng, dùng bản danh sách cùng nội dung.

### Hero co giãn theo chiều rộng (CR-M04, CR-M05)

Dưới 768px đệm trên `--s6` (24px), `--hero-padding-bottom` bằng `var(--s8)` (40px). Ở 320–479px đặt chiều rộng ảnh `clamp(72px, 20vw + 8px, 80px)`, tỷ lệ 4:5. Vai trò dùng `clamp(1.5rem, 5vw + 0.5rem, 1.75rem)`, chiều cao dòng bằng cỡ chữ cộng 0,5rem. Tại 320px ảnh 72×90, vai trò 24/32. Tại 360px ảnh 80×100, vai trò 26/34. Cho ngắt giữa hai từ của Business Analyst.

Từ 768px dùng cùng một bộ biến cho cả hai lưới. Với từng cặp đầu → cuối, nội suy tuyến tính bằng `clamp()` trên đoạn 800–1440px, chặn ở hai đầu. Mốc 1100px chỉ đổi cấu trúc cột và điều hướng, không đặt lại các biến dưới đây.

| Biến Hero | Đầu → cuối | Công thức hoặc mốc nội suy |
|---|---|---|
| Chiều rộng H5 | 224 → 304px | `clamp(224px, 12.5vw + 124px, 304px)`, tối đa 100% cột, cao tự động theo 4:5 |
| H1 tên | 48/58 → 64/74 | `clamp(3rem, 2.5vw + 1.75rem, 4rem)`, chiều cao dòng bằng cỡ chữ cộng 0,625rem |
| Vai trò và dẫn nhập | 32/42 → 38/48 và 18/29 → 20/32 | Nội suy riêng cỡ chữ và chiều cao dòng theo cùng đoạn |
| Đệm trên Hero | 40 → 64px | `clamp(40px, 3.75vw + 10px, 64px)` |
| `--hero-padding-bottom` từ Hero đến H7 | 40 → 48px | `clamp(40px, 1.25vw + 30px, 48px)`. Giữ `--section-gap` của các mục khác và E1 |
| Lề ngang tối thiểu của khung trang | 32 → 48px | `clamp(32px, 2.5vw + 12px, 48px)`, vẫn căn giữa khi đạt trần 1120px |

## D05 · Bố cục và hợp đồng từng phần

Sơ đồ quy định thứ tự và phân cấp. Mã thành phần H1–H3 khác với thẻ HTML `h1`–`h3`. Không hiển thị mã nội bộ. Trong H7, mỗi cặp ngoặc vuông bao trọn một liên kết. Các ký hiệu mô tả nội dung trong sơ đồ được thay bằng chữ đã khóa theo locale.

```text
Trang chủ từ 1100px
H0 [Bỏ qua điều hướng] khi focus
H1 [Dao The Vinh]     H2 [Dự án] [Kinh nghiệm] [Năng lực] [Học vấn] [Liên hệ]   H3 [VI] [EN]
H4 Business Analyst                                       H5 chân dung 4:5
   Dao The Vinh
   Digital Banking · AI · Data
   Dẫn nhập về đăng ký vay và đặc tả chức năng
H6 [Xem dự án] [Xem CV (PDF, EN)]

H7 01 Dự án / một câu về SmartSotek và dự án cá nhân
   Đăng ký vay                                    Xác minh tại hiện trường
   [Mobile Customer App                           [Mobile Field System
    Đóng góp về prototype Visily và FSD            Bàn giao hồ sơ và yêu cầu BPM
    Xem phân tích đăng ký vay →]                   Xem phân tích xác minh →]

   Dự án cá nhân · Business Analyst & Product Owner
   [GRIT.AI                                        Poster 16:9
    Mục đích / câu hỏi về hủy chụp                 cùng liên kết
    Xem bài phân tích và demo →                                     ]
H8 02 Kinh nghiệm / SmartSotek / vai trò, kỳ, nhóm / phần việc / [bài một] [bài hai]
H9 03 Năng lực / từng nhóm có ứng dụng, công cụ và [dẫn chứng]
HA 04 Học vấn / trường, ngành, GPA, học bổng / đào tạo / chứng nhận / [hoạt động]
HB 05 Liên hệ / [Email] [Sao chép email] [LinkedIn] [GitHub] [CV] / [Về đầu trang]

Trang chủ dưới 768px
H0 khi focus / H1 [Dao The Vinh] H3 [VI] [EN] H2 [Menu]
H4 Business Analyst và ba trọng tâm     H5 ảnh 4:5
   Dao The Vinh / dẫn nhập
H6 [Xem dự án] [Xem CV (PDF, EN)]
H7 01 Dự án / câu dẫn
   Đăng ký vay
   [Mobile Customer App / đóng góp / Xem phân tích đăng ký vay →]
   Xác minh tại hiện trường
   [Mobile Field System / đóng góp / Xem phân tích xác minh →]
   Dự án cá nhân · Business Analyst & Product Owner
   [GRIT.AI / mục đích / câu hỏi / Xem bài phân tích và demo → / poster]
H8 → H9 → HA → HB cùng thứ tự, mỗi nhóm xếp dọc

768–1099px dùng Hero hai cột 5/3, menu thu gọn và H7 một cột.

Bài chi tiết
H0–H3 / P1 [Tất cả dự án] / P2 loại, tên, câu hỏi và ba cặp thông tin
P3 [Mục lục]    P4 Bối cảnh và câu trả lời sớm
                P5 Video và bản chép lời nếu có ở GRIT.AI
                P4 Phần việc và đầu ra
                P5 Sơ đồ hoặc quyết định và ví dụ B / giới hạn
                P6 [Bài tiếp hoặc Tất cả dự án] [Liên hệ]
HB cùng các thao tác, không có số 05

Lỗi địa chỉ
H0–H3 / E1 404 [Trang chủ] [Dự án] / HB không có số 05
```

| # | Items | Control type | Data type | Description |
|---|---|---|---|---|
| H0 | Bỏ qua điều hướng | Link | Click | Đầu tiên trong DOM trên mọi trang, phủ trọn thanh đầu khi focus, dẫn tới `main#main` có `tabindex="-1"` |
| H1 | Dao The Vinh | Link | Click | Về đầu trang chủ cùng ngôn ngữ. Text 16/24 đậm, không kèm chức danh cũ |
| H2 | Điều hướng | Nav, Details, Summary, Link | Click | Dự án, Kinh nghiệm, Năng lực, Học vấn, Liên hệ. Mục hiện tại có gạch dưới, aria-current và màu deep. Mobile có nút Menu và trạng thái mở |
| H3 | VI / EN | Link | Click | Đích tương đương, giữ slug và anchor hợp lệ. Mục chọn có nền cam, chữ ink và aria-current. Không dùng quốc kỳ |
| H4 | Giới thiệu | Heading, Text | ReadOnly | Vai trò là nhãn văn bản, tên là H1 duy nhất, chủ đề là cụm chữ tự xuống hàng, mô tả tối đa hai câu. Không đợi ảnh mới hiện |
| H5 | Chân dung | Image | ReadOnly | Alt theo tên. Dùng ảnh thật được duyệt, giữ khung 4:5, không cắt đầu, không thay bằng ảnh sinh. Nếu lỗi dùng chữ viết tắt DTV trong cùng khung, ẩn phần lặp với trình đọc màn hình |
| H6 | Lối vào chính | Link | Click | Nút cam dẫn #projects, nút viền mở CV công khai ghi định dạng và ngôn ngữ. Khi chưa có tệp hợp lệ ẩn nút phụ ở preview, chặn bản phát hành có yêu cầu CV |
| H7 | Danh sách dự án | Section, Article, Link | ReadOnly, Click | Câu dẫn, ba article. Nhãn nằm ngoài link. Một link từ h3 qua tóm tắt tới lời mời. Riêng GRIT.AI thêm câu hỏi trước lời mời và poster sau khối chữ trong cùng link |
| H8 | Kinh nghiệm | Text, Link | ReadOnly, Click | Một vị trí tại SmartSotek, trách nhiệm chung, hai link tới đầu hai bài ngân hàng |
| H9 | Năng lực | Text, Link | ReadOnly, Click | Digital Banking, AI, Data. Mỗi nhóm có ứng dụng, công cụ và link tới câu trả lời |
| HA | Học vấn | Text, Details, Summary | ReadOnly, Click | TMU, đào tạo, chứng nhận luôn hiện. Mở hoạt động bằng phím hoặc chạm |
| HB | Liên hệ | Link, Button, Status | Click, ReadOnly | Địa chỉ mailto, sao chép kèm trạng thái, LinkedIn, GitHub, CV EN và về đầu trang hiện tại |
| P1 | Tất cả dự án | Link | Click | Về #projects đúng ngôn ngữ ngay cả khi mở thẳng bài. Back trình duyệt vẫn hoạt động |
| P2 | Tên bài | Heading, Text | ReadOnly | Tên là H1 duy nhất. Tổ chức, thời gian và vai trò phải đúng phạm vi. Không lặp mốc công ty thành ngày dự án |
| P3 | Mục lục | Nav, Details, Summary, Link | Click | Dùng id ổn định của mục và nhãn từ tiêu đề đang có. Trên màn hình nhỏ dùng details, mở được bằng Enter hoặc Space |
| P4 | Nội dung | Heading, Text, List | ReadOnly | Tách bối cảnh, phần việc và đầu ra. Các mục văn bản có 1–2 đoạn ngắn, tuân thủ C2–C4. Câu dẫn là văn bản thật |
| P5 | Dẫn chứng | Figure, List, Table, Video | ReadOnly, Click | Hai bài ngân hàng dùng sơ đồ kèm diễn giải. GRIT.AI luôn có bảng CF03 đầy đủ. Video V3 trong preview với điều khiển gốc, phụ đề và bản chữ |
| P6 | Đọc tiếp | Link | Click | Kế tiếp theo H7, bài cuối về toàn bộ dự án. Liên hệ dẫn HB của bài. Không trỏ lại bài hiện tại |
| E1 | Không tìm thấy | Heading, Link | ReadOnly, Click | H1 báo sai địa chỉ, hai link thật về trang chủ và dự án cùng ngôn ngữ. Không tự chuyển sau đếm ngược |

### H0–H6 · Thanh đầu và Hero

Căn H1 liên kết thương hiệu theo mép trái khung. H3 luôn có hai đích 44×44px, nền chung `--raised`, mục chọn có đường viền `--accent-ink`. Ở 320px đặt tên, H3 và nút menu biểu tượng 44px trên cùng hàng, có tên truy cập theo ngôn ngữ. Nếu chữ phóng lớn, cho tên xuống dòng hoặc tách hàng điều khiển. Giữ thứ tự Tab theo thứ tự nhìn thấy. H1 trong bảng là mã thành phần, chỉ tên ở H4 dùng thẻ `h1` trên trang chủ.

**H0 khi nhận focus (CR-D04, M6 P1-03).** Trên trang chủ, mọi bài và E1 ở cả hai ngôn ngữ, đặt `.skip-link` trước header. Khi có `:focus` hoặc `:focus-visible`, chính liên kết phủ toàn chiều rộng bằng `position: fixed; inset-block-start: 0; inset-inline-start: 0; width: 100%; box-sizing: border-box; z-index: var(--z-skip);`. Dùng nền `--bg` đặc, `border-bottom: 1px solid var(--rule)`, chữ `--ink`, đệm ngang 16px, dọc 8px. Dải cao ít nhất bằng chiều cao thực của hàng thương hiệu, kể cả khi tên xuống dòng. Không dùng `::before`.

Bọc nhãn trong `<span>` cao tối thiểu 44px, cho phép xuống dòng. Chỉ vẽ **một vòng focus** quanh nhãn bằng `outline: 3px solid var(--focus)` và `outline-offset: 3px`. Không vẽ thêm vòng trên dải hoặc chồng hai đường xanh. Chỉ có một điểm Tab. Không thay đổi chiều cao header hoặc vị trí nội dung. Không để lộ bất kỳ phần nào của tên phía sau, kể cả khi tắt JS (D07).

- **H4–H5 từ 768px** theo thứ tự Business Analyst, Dao The Vinh, Digital Banking · AI · Data, thanh nhấn, dẫn nhập C3, H6. Vai trò màu `--deep`, tên đậm 700 màu `--ink`, chủ đề 18/30 đậm 600 cách tên 12px. Dùng lưới, cỡ và khoảng đệm D04. Căn giữa ảnh trong cột phải, bo 16px, nền `--soft`, viền 1px `--rule`, giữ trọn đầu. Ở 1440px ảnh 304×380px, tên 64/74.
- **H4–H5 dưới 768px** đặt vai trò và chủ đề bên trái, ảnh bên phải theo D04. Chủ đề 14/21 đậm 600, cách vai trò 8px, ngắt giữa các chủ đề và giữ dấu phân cách đi cùng chữ. H1 38/46 chiếm trọn hàng tiếp theo, cách hàng trên 16px. Tiếp đến thanh nhấn, dẫn nhập và H6. Dùng một bộ nội dung, một ảnh.
- **Hai thanh Hero (CR-D05)** cùng màu `--accent`, dày `--hero-stroke` 3px. Thanh dưới cụm chuyên môn dài `--s9` (48px), căn trái, cách chữ hai phía 16px. Thanh ở đáy H5 dài `--s10` (64px), cách trái 24px từ 768px. Dưới 768px dùng `--s8` (40px) căn giữa để không bị góc ảnh cắt. D06 chỉ tác động chiều dài thanh ảnh khi xuất hiện.
- **H4** theo DOM của HeroSection gồm vai trò, tên trong `h1` duy nhất, chủ đề, ảnh 4:5, dẫn nhập rồi H6. Không đổi thứ tự Tab khi xếp lại cụm ảnh trên mobile. Dẫn nhập màu `--muted`, tối đa `--container-intro` (52ch). VI “Tôi phân tích yêu cầu đăng ký vay và viết đặc tả chức năng cho ứng dụng ngân hàng số.” EN “I analyzed loan application requirements and wrote functional specifications for a digital banking app.” H9 làm rõ bằng chứng về AI và Data. Không thêm hành động hoặc số liệu ở Hero.
- **H6** cách dẫn nhập `--s6`. “Xem dự án / View projects” nền cam tới `#projects`, tiếp theo “Xem CV (PDF, EN) / View CV (PDF, EN)” viền `--control`, khe `--s3`. Dưới 480px xếp dọc rộng hết cột. Từ 480px cho xuống hàng tự nhiên khi thiếu chỗ. H6 và HB dùng cùng `getPublicCvHref()`, `type="application/pdf"`, `hreflang="en"`. Khi có PDF, cả hai nút phải hiện trọn ở 390×844 và 1440×900 khi mở mới. D07 quy định khi thiếu PDF.

### H7 · Ba lối vào dự án

**Thứ tự đọc.** `section#projects[tabindex="-1"]` bắt đầu bằng h2 có số 01 ẩn với trình đọc và tiêu đề, rồi `p.lead`, sau đó ba `article` đúng thứ tự Mobile Customer App → Mobile Field System → GRIT.AI. Hai bài đầu chỉ in `badge` ở nhãn, công ty đã nêu trong câu dẫn. Bài ba in `typeLabel` · `projects[2].role` (Business Analyst & Product Owner). Nhãn nằm ngoài vùng bấm. Dùng `card.title`, `card.summary` và `card.ctaLabel` của chính từng bài. Chỉ GRIT.AI có `card.question`. Không lấy đoạn mở đầu bài chi tiết để thay tóm tắt.

| Vị trí theo thứ tự | VI | EN |
|---|---|---|
| Dẫn H7 | Hai dự án tại SmartSotek tập trung vào đăng ký vay và xác minh tại hiện trường, còn GRIT.AI là dự án cá nhân của tôi. | My two projects at SmartSotek covered loan applications and field verification, while GRIT.AI is my personal project. |
| BANK-01 · nhãn | Đăng ký vay | Loan applications |
| Tóm tắt | Tôi dựng prototype trên Visily và viết đặc tả chức năng (FSD) cho phần đăng ký vay. | I prototyped the loan application flow in Visily and wrote the functional specification document (FSD). |
| Lời mời | Xem phân tích đăng ký vay | Read the loan case study |
| BANK-02 · nhãn | Xác minh tại hiện trường | Field verification |
| Tóm tắt | Tôi phân tích việc bàn giao hồ sơ xác minh và xác định yêu cầu tích hợp BPM. | I analyzed case handoffs for field verification and defined BPM integration requirements. |
| Lời mời | Xem phân tích xác minh | Read the verification case study |
| GRIT.AI · loại | Dự án cá nhân | Personal project |
| Mục đích | GRIT.AI giúp sinh viên điểm danh bằng khuôn mặt và giảng viên theo dõi chuyên cần theo ca học. | Students check in with face recognition, and instructors track attendance by class session. |
| Câu hỏi | Hủy khi đang chụp có đồng nghĩa với xóa hồ sơ sinh viên? | Does canceling a scan delete the student record? |
| Lời mời | Xem bài phân tích và demo | Read the case study and watch the demo |

**P2-SS09-01 · BANK-02.** Lời mời trên thẻ Mobile Field System dùng cùng cách gọi bài phân tích như BANK-01. Bài nêu phạm vi bàn giao hồ sơ và tích hợp BPM, không hàm ý mô tả trọn quy trình xác minh theo trình tự.

**Một liên kết cho mỗi bài.** Mỗi article có đúng một `a[data-card]` đến đầu bài bằng `getProjectPath(meta.lang, slug)`, không hash. Mẫu dưới thay SLUG bằng `mobile-customer-app`, `mobile-field-system` hoặc `grit-ai`. Dùng id duy nhất. Tên truy cập lấy từ chữ hiển thị bên trong liên kết theo thứ tự DOM gồm tên bài, tóm tắt, câu hỏi nếu có và lời mời. Mỗi phần tử đóng góp một lần. Không dùng aria-labelledby hoặc aria-label để bỏ qua một phần chữ. Tóm tắt và câu hỏi vẫn đọc được trong luồng văn bản. Không thêm tên ẩn lặp, điều khiển lồng, lớp phủ hay sự kiện trên article. Cho phép chọn chữ.

```text
article
  p.meta
  a[data-card="SLUG"][href]
    div
      h3#t-SLUG
      p.summary
      p.question                  chỉ GRIT.AI
      span#c-SLUG                 lời mời và mũi tên aria-hidden
    span.poster[aria-hidden=true] chỉ GRIT.AI
```

**Nhịp riêng H7.** Giữ đường mở mục và `--s6` tới h2. Từ h2 tới lead dùng `--s2`, từ lead tới nhãn `--s4`, từ nhãn tới tên `--s3`, từ tên tới tóm tắt `--s2`, từ tóm tắt tới câu hỏi nếu có `--s2`, trước lời mời tối thiểu `--s3`. Nhãn dùng `--type-meta`, tên `--type-h3` đậm 700, đoạn và câu hỏi `--type-body`, lời mời `--type-nav`. Tách `a[data-card]` khỏi quy tắc `[data-page="home"] main .section a`. Dùng lưới co được, không để font điều hướng, inline-flex hoặc gạch chân lan sang văn xuôi. D06 quy định phản hồi.

**Hai ngân hàng.** Từ 1100px chia 6/6, khe `--s6` (ở khung 1120px mỗi cột rộng 548px), không kẻ dọc. Căn hàng nhãn, tên và lời mời theo cột cao hơn, để nội dung tăng chiều cao tự nhiên. Khi chưa hỗ trợ subgrid, giữ đúng DOM và đường mở bài. Dưới 1100px xếp dọc, cách `--project-space` (32px), không cộng đường chia hoặc đệm thừa. Hai sơ đồ và chú thích thuộc P5. Đầu ra chi tiết thuộc P4.

**GRIT.AI.** Sau ngân hàng cuối dùng `--s7` / đường `--hairline` màu `--rule` / `--s7`. Dải chiếm toàn hàng. Từ 1100px chia liên kết thành hai cột bằng nhau, khe `--s6`, chữ trái và poster phải căn đầu hàng tên. Dưới 1100px đọc tên → sản phẩm → câu hỏi → lời mời → poster, cách ảnh `--s4`. Poster rộng theo cột, giới hạn 68ch ở bản xếp dọc, tỷ lệ 16:9, bo `--radius-media`. Bấm ảnh mở cùng bài. Với lề 16px, ở 320px và 390px ảnh dự kiến rộng 288px và 358px, cao lần lượt 162px và khoảng 201px. Không đặt nút Play, player, MP4, tải trước hay prefetch video trên trang chủ, kể cả hover. Bảng quyết định chỉ xuất hiện tại P5.

### P5 · Hai sơ đồ phạm vi (CR-D02)

Dùng `page.diagram` theo ngôn ngữ của từng bài cho hình và danh sách HTML. Nền `--panel`, đệm 24px, chỉ bo khung ngoài. Bản trong bài rộng hết cột đọc và cao theo nhãn. Nhãn nghiệp vụ Open Sans 600, tối thiểu 16/26px. Tiêu đề nhóm và nhãn nhánh theo quy định dưới đây. Biểu tượng SVG nét 1.5px `--accent-ink`, không tô đặc, `vector-effect: non-scaling-stroke`. Đường nối 1.5px dùng `--control`, đường phân nhóm dùng `--rule`. Đặt nhãn trực tiếp cạnh biểu tượng, cho ngắt bằng `tspan` khi cần. Không dùng hộp viền xám quanh từng nhãn, mũi tên, số bước hoặc nét chạy.

**BANK-01 · Functional Scope Map (R2-D02).** Tâm “Đăng ký vay” / “Loan registration” đậm 700 màu `--ink`, có nét ngắn `--accent-ink` bên dưới. Bốn vệ tinh C05 cân quanh tâm. Phía trên là chọn sản phẩm (biểu tượng thẻ sản phẩm) và thông tin khách hàng (hồ sơ cá nhân). Phía dưới là thiết lập khoản vay (thanh điều chỉnh) và tải tài liệu (tờ tài liệu). Bốn đường mảnh vô hướng nối tâm với từng cụm, dừng cách nét và chữ 8px. Không nối các vệ tinh với nhau. Giữ nhịp dọc P5 đã duyệt ở desktop, tham chiếu 336–348px với cùng khung và cỡ chữ chuẩn. Đo lại khi nhãn thay đổi. Bốn nhãn nhánh dùng `--ink` 16/26 đậm 700. Cho khung cao thêm khi chữ xuống dòng hoặc zoom, không khóa chiều cao.

**BANK-02 · Actors & Responsibilities Map (R2-D01).** Từ 640px, hai tầng chiếm trọn chiều rộng, mỗi tầng có tiêu đề 14/21 đậm 600. Kẻ ngang 1px `--rule` giữa hai tầng. Tuyệt đối không dùng mũi tên hoặc đường nối trong sơ đồ.

- **Các nhóm tham gia / Participating teams** gồm Call Center, Field Admin và Field Visit trên một hàng ba cột bằng nhau, đồng cấp, cùng độ đậm và cỡ biểu tượng nhóm. Không thêm BPM làm bên thứ tư.
- **Phạm vi công việc / Work in scope** dùng lưới **2×2** cân đối, hai cột bằng nhau trên toàn tầng. Hàng trên gồm Phân công hồ sơ (danh sách) và Xác minh tại chỗ (checklist). Hàng dưới gồm Báo cáo hằng ngày (báo cáo) và Quản lý tài liệu (thư mục). Căn trái biểu tượng và nhãn trong từng ô. Không xếp dọc dưới Call Center hoặc ghép từng việc với một bên.

**Bản hẹp và chú thích (CR-D07, CR-M06).** Một `figure` cho mỗi hình. SVG trang trí `aria-hidden="true"` không nhận focus. Danh sách HTML luôn có trong DOM, chỉ ẩn về thị giác từ 640px khi bản đồ đủ chỗ. Dưới 640px bỏ SVG khỏi bố cục, đệm 16px, dùng nhãn và `ul` phẳng, cách mục 8px. BANK-01 dùng `mobileListHeading` và bốn nhánh. BANK-02 dùng `teamsHeading` và `scopesHeading` với hai danh sách 3 và 4 mục. Giữ alt, một ngôn ngữ cho mỗi hình và một lần đọc mỗi nhãn. Một figcaption từ `diagram.caption` nêu nguồn CV và giới hạn về trình tự, không nối thêm sequenceNote. Hộp giới hạn sát hình nêu ranh giới về dữ liệu hoặc tích hợp.

### H8–HB · Kinh nghiệm, năng lực, học vấn và liên hệ

**Bố cục H8–HA.** Dùng một trục trái, tối đa 68ch cho văn xuôi. Giữa các nhóm dùng `--s7`, sau nhãn `--s3`, trước liên kết `--s2`. Giữ h3 ở H8–H9 đậm 700 màu `--ink`. Cho liên kết xuống hàng, để nhãn cạnh đúng nội dung khi thu hẹp. Bỏ các đường kẻ phụ giữa từng dòng, cột nhãn trống và các hàng đầu ra lặp lại. Không dùng lead riêng cho H8 hoặc H9.

**H8 · Kinh nghiệm / Experience.** Một vị trí SmartSotek Company Limited. Dưới tên công ty là IT Business Analyst · 08/2025 – 03/2026 · Nhóm 5 người / Team of 5. Tiếp theo là `summary` trách nhiệm chung và hai `projectLinks` dẫn thẳng tới đầu Mobile Customer App rồi Mobile Field System cùng ngôn ngữ. Giữ dự án cá nhân ở H7 và bài riêng. Danh mục công cụ đặt tại H9.

**H9 · Năng lực / Skills.** Mỗi nhóm hiện trọn `title`, `description`, nhãn “Công cụ và phương pháp / Tools and methods”, `toolsLine` và một `evidenceLinkLabel` theo `evidenceHref`. Không cắt câu theo vị trí hoặc chỉ lấy hai công cụ cuối. Công cụ minh họa kỹ năng chung, không gán toàn bộ vào một dự án. Đường dẫn dưới đây tính từ gốc `/vi/` hoặc `/`, riêng hash giữ nguyên trang hiện tại.

| Nhóm và công cụ | Liên kết VI / EN | Đích và nội dung phải thấy ngay sau điều hướng |
|---|---|---|
| Digital Banking · Draw.io · Visily · Lark | Xem hai bài ngân hàng / See both banking case studies | `#projects` hiện câu dẫn phân biệt đăng ký vay và xác minh tại SmartSotek với dự án cá nhân |
| AI · Claude Code · Codex | Xem vai trò của tôi trong GRIT.AI / See my role in GRIT.AI | `projects/grit-ai/#contribution` mở bằng việc viết đặc tả và điều phối công cụ lập trình AI. Tách khỏi cách dùng AI hỗ trợ BA nói chung |
| Data · SQL · ERD · DBeaver | Đọc về phần hỗ trợ ERD / My role in ERD modeling | `projects/mobile-customer-app/#contribution` mở bằng việc hỗ trợ Senior BA phân tích lược đồ và lập ERD. Chỉ mô tả phần việc |

**HA · Học vấn / Education.** Đọc trường, kỳ, chuyên ngành, GPA và học bổng trước hai khóa đào tạo và chứng nhận. Hoạt động dùng `details` mặc định đóng, `summary` mở bằng Enter, Space hoặc chạm. Bỏ dòng học phần khỏi giao diện, giữ dữ liệu nguồn. Giữ cụm cuối “mại (TMU)” hoặc “University (TMU)” cùng nhau, cho phép ngắt phần còn lại. Ngày 24/12/2026, chủ hồ sơ xác nhận đang học tại TMU. Hiển thị “09/2024 – nay” (VI) và “Sep 2024 – Present” (EN), bỏ ghi chú về tháng lập CV.

**HB và P6 (CR-D12, R2-D06).** Kết trang chủ, bài và E1 bằng dải liên hệ nền `--soft`, chữ căn theo khung trang, đệm dọc 24px. Email là CTA chính duy nhất trong dải, nền `--accent`, chữ `--ink`, hiển thị địa chỉ C5 có thể chọn, trùng `mailto:`. Cho ngắt địa chỉ dài, không chèn ký tự vào dữ liệu sao chép. Sau email, đặt **Sao chép email / Copy email** và **LinkedIn** cùng cấp, viền `--control`, chữ 600, cách nhau 12px, cho xuống hàng khi thiếu chỗ. GitHub rồi CV (PDF, EN) là liên kết phụ gạch chân ở hàng kế. Giữ `footer.line` và tách `#top` về đầu trang hiện tại. Cùng thứ tự DOM và Tab trên hai trang chủ, sáu bài và hai trang lỗi. Chỉ trang chủ có số 05. D06–D07 quy định focus và sao chép.

### P1–P6 · Khung đọc Case Study

Trên cả ba bài VI/EN, áp dụng `text-wrap: balance` cho tiêu đề `h2` và `h3` dài để tránh một từ đứng riêng ở dòng cuối, nhất là câu hỏi G03. Cho phép ngắt dòng theo chiều rộng cột, không chèn ngắt dòng cố định.

**P2-03 · BANK-01 EN.** Giữ nguyên tiêu đề `h2#evidence` “Four features” và `text-wrap: balance`. Ở 320–360px, kiểm tra cả hai từ hiển thị rõ, ngắt dòng cân đối khi cần, không cắt chữ hay tràn ngang.

- **P1–P2.** Đặt liên kết “Tất cả dự án / All projects” trước loại dự án, h1 duy nhất và câu hỏi `header.subtitle`. Cả CaseStudyHeader và bố cục dự phòng chỉ hiện ba cặp đầu của `header.facts`. Dải thông tin dùng `dl` nền `--panel`, viền ngang 1px `--rule`, đệm 16px, khe 12px. Thứ tự là tổ chức hoặc loại dự án, vai trò, thời gian. Từ 768px, chia phần rộng còn lại sau khi trừ đệm và khe theo **38% / 34% / 28%** bằng `minmax(0, 38fr) minmax(0, 34fr) minmax(0, 28fr)`. Căn đầu từng cặp, nhãn 14/21 cách giá trị 4px, cho ngắt theo từ và giữ “Company Limited” cùng dòng khi đủ chỗ. Dưới 768px xếp dọc. Hai bài ngân hàng dùng “Thời gian làm việc / Employment period” theo C03. Quy mô nhóm chỉ hiện ở H8. GRIT.AI dùng vai trò G01 và kỳ cá nhân “09/2026 – nay / Sep 2026 – Present”.
- **P3 (CR-D10)** từ 1100px, mục lục trái 220px sticky cách đáy header thực tế 16px, cách thân bài 48px, cuộn trong chiều cao còn lại nếu cần và dừng trước HB. Dưới 1100px dùng `details` sau dẫn nhập. Nhãn “Mục lục / Contents” 16/24 đậm 700 màu `--ink`, cách nhóm link 12px. Các link 15/22 đậm 400, đệm 8×12px, cao tối thiểu 44px. Đường dọc liên tục 1px `--rule` ở mép trái danh sách. Đoạn cam 3px `--accent-ink` đè lên đường này đúng chiều cao link `aria-current="location"`, kể cả khi nhãn xuống hai dòng. Giữ cùng dấu hiệu khi mở mục lục hẹp. Không làm lệch chữ khi chuyển mục.
- **Neo và mục lục.** Dùng `tocLabel` cho nav, `tocToggleLabel` cho summary và `sections[i].title` cho link tương ứng với `h2[id][tabindex="-1"]`. Hai bài ngân hàng theo `#context → #contribution → #evidence`. GRIT.AI theo `#context → #walkthrough → #contribution → #evidence` khi có video. Chỉ một mục lục hoạt động ở mỗi kích thước, không nhân đôi id. CaseStudyBody nhận slot diagram của từng bài ngân hàng hoặc video và decision-matrix của GRIT.AI. Đồng bộ SiteHeader và CaseStudyToc với video thực được truyền vào Body. Đường dự phòng của ProjectLayout chỉ xét slot video trực tiếp khi dùng chính đường đó.
- **P4.** Cột đọc tối đa 68ch, căn trái. Giữa các mục dùng `--s9`, giữa đoạn `--s4`. Trả lời câu hỏi P2 ngay ở bối cảnh trước hình hay video. Số đoạn bối cảnh / đóng góp / dẫn chứng lần lượt là 2/2/1 ở BANK-01, 2/1/1 ở BANK-02, 2/2/1 ở GRIT.AI. Mỗi phần đóng góp kết bằng hai đầu ra trong `WorkRows` dùng `dl`, `dt` từ `deliverablesTitle`, `dd` chứa `ul` từ `deliverables`. Kẻ trên 1px `--rule`, đệm dọc 12px. Nhãn 14/21 đậm 600 màu `--muted`, giá trị 16/26 màu `--ink`, khe 16px. Khi thiếu chỗ xếp dọc, khe 4px. Mẫu này dành cho P4.
- **P5.** Giữ đoạn dẫn cạnh minh họa. Hộp giới hạn theo ngôn ngữ đặt sau dẫn chứng, nhãn đậm 600, viền trái 3px `--accent-ink`, nền `--panel`, đệm 16px. Nêu phần chưa nói ở chú thích, không lặp bối cảnh. Không đưa dữ liệu thật, giao diện nội bộ, KPI hoặc kết quả kiểm thử giả vào bài.
- **P6.** Sau đường chia, tên đích đậm 700 kèm →. `nextProject.href` khớp `getNextProjectHref` theo từng locale. Mobile Customer App → Mobile Field System → GRIT.AI → trang chủ cùng ngôn ngữ tại `#projects`. Ở bài cuối chỉ hiện “Tất cả dự án / All projects” một lần. Link phụ “Liên hệ / Contact” tới `#contact` cùng bài. Cách HB `--s7` (32px), không cộng khoảng cách mục lớn. Phân biệt P6 với phục hồi P1 tại D06.

| Bài | Câu trả lời sớm và giới hạn phần việc |
|---|---|
| Mobile Customer App | Phân biệt vòng đời khoản vay với phần đăng ký. Prototype Visily mô tả thao tác của bốn chức năng. FSD nêu quy tắc, logic, ánh xạ API, kiểm tra dữ liệu, ngoại lệ. Đầu đóng góp nêu rõ hỗ trợ Senior BA về lược đồ và ERD. |
| Mobile Field System | Mở bằng yêu cầu tích hợp BPM cho điều phối hồ sơ và xử lý kết quả. Phần đóng góp nêu ba nhóm bàn giao. Hai đầu ra mô tả luồng của bốn nghiệp vụ và FSD. Không nhận triển khai BPM. |
| GRIT.AI | Đặt mục tiêu điểm danh theo ca cạnh tình huống hủy và kết quả minh họa B khi xác minh thành công. Sau video, mở đóng góp bằng vai trò G02 rồi tách quyết định về hồ sơ và ảnh. |

### P5 · GRIT.AI và quyết định CF03

**`GritVideoPlayer` · `#walkthrough`.** Sau hai đoạn bối cảnh, dùng khung 16:9 với poster sạch, không vẽ nút Play giả. Dùng `<video controls preload="none">` với điều khiển gốc, không tự phát. Hiện giới hạn nguồn ngay cạnh video. Hai cảnh mở đầu từ hai nguồn riêng, video đã biên tập không chứng minh cùng giao dịch hoặc tốc độ xử lý. Khi lỗi áp dụng D07.

**Phụ đề V3.** MP4 V3 đã có phụ đề tiếng Việt đốt sẵn trong hình. Giữ đủ hai `<track kind="captions">` WebVTT với `srclang="vi"` và `srclang="en"`. Không đặt thuộc tính `default` trên bất kỳ track nào và không tự bật WebVTT khi phát. Người xem có thể bật, đổi ngôn ngữ hoặc tắt WebVTT. Hiển thị cue bằng Open Sans qua `video::cue` theo D03, kể cả toàn màn hình.

**Bản chữ.** Dưới khung đặt chú thích “Video minh họa sản phẩm / Product walkthrough” và transcript đầy đủ theo ngôn ngữ trang trong `<details>` có `<summary>` rõ nghĩa. Khi mở, chừa khoảng cách trên tối thiểu `var(--s3)` (12px) cho khối `.transcript` ngay sau `<summary>`. Vòng focus bàn phím của `<summary>` không được chạm hoặc che bất kỳ pixel nào của dòng đầu “Phiên 01” hay dòng tương ứng ở bản EN. Dùng `walkthrough.sessionLabel` (“Phiên / Session”) và `transcript[locale]`, giữ ghi chú phiên 06.

V3 ở preview nội bộ dùng 17 cue cho mỗi ngôn ngữ, giữ nguyên nguồn và giới hạn G04. Khi không có video hợp lệ cho preview, bỏ player, mục `#walkthrough` ở thân bài, mục lục và liên kết đổi ngôn ngữ. Lỗi phát tạm thời vẫn giữ mục, bản chữ và phương án D07. Luôn giữ `#evidence`. Ngày 24/12/2026, chủ hồ sơ xác nhận quyền công bố G04 và duyệt đủ 90 giây giọng đọc của bản V3.

**Đích phát hành.** Ngày 24/12/2026, chủ hồ sơ chốt `SITE_URL = https://daothevinh17102020-pixel.github.io` cho website tĩnh trên GitHub Pages qua kho độc lập. Giữ kho `GIRT.AI` ở chế độ riêng tư.

**`GritDecisionMatrix` · `#evidence`.** H2 và mục lục dùng câu hỏi “Khi nào cần giữ hồ sơ?” / “When should the record be kept?”. Đoạn dẫn nêu xác nhận hủy làm camera dừng chụp, còn hồ sơ và ảnh cần xét điều kiện riêng. Tiếp đến là `priorityNote` nêu rõ **D ưu tiên** khi chưa xác minh an toàn trước quyết định. Đặt `decisionMatrix.title` làm caption bảng và h3 của nhóm thẻ hẹp, “Xử lý hồ sơ và ảnh khi hủy đăng ký khuôn mặt” / “Student records and photos after a canceled face scan”. Không lấy lại h2 làm caption.

Từ 640px dùng bảng HTML bốn cột **Nhánh / Điều kiện / Hồ sơ sinh viên / Ảnh và thao tác**, mã nhánh là `th scope="row"`, chữ căn trái và trên, đệm ô 12px, chia hàng 1px `--rule`. Dưới 640px chuyển từng hàng thành thẻ phẳng xếp dọc, nền `--panel`, đệm 16px, khe 12px. Cả hai bố cục lấy đủ bốn hàng A–D từ `decisionMatrix.rows`, hiện đủ nhãn và giá trị theo cùng thứ tự, không kéo ngang, không thu chữ. Chỉ một bản được đọc. Theo [CF03](../docs/diem-danh/srs/enrollment-userflow.md#hủy-đăng-ký-an-toàn-cf03), hàng A luôn hiện cả `record` và `photos`, kể cả trên thẻ mobile khi chưa lưu ảnh.

| Nhánh | Điều kiện · Condition | Hồ sơ sinh viên · Student record | Ảnh và thao tác · Photos and actions |
| --- | --- | --- | --- |
| A · VI | Sinh viên đang quét tiếp hoặc hồ sơ chưa từng lưu ảnh. | Giữ hồ sơ. | Dọn ảnh chụp dở nếu có. Nếu chưa lưu ảnh thì không cần dọn. |
| A · EN | The student resumed a scan, or no photo has ever been saved for this record. | Keep the record. | Clear any photos from the incomplete scan. If none were saved, there is nothing to clear. |
| B · VI | Đăng ký mới đã lưu ảnh nhưng chưa hoàn tất. Sinh viên có lịch sử điểm danh, có điểm chuyên cần hoặc đã ghi danh từ hai lớp trở lên. | Giữ hồ sơ và dữ liệu học tập. | Dọn ảnh chụp dở. |
| B · EN | A new registration has saved photos but is incomplete. The student has attendance history, an attendance score or enrollment in at least two classes. | Keep the record and its academic history. | Clear the incomplete scan’s photos. |
| C · VI | Đăng ký mới đã lưu ảnh nhưng chưa hoàn tất. Sinh viên chưa có lịch sử điểm danh, chưa có điểm chuyên cần và ghi danh dưới hai lớp. | Xóa hồ sơ. | Dọn ảnh chụp dở. |
| C · EN | A new registration has saved photos but is incomplete. The student has no attendance history, no attendance score and enrollment in fewer than two classes. | Delete the record. | Clear the incomplete scan’s photos. |
| D · VI | Tra cứu hồ sơ gặp lỗi hoặc hệ thống chưa thể xác minh việc xóa là an toàn. | Giữ nguyên hồ sơ. | Giữ nguyên toàn bộ ảnh. Báo lỗi và cho sinh viên thử hủy lại. |
| D · EN | The record lookup fails or the system cannot verify that deletion is safe. | Leave the record unchanged. | Leave all photos unchanged. Show an error and let the student retry cancellation. |

Làm nổi D bằng nhãn chữ và nền `--soft`. Không suy từ lỗi tra cứu ra C. C yêu cầu xác minh đủ **tất cả** điều kiện. Ở D, báo lỗi và thử hủy lại nằm trong cột cuối. Giữ `decisionMatrix.closing` theo nguồn.

**Ví dụ tiêu chí nghiệm thu cho nhánh B / Sample acceptance criterion for case B.** Sau bảng hoặc nhóm thẻ, trình bày `acceptanceExample` có `rowId: 'B'`. Dùng `labels.given/when/then` theo locale. Điều kiện là đăng ký mới đã lưu một phần ảnh và có lịch sử điểm danh. Khi xác nhận hủy và xác minh thành công, kết quả mong đợi là giữ hồ sơ cùng lịch sử và dọn ảnh dở. Giữ ghi chú đây là ví dụ từ quy tắc nghiệp vụ, không phải kết quả kiểm thử. Đặt giới hạn nguồn sát ví dụ.

## D06 · Phản hồi thao tác và chuyển động

Chỉ chuyển động bằng `transform` và `opacity` với `--ease-out`. Đổi màu, viền và trạng thái ngữ nghĩa ngay. Không dùng `transition: all`, không chuyển động chiều rộng, độ dày viền, vị trí bố cục hay màu nền. Hiệu ứng hover chỉ áp dụng khi thiết bị hỗ trợ hover. Chạm một lần kích hoạt đích.

| Thành phần | Trạng thái và phản hồi | Bàn phím và giới hạn |
|---|---|---|
| H0 | Hiện ngay dải D05 khi Tab đầu tiên, ẩn khi mất focus. Không chuyển động hoặc đẩy trang | Enter đưa focus tới `#main` bên dưới header. Tab tiếp tục theo DOM. Shift+Tab trở về H0 vẫn thấy đủ nhãn và viền |
| H6 và email HB | Cao tối thiểu 48px, đệm 12×20px, chữ 600, khe 8px. Nút chính đổi nền theo D02, chữ luôn ink. Nút phụ hover raised, nhấn soft. Khi nhấn, lớp nền trang trí hiện bằng opacity trong 140ms | Vòng focus `--focus` 3px cách 3px trên nền trắng. Enter mở link, Enter hoặc Space kích hoạt button. Không dịch vùng bấm |
| Link trong bài | Gạch chân 1px cách chữ 3px, đổi sang deep khi hover hoặc focus. Giữ nét gốc, tăng opacity của nét liền kề 1px từ 0 lên 1 trong 120ms để đạt 2px | Với link nhiều dòng, giữ gạch dưới từng dòng và đổi ngay độ dày khi không thể ghép hai nét. Không dựa vào màu |
| H7 · a[data-card] | Tên và lời mời có hàng cao tối thiểu 44px mỗi hàng, gạch dưới 1px cách chữ 3px. Hover hoặc focus-visible tăng gạch 2px, lời mời chuyển --deep, chỉ mũi tên dịch 3px trong --duration-nav. Active giữ nguyên hộp và dấu nhận diện | Một vòng --focus 3px cách 3px quanh liên kết. Tab và Shift+Tab qua ba đích theo DOM. Enter, click hoặc chạm tên, lời mời hay poster mở cùng href. Space giữ hành vi link gốc |
| P6 | Hover hoặc focus-visible dịch mũi tên 3px trong --duration-nav, trả về khi rời. Active không dịch vùng bấm | Vòng focus bao link hiện hành, hai đích đọc tiếp và liên hệ độc lập |
| H2 | Mục hiện tại gạch 2px. Menu dùng details và summary, mở bằng Enter, Space hoặc chạm. Nền hiện bằng opacity trong 160ms | Khi có JS, Escape trả focus về summary, bấm ngoài đóng menu, chọn link đóng menu trước khi đo và đưa focus tới đích. Mục đã đóng không nhận Tab |
| HB · `#contact` (R2-D07) | Khi kích hoạt liên kết nội bộ từ điều hướng hoặc P6, đưa focus đến `<h2 id="contact" tabindex="-1">` của HB trên trang chủ, bài và E1. Giữ tiêu đề dưới header theo D04 | Vòng `--focus` chỉ bao tiêu đề khi dùng bàn phím. Chỉ dùng một `id="contact"` và gắn các thao tác sao chép với vùng HB. Không đặt `tabindex` hoặc vòng focus trên cả dải footer. Tab kế tiếp tới email |
| H5 | Khi ảnh sẵn sàng, thanh nhấn dài thêm một lần trong 280ms bằng `scaleX(.875)` tới `scaleX(1)`, gốc trái | Ảnh, tên và CTA hiện ngay. Không khởi động lại khi cuộn. Không chạy khi dùng DTV |
| P3 | Khi tiêu đề qua đáy header cộng 16px, chuyển `aria-current="location"` và đoạn 3px theo D05. Chữ `--deep` đậm 600, nền `--soft` hiện bằng opacity trong 160ms | Mỗi lần chỉ một mục hiện tại trong mục lục đang hiển thị. Đồng bộ khi vào bằng hash và khi cuộn đến cuối bài. Khi cập nhật mục hiện tại theo cuộn, không giành focus, tự mở details, ghi lịch sử hoặc kéo trang. Khi Back/Forward, phục hồi trạng thái theo bước 11 bên dưới |
| Hình ngân hàng và bảng P5 | Hiện ngay mọi nhãn, chú thích, đường nét và ô dữ liệu. Giữ tĩnh cả khi chạm | Không tabindex, hover, chọn đáp án hoặc điều hướng từ dẫn chứng tĩnh. Poster H7 thuộc liên kết mở bài |

Áp dụng `prefers-reduced-motion: reduce` cho cả trang và trang lỗi. Đưa thời lượng về 0ms, tắt animation và cuộn mượt, giữ mũi tên đứng yên. Thanh ảnh hiện ở chiều dài cuối, gạch chân, nền chọn và focus phản hồi tức thì. Không ẩn nội dung chờ JS, không cuộn cưỡng bức, tự phát âm thanh hoặc video. Với `GritVideoPlayer` trên Firefox, khi Back/Forward với `preload="none"`, riêng trạng thái `networkState === NETWORK_NO_SOURCE` không đủ để báo lỗi phát lại. Áp dụng điều kiện ở D07. Không để header, overflow hoặc menu cắt vòng focus.

**Vòng focus H7 và P3.** Dùng chung `scroll-margin-block-end: var(--s2)` cho liên kết thẻ, summary mục lục và liên kết mục lục. Khoảng cuộn 8px chứa cả viền 3px và khoảng cách 3px, kể cả khi làm tròn tọa độ. Trên mọi trang, đặt `scroll-padding-bottom: var(--s4)` trên `html` để chừa chỗ cho viền focus ở đáy viewport. Giữ khoảng cuộn trên của trang theo D04 và giữ nguyên bố cục.

### Điều hướng và phục hồi điểm đọc

1. H0 là điểm Tab đầu. Sau thương hiệu là nav rộng nếu hiện, VI/EN, rồi summary và nav thu gọn nếu hiện. Khi tải, `hashchange` và `pageshow`, dùng `getAlternatePath` giữ slug và neo hợp lệ của trang đối ứng. Bỏ hash không có đích. Chỉ giữ `#walkthrough` nếu GRIT.AI có video. E1 giữ link locale tĩnh khi mở URL lạ.
2. H6 tới `section#projects[tabindex="-1"]`. Focus ở section, vòng bàn phím chỉ quanh h2. Tab kế tới liên kết đầu, không tự chọn thẻ. Khi mở bài từ H7, lấy `currentTarget` là a. Chỉ lưu với Enter hoặc click chính chưa bị hủy. Bỏ qua Ctrl/Cmd, Alt, Shift, nút giữa và mở tab mới. Để href điều hướng tự nhiên.
3. Lưu `{home, path, slug, top}` trong `history.state.cardOrigin` bằng replaceState giữ các trường khác, và `sessionStorage["portfolio:card"]` theo tab. home là pathname `/` hoặc `/vi/`, path là pathname bài cùng locale, top hữu hạn từ `closest('article').getBoundingClientRect().top` ngay trước khi mở.
4. P1 là `a[data-back-to-projects]` về `getHomePath(locale) + '#projects'`. Khi vào bài, lấy và tiêu thụ bản chờ chưa đánh dấu returning, kiểm home, path, slug và referrer cùng origin từ đúng trang chủ. So pathname qua URL, bỏ query và hash. Giữ cardOrigin ở entry bài qua hashchange. Chỉ khi P1 được kích hoạt hợp lệ mới ghi bản có `returning: true` vào storage. P6, H8, H9, đổi ngôn ngữ và mở thẳng không tạo nguồn H7.
5. Khi về home qua `pageshow`, ưu tiên state của đúng entry nếu persisted hoặc back_forward. Với P1 về `#projects`, tiêu thụ bản returning một lần sau khi đối chiếu referrer đúng bài, home, slug, path và top. Tìm link theo cả slug và pathname. Giữ state cần cho Back → Forward → Back. Không áp tọa độ cũ vào reload thường, URL chia sẻ hoặc lần mở mới.
6. Chờ `document.fonts.ready` và bố cục ổn định, dùng `focus({preventScroll:true})`, chỉ bù sai lệch top article nếu vượt 1px. D08 đo riêng ba sai lệch. Nếu referrer thiếu khi cần đối chiếu, storage bị chặn, JSON hỏng hoặc dữ liệu không khớp, bỏ bản không tin cậy và giữ đường về bản địa hóa cùng lịch sử gốc.
7. **P3 · Vị trí đọc khi đổi ngôn ngữ (QU04).** Khi có JS, dù vào thẳng neo hợp lệ hay chọn từ mục lục, giữ đúng bài, slug, locale và fragment của từng bước. Nếu người đọc đang ở tiêu đề và chưa chủ động cuộn đi, sau khi đổi ngôn ngữ và sau mỗi lần Back hoặc Forward, tiêu đề `h2` tương ứng phải nằm trọn dưới header sticky trong viewport khi bố cục ổn định. Nếu đã cuộn đọc giữa nội dung, tôn trọng điểm đọc của lượt đó khi quay lại, không kéo về đầu mục chỉ vì URL còn hash.
8. Giữ điều hướng gốc bằng `href`, thứ tự lịch sử và thao tác bàn phím của `details`/`summary`. Không thêm bước trung gian hoặc làm mất lượt Forward. Dù mục lục mở hay đóng, không giành focus để căn trang. Khi cuộn, không tự mở mục lục. Đồng bộ `aria-current="location"` theo vị trí đọc ở hàng P3, độc lập với focus và trạng thái mở. Giữ quy tắc H7/P1 ở bước 2–6 và giới hạn khi tắt JS ở D07.
9. **Điểm đọc của khung bài (QU04).** Quy tắc giữ điểm đọc khi quay lại còn áp dụng khi mở bài không có hash rồi tự cuộn, và khi đã cuộn giữa nội dung sau khi vào bằng URL có neo hoặc qua P3. Trên mỗi mục lịch sử, lấy vị trí thực ngay trước khi rời làm mốc. Khi quay lại và bố cục đã ổn định, giữ cùng đoạn đang đọc ở vị trí tương ứng dưới header sticky. Nếu Tab hoặc Shift+Tab đã cuộn trang để hiện liên kết đổi ngôn ngữ, lấy vị trí sau lần cuộn đó ngay trước Enter. Dùng điều hướng gốc và giữ fragment hợp lệ, hoặc giữ URL không hash nếu lượt đó không có hash.
10. **Đổi ngôn ngữ sau khi chọn neo P3 (QU04).** Khi có JS, ngay khi URL nguồn đã có fragment hợp lệ, kích hoạt liên kết ngôn ngữ trên header phải tới đúng bài và neo tương ứng, kể cả khi trình duyệt chưa xử lý `hashchange`. Forward phải trở lại đúng neo ở bản dịch và cả hai lần Back phải về đúng neo ở bản nguồn theo chuỗi D08. Giữ hành vi liên kết gốc và quy tắc lọc neo ở bước 1. Ở lượt đã cuộn khỏi tiêu đề, yêu cầu đúng neo áp dụng cho URL. Điểm đọc theo bước 9.
11. **QU04 · Q2/Q8 · Trạng thái `<details>` khi trở lại bài (P1-SS09-01).** Với JS, lưu riêng trạng thái mở/đóng của bản chép lời video GRIT.AI và mục lục hẹp `.case-toc-mobile` trong `history.state` của từng mục lịch sử. Giữ các trường khác, kể cả `cardOrigin`, không thêm mục lịch sử. Chỉ phục hồi theo đúng mục khi Back/Forward, kể cả khi trình duyệt dựng lại trang (`pageshow.persisted=false`, không có bfcache). Không chuyển trạng thái sang bản dịch vừa mở, lần mở mới, URL chia sẻ hay lần tải lại thường.
    - Nếu mở mục lục rồi cuộn mà chưa chọn mục, giữ trạng thái mở khi trở lại. Khi chọn liên kết neo trong mục lục để đi ngay trong tab hiện tại, vẫn đóng mục lục trước khi trình duyệt tới neo. Giữ hành vi gốc với phím bổ trợ và nút giữa. Không tự mở khi cuộn, ép cuộn hoặc giành focus. Khi tắt JS, giữ D07.
    - Sau khi đổi VI ↔ EN rồi Back → Forward → Back, ở từng lần trở lại, bố cục ổn định phải trả đúng dòng đang đọc hoặc H2 ở vị trí cũ dưới header theo bước 7–9. Áp dụng cả khi không hash, có `#walkthrough` hoặc `#evidence`, đang đọc giữa hay sau bản chép lời. Giữ nguyên `scrollY` mà mất dòng do `<details>` tự đóng vẫn là lỗi.
    - **FIX-R3 · P1-SS09-03.** Trong cùng tài liệu, phân biệt tạo fragment mới với Back/Forward về mục lịch sử đã có. Khi tạo fragment, giữ trạng thái sau thao tác chọn neo. Khi `popstate` phục hồi mục cũ, đặt lại từng `<details>` theo `event.state?.openDetails?.[key] === true`. Khóa vắng mặt, kể cả khi `event.state` là `null`, nghĩa là đóng mặc định như khi `savePanels` so sánh. Phục hồi trước khi `hashchange` lưu trạng thái để tránh giữ khối mở của mục vừa rời hoặc ghi ngược `true` vào mục cũ.
    - **FIX-R4 · P1-SS09-03 · Tạo fragment mới.** Khi người dùng kích hoạt liên kết nội trang có cùng `origin`, `pathname` và `search`, với `hash` khác rỗng và khác `location.hash`, giữ nguyên các khối đang mở như bản chép lời video GRIT.AI. Nếu liên kết nằm trong `.case-toc-mobile`, vẫn đóng mục lục hẹp trước khi tới neo. Lưu trạng thái sau thao tác vào mục lịch sử mới, kể cả khi trình duyệt phát `popstate` với `event.state === null` trong lúc tạo fragment.
    - **Back/Forward về mục đã có trong cùng tài liệu.** Trước khi `hashchange` lưu trạng thái, đặt lại từng `<details>` theo `event.state?.openDetails?.[key] === true`. Thiếu khóa hoặc `event.state === null` nghĩa là đóng mặc định (`false`). Không được ghi tạm `openDetails[key] === true` vào mục nguồn cũ đang được phục hồi nếu mục đó thiếu khóa hoặc đã lưu `false`.
    - **FIX-R5 · P1-A01 + P1-A02 · Liên kết fragment trong cùng tài liệu.** Với mọi liên kết có cùng `origin`, `pathname`, `search` và `hash` khác rỗng, kể cả khi `link.hash === location.hash`, giữ các khối `<details>` đang mở (gồm bản chép lời GRIT.AI) và bảo toàn `cardOrigin` nếu có. Nếu chọn liên kết trong `.case-toc-mobile`, vẫn đóng mục lục hẹp trước khi tới neo. Giữ trạng thái sau thao tác cả khi trình duyệt phát `popstate` với `event.state === null`. Chọn lại cùng hash không phải là Back/Forward.
    - **P1-A02 · Điểm đọc giữa hai fragment.** Chỉ khi `link.hash !== location.hash`, ngay trước khi rời mục lịch sử hiện tại, lưu `scrollY` vào `history.state.fragmentScrollY` của chính mục đó. Giữ các trường khác, không tạo hoặc sửa `openDetails` nếu trạng thái các khối không đổi. Khi Back/Forward trở lại mục đã lưu, sau khi phục hồi các khối, lấy `targetY` từ `fragmentScrollY` của mục vừa trở lại và gọi `scrollTo({ top: targetY, behavior: 'instant' })`. Nếu đã cuộn khỏi H2, giữ điểm đọc này, không kéo về neo cũ. Không ép cuộn khi mở mới, mở URL chia sẻ hoặc tạo fragment mới.

## D07 · Trạng thái và ngoại lệ

| Vùng | Đang xử lý | Không có dữ liệu | Lỗi | Thành công |
|---|---|---|---|---|
| Trang tĩnh | HTML chứa ngay nội dung, hiển thị font dự phòng | Thiếu trường bắt buộc thì dừng build, trường tùy chọn bỏ cả nhãn | URL sai dùng E1. JS hỏng vẫn có nav, bài và liên kết | Không skeleton toàn trang |
| Menu và bản dịch | Link thật sang trang tương ứng | Thiếu bản dịch chặn phát hành | Anchor không tồn tại về đầu bài có nội dung, không hash mồ côi | Ngôn ngữ tài liệu, tiêu đề, mục hiện tại và URL khớp |
| H5 | Chừa khung 4:5 | Không có ảnh được duyệt dùng DTV | Thay một lần, không vòng lặp tải | Ảnh rõ, không móp, không dịch bố cục |
| Poster H7 | Giữ tỷ lệ 16:9, chữ GRIT.AI trang trí phía sau lớp nền ảnh CSS `/media/grit-ai-poster.jpg` | Khi không có tài sản hợp lệ, bỏ phần ảnh và giữ khối chữ | Lỗi tải vẫn thấy nền và tên dự phòng trong cùng liên kết, không icon ảnh vỡ hay tải lặp. Vai trò, tên, mục đích, câu hỏi, lời mời luôn hiện từ HTML | Ảnh không che chữ, không tạo Tab riêng, chạm ảnh đi tới đầu bài |
| CV | Dùng PDF EN đã lược thông tin tại `/cv/Dao-The-Vinh-Business-Analyst-CV.pdf` | Thiếu PDF thì bỏ link H6 và HB, báo trong QA và giữ liên hệ | Link gãy chặn nghiệm thu, không thay bằng CV gốc | Mở đúng PDF, không báo tải xong chỉ từ click |
| Sao chép | Khóa thao tác lặp khi promise đang chờ | Thiếu địa chỉ thì bỏ cả nút và báo lỗi dữ liệu | Khi bị từ chối hoặc thiếu API dùng `contactSection.copyErrorFallback` “Hãy chọn địa chỉ email và sao chép thủ công.” / “Select the email address and copy it manually.” | aria-live polite báo “Đã sao chép” hoặc “Copied”, đặt lại sau 2 giây, giữ focus |
| `GritVideoPlayer` | Poster, `preload="none"`, tải khi người xem bấm | Không có video hợp lệ cho preview thì ẩn player, giữ bảng G03 | Chỉ báo lỗi phát lại khi `video.error` khác `null` hoặc khi `<video>` hay `<source>` phát sự kiện `error`. Dùng ngôn ngữ trang, hiện nút **Thử lại / Retry** và link **Đọc bảng quyết định / Read the decision table** tới `#evidence`. Giữ bản chữ. Chỉ tải lại khi bấm nút | Xóa báo lỗi khi phát được. Kiểm tra điều khiển gốc, phụ đề và thoát toàn màn hình |
| Dự án | Sinh sẵn toàn bộ thẻ | Không sinh thẻ trống, báo thiếu dự án bắt buộc | Bài thiếu hoặc link gãy chặn phát hành | Mỗi link tới đúng tiêu đề, có lối quay về |

- Khi tắt JS, dùng điều hướng HTML sẵn có, menu mở thuần HTML hoặc danh sách hiện trong luồng. Giữ P3, liên kết ngôn ngữ theo bài, mailto, địa chỉ có thể chọn và mọi link thật. Chỉ hiện nút sao chép khi có trình xử lý. Nếu danh sách điều hướng mở cao che nội dung, bỏ sticky trong trạng thái đó. Tên và lời mời từng bài, poster và đường về P1 đều dùng href thật. Khi tắt JS, kiểm hành vi điều hướng HTML và Back gốc, ghi riêng giới hạn về giữ fragment khi đổi locale, đóng bằng Escape và phục hồi focus bằng script.
- H0 vẫn hoạt động bằng HTML và CSS. Khi không đo được chiều cao hàng thương hiệu, dùng CSS ẩn phần hiển thị của cả hàng thương hiệu bằng `opacity: 0` và `pointer-events: none` trong lúc H0 có focus, giữ chỗ và thứ tự Tab. Khôi phục ngay khi H0 mất focus. P3 khi tắt JS vẫn có link trong `details` và đường dọc, không đánh dấu sai một mục cố định.
- Khi tăng cỡ chữ, cho nhãn và giá trị H7–HA, P2, P3 tự tăng chiều cao. Giữ số mục một dòng và đủ dấu. Nếu hình ngân hàng thiếu chỗ dùng danh sách. Giữ đủ dữ liệu P5 khi chuyển sang thẻ, không kéo ngang. H7 không cắt chữ hoặc khóa chiều cao. Thiếu dữ liệu bắt buộc thì báo lỗi theo quy tắc trang tĩnh.
- Đặt DTV sẵn trên nền `--soft` trong cùng khung H5. Chỉ phủ ảnh đã tải thành công, dùng lớp dự phòng HTML khi không có JS. Khi lỗi không để biểu tượng ảnh vỡ hoặc alt chồng chữ. Khi không có JS vẫn giữ tên thật tại H4 và khung 4:5. Tải font lỗi không chặn H6. Soát từng trạng thái riêng và kết hợp ảnh lỗi với JS tắt.
- E1 dùng cùng H0–H3, HB và thang chữ H1 bài. Hiện mã 404 dạng số thẳng hàng, tiêu đề, lối về trang chủ và dự án theo tiền tố ngôn ngữ. Không chèn đường dẫn lỗi do người dùng gửi.

## D08 · Các điểm phải đối chiếu bằng hình

### Phạm vi duyệt và ba góc nhìn

- **Mẫu.** Duyệt Hero, khung chung H7, Mobile Customer App và hồi quy khung chung trong VI/EN. Cả ba thẻ phải có tên, tóm tắt riêng và link thật. Kiểm đủ hai link desktop. Ở mốc này GRIT.AI có thể dùng liên kết chữ trước khi thêm poster. Không dựng lại bảng trích. Kiểm các đích H9, hai bài sau, mục lục, player và hai 404 còn hoạt động. Chưa nghiệm thu riêng H8–HB, BANK-02 hoặc GRIT.AI.
- **Tích hợp.** Sau khi mẫu đạt, kiểm đủ poster, hai bài còn lại, H8–HB, cả 10 trang, PDF và OG. Chạy QU01–QU10 và Q0–Q9 theo [QA](docs/qa.md) trên đúng bản đã khóa. Ghi cấu hình, hash, phép thử thiếu, lỗi và review độc lập. Tách kết quả preview, QD và quyền phát hành. Các mốc thời gian sau là kịch bản thử. Không nhận là đã thử với người tuyển dụng nếu chỉ có đánh giá chuyên gia.

| Góc nhìn | Nhiệm vụ trên mẫu | Điều phải thấy và hiểu |
|---|---|---|
| HR · 10 giây | Mở mới, chưa cuộn, xác định người, vai trò và cách tìm dự án | Đọc được Dao The Vinh, Business Analyst, Digital Banking · AI · Data và cả hai nút và hành động dự án nổi bật. Dẫn nhập không bị ảnh lấn. Khi có CV nhận ra ngay PDF tiếng Anh. QU01–QU02, QU09 |
| Hiring Manager · 1 phút | Tìm ví dụ đăng ký vay, mở bài, xem phần việc rồi quay lại | Tối đa hai lần kích hoạt để tới bài. Tách được vòng đời sản phẩm với phần đăng ký vay, nêu được prototype Visily và FSD. Quay lại đúng thẻ, vị trí cuộn và focus. QU03–QU05 |
| Senior BA · Chiều sâu và bằng chứng | Đọc P2–P5, tắt màu trang trí, đối chiếu sơ đồ với đầu ra và giới hạn | Nhận ra bốn phạm vi C05, quy tắc, ánh xạ API, kiểm tra dữ liệu, ngoại lệ và vai trò hỗ trợ ERD. Không suy thứ tự màn hình, quyền sở hữu hệ thống hoặc KPI. Khi tích hợp, phân biệt ba bên với bốn việc C06–C07, yêu cầu BPM với triển khai, dừng chụp với xóa hồ sơ và D ưu tiên. QU07–QU08 |

### Đo từ Hero tới bài

**Mốc trước 1.3.2.** [Báo cáo SS03](exports/port-002-run/03/report.md) và [danh sách ảnh](exports/port-002-run/03/screenshots.tsv) ghi bản Chromium 161.0.8219.4 headless, DPR 1, zoom 100%, chạm mô phỏng dưới 768px. 52 tổ hợp gồm 13 viewport × VI/EN × hai chế độ chuyển động. Sau H6, 12/64 lượt thấy trọn link, 16/64 chỉ thấy một phần và 36/64 phải cuộn thêm. Back phục hồi đúng focus 64/64, ba sai lệch bằng 0. Các số này thuộc bản gốc. Bảng sau ghi CSS px, y của liên kết đầu cũng là y của liên kết thứ hai ở hai khung desktop.

| Viewport | Đáy header | Chiều dài VI / EN | y trên–dưới VI | y trên–dưới EN |
|---|---:|---:|---|---|
| 320×640 | 64 | 7543 / 7663 | 850.00–894.00 | 876.00–920.00 |
| 390×844 | 64 | 6902 / 6884 | 777.00–821.00 | 777.00–821.00 |
| 1366×768 | 76 | 5113 / 5083 | 883.05–927.05 | 862.05–906.05 |
| 1440×900 | 76 | 5121 / 5091 | 883.25–927.25 | 862.25–906.25 |

**Điều kiện bắt buộc cho hai locale ở zoom 100%.**

1. Mở mới, chưa cuộn. Ghi rect tên, vai trò, ba hướng, từng nút H6 và hai h3 ngân hàng. 390×844 và 1440×900 phải hiện trọn định vị và cả hai nút. 1440×900 phải hiện trọn hai h3. 1366×768 ưu tiên thấy đường vào dự án, báo riêng mép dưới tên. Nếu cần cuộn dọc tới H6 ở 320px, ghi hành động đó trước lần kích hoạt đầu.
2. Bấm H6 một lần. Chờ `document.fonts.ready`, ảnh giữ đúng khung, menu đóng, cuộn và rect ổn định. Trước khi bấm lần hai, chụp toàn viewport và ghi `scrollY`, đáy header thực B, đáy viewport V, top/bottom/left/right của **toàn a[data-card]**, h3 và lời mời riêng. Nếu dùng visualViewport tính cùng hệ tọa độ, kể cả offset. Yêu cầu top ≥ B, bottom ≤ V và toàn chiều ngang nằm trong clientWidth. Từ 1100px kiểm cả hai link ngân hàng, dưới 1100px kiểm ít nhất link đầu, gồm 320×640. Không che vòng focus khi thử bằng phím.
3. Kiểm chín điểm bên trong mỗi link theo lưới 3×3 bằng `elementFromPoint`. Mỗi điểm phải thuộc a hoặc con của chính nó. Kiểm riêng vị trí bấm trên chữ. Thử tên và lời mời bằng các lượt mở mới độc lập, dùng chuột hoặc chạm tại tọa độ đã kiểm. Không dùng `scrollIntoView`, click tự cuộn của locator, hoặc chỉ dựa vào `toBeVisible`. Ghi lỗi trước mọi cuộn bổ sung. Tối đa hai lần kích hoạt từ Hero đến đúng URL, lang và h1 của bài ngân hàng. Thử riêng poster sau khi chủ động cuộn tới GRIT.AI.
4. So P1 và Back trong các lượt riêng sau khi mở từng thẻ. Cùng viewport, activeElement là đúng a và **từng** sai lệch tuyệt đối của scrollY, top article, top link so với ngay trước mở phải ≤8px. Lặp Back → Forward → Back, kể cả bfcache, đổi hash và vào thẳng. Khi đổi cỡ, ghi chênh riêng và kiểm focus nhìn thấy. Tách phép thử phục hồi có đưa link ra giữa khỏi phép đo nhìn thấy ở bước 2.
5. Với trang chủ 390×844 khi chi tiết đóng, tính mức giảm `(gốc − mới) / gốc` theo từng locale ở cả hai chế độ chuyển động. Mục tiêu mềm 20–25%, xấp xỉ VI 5177–5522px và EN 5163–5507px. Ghi chiều dài và phần chênh thực tế. Dừng rút gọn khi ảnh hưởng thông tin, chữ, dấu, focus hoặc vùng chạm. Không thêm đệm cho vừa chỉ tiêu.

### Dự toán chữ và chiều cao

Bảng sau phục vụ phân tích ngắt dòng, không phải chiều cao CSS hay kết quả duyệt. Theo [dự toán §3](exports/port-002-run/02/ux.md), đáy H6 với nhãn nút hiện hành và phần chữ dài dự trù 553px ở 1440, 647px ở 390 và 666px ở 320. Lấy chiều cao lớn hơn giữa ảnh và phần chữ cùng hàng, không cộng ảnh hai lần. Sau H6, giả sử header đóng và đầu mục tại B + 16px.

| Thành phần theo thứ tự | Desktop dài, cả hai cột | 390, thường | 320, thường | 320 hoặc 390, dài |
|---|---:|---:|---:|---:|
| B dự toán + --s4 | 92 | 80 | 80 | 80 |
| --hairline + --s6 | 25 | 25 | 25 | 25 |
| 01 và h2 --type-h2 một dòng | 48 | 36 | 36 | 36 |
| --s2 + lead --type-body | 8 + 60 | 8 + 78 | 8 + 104 | 8 + 104 |
| --s4 + nhãn --type-meta | 16 + 42 | 16 + 21 | 16 + 42 | 16 + 42 |
| --s3 | 12 | 12 | 12 | 12 |
| **Mép trên a[data-card]** | **303** | **276** | **323** | **323** |
| h3 --type-h3, 700 | 64 | 44 | 44 | 58 |
| --s2 + câu đóng góp --type-body | 8 + 120 | 8 + 78 | 8 + 104 | 8 + 130 |
| --s3 + lời mời --type-nav, mũi tên 20, khe --s2 | 12 + 48 | 12 + 44 | 12 + 44 | 12 + 44 |
| **Đáy liên kết** | **555** | **462** | **535** | **575** |

Ở 320×640, còn 59px sau vòng focus 3px cách 3px trong ca dài. Nếu header cao thêm 44px và lead thêm một dòng 26px thì thiếu 11px. Đo lại trước khi sửa. Không dùng max-height, cắt dòng, thu chữ hoặc tạo ngoại lệ theo từng viewport.

Dùng chữ chính của hai locale. Độ dài NFC VI/EN của intro là 85/103, lead H7 117/117, tóm tắt ba bài lần lượt 83/103, 76/89, 94/91, câu hỏi GRIT.AI 56/48 và CTA GRIT.AI 25/38. So thêm [mẫu chữ dài §7](exports/port-002-run/01/copy.md) gồm nhãn AI VI 33, câu hỏi P2 bài đầu EN 92, giới hạn video VI 229, bối cảnh GRIT.AI EN 253 và ô C EN 155. Số ký tự không thay số dòng thực. So lại ở 320/360/390, hai phía mốc 1100 và trên desktop. Kiểm tên, vai trò, dấu phân cách, nhãn CV, lời mời và mũi tên khi font lỗi.

### Ma trận ảnh và thao tác

Chụp riêng VI và EN, cùng môi trường, dữ liệu đúng từng phiên bản, font đã tải, zoom 100% trừ phép thử zoom. Lưu cả khung đầu trước cuộn và vùng cần soi trong bài. Đo `scrollWidth <= clientWidth` ở từng mốc, không che lỗi bằng cách cắt tràn. Đối chiếu theo QU02, QU06 và QU10. So cả no-preference và reduce. Ghi thiết bị thật hoặc mô phỏng, môi trường trình duyệt, trạng thái ảnh và font. Bổ sung hai phía điểm đổi theo chiều rộng container khi còn dùng.

| Viewport | Mốc kiểm tra trực quan |
|---|---|
| 1440×900 | Khung 1120px, Hero 7/5, H1 64/74, ảnh 304×380, cả hai nút trọn vẹn. Hai thanh 48×3 và 64×3. Đo cạnh dưới cả hai H3 ngân hàng ≤ 900px trước cuộn ở VI/EN. Cùng 390×844 tạo đủ bốn ảnh QU01 |
| 1366×768 | Chụp lối vào ngay khi mở và toàn bộ hai link sau H6. Đo riêng vị trí hai tên trước cuộn |
| 1280×800 | Hai ngân hàng không có vạch dọc. Kiểm đường phân cách dự án cá nhân, vai trò tại H8, ba đích H9, cụm cuối (TMU), P2 38/34/28 và P6–HB |
| 1100×800 | Điều hướng đầy đủ nếu vừa, hai thẻ 6/6, mục lục sticky 220px. So với 1099px, mức chênh từng kích thước ảnh, cỡ H1 và đệm Hero ≤ 1px ở zoom 100%. Ghi vị trí CTA và H7 để phát hiện thay đổi do ngắt dòng |
| 1099×800 | Menu thu gọn, Hero 5/3, dự án một cột, mục lục chuyển thành details, giữ đúng anchor. Ảnh ở cả hai phía mốc rộng xấp xỉ 261,5px |
| 767/768×900 | So Hero một và hai cột, ảnh tại 768 là 224×280, dải P2 chuyển từ dọc sang ba cột, H7 vẫn xếp dọc |
| 639/640×800 | P5 chuyển giữa danh sách 4 và 3+4 với hai bản đồ, giữa bốn thẻ A–D và bảng. H7 vẫn dùng chữ và poster, không mất ngữ cảnh |
| 479/480×800 | Kiểm lề, ảnh, ngắt hai nút H6 và focus khi chuyển khỏi bố cục nút rộng hết cột |
| 390×844 | Ảnh 80×100 cạnh vai trò và chủ đề trước h1. Chụp cả hai nút, thử riêng thiếu PDF, toàn trang đóng chi tiết, H8 và 02 một dòng |
| 360×800 | Ảnh 80×100, vai trò 26/34. Chụp menu mở, chuyển VI/EN, thử CTA, chú thích, link đọc tiếp và địa chỉ email xuống dòng |
| 320×640 | Đo link đầu ngay sau H6, chữ dài, ảnh lỗi, đường về và focus. Chụp H9 tại từng câu trả lời |
| 320×700 | Lề 16px, ảnh 72×90, vai trò 24/32. Thử tên, dấu, nút ngôn ngữ, menu, ảnh lỗi DTV, số 01–05, danh sách và bảng. Lưu riêng ảnh H8 VI/EN ở 320px, thấy trọn badge `02` trên một dòng, căn theo dòng đầu H2, kể cả khi tiêu đề xuống dòng. Chỉ cuộn dọc |
| Cửa sổ rộng 1280px, zoom thật 200% và 400% | Đo viewport hiệu dụng, thử lại menu, tiêu đề dài nhất, liên kết sâu và focus. Không khóa zoom, thu chữ hoặc mất thao tác |

1. **QU03–QU05** ghi đường đi từ H6 tới P5 và về H7. Mở thẳng bài, đổi VI/EN tại `#evidence`, thử Back/Forward và P1. Ghi URL, tiêu đề và focus từng bước. Chụp H0, H3, H6, H7, P3 khi focus và menu mở. Thử Tab, Shift+Tab, Enter, Space, Escape và chạm. Theo A2-CRITIC-MOBILE-R2, ở 320px, 360px và 390px, đo `getBoundingClientRect()` trên từng phần tử bấm được trong DOM khi hiển thị, kể cả khi mở menu. Lưu kích thước theo phần tử, viewport và ngôn ngữ. Cả chiều rộng và chiều cao phải ≥ 44px (vùng bấm ≥ 44×44px). Badge `02` chỉ để đọc, không phải vùng bấm.
2. **QU06** chụp riêng lúc chặn chân dung, poster, font, tắt JS và bật giảm chuyển động, sau đó kết hợp lỗi ảnh với no-JS. Kiểm DTV và khung poster không nhảy. Lưu lỗi console, so vị trí H6, xác minh 0 request MP4 trên home kể cả sau hover.
3. **QU07–QU09** khi đủ bài, đặt hai hình cạnh nhau, bỏ màu vẫn phân biệt được. Thử player trên mobile, phụ đề, tạm dừng, thoát toàn màn hình, lỗi tải và bản chữ. Thử bảng CF03, CV, lỗi clipboard, liên hệ và quay lại từ từng bài. Ghi rõ thiết bị thật hoặc mô phỏng.
4. **QU10 và QD** đối chiếu token, font thực, cỡ, màu, nét, khoảng cách và trạng thái với D01–D09. Ghi trình duyệt, viewport, locale, ảnh trước/sau, số đo và từng sai lệch theo [QA](docs/qa.md). Nếu chưa có ảnh trước, ghi rõ. Reviewer xem ảnh 100% trước khi so pixel. Lỗi đọc hoặc thao tác chặn duyệt dù ảnh khớp. Không tự thay ảnh chuẩn. Lược dữ liệu riêng trước khi chia sẻ.

### QU04 · Vị trí đọc tại P3 sau đổi ngôn ngữ (P1-SS05-03)

1. **Hai đường vào độc lập.** Trên Mobile Customer App, mở thẳng URL có `#evidence`. Ở lượt mới, mở bài không hash, mở “Mục lục / Contents” trên màn hình hẹp hoặc dùng mục lục sticky trên desktop rồi kích hoạt “Bốn chức năng / Four features” tới `#evidence`. Lưu bằng chứng riêng từng đường. Giữ cả ca mở bài rồi cuộn tới dẫn chứng theo [QU04](docs/qa.md).
2. **Lặp trên từng đường.** Dùng bộ đổi ngôn ngữ ở header và lịch sử trình duyệt theo hai chuỗi VI → EN → Back → Forward → Back và EN → VI → Back → Forward → Back. Thử riêng bằng chạm và bàn phím ở 320×640, 360×800, 390×844 và đối chứng desktop theo ma trận trên, gồm 1440×900. So cả `no-preference` và `prefers-reduced-motion: reduce`.
3. **Đo tại đích.** Ngay khi tới neo, sau đổi ngôn ngữ và sau từng bước lịch sử, chờ `document.fonts.ready`, bố cục và cuộn ổn định. Đo `getBoundingClientRect()` trên chính `h2[id]` và header trang. Khi chưa chủ động cuộn khỏi tiêu đề, phải thấy trọn H2, không bị che, với `h2.top ≥ header.bottom` và `h2.bottom ≤ innerHeight` theo khung thực đo. Sau kích hoạt, không cuộn hộ bằng tay hoặc bằng công cụ, kể cả `scrollIntoView` và thao tác tự căn giữa. URL, fragment, sự tồn tại trong DOM hoặc `toBeVisible` riêng lẻ không chứng minh đạt.
4. **Bằng chứng từng bước.** Chụp viewport và ghi URL đủ slug và fragment, locale dự kiến và `html.lang`, tiêu đề trang, chữ và hai mép H2, `scrollY`, chiều cao và đáy header, đáy viewport, `details.open` của P3, phần tử có focus và mục `aria-current` của mục lục đang dùng. Kiểm đúng bài, locale và neo ở từng bước, kể cả Back lần hai. Đối chiếu riêng từng trạng thái với D06. Thử thêm lượt chủ động cuộn giữa nội dung, ghi đoạn đang đọc trước khi rời và đối chiếu khi trở lại, không áp điều kiện thấy H2 cho lượt đã cuộn đi.
5. **Hồi quy khung chung.** Trên cả ba bài VI/EN, kiểm lại hai đường vào, đổi locale và Back/Forward lặp với `#context`, `#contribution`, `#evidence` và riêng `#walkthrough` của GRIT.AI khi có video. Kiểm menu header hai chiều, P3 hẹp và rộng qua 1099/1100px, Tab, Shift+Tab, Enter, Space và focus. Thử riêng H7 → bài → P1 và H7 → bài → Back theo bước 4 phần “Đo từ Hero tới bài”, giữ focus đúng liên kết và từng sai lệch ≤8px cùng viewport. Khi tắt JS, kiểm đọc bài, menu, `details`/`summary`, link thật, P1 và lịch sử gốc theo D07. Ghi riêng giới hạn giữ fragment khi đổi locale, Escape và phục hồi focus bằng script.
6. **360×800, VI, không hash.** Mở đầu bài Mobile Customer App, tự cuộn tới vùng “Bốn chức năng”, để H2 và một dòng nội dung đọc được dưới header. Chạm EN trong header rồi Back → Forward → Back. Trước khi rời trang và ở từng bước trở lại, lưu ảnh viewport, chữ và vị trí H2, dòng nội dung đầu tiên thực sự đọc được bên dưới header, hai mép của dòng chữ so với đáy header, `scrollY`, URL/hash, locale và focus. Ở cả hai lần Back, so H2 và dòng chữ với cùng mốc VI trước khi rời. URL của luồng này giữ không hash. H2 y 130 → 104 → 396 là ví dụ sai lệch đã đo trên P03, chỉ dùng để nhận diện lỗi.
7. **1440×900, EN, đọc giữa sơ đồ.** Chạy hai lượt riêng từ URL trực tiếp có `#evidence` và từ đầu bài qua P3 → `#evidence`. Tự cuộn tới giữa sơ đồ với “Loan registration” đọc được dưới header. Đổi sang VI bằng liên kết header rồi Back → Forward → Back. Ở mỗi lần Back, đối chiếu với mốc EN trước khi rời, gồm hai mép trên/dưới của chính phần chữ “Loan registration”, khoảng cách tới đáy header, phần bị sticky che nếu có, và đoạn chữ thực tế ở đầu vùng đọc. Áp dụng cách lấy mốc theo từng mục lịch sử ở D06 cho Forward. Ở mỗi locale dùng chữ của chính trang đó. Đo hộp chữ theo từng dòng, xác nhận phần đọc được bằng viewport và ảnh. Chuỗi `sameText`, H2 còn trong viewport hoặc chữ còn trong DOM đều chưa đủ nếu vị trí, dòng đầu hoặc phần bị che đã đổi.
8. **Đối chứng điểm đọc.** Lặp từng đường qua nhiều lượt độc lập, ghi số lượt và kết quả của cả hai lần Back để thấy sai lệch lúc có lúc không. Kiểm 768px và 1100px theo ma trận, VI/EN, không hash và có neo, chạm hoặc chuột theo thiết bị và bàn phím. Với bàn phím, ghi riêng vị trí trước khi điều hướng bằng Tab/Shift+Tab và ngay trước Enter. So lần trở lại với vị trí ngay trước khi rời. Kiểm no-JS theo D07 và thao tác làm đổi chiều cao bài khi đang đọc, như mở/đóng mục lục hẹp hoặc bản chữ GRIT.AI. Đối chiếu đoạn còn đọc được, focus và luồng tiếp tục sau khi bố cục ổn định. Giữ các ca hình học H2 và các ngưỡng H7/P1 ở trên.
9. **QU04 · Đổi ngôn ngữ ngay sau Enter ở P3.** Trên Mobile Customer App 390×844 bật JS, lặp độc lập hai lượt dưới đây cho cả VI → EN và EN → VI. Mở bài không hash, dùng Tab và Shift+Tab tới P3, Space mở mục lục. Lần lượt Ctrl+click và bấm nút giữa vào “Bốn chức năng / Four features”. Mỗi lần kiểm tab mới tới `#evidence`, đóng tab đó và quay lại bài gốc vẫn mở P3, URL chưa có hash. Dùng Tab, Shift+Tab và Enter kích hoạt cùng liên kết.
   - **Bấm ngay.** Khi URL nguồn vừa có `#evidence`, bấm theo tọa độ tại tâm liên kết đổi ngôn ngữ thật trên header, kể cả trước khi `hashchange` được xử lý. Ghi thứ tự đổi URL, `href` lúc kích hoạt, click và `hashchange` khi quan sát được. Ghi rõ nếu chưa quan sát được thứ tự này. Tránh chèn thao tác chụp ảnh làm trễ lần bấm.
   - **Đối chứng.** Chờ font, ảnh liên quan, bố cục và cuộn ổn định sau Enter rồi bấm cùng liên kết theo tọa độ. Cả hai lượt dựa trên trạng thái thực, không đặt thời gian chờ cố định, cuộn hộ, ép focus hay thêm bước lịch sử.
   - **Đối chiếu từng bước.** Kiểm URL thực, slug, locale và `#evidence` khi đổi → Back → Forward → Back. Đổi và Forward tới bản dịch, cả hai Back về bản nguồn. Đọc `href` sớm chưa đủ kết luận. Sau khi từng đích ổn định, chụp viewport và kiểm theo bước 3–4 cùng D06, gồm điểm đọc, focus, P3 đóng, `aria-current` và H2 trọn dưới header. Kiểm cả 9 điểm trong H2 theo lưới 3×3 bằng `elementFromPoint`, mỗi điểm phải thuộc H2 hoặc phần tử con. Thử lại liên kết gốc, phím bổ trợ, nút giữa, URL không hash, neo không hợp lệ, `#walkthrough` chỉ khi GRIT.AI có video, liên kết locale tĩnh ở 404 và giới hạn no-JS theo D07.
10. **FIX-R1 · P1-SS09-01 · QU04/Q2/Q8.** Lặp hai chuỗi ở bước 2 trên ma trận 320–1440px, gồm 360×800, 390×844 và 1440×900, cả `no-preference` và `reduce`. Kích hoạt `<summary>` để mở khối bằng chạm, Enter và Space trong các lượt riêng. Đổi ngôn ngữ bằng chạm hoặc Enter trên liên kết H3. Kiểm cả lượt không có bfcache (`pageshow.persisted=false`) và lượt có bfcache khi khả dụng.
    - **GRIT.AI.** Vào lần lượt từ `#walkthrough`, `#evidence` và URL không hash. Mở bản chép lời và giữ mở. Thử riêng hai điểm đọc, một ở giữa “Phiên 04 / Session 04”, một ở H2 `#evidence` cùng dòng đầu dưới tiêu đề sau bản chữ.
    - **Mobile Customer App.** Vào không hash. Dưới 1100px, mở `.case-toc-mobile`, không chọn liên kết, cuộn tới “Bốn chức năng / Four features” và dòng đầu bên dưới. Từ 1100px, dùng mục lục sticky để đối chứng, gồm ca giữa sơ đồ ở bước 7.
    - **So từng lượt.** Ghi mốc ngay trước khi rời từng trang theo bước 4 và 8. Sau khi font, ảnh, bố cục và cuộn ổn định, đối chiếu riêng Back lần 1 và lần 2 với mốc nguồn, Forward với mốc bản dịch. Lưu ảnh, `pageshow.persisted`, `details.open` của từng khối, URL, locale, hash, focus, `scrollY`, chữ và hai mép dòng hoặc H2 so với đáy header. Phải đúng trạng thái và điểm đọc theo D06 bước 11, không cuộn hộ hay ép focus.
    - **Đối chứng.** Ở mốc H2 sau khối, thử cả hai lượt đóng từ đầu và mở rồi đóng trước khi rời. Kiểm riêng P3 đã chọn neo vẫn đóng ở cả lượt nhanh và chờ theo bước 9. Kiểm lần mở mới, URL chia sẻ và tải lại thường không nhận trạng thái cũ. Giữ ca no-JS ở bước 5.
    - **FIX-R2 · P1-SS09-02 · D06 bước 7–11.** Nếu trạng thái `<details>` không đổi, không gọi `history.replaceState` trong `pagehide`. Khối đóng chưa có khóa lưu vẫn tính là đóng. Cho phép bfcache, thử GRIT.AI với bản chép lời mở và đóng, Mobile Customer App qua P3 → `#evidence` cả lượt nhanh và chờ. Lặp VI ↔ EN bằng chạm và bàn phím ở cả hai chế độ chuyển động. Giữ đối chứng không bfcache.
    - Khi chưa từng mở `<details>` trên bản dịch, thực hiện Back ngay khi bản dịch ổn định → Forward → Back. Ghi `pageshow.persisted` thực từng bước, kiểm Back sớm với `true` và `false`, gồm chuỗi hỗn hợp Back (`true`) → Forward (`false`) → Back. Không chờ cố định hay cuộn hộ. Theo mục “So từng lượt”, so cả hai Back với mốc nguồn, Forward với mốc bản dịch trước khi rời. Ở mốc đã cuộn, phải giữ `scrollY > 0` và đúng dòng đọc hoặc H2 trọn dưới header.
    - **FIX-R2 · P1-SS09-TEST-01.** Với mọi ca `<details>` có H2 là đích đọc, sau khi ổn định ở **từng lần Back** và ở Forward, kiểm trực tiếp `elementFromPoint` trên lưới chữ nhật 3×3 theo bước 11. Cả 9/9 điểm phải trúng H2 hoặc phần tử con. Tách các ca cho phép bfcache sang `tests/portfolio-bfcache.spec.ts`. Playwright cần `test.use({ launchOptions })` ở cấp tệp vì `launchOptions` là tùy chọn cấp worker. Không đặt trong `test.describe`.
    - **FIX-R3 · P1-SS09-03 · GRIT.AI trong cùng tài liệu.** Bật JS, thử 1440×900 từ `#evidence` và 390×844 từ URL không hash, mỗi ca ở VI và EN với cả `no-preference` và `reduce`. Giữ bản chép lời đóng từ đầu, xác nhận chưa có khóa `openDetails[key]` → chọn `#walkthrough` qua P3 → mở bản chép lời → Back → Forward → Back. Lặp đối chứng với khóa `false` sau khi mở rồi đóng ở nguồn.
    - Ghi mốc trước khi rời từng mục. Sau mỗi lần điều hướng, chờ bố cục và cuộn ổn định rồi kiểm focus theo FIX-R4 và so URL, điểm đọc với mốc tương ứng theo D06 bước 7–11. Back 1 và Back 2 phải về đúng URL nguồn, `open === false` và không lần nào ghi `true` vào `history.state` của mục nguồn cho khóa này, kể cả khi xử lý `hashchange`. Forward phải về `#walkthrough` với `open === true`. Khi H2 là đích đọc, kiểm H2 trọn dưới header và trúng 9/9 điểm theo bước 11. Vẫn phải kiểm riêng trạng thái và điểm đọc dù H2 đạt 9/9.
    - **FIX-R4 · P1-SS09-03 · Focus và điểm đọc.** Khi Back/Forward trong cùng tài liệu, kiểm ứng dụng không giành hoặc bẫy focus vào `<details>` hay `SUMMARY`. Không yêu cầu Chromium tự trả `document.activeElement` về đúng `SUMMARY` cũ. Trình duyệt có thể đặt focus ở `BODY`, tiêu đề đích hoặc vị trí khác mà ứng dụng không ép chọn. Ở từng lượt, kiểm URL, `<details>.open`, `scrollY` và dòng hoặc đích đang đọc. Nếu đích đọc là H2, kiểm H2 nằm trọn dưới header trong viewport và `elementFromPoint` trúng H2 hoặc phần tử con ở 9/9 điểm theo bước 11.
    - **Hai đối chứng đóng ở nguồn.** Trước khi điều hướng, dùng `page.addInitScript` cài spy cho `history.replaceState` để ghi nhận từng lần gọi, URL của mục và trạng thái được ghi. Với cả nguồn thiếu khóa và nguồn đã lưu `false`, xác nhận riêng ở Back 1 và Back 2, kể cả trong lúc xử lý `hashchange`, có **0 lần** ghi tạm `openDetails['grit-transcript'] === true` vào mục nguồn.
    - **Tạo fragment mới trên GRIT.AI.** Thử ở 1440×900 và 390×844, mỗi kích thước với VI và EN, cả `no-preference` và `reduce`. Tại `#walkthrough`, mở bản chép lời rồi chọn P3 `#evidence`. Kiểm `transcript.open === true` ở mục mới và `.case-toc-mobile` đã đóng trên di động. Back về `#walkthrough` → Forward tới `#evidence` phải giữ bản chép lời mở ở cả hai mục. Kiểm focus, URL, trạng thái và điểm đọc từng lượt như trên.
    - **FIX-R5 · P1-A01/A02 + P1-RC05-B-01/02 + P2-RC05-B-01 · GRIT.AI.** Lặp hai ca P3 sau ở VI và EN, cả `no-preference` và `reduce`. Dùng chuột ở 1440×900 và chạm ở 390×844. Trên di động, mở P3 trước khi chọn liên kết và kiểm `.case-toc-mobile` đã đóng sau khi chọn.
    - **Chọn lại cùng hash.** Tại `#walkthrough`, mở bản chép lời rồi chọn lại P3 `#walkthrough`. Sau khi ổn định, URL giữ nguyên, `transcript.open === true`, `storedTranscript === true`, `focusInHiddenDetails === false` và `cardOrigin` (nếu có) không đổi. Kiểm `expectInside` trên H2 `#walkthrough` trọn dưới header, trúng 9/9 điểm.
    - **Tạo fragment mới và trở lại điểm đọc (`New fragment keeps open transcript`).** Thử chuỗi `#walkthrough` → P3 `#evidence` ở trên với hai tình huống đọc tại H2 và cuộn lệch khỏi H2. Ở 1440×900, thử riêng khi đọc giữa “Phiên 04 / Session 04” và khi đọc phía trên `#evidence`. Ở 390×844, lấy vị trí thực sau khi mở P3 và đưa liên kết vào tầm chạm. Ngay trước khi rời từng mục, ghi URL, `scrollY`, `text`, `headerBottom` và hai mép của dòng hoặc H2 đang đọc (`top - headerBottom`, `bottom - headerBottom`).
    - Khi đến `#evidence` lần đầu và sau từng lượt **Back 1** → **Forward** → **Back 2**, kiểm URL, `transcript.open === true`, `storedTranscript === true` và `focusInHiddenDetails === false`. Khi cuộn và bố cục ổn định, đối chiếu riêng `scrollY`, chữ và cả hai mép tương đối ở Back 1 và Back 2 với mốc nguồn, ở Forward với mốc `#evidence` ngay trước Back 1. Mỗi khi đích đọc là H2, kể cả ở hai lượt Back, kiểm thêm `expectInside` và 9/9 điểm theo bước 11. Khi đã cuộn khỏi H2, kiểm đúng dòng đã ghi, không cuộn hộ để đo neo.
    - **Spy `history.replaceState` chỉ nối (append-only).** Trong hai đối chứng đóng ở nguồn (thiếu khóa và `false`), giữ nguyên mảng log từ trước điều hướng, không xóa log giữa các bước. Mỗi lần gọi ghi `seq` tăng liên tục, trạng thái ghi và URL/hash cả trước lẫn sau lời gọi. Dùng con trỏ `seq` để chia các khoảng liền nhau, bao gồm cả lúc chuyển lượt, `popstate` và `hashchange`. Xác định mục theo lượt điều hướng, không lọc theo hash. Kiểm riêng Back 1 và Back 2, mỗi lượt phải có **0 lần** ghi `openDetails['grit-transcript'] === true`, bất kể hash tạm thời hay cuối lượt.
    - **`focusInHiddenDetails`.** Xét từng tổ tiên `details:not([open])` của phần tử đang có focus. Với từng khối, miễn trừ `summary` con trực tiếp đang hiển thị và các phần tử con đang hiện ở mọi cấp bên trong `summary` đó. Tiếp tục xét các tổ tiên bên ngoài. Nếu bất kỳ khối đóng nào che phần tử đang có focus thì trả `true`, kể cả khi phần tử thuộc `summary` của khối lồng bên trong.
    - **FIX-R3 · SS08-RC03-TEST-01 · P3.** Trong `tests/portfolio-bfcache.spec.ts`, chọn mục lục bằng `matchMedia('(min-width: 1100px)').matches ? '.case-toc-desktop' : '.case-toc-mobile'` rồi đọc mọi `a[aria-current]` trong đó. Không lọc liên kết bằng `checkVisibility()` vì `<details class="case-toc-mobile">` đã đóng sau khi chọn neo. Với Mobile Customer App 390×844, sau khi chọn `#evidence` phải có đúng một cặp `["#evidence", "location"]`. Kiểm riêng P3 đóng, dòng đọc hiển thị và H2 trọn dưới header, trúng 9/9 điểm. Giữ lượt nhanh và chờ, chạm và bàn phím, cả hai chiều VI ↔ EN và các đối chứng bfcache ở bước 9–10.
11. **FIX-R1 · SS08-QU04-01 · Vùng bấm H3.** Với điều khiển pill/tròn như liên kết VI/EN trên header (`--radius-pill`, `border-radius: 999px` theo D03), đo hộp tối thiểu 44×44 CSS px. Định trước 9 điểm `elementFromPoint` trong hình bo thực tế, gồm tâm và 8 hướng cách nhau 45° trên ellipse đồng tâm có hai bán trục bằng 40% chiều rộng và 40% chiều cao hộp. Với hình tròn 44×44px, 8 điểm cách tâm 17,6px (80% bán kính).
    - Cả 9/9 điểm phải trúng chính điều khiển hoặc phần tử con. Không lấy bốn góc 10%/90% ngoài hình tròn. Không bỏ điểm trượt, chấp nhận 5/9 hay chỉ kiểm tâm. Bấm tâm ở bước 9 là thao tác điều hướng riêng.
    - **FIX-R2 · P1-SS09-TEST-01.** Ngoài kiểm viewport và 9/9 điểm trong hình bo, so cả bốn cạnh hộp pill với hộp header thực đo. Phải đồng thời có `pill.top ≥ header.top`, `pill.bottom ≤ header.bottom`, `pill.left ≥ header.left` và `pill.right ≤ header.right`.
    - Với `a[data-card]` và H2, vẫn bắt buộc **9/9 điểm trên lưới chữ nhật 3×3** tại 10%, 50%, 90% mỗi trục theo phần “Đo từ Hero tới bài” bước 3 và QU04 bước 9. Không áp mẫu pill cho hai đích này.

### Ảnh cặp và hồi quy theo luồng

- **P1-SS05-01/02 · FIX P01.** Quét axe toàn trang chủ và Mobile Customer App VI/EN ở 320, 390, 1440px, không có critical hoặc serious. So tên truy cập với toàn bộ chữ trong từng liên kết. Qua skip và H6, Tab lần lượt qua ba bài rồi Shift+Tab ngược. Vào thẳng bài qua skip, Tab sau P1 tới P3, thử cả summary đóng và mở bằng Space, cùng các link bên trong. Chụp focus thật ở cả hai chế độ chuyển động. Khi hộp vừa vùng đọc, đo `rect.top − 6 ≥ header.bottom` và `rect.bottom + 6 ≤ innerHeight` trước khi cuộn thêm. Ở 320×640, cạnh dưới BANK-02 và summary trùng y=640 là lỗi.

- **H7.** So DOM và ảnh trước/sau từ lúc mở, ngay sau H6 và sau khi trở về. Đối chiếu nhãn ngoài link, số Tab, tên truy cập, khoảng cách, gạch dưới, hover, active, focus và lỗi poster. Kiểm tiêu đề bằng trình đọc màn hình khi có. Bỏ màu vẫn phân biệt được nghiệp vụ. Không có sơ đồ, chú thích, bảng quyết định hoặc hàng đầu ra trên home.
- **CR-D04, CR-M01.** Ở các mốc từ 320px đến 1440px trên trang chủ, từng bài và E1 của cả hai ngôn ngữ, chụp trước Tab, khi H0 nhận focus và sau Enter. Yêu cầu 0px chữ thương hiệu bị cắt nửa, nội dung không nhảy, focus đến `main`. Trên trang chủ kiểm tra cả năm số một dòng, kể cả khi zoom 400%. Thử menu mở và đóng ở 200% và 400%, kiểm tra `aria-current` và trạng thái mở qua `aria-expanded` của nút hoặc `open` của `details`, khi có JS Escape trả focus và CTA tới được sau cuộn dọc.
- **H8–HA.** Ảnh một vị trí, hai đích đầu bài và ba nhóm kỹ năng. Với cả sáu tổ hợp H9, ghi URL, kiểm câu dẫn hoặc đoạn đầu nguyên văn theo [hợp đồng §4](exports/port-002-run/contract.md) độc lập với JSON đang chạy. Chụp ngay khi neo ổn định, thấy trọn câu trả lời dưới header mà không cuộn thêm. So mốc TMU với hai bản đã xác nhận tại D05, kiểm tra không còn ghi chú về tháng lập CV. Thử đóng/mở hoạt động bằng phím.
- **P1–P5.** Chụp ba cặp thông tin, mục lục sticky và details, tiêu đề hai dòng, cuối bài, aria-current, link trực tiếp và đổi locale. Chụp P5 ở 639, 640, 1440px, cả bản bỏ màu. Đo chiều cao sơ đồ đăng ký vay ở cùng khung desktop. Kiểm danh sách và sơ đồ đúng nhãn, giới hạn sát hình. So lại P2-03 ở BANK-01 EN 320 và 360px với tiêu đề “Four features”. Chụp GRIT.AI tại #walkthrough và #evidence, video bị chặn, thử lại, bản chữ, bảng và ví dụ B.
- **P6, HB, E1.** Chụp khoảng P6–HB, đích đọc tiếp, về danh sách và #contact từ từng lối. Trên 10 trang, kiểm focus ở h2 rồi email, sao chép, LinkedIn, GitHub, CV và về đầu trang khi có đủ điều khiển. Chụp chờ, thành công, từ chối, thiếu clipboard, không JS, email dài và đường thoát hai 404. Đối chiếu PDF, OG với D09.
- **Bằng chứng.** So cặp ảnh cùng viewport trước khi so pixel, ghi rõ khi thiếu ảnh cùng trạng thái. Không tự chấp nhận ảnh mới. Ghi kết quả Q7, Q8 và phần chưa thử trên Chromium, Firefox, WebKit, thiết bị thật hoặc trình đọc màn hình theo QA.

### Đối chiếu phát hành PORT-002-05 · UI-PF-008

- **P2-SS09-01 và P2-03.** Ở 320px, 360px, 390px và 1440px, đối chiếu ảnh trước/sau cho cả VI và EN. Trên H7, so hai lời mời với bảng D05, kiểm tra tên truy cập và mở đúng bài từ thẻ BANK-02. Trong BANK-01, so “Bốn chức năng” / “Four features” ở mục lục và `h2#evidence`. Kiểm kỹ cách ngắt dòng bản EN ở 320px và 360px theo D05.
- **E2E và khả năng tiếp cận.** Sau khi cài `firefox-1589` và `webkit-2413`, chạy trên cả ba trình duyệt thực tế Chromium, Firefox và WebKit. Ghi riêng phiên bản, kết quả, ảnh và số đo của từng trình duyệt. **FF-04.** Kiểm tra `scroll-padding-bottom: var(--s4)` trên `html`. Dùng Tab và Shift+Tab trên cả VI và EN, kiểm tra toàn bộ viền focus khi phần tử sát đáy viewport.
- **Zoom tự động 200% và 400% (CR-D04, CR-M01).** Ở cả hai mức, đo `scrollWidth ≤ clientWidth` của trang và kiểm tra nội dung không bị cắt. Thử mở, đóng và chọn mục trong menu, kiểm tra các badge 01–05 vẫn rõ trên một dòng, cuộn dọc tới dải liên hệ và kích hoạt liên kết email bằng bàn phím. Ghi cách mô phỏng và kích thước vùng nhìn thực tế.
- **QD.** Sau khi tích hợp RC10, đối chiếu toàn bộ đợt 1.4.0 → 1.4.1 trong kho Git độc lập với `CLEAN_BASE_SHA = 28864fa249cbbec6fea7bcc5c08bcb0d4aba9a5e`. Chạy `node tools/check-design.mjs 28864fa249cbbec6fea7bcc5c08bcb0d4aba9a5e` và lưu kết quả cùng ảnh VI/EN cho SS09-RC10.
- **Kiểm tra trực tiếp.** Ghi riêng các lượt thử trên điện thoại vật lý, với trình đọc màn hình của hệ điều hành thật và với nhà tuyển dụng thật. Khi chưa có bằng chứng, ghi “chưa thử” cho từng mục. Kết quả tự động không xác nhận các trải nghiệm này.

### Đối chiếu sau kiểm toán M6

Chụp trước và sau ở cả VI/EN tại 1440px, 390px và 320px. Ghi số đo DOM cùng ảnh khi kiểm tra các mục sau.

| Phát hiện | Điều kiện đạt |
|---|---|
| AR-VISUAL P1-01 | Dùng Tab tới `summary`, mở bản chữ bằng Enter hoặc Space và giữ focus. Đo khoảng cách từ đáy `summary` tới nội dung đầu tiên ≥ 12px, kiểm tra trên ảnh vòng focus không chồng chữ. |
| AR-VISUAL P1-02 | Đối chiếu 639/640px. H2 nhất quán giữa hai bố cục. Caption và h3 nhóm thẻ cùng lấy decisionMatrix.title, khác câu hỏi h2. Đối chiếu từng ô A–D, nhất là A phải nêu giữ hồ sơ, dọn ảnh dở nếu có và không cần dọn khi chưa lưu ảnh. |
| AR-VISUAL P1-03 | Tab tới H0 trên trang chủ, từng bài và E1. Dải phủ kín hàng thương hiệu, chỉ có viền dưới 1px `--rule` và một vòng 3px cách nhãn 3px. Nhãn cao ≥ 44px. |
| AR-VISUAL P2-01 | So số 05 với 01–04 trên trang chủ. Số 05 một dòng, 40×29px tính cả viền, nền `--bg` phân biệt rõ với dải `--soft`. |
| AR-VISUAL P2-02 | Kiểm tra H2/H3 dài ở cả ba bài, đặc biệt câu hỏi G03. Các dòng cân đối, tránh để một từ đứng riêng ở dòng cuối. |
| AR-TECH P2-01 | Kiểm tra DOM có hai track VI/EN, cả hai đều vắng thuộc tính `default`. Khi người xem chưa đặt tùy chọn phụ đề, lần phát đầu chỉ thấy phụ đề trong hình. Thử bật VI, đổi sang EN, tắt WebVTT và mở bản chữ đầy đủ. |

## D09 · Giao diện bản CV tải xuống và chia sẻ

**Full Open Sans 100% cho mọi đầu ra.** Dùng đúng bộ sáu WOFF2 biến thiên `public/fonts/open-sans-{normal,italic}-{latin,latin-ext,vietnamese}.woff2` (`font-weight: 300 800`) của D03. Mẫu dựng dùng `'Open Sans', system-ui, sans-serif` cho cả chữ và số. Nạp đủ kiểu, trọng lượng và tập ký tự cần dùng trước khi xuất. Nhúng Open Sans cho mọi đoạn chữ PDF, kể cả số trang. Dừng xuất nếu có ký tự thiếu hoặc font thay thế. Cấm Plus Jakarta Sans và font phụ. Lấy màu từ D02.

### CV công khai · A4 một cột

- Khổ dọc 210×297mm, lề bốn cạnh 16mm, cột chữ 178mm. Nền trắng, căn trái. Một luồng văn bản có thể chọn, sao chép và đọc tuần tự bằng ATS. Đặt tên 25/30pt đậm 700, chức danh 14/19pt đậm 600, dòng liên hệ 10,5/15pt ngay trong thân trang đầu. Dùng email nghề nghiệp và liên kết LinkedIn, GitHub đã duyệt theo C5.
- Tiêu đề mục 14/19pt đậm 700 màu `--deep`, nội dung 11/16pt màu `--ink`, ngày và số trang 10,5/15pt màu `--muted`, số thẳng hàng. Cách mục 6mm, tiêu đề và nội dung 2mm. Dùng đường chia mảnh và dấu đầu dòng văn bản. Không dùng bảng dàn trang, hộp chữ nổi, icon thay chữ hay ảnh scan.
- Bản EN theo nguồn A1 và C5, giữ nguyên định hướng CV. Gộp hai dự án dưới một vị trí SmartSotek. Cho sang trang tự nhiên, giữ tiêu đề cùng ít nhất hai dòng tiếp theo. Không thu cỡ chữ để ép trang. Kiểm tra bản in đen trắng, văn bản trích xuất đúng thứ tự, font nhúng, dấu, URI và toàn bộ trường ẩn theo C5.
- Loại ảnh, chữ ký, số điện thoại, ngày sinh, địa chỉ nhà, link mentor và GRIT.AI khỏi nội dung, liên kết và metadata. Không đính kèm, sửa hoặc phục vụ CV gốc.
- Khi dàn C11 trong cột A4, giữ “University (TMU)” cùng dòng. Nếu cần, chuyển cả cụm sang dòng sau. Kiểm tra văn bản trích xuất vẫn giữ đủ tên trường. Mẫu hàng đầu ra và dải liên hệ HB chỉ áp dụng trên web.

### Ảnh OG · 1200×630px

Lề an toàn 72px mỗi cạnh, vùng nội dung 1056×486px nền trắng. Căn trái theo một trục, căn giữa cụm chữ theo chiều dọc. Đặt vệt cam `--accent` (#FB6A1A) 96×6px trước tiêu đề, cách 24px. Ảnh trang chủ dùng Dao The Vinh 72/84px đậm 700 màu `--ink`, Business Analyst 40/52px đậm 600 màu `--deep`, dòng Digital Banking · AI · Data 28/40px màu `--muted`. Cách các dòng 16px. Ảnh bài chỉ dùng tên dự án 56/68px tối đa hai dòng và minh họa được phép. Giữ đúng chữ VI/EN theo trang, kiểm tra cả bản thu 600×315px. Không đưa email, thông tin riêng, hồ sơ ngân hàng hoặc màn hình lớp học vào ảnh. Hình ngân hàng trên OG nếu có dùng đúng cấu trúc bản đồ D05, bỏ chi tiết phụ khi không đọc rõ ở bản thu. Không đưa CTA, số mục hoặc ô giả nút vào ảnh. Vệt 96×6px thuộc khung OG riêng.

## D10 · Cập nhật chuẩn trước mọi thay đổi UI

**Nguyên tắc** — design.md mô tả giao diện hiện hành. Lịch sử chỉ ghi lý do và phạm vi. Không giữ hai quy tắc trái nhau trong phần chuẩn. Mỗi thay đổi có một mã UI-PF tăng dần do điều phối cấp. Nếu thay đổi chỉ nhằm sửa lỗi áp dụng chuẩn, thêm tình huống kiểm tra cụ thể ở mục D tương ứng và vẫn ghi lịch sử.

1. Điều phối ghi yêu cầu nguyên nghĩa, ảnh hiện tại, đích thay đổi và giới hạn. Chủ trì thiết kế xác định mã D, biến, thành phần, các trang, trạng thái và kích thước bị ảnh hưởng.
2. Chủ trì sửa điều khoản ngay trong tài liệu này, cập nhật phiên bản đầu tệp, thêm một dòng bên dưới, rồi bàn giao bản đã chốt cho người thực hiện. Quy ước major khi đổi hệ nhận diện hoặc phá hợp đồng, minor cho thành phần hoặc trạng thái mới, patch cho chỉnh nhỏ và sửa thiếu sót. Không thay đổi chuẩn chỉ để làm cho ảnh lỗi hợp lệ.
3. Người triển khai cập nhật token, component, mọi nơi dùng chung, bản dịch khi cần, ca QA và ảnh đối chiếu. Nếu phát hiện ngoại lệ mới thì trả lại chủ trì, không tự đặt biến hoặc style cục bộ.
4. Kiểm tra tự động phải xét toàn bộ khác biệt từ trước đợt sửa tới bản đề nghị gộp, gồm cả tệp mới. Nếu UI thay đổi, yêu cầu cùng đợt có thay đổi phiên bản, mục D01–D09 và dòng mới D10. Kiểm tra chỉ sửa khoảng trắng, đổi lịch sử suông hoặc dán nguyên dòng cũ đều phải thất bại. Xem QD ở QA.
5. Reviewer đối chiếu đúng yêu cầu và ảnh. Chỉ sau khi đạt mới chốt ảnh chuẩn. Khi hoàn tác, hoàn tác đồng bộ chuẩn, mã, bản dịch và ảnh. Ghi phiên bản khôi phục ở dòng mới để không tái dùng mã.

**Ví dụ quy trình, không phải yêu cầu đổi giao diện** — Nếu chủ hồ sơ muốn CTA cao hơn, tra H6 và mọi nút dùng cùng kiểu. Sửa D06 với chiều cao mới và D04 nếu đổi cách xếp, tăng bản patch, thêm dòng UI-PF mới. Sau đó mới đổi biến kích thước, đo 320px, 390px, 1440px, kiểm tra focus, nhãn Anh–Việt và tất cả nút phụ. Không chỉnh riêng trang chủ nếu cùng quy tắc áp dụng cho cả trang bài.

| Mã | Phiên bản | Ngày | Mục bị đổi | Lý do và phạm vi | Bằng chứng cần có |
|---|---|---|---|---|---|
| UI-PF-001 | 1.0.0 | 22/12/2026 | D01–D10 | Đặc tả ban đầu, giữ sáng cam, ưu tiên năng lực BA | Đã tính tương phản màu. Ảnh và kiểm thử website chờ triển khai |
| UI-PF-002 | 1.1.0 | 22/12/2026 | D08 | Đặc tả duyệt UI/UX, thứ tự đọc và giữ ngữ cảnh khi quay lại | Mục QU trong QA, chờ đội triển khai dựng mẫu |
| UI-PF-003 | 1.2.0 | 23/12/2026 | D01–D09 | PORT-002 M2 · Chủ hồ sơ yêu cầu 100% Open Sans. Chốt token, Hero, sơ đồ, GRIT.AI, bài đọc, tương tác, lỗi và 404 VI/EN, PDF EN và OG | [QA](docs/qa.md) QU01–QU10 và QD. Chờ ảnh M3/M5, kiểm tra đầu ra và mốc Git có chuẩn gốc |
| UI-PF-004 | 1.3.0 | 23/12/2026 | D01–D09 | PORT-002 M3 · Phản biện vòng 1 VI/EN, CR-D01–CR-D12 và CR-M01–CR-M06. Đưa tên và đóng góp lên trước hình H7, đổi hai bản đồ và trích đoạn CF03, sửa chuẩn H0, số mục, Hero, H8–HB, P2–P6 và đối chiếu đầu ra | Ma trận D08 và [QA](docs/qa.md) QU01–QU10, QD. Chờ triển khai, ảnh trước/sau, mốc Git và review độc lập |
| UI-PF-005 | 1.3.1 | 23/12/2026 | D04–D08 | PORT-002 M4 · Sau PASS_M3, cập nhật VI/EN theo R2-D01–R2-D04 và R2-D06–R2-D07 cho sơ đồ H7/P5, trích đoạn CF03, HB và focus. Làm rõ player, lỗi tải, bảng và ví dụ B ở P5 | [D08](#d08--các-điểm-phải-đối-chiếu-bằng-hình) và [QA](docs/qa.md) QU02–QU09, QD. Chờ triển khai, ảnh trước/sau kể cả H8 ở 320px, số đo DOM và review độc lập |
| UI-PF-006 | 1.3.2 | 23/12/2026 | D01, D02, D05, D08 | PORT-002 M6 · Chốt chuẩn VI/EN cho focus transcript và H0, hàng A và câu hỏi G03 của CF03, số 05 tại HB, ngắt dòng H2/H3 trong Case Study và phụ đề V3 | [D08 · M6](#đối-chiếu-sau-kiểm-toán-m6) và [QA](docs/qa.md) QD. Chờ triển khai, ảnh trước/sau, số đo DOM và review độc lập |
| UI-PF-007 | 1.4.0 | 23/12/2026 | D01–D08, bảo toàn D09 | PORT-002-04 · Từ Hero tới bài trong hai lần kích hoạt. H7 một liên kết mỗi bài và poster GRIT.AI, H8–HB, P1–P6, CF03, phục hồi focus và lỗi VI/EN. FIX P01 · P1-SS05-01/02 · Tên H7 theo chữ hiện và vòng focus H7/P3 khi Tab (D05, D06, D08). FIX P02 · P1-SS05-03 · QU04 kiểm vị trí đọc sau đổi VI/EN và Back/Forward qua P3 hoặc URL trực tiếp (D06, D08). FIX P03 · P1-SS05-03 · Bổ sung ca phục hồi điểm đọc khung bài không hash và giữa sơ đồ (D06, D08). FIX P04 · P1-SS05-03 · QU04 kiểm đổi ngôn ngữ ngay sau Enter ở P3 (D06, D08). FIX-R1 · P1-SS09-01 · Giữ trạng thái mở/đóng theo từng mục lịch sử và điểm đọc QU04 (D06, D08). SS08-QU04-01 · Đo H3 trong hình bo, giữ lưới thẻ và H2 (D08). FIX-R2 · P1-SS09-02 + P1-SS09-TEST-01 · Giữ điểm đọc khi bfcache hỗn hợp, tách cấu hình Playwright và kiểm bốn cạnh H3 cùng 9/9 điểm H2 mỗi lần Back (D08/QU04). FIX-R3 · Vòng 3/3 · P1-SS09-03 + SS08-RC03-TEST-01 · Phục hồi trạng thái đóng khi thiếu khóa và kiểm mục hiện tại theo chiều rộng khi P3 đóng (D06, D08). FIX-R4 · Vòng 4 (chủ hồ sơ chốt) · P1-SS09-03 · Phân biệt click tạo fragment mới với Back/Forward, thêm spy replaceState và bỏ kỳ vọng trình duyệt tự trả focus về summary (D06, D08). FIX-R5 · Vòng 5 (chủ hồ sơ chốt) · P1-A01/A02 + P1-RC05-B-01/02 + P2-RC05-B-01 · Giữ transcript khi chọn lại cùng hash, giữ scrollY khi Back giữa fragment, spy replaceState append-only, kiểm đủ mốc đọc và hậu duệ summary (D06, D08). | [Bằng chứng P04](exports/port-002-run/00/pack-P03/evidence.md) · [Chẩn đoán điểm đọc P03](exports/port-002-run/00/fix-P03/evidence.md) · [Ảnh và số đo P02](exports/port-002-run/00/QU04-P02.html) · [Đối chiếu FIX](exports/port-002-run/00/report.md) · [Ảnh và số trước](exports/port-002-run/03/report.md) · [Khóa chuẩn 02B](exports/port-002-run/02/report.md) · Chờ ảnh sau, QU01–QU10, review độc lập và mốc QD hợp lệ |
| UI-PF-008 | 1.4.1 | 24/12/2026 | D05, D06, D07, D08 | PORT-002-05 · Chốt phát hành công khai GitHub Pages (SITE_URL), xác nhận TMU và G04, sửa nhãn CTA BANK-02 (P2-SS09-01), kiểm lại P2-03, mở rộng E2E Firefox/WebKit và zoom 200%/400%, nối mốc QD. RC10 · P0-SS09-REL-01 loại PII thật khỏi regex trong `validate.ts`, FF-01/02 chặn báo lỗi giả ở `GritVideoPlayer`, FF-04 giữ viền focus bằng `scroll-padding-bottom` và đồng bộ CTA H7.2 tại `docs/content.md:92`. | CLEAN_BASE_SHA 28864fa249cbbec6fea7bcc5c08bcb0d4aba9a5e · RC10 · Chờ E2E 3 trình duyệt, QD và SS09-RC10 |

Mẫu dòng tiếp theo dùng mã, phiên bản, ngày, mục, lý do cùng thành phần, đường dẫn bằng chứng và kết quả. Bản đầu chưa có ảnh chuẩn. Nếu triển khai đúng nguyên văn 1.0.0, trước khi viết UI bổ sung bộ tình huống thực tế tại D08 và một dòng phiên bản mới cho đợt triển khai đầu, tránh dùng lại UI-PF-001.
