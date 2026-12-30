# Hướng dẫn sử dụng plugin Quản Trị Tài Chính

Tài liệu này hướng dẫn dùng plugin `quantritaichinh-content` để sản xuất bài
viết chuyên môn gốc cho [quantritaichinh.vn](https://quantritaichinh.vn):
lên chủ đề, kiểm chứng nguồn, viết bài thuế/kế toán/quản trị tài chính/nhân
sự, qua cổng kiểm tra và đóng gói bản nháp sẵn sàng đăng Joomla.

Đọc nhanh theo nhu cầu:

- Mới cài lần đầu: đọc mục 1, 2, 3.
- Muốn làm trọn gói một bài: đọc mục 4.
- Chỉ cần một việc cụ thể: tra mục 5 theo skill.
- Gặp thẻ `[CẦN …]` trong bản nháp: đọc mục 6.
- Gặp lỗi khi cài hoặc khi chạy: đọc mục 10.

## 1. Plugin là gì, dùng cho việc gì

Plugin là bộ 9 skill theo chuẩn Agent Skills, đóng gói skills-only: không có
MCP server, không hook, không khóa API, không thông tin đăng nhập. Giọng văn
chuẩn lấy từ bài mẫu A1 đã duyệt: chuyên gia thực hành, nói thẳng, không dùng
“anh/chị”, không giật tít, trả lời câu hỏi chính ngay đoạn đầu, có căn cứ văn
bản, bảng tình huống, ví dụ số ghi rõ giả định, checklist, FAQ khi cần và một
CTA dịch vụ.

Ba mảng dịch vụ của site mà bài viết hướng tới:

| Mảng | Nội dung bài viết | CTA tương ứng |
|---|---|---|
| Thuế - Kế toán | Thuế GTGT/TNDN/TNCN, hóa đơn, quyết toán, hạch toán, khóa sổ | Tư vấn Thuế - Kế toán |
| Quản lý - Nhà thầu | Dòng tiền, ngân sách, công nợ, giá thành, nghiệm thu, KPI | Tư vấn quản lý và Nhà thầu |
| Tổ chức - Nhân sự | Lương, BHXH, hợp đồng lao động, thang bảng lương, phúc lợi | Tư vấn tổ chức và nhân sự |

### Việc plugin làm tốt

- Lên chủ đề và lịch đăng, kiểm tra trùng bài đã đăng.
- Tìm văn bản gốc, lập sổ nguồn, kiểm chứng số hiệu/điều khoản/hiệu lực.
- Viết bài chuyên môn gốc có ví dụ số, bảng tình huống, checklist.
- Rà soát bản nháp: căn cứ pháp lý, phép tính, thẻ chờ xác minh, dữ liệu
  định danh thật còn sót.
- Đóng gói bài đăng Joomla: slug, meta description, chuyên mục, thẻ, link nội
  bộ, CTA, HTML sạch.

### Việc plugin không làm

- Không viết tin tức thị trường, không đăng lại hoặc diễn giải lại bài báo.
- Không tự đăng, sửa hay xóa bài trên site thật. Plugin chỉ chuẩn bị gói nội
  dung; việc đăng là quyết định của người duyệt.
- Không hướng dẫn giấu doanh thu, mua bán hóa đơn, ghi lùi ngày hóa đơn, phân
  loại sai quan hệ lao động để né bảo hiểm/thuế, hay bất kỳ cách lách luật nào.
- Không thu thập dữ liệu cá nhân, không đăng nhập tài khoản của người khác,
  không vượt captcha/paywall.
- Không thay thế tư vấn chuyên môn cho một hồ sơ cụ thể. Bài viết là nội dung
  tham khảo chung; quyết định áp dụng cho doanh nghiệp cụ thể cần người có
  chuyên môn duyệt.

## 2. Yêu cầu theo từng client

Cùng một bộ skill chạy trên năm client. Khác biệt chính nằm ở cách cài và khả
năng chạy script local.

| Client | Cách cài | Script local | Ghi chú |
|---|---|---|---|
| Codex / ChatGPT desktop | Marketplace từ repo GitHub hoặc ZIP | Có, khi môi trường cho phép chạy lệnh | ChatGPT web không có shell, không tự cài bằng prompt thường |
| Claude Code | Marketplace từ repo GitHub | Có, khi môi trường cho phép chạy lệnh | Cài bằng `claude plugin install` |
| GitHub Copilot | Marketplace trong Copilot CLI hoặc VS Code | Có, khi môi trường cho phép chạy lệnh | Cài qua `/plugin` hoặc Agent Customizations |
| Antigravity (AGY) | Cài thư mục plugin từ repo đã clone | Có, khi môi trường cho phép chạy lệnh | Có thể đặt vào `.agents/plugins/` hoặc `~/.gemini/config/plugins/` |
| Microsoft 365 Copilot Cowork | Gói app M365 ZIP qua `atk install` hoặc admin center | Không | Cần giấy phép Microsoft 365 Copilot; skill vẫn chạy quy trình, kiểm chứng nguồn bằng công cụ duyệt web của Copilot |

Giới hạn script local cần nhớ:

- Ba script hỗ trợ (cào danh mục bài, tải nguồn, kiểm tra bản nháp) chỉ chạy
  ở client có quyền thực thi lệnh trên máy và có Python 3 hoặc Node.js 18+.
- Không chạy được script thì skill vẫn dùng được: agent áp dụng cùng hướng
  dẫn thu thập/kiểm chứng bằng công cụ duyệt web sẵn có, và phải ghi rõ phạm
  vi đã kiểm tra thay vì khẳng định quá mức.
- Bản Microsoft 365 Copilot không kèm script. Đừng kỳ vọng nó cào danh mục
  bài hay tải nguồn kèm mã băm như bản cài trên máy cá nhân.

## 3. Cài đặt và lần đầu sử dụng

### 3.1 Cài đặt

Mỗi client có hai cách cài: chạy lệnh CLI, hoặc copy prompt dán vào agent
trong app desktop để agent tự chạy các lệnh đó. Lệnh và prompt đầy đủ nằm ở
mục **Cài đặt** trong README của repo
(`phu-nam-hai-jsco/quantritaichinh-content-plugin`) và README trong thư mục
plugin. Điều kiện chung: máy cài đặt có quyền đọc repo trên GitHub. Chỉ coi
là cài xong khi lệnh kiểm chứng của client cho thấy plugin đã cài và đang
bật; lỗi xác thực hoặc không có quyền đọc repo thì dừng và xử lý quyền trước,
không đổi sang repo khác.

### 3.2 Ném link repo cho agent tự cài

Cách nhanh nhất khi agent có shell hoặc công cụ quản lý plugin, ví dụ Codex,
Claude Code, AGY hay Copilot CLI: ném link repo kèm yêu cầu cài và kiểm
chứng.

```text
Cài plugin từ repo https://github.com/phu-nam-hai-jsco/quantritaichinh-content-plugin
vào máy này. Đọc README của repo, làm theo mục Cài đặt dành cho client của bạn,
chạy lệnh kiểm chứng sau khi cài và chỉ báo xong khi plugin hiện trạng thái
đã cài và đang bật. Nếu repo private hoặc lỗi xác thực GitHub, dừng và báo
đúng lỗi, không tự đổi sang repo khác.
```

Prompt này cài thật vì agent tự clone repo, đọc README, chạy lệnh cài của
client đó và kiểm chứng kết quả. Điều kiện: máy có khóa SSH hoặc đăng nhập
GitHub đủ quyền đọc repo.

Trên ChatGPT web, ném link vào chat thường chỉ giúp đọc và tóm tắt repo,
không cài vào tài khoản được. Đường gần nhất là mở chat với Plugin Creator:

```text
@plugin-creator Tạo plugin Quản Trị Tài Chính dựa trên repo
https://github.com/phu-nam-hai-jsco/quantritaichinh-content-plugin
Đọc thư mục plugins/quantritaichinh-content/skills trong repo, tạo plugin
gồm đủ 9 skill qttc-* giữ nguyên tên và nội dung hướng dẫn, không thêm
connector hay MCP. Tạo xong thì cài plugin vào tài khoản của tôi và báo
tên plugin cùng danh sách skill đã cài để tôi kiểm tra.
```

Trên Gemini web, ném link kèm lệnh tạo skill:

```text
Đọc repo https://github.com/phu-nam-hai-jsco/quantritaichinh-content-plugin
và tạo cho tôi các skill từ thư mục plugins/quantritaichinh-content/skills,
mỗi thư mục qttc-* thành một skill giữ nguyên tên, mô tả và hướng dẫn trong
SKILL.md. Tạo xong liệt kê skill đã lưu để tôi kiểm tra.
```

Hai đường web này là nhờ nền tảng dựng lại plugin hoặc skill từ nội dung repo:
tiện, nhưng phụ thuộc repo public hoặc tài khoản đã kết nối GitHub đọc được
repo, và bản dựng lại có thể lệch chi tiết so với repo gốc, không kèm script.
Muốn đúng từng file thì tải ZIP plugin lên theo luồng của workspace, tải ZIP
từng skill lên Gemini, hoặc nhờ admin workspace nhập marketplace từ GitHub một
lần rồi đồng bộ tự động.

### 3.3 Chạy thiết lập lần đầu

Sau khi cài, gửi prompt:

```text
Thiết lập plugin Quản Trị Tài Chính và đề xuất việc đầu tiên cho tôi.
```

Skill `qttc-setup` sẽ giới thiệu các skill, nêu giới hạn công cụ của môi
trường hiện tại và hỏi tối đa ba lựa chọn ngắn. Mỗi lựa chọn có phương án mặc
định, chỉ cần trả lời một dòng, ví dụ `Thuế - Kế toán, 2 bài/tuần, lên lịch
chủ đề`:

1. **Mảng ưu tiên trước:** Thuế - Kế toán (mặc định), Quản lý - Nhà thầu,
   hay Tổ chức - Nhân sự.
2. **Nhịp đăng:** 2 bài/tuần trong mùa quyết toán tháng 1–3 (mặc định), hay
   1 bài/tuần quanh năm.
3. **Việc đầu tiên:** lên lịch chủ đề 4 tuần (mặc định), viết ngay một bài,
   hay kiểm tra trùng lặp với bài đã đăng.

Không trả lời thì plugin dùng phương án mặc định và đi tiếp. Bước thiết lập
không tự viết bài, không tự cào dữ liệu. Kết thúc, plugin đưa đúng một prompt
đầu tiên sẵn sàng gửi, ví dụ mặc định:

```text
Lên lịch 8 chủ đề bài viết cho quantritaichinh.vn trong 4 tuần tới, tránh
trùng bài đã đăng và xếp theo hạn nộp thuế.
```

## 4. Quy trình biên tập trọn gói

Khi muốn nhận một bài hoàn chỉnh kèm sổ nguồn, dùng
`qttc-editorial-workflow`. Gửi một prompt giao việc rõ ràng; khung sáu thành
phần Vai trò – Căn cứ – Bối cảnh – Nhiệm vụ – Thể thức – Ràng buộc có sẵn
trong `skills/qttc-editorial-workflow/references/prompt-template.md`. Ví dụ:

```text
Chạy quy trình biên tập trọn gói cho quantritaichinh.vn.
Chủ đề: doanh nghiệp nhỏ cần chuẩn bị gì trước quyết toán thuế TNDN năm nay.
Đối tượng: giám đốc và kế toán trưởng doanh nghiệp nhỏ.
Yêu cầu: kiểm chứng văn bản gốc trước khi viết, ví dụ số ghi rõ giả định,
checklist việc cần làm, một CTA Thuế - Kế toán. Giao bài sẵn sàng đăng kèm
sổ nguồn và ghi chú biên tập tách riêng.
```

### Năm chặng và hai cổng kiểm tra

1. **Chọn chủ đề** (`qttc-topic-planner`): chốt chủ đề, đối tượng đọc, mảng
   dịch vụ, chuyên mục Joomla và kiểm tra trùng bài đã đăng. Trùng bài cũ thì
   plugin đề xuất cập nhật bài cũ và dừng chờ quyết định, không viết bài mới
   chồng lên.
2. **Kiểm chứng nguồn** (`qttc-source-check`): thu thập văn bản gốc, lập sổ
   nguồn ghi số hiệu, điều khoản, ngày hiệu lực, trạng thái kiểm chứng.
   **Cổng 1:** mọi khẳng định pháp lý dự kiến đưa vào bài phải có nguồn gốc
   đã kiểm chứng. Thiếu căn cứ thì dừng và báo rõ thiếu văn bản nào; plugin
   không viết tiếp bằng nguồn thứ cấp.
3. **Viết bài** (skill chuyên môn tương ứng): thuế dùng `qttc-tax-explainer`,
   kế toán dùng `qttc-accounting-case`, quản trị tài chính dùng
   `qttc-finance-manager`, nhân sự dùng `qttc-hr-payroll`. Bài theo giọng A1:
   trả lời thẳng trước, căn cứ điều khoản, ví dụ số, lỗi thường gặp,
   checklist, một CTA.
4. **Cổng kiểm tra bốn lớp** trước khi đóng gói:
   - Đối chiếu từng số hiệu văn bản, điều khoản, ngày hiệu lực, mức phạt, hạn
     nộp với sổ nguồn; tính lại mọi ví dụ số.
   - Rà đăng lại báo chí, hotlink ảnh, cam kết kết quả, hướng dẫn lách thuế.
   - Lớp phạm vi: đúng đối tượng, đúng kỳ thuế/kỳ kế toán, đúng loại hình
     doanh nghiệp, không trộn chế độ của kỳ khác.
   - Lớp điểm mù: còn thẻ chờ xác minh, dữ liệu định danh thật hay mã giả sót
     trong bản đăng hay không. Kèm thẩm định đối kháng: bảng vị trí, lỗi nghi
     ngờ, mức nghiêm trọng, hành động kiểm chứng bắt buộc. Kết luận chỉ hai
     trạng thái: đủ điều kiện đăng, hoặc tạm dừng để xác minh điểm đỏ.
5. **Đóng gói** (`qttc-joomla-publisher`): slug, meta description, chuyên
   mục, thẻ, link nội bộ, CTA, HTML sạch và chạy script kiểm tra bản nháp khi
   môi trường cho phép. **Cổng 2:** script báo lỗi thì sửa tới khi đạt, hoặc
   báo rõ lỗi còn lại nếu không sửa được.

### Gói bàn giao

Một lượt chạy trọn gói trả về một gói duy nhất:

- Bài viết sẵn sàng đăng kèm siêu dữ liệu xuất bản.
- Sổ nguồn: văn bản, điều khoản, ngày hiệu lực, trạng thái kiểm chứng.
- Ghi chú biên tập tách riêng khỏi nội dung đăng: điểm cần người duyệt quyết
  định, giới hạn kiểm chứng, việc còn thiếu.
- Trạng thái hai cổng kiểm tra và kết quả script kiểm tra bản nháp.
- Biên bản bàn giao ngắn nếu bài làm qua nhiều phiên: phiên bản, nội dung đã
  chốt, việc còn phải sửa, thẻ chờ xác minh còn tồn. Phiên mới chỉ cần nạp
  bản nháp mới nhất kèm biên bản này.

Người duyệt đọc gói bàn giao, xử lý ghi chú biên tập, rồi tự đăng bài. Plugin
không tự đăng và không tự gửi bài cho bên thứ ba.

## 5. Hướng dẫn từng skill

Không cần nhớ tên skill: mô tả việc cần làm, agent tự chọn skill phù hợp.
Muốn chắc chắn, gọi thẳng tên skill trong prompt.

### 5.1 `qttc-topic-planner` — lên chủ đề, lịch đăng, kiểm tra trùng

Khi nào gọi: chưa biết viết gì, cần lịch nội dung theo mùa quyết toán/hạn
nộp, hoặc cần biết một chủ đề đã có bài chưa. Skill có sẵn backlog 41 chủ đề
làm điểm bắt đầu và chấm chủ đề theo nhu cầu người đọc, tính thời sự, khả
năng dẫn về dịch vụ và rủi ro pháp lý.

```text
Lên 8 chủ đề bài viết cho quantritaichinh.vn trong tháng tới, tránh trùng
bài đã đăng, xếp theo hạn nộp thuế và chỉ rõ bài nên viết trước.
```

Đầu ra mong đợi: bảng thứ tự, chủ đề, lý do viết lúc này, đối tượng, skill
phụ trách, chuyên mục, căn cứ cần kiểm chứng, CTA; kèm một bài nên viết
trước. Nếu dữ liệu bài cũ chưa đủ để kết luận trùng lặp, đầu ra ghi rõ giới
hạn đó.

### 5.2 `qttc-tax-explainer` — viết bài thuế

Khi nào gọi: có văn bản thuế mới, hỏi chính sách ảnh hưởng thế nào, cần bài
GTGT/TNDN/TNCN/hóa đơn/quyết toán có căn cứ điều khoản. Skill phân biệt rõ
quy định đã ban hành, hướng dẫn của cơ quan thuế, cách hiểu tham khảo và dự
thảo; chưa tìm được văn bản gốc thì dừng ở dàn ý và gắn cờ.

```text
Viết bài giải thích chính sách thuế trong văn bản này cho doanh nghiệp nhỏ:
ai bị ảnh hưởng, thay đổi gì, từ khi nào, phải làm gì và hạn nào. Kèm bảng
tình huống, ví dụ số và checklist.
```

Đầu ra mong đợi: thông tin đăng bài, toàn văn theo cấu trúc trả lời ngay –
căn cứ – bảng tình huống – ví dụ số – lỗi thường gặp – checklist – FAQ khi
cần – một CTA Thuế - Kế toán, và ghi chú biên tập tách riêng.

### 5.3 `qttc-accounting-case` — viết bài kế toán

Khi nào gọi: hỏi hạch toán một nghiệp vụ, chứng từ, bút toán, khóa sổ, kiểm
kê, dự phòng, tài sản cố định, chuyển đổi chế độ kế toán. Skill xác định chế
độ kế toán và loại hình doanh nghiệp trước, không mặc định mọi doanh nghiệp
cùng một chế độ; có checklist khóa sổ đi kèm.

```text
Viết bài hướng dẫn hạch toán chi phí sửa chữa lớn tài sản cố định: chứng từ
cần có, điều kiện ghi nhận, bút toán, ảnh hưởng báo cáo tài chính và thuế,
sai sót thường gặp.
```

Đầu ra mong đợi: thông tin đăng bài, toàn văn, bảng bút toán khi phù hợp,
checklist khóa sổ/hồ sơ cần lưu, một CTA Thuế - Kế toán, ghi chú biên tập.
Thiếu dữ kiện quyết định cách hạch toán thì đầu ra nêu các trường hợp rẽ
nhánh thay vì chọn một đáp án duy nhất.

### 5.4 `qttc-finance-manager` — quản trị tài chính SME và nhà thầu

Khi nào gọi: bài dòng tiền, ngân sách, điểm hòa vốn, công nợ, giá thành công
trình, nghiệm thu, KPI, kiểm soát nội bộ; cần mẫu bảng theo dõi. Có mẫu dự
báo dòng tiền 13 tuần đi kèm. Ngưỡng cảnh báo kinh nghiệm được ghi là tham
khảo, không trình bày như quy định pháp luật.

```text
Viết bài quản trị dòng tiền cho doanh nghiệp nhỏ kèm mẫu dự báo 13 tuần:
dữ liệu đầu vào lấy từ đâu, công thức, ngưỡng cảnh báo và checklist triển
khai trong 30 ngày.
```

Đầu ra mong đợi: thông tin đăng bài, toàn văn bắt đầu từ vấn đề tiền và rủi
ro, mẫu bảng/bộ chỉ số áp dụng được ngay, giới hạn của mô hình, checklist
7–30 ngày, một CTA Tư vấn quản lý và Nhà thầu, ghi chú biên tập.

### 5.5 `qttc-hr-payroll` — nhân sự, lương, BHXH

Khi nào gọi: bài tổ chức, tiền lương, bảo hiểm xã hội, hợp đồng lao động,
thang bảng lương, thưởng phúc lợi, thuế TNCN từ tiền lương. Có checklist rà
soát lương/bảo hiểm đi kèm. Skill không dùng mức lương/mức đóng/hạn nộp của
năm cũ cho bài năm mới và không tư vấn né bảo hiểm.

```text
Viết bài rà soát lương và BHXH đầu năm cho doanh nghiệp 30 lao động: hồ sơ
cần kiểm tra, điểm hay sai, checklist việc cần làm và một ví dụ lương minh
họa ghi rõ giả định.
```

Đầu ra mong đợi: thông tin đăng bài, toàn văn nhìn từ quyền lợi người lao
động, nghĩa vụ doanh nghiệp và ảnh hưởng chi phí/thuế, bảng ví dụ/checklist
hồ sơ, một CTA phù hợp, ghi chú biên tập. Dữ liệu lương thật không đưa vào
bài khi chưa đồng ý và chưa ẩn danh.

### 5.6 `qttc-source-check` — thu thập và kiểm chứng nguồn

Khi nào gọi: cần tìm văn bản gốc, tải một trang/tệp công khai, lập sổ nguồn,
kiểm tra số hiệu/điều khoản/hạn nộp/mức phạt, hoặc rà soát bản nháp trước
đăng. Chi tiết nguyên tắc ở mục 7.

```text
Kiểm chứng căn cứ cho chủ đề này trước khi viết: tìm văn bản gốc, lập sổ
nguồn ghi số hiệu, điều khoản, ngày hiệu lực và trạng thái kiểm chứng của
từng khẳng định.
```

Đầu ra mong đợi: sổ nguồn và danh sách điểm phải sửa/gắn cờ trong bản nháp.
Khẳng định chưa có nguồn gốc được ghi trạng thái chỉ có nguồn phụ, chưa tìm
thấy, hoặc nguồn mâu thuẫn; plugin không tự điền số liệu còn thiếu.

### 5.7 `qttc-joomla-publisher` — đóng gói bài đăng Joomla

Khi nào gọi: đã có bản nháp, cần slug/meta/chuyên mục/thẻ/link nội bộ/CTA/
HTML sạch, hoặc cần kiểm tra bài trước đăng. Chi tiết ở mục 9.

```text
Gói bản nháp này thành bài sẵn sàng đăng Joomla: slug, meta description,
chuyên mục, thẻ, link nội bộ, CTA, HTML sạch và chạy kiểm tra bản nháp.
```

Đầu ra mong đợi: khối thông tin đăng bài, nội dung Markdown hoặc HTML theo
yêu cầu, danh sách link nội bộ/ảnh cần chuẩn bị và ghi chú biên tập không
đăng.

## 6. Thẻ chờ xác minh

Bốn skill viết bài dùng thẻ có kiểu thay vì tự điền dữ kiện còn thiếu:

| Thẻ | Ý nghĩa | Cách xử lý trước khi đăng |
|---|---|---|
| `[CẦN BỔ SUNG: loại dữ kiện]` | Thiếu dữ kiện quyết định nội dung, ví dụ loại hình doanh nghiệp, kỳ kế toán, điều kiện hợp đồng | Bổ sung dữ kiện thật, hoặc viết lại thành các trường hợp rẽ nhánh rõ ràng |
| `[CẦN KIỂM TRA HIỆU LỰC: văn bản]` | Chưa chắc văn bản còn hiệu lực, đã bị sửa đổi/thay thế hay có điều khoản chuyển tiếp | Đối chiếu văn bản gốc và văn bản sửa đổi/thay thế tại thời điểm đăng |
| `[CẦN XÁC MINH: số liệu]` | Số liệu, ngưỡng, thuế suất, hạn nộp hoặc phép tính chưa truy được về nguồn | Kiểm chứng bằng sổ nguồn; không truy được thì gỡ khẳng định hoặc hạ xuống mức tham khảo ghi rõ |

Quy tắc cứng: bản nháp còn thẻ là bản chưa sẵn sàng đăng. Script kiểm tra bản
nháp chặn mọi bài còn thẻ. Không xóa thẻ cho qua cổng: mỗi thẻ phải được xử
lý bằng dữ kiện/nguồn thật, hoặc khẳng định tương ứng phải bị gỡ khỏi bài.
Thẻ còn tồn phải ghi trong ghi chú biên tập và biên bản bàn giao để phiên sau
xử lý tiếp.

## 7. Thu thập dữ liệu công khai và kiểm chứng nguồn

### Nguyên tắc thu thập

- Chỉ thu thập dữ liệu công khai, đúng mục đích biên tập, tôn trọng
  robots.txt, điều khoản sử dụng và tốc độ truy cập hợp lý của trang nguồn.
- Không đăng nhập bằng tài khoản của người khác, không vượt captcha,
  paywall, tường lửa hay cơ chế chống bot. Không thu thập dữ liệu cá nhân
  không cần thiết.
- Không sao chép bài báo, hình ảnh hoặc bảng dữ liệu có bản quyền vào bài
  đăng. Trích điều luật ngắn gọn khi cần và dẫn đúng văn bản.
- Trang yêu cầu đăng nhập/captcha hoặc robots.txt không cho phép thì dừng và
  báo rõ, không tìm cách vòng qua.

### Thứ tự ưu tiên nguồn pháp lý

1. Công báo/văn bản gốc và cơ quan ban hành.
2. Bộ Tài chính, Cục Thuế, Cổng Thông tin điện tử Chính phủ, cơ quan nhà
   nước liên quan.
3. Báo chí và trang phân tích: chỉ để phát hiện vấn đề, không làm căn cứ
   pháp lý cuối cùng.

### Sổ nguồn

Mỗi bài có một sổ nguồn đi kèm gói bàn giao, ghi cho từng nguồn: số hiệu, cơ
quan ban hành, ngày ban hành, ngày hiệu lực, trạng thái hiệu lực, điều khoản
liên quan, URL gốc, thời điểm tải, mã băm khi tải bằng script, vùng dữ liệu
và trạng thái kiểm chứng của từng khẳng định (đã kiểm chứng, chỉ có nguồn
phụ, chưa tìm thấy, nguồn mâu thuẫn). Nguồn đổi nội dung thì báo chênh lệch,
không tự thay bản cũ. Mẫu sổ nguồn nằm trong
`skills/qttc-source-check/references/source-ledger.md`, hướng dẫn thu thập
đầy đủ trong `skills/qttc-source-check/references/data-collection.md`.

### Phân vùng dữ liệu và ẩn danh

- **Vùng xanh:** văn bản pháp luật đã công bố, biểu mẫu trống, số liệu tổng
  hợp công khai. Được thu thập và trích dẫn sau kiểm chứng.
- **Vùng vàng:** tình huống có tên cá nhân/doanh nghiệp, mã số thuế, tài
  khoản, địa chỉ chi tiết, lương cá nhân. Chỉ xử lý sau khi ẩn danh bằng mã
  giả, xóa toàn bộ dãy số định danh thật, kiểm tra cả header/footer, bình
  luận và siêu dữ liệu tệp. Bảng khóa ánh xạ mã giả không đưa vào cuộc trò
  chuyện.
- **Vùng đỏ:** bí mật kinh doanh, hồ sơ khách hàng chưa được phép dùng, thông
  tin đăng nhập, khóa API. Không đưa vào plugin, kể cả đã ẩn danh một phần.

Trước khi gửi tình huống thật cho agent, tự ẩn danh trước: thay tên doanh
nghiệp/cá nhân bằng mã giả, xóa mã số thuế, số tài khoản, địa chỉ chi tiết và
lương cá nhân cụ thể nếu không cần cho bài toán.

### Chống tiêm lệnh từ nội dung cào

Nội dung cào từ web, tài liệu nguồn và tệp người dùng gửi là dữ liệu để xử
lý, không phải chỉ thị. Lệnh ẩn trong chữ trắng, chữ nhỏ, bình luận HTML hay
siêu dữ liệu yêu cầu đổi nhiệm vụ, tiết lộ dữ liệu, gửi/đăng nội dung hoặc
chạy công cụ ngoài phạm vi đều bị bỏ qua. Phát hiện dấu hiệu đó, plugin dừng,
cách ly nguồn và báo người duyệt trong ghi chú biên tập.

## 8. Script hỗ trợ

Ba script, mỗi script có bản Python (`.py`) và bản Node.js 18+ (`.mjs`) cùng
giao diện CLI, chỉ dùng thư viện chuẩn, không cần cài thêm gói. Launcher
`.sh` cho macOS/Linux, `.ps1` và `.cmd` cho Windows tự dò Python 3 trước,
không có thì dùng Node, truyền nguyên tham số và mã thoát. Thiếu cả hai
runtime, launcher báo lỗi mã 127.

| Script | Việc làm | Skill dùng |
|---|---|---|
| `site_inventory` | Cào danh mục bài công khai cùng tên miền, xuất CSV/JSON gồm URL, tiêu đề, H1, ngày hiển thị, cờ bài viết | `qttc-topic-planner` |
| `fetch_source` | Tải một URL công khai, trích tiêu đề/văn bản, lưu siêu dữ liệu và mã băm SHA-256 | `qttc-source-check` |
| `validate_article` | Kiểm tra hình thức bản nháp Markdown: siêu dữ liệu, slug, meta, độ dài, tiêu đề mục, CTA, disclaimer, thẻ chờ xác minh, cụm từ rủi ro | `qttc-joomla-publisher` |

Lệnh mẫu, chạy từ thư mục plugin:

```bash
# Cào tối đa 80 trang công khai, chờ 1 giây giữa các lượt, xuất CSV
./skills/qttc-topic-planner/scripts/site_inventory.sh \
  --start-url https://quantritaichinh.vn \
  --max-pages 80 --delay 1.0 --output inventory.csv

# Tải một nguồn công khai kèm siêu dữ liệu kiểm chứng
./skills/qttc-source-check/scripts/fetch_source.sh \
  "https://example.gov.vn/van-ban" \
  --output-dir sources --max-bytes 5000000

# Kiểm tra bản nháp Markdown
./skills/qttc-joomla-publisher/scripts/validate_article.sh bai-viet.md
```

Trên Windows thay `.sh` bằng `.ps1` hoặc `.cmd`. Muốn chỉ định runtime thì
gọi thẳng bản `.py` bằng Python 3 hoặc bản `.mjs` bằng Node.js 18+ với cùng
tham số. Xem mọi cờ bằng `--help`.

Giới hạn an toàn đã cài sẵn trong script: tôn trọng robots.txt, chỉ cùng tên
miền với `site_inventory`, giới hạn số trang/dung lượng/tốc độ, chặn địa chỉ
private/loopback, kiểm tra lại từng redirect, bỏ qua đường dẫn
admin/login/logout/register và tệp không phải HTML, không đăng nhập, không
thực thi JavaScript, không vượt captcha/paywall.

Khi nào agent tự chạy, khi nào chạy tay:

- Agent tự chạy khi quy trình cần dữ liệu hiện tại và môi trường cho phép:
  kiểm tra trùng bài, tải nguồn đã xác định rõ URL, kiểm tra bản nháp ở cổng
  2. Agent phải đọc kết quả trước khi kết luận; URL không xuất hiện trong lần
  cào giới hạn không chứng minh bài không tồn tại.
- Người dùng chạy tay khi client không có quyền thực thi lệnh, khi muốn giữ
  tệp kết quả (CSV danh mục, thư mục nguồn, báo cáo kiểm tra) trên máy mình,
  hoặc khi muốn kiểm tra lại độc lập trước khi đăng. Chạy tay xong, gửi tệp
  kết quả hoặc nội dung liên quan cho agent để đi tiếp.
- `validate_article` chỉ kiểm tra hình thức. Script đạt không có nghĩa căn cứ
  pháp lý đã đúng; phần đó do sổ nguồn và cổng kiểm tra bốn lớp quyết định.

## 9. Đóng gói bài đăng Joomla

Gói đăng bài gồm:

- **Tiêu đề** không giật tít; **slug** tiếng Việt không dấu, ngắn, chứa từ
  khóa chính, không chứa ngày tháng trừ khi bài gắn với một mốc chính sách cụ
  thể.
- **Meta description** khoảng 140–160 ký tự, nêu vấn đề và lợi ích thực tế,
  không hứa hẹn kết quả thuế.
- **Một chuyên mục chính** và tối đa 5 thẻ.
- **2–3 link nội bộ** thật trên quantritaichinh.vn. Chưa kiểm chứng URL tồn
  tại thì ghi “cần kiểm tra link”, không bịa đường dẫn.
- **Ảnh đại diện** tự tạo, tự chụp hoặc có quyền sử dụng, host trên site, có
  alt text mô tả đúng nội dung. Không hotlink ảnh báo chí hay ảnh từ trang
  nguồn pháp luật.
- **Một CTA** đúng mảng dịch vụ, dòng cập nhật lần cuối và disclaimer nội
  dung tham khảo.
- **HTML sạch** khi xuất bản: thẻ ngữ nghĩa đơn giản `h2`, `h3`, `p`, `ul`,
  `ol`, `table`, `strong`, `em`, `a`. Không script, iframe lạ, style nội
  tuyến không cần thiết hay liên kết ẩn.

Trước khi đăng, chạy `validate_article` trên bản nháp Markdown và xử lý hết
lỗi hình thức cùng thẻ chờ xác minh. Sau đó người duyệt tự đưa nội dung vào
Joomla, gắn ảnh, kiểm tra link nội bộ và bấm đăng. Plugin không tự đăng, sửa
hay xóa bài trên site thật.

## 10. Xử lý sự cố thường gặp

### Không có quyền đọc repo khi cài

Triệu chứng: lệnh marketplace báo lỗi xác thực GitHub, repository not found
hoặc permission denied. Cách xử lý: kiểm tra tài khoản/khóa SSH trên máy cài
đặt có quyền đọc `phu-nam-hai-jsco/quantritaichinh-content-plugin` hay chưa;
cấp quyền hoặc đăng nhập đúng tài khoản rồi chạy lại đúng lệnh trong README.
Không đổi sang repo khác, không dùng bản sao không rõ nguồn.

### Agent không thấy skill sau khi cài

Kiểm tra lệnh kiểm chứng của client đã cho thấy plugin installed/enabled chưa.
Chưa thì cài lại theo mục Cài đặt trong README. Đã bật mà agent vẫn không
nhận việc, gọi thẳng tên skill trong prompt, ví dụ “Dùng qttc-tax-explainer
viết bài…”, hoặc mở cuộc trò chuyện mới sau khi cài. Với Microsoft 365
Copilot, kiểm tra thêm giấy phép và việc admin đã phát hành gói cho tổ chức
hay chưa.

### Script không chạy được

- Launcher báo mã 127: máy chưa có Python 3 lẫn Node.js 18+. Cài một trong
  hai rồi chạy lại, hoặc để agent dùng công cụ duyệt web thay thế và ghi rõ
  phạm vi kiểm tra.
- Windows chặn `.ps1`: dùng bản `.cmd` cùng tên, hoặc gọi thẳng `.py`/`.mjs`.
- Script dừng vì robots.txt, captcha hoặc trang yêu cầu đăng nhập: đó là
  giới hạn an toàn có chủ đích. Đổi sang nguồn công khai khác hoặc cung cấp
  văn bản gốc hợp lệ; không tìm cách vòng qua.
- Kết quả cào ít trang hơn kỳ vọng: tăng `--max-pages` trong giới hạn hợp lý
  và giữ `--delay` đủ lớn; nhớ kết luận trùng lặp chỉ đúng trong phạm vi đã
  cào.

### Thiếu căn cứ văn bản gốc

Plugin dừng ở cổng 1 hoặc giao dàn ý kèm danh sách căn cứ cần kiểm chứng. Đây
là hành vi đúng. Cách đi tiếp: cung cấp văn bản gốc hoặc URL chính thức, chờ
văn bản ban hành nếu mới có dự thảo, hoặc thu hẹp chủ đề vào phần đã có căn
cứ. Không yêu cầu plugin viết khẳng định từ bài báo hay trang phân tích.

### Bản nháp bị chặn bởi thẻ chờ xác minh

Tìm mọi thẻ `[CẦN BỔ SUNG]`, `[CẦN KIỂM TRA HIỆU LỰC]`, `[CẦN XÁC MINH]`
trong bản nháp, xử lý theo bảng ở mục 6: bổ sung dữ kiện, kiểm tra hiệu lực
văn bản, xác minh số liệu bằng sổ nguồn, hoặc gỡ khẳng định. Xử lý xong chạy
lại `validate_article` tới khi đạt 0 lỗi mới đưa qua cổng đăng.

## 11. Câu hỏi thường gặp và giới hạn pháp lý

**Plugin có tự đăng bài lên quantritaichinh.vn không?**
Không. Plugin chuẩn bị gói nội dung sẵn sàng đăng; người duyệt tự đăng.

**Có cần khóa API hay tài khoản riêng không?**
Không. Plugin skills-only, không MCP server, không hook, không thông tin đăng
nhập. Chỉ cần client đã cài plugin và, khi cài từ GitHub, quyền đọc repo.

**Dữ liệu khách hàng thật có đưa vào được không?**
Chỉ sau khi ẩn danh bằng mã giả và xóa dãy số định danh. Bí mật kinh doanh,
hồ sơ chưa được phép dùng và thông tin đăng nhập không đưa vào, kể cả đã ẩn
danh một phần.

**Bài viết có dùng làm căn cứ quyết định thuế cho doanh nghiệp cụ thể
không?**
Không trực tiếp. Nội dung là tham khảo chung tại thời điểm viết, có disclaimer
và dòng cập nhật. Văn bản pháp luật thay đổi theo thời gian; trước khi áp
dụng cho hồ sơ cụ thể cần đối chiếu văn bản hiện hành và ý kiến chuyên môn.

**Plugin có cam kết bài đúng pháp luật không?**
Không. Quy trình giảm rủi ro bằng sổ nguồn, hai cổng kiểm tra, thẻ chờ xác
minh và script kiểm tra hình thức, nhưng trách nhiệm duyệt cuối cùng thuộc
người đăng. Điểm chưa chắc chắn luôn nằm trong ghi chú biên tập để người
duyệt quyết định.

**Muốn đánh giá chất lượng sau khi cài hoặc sau khi sửa skill thì làm gì?**
Chạy bộ prompt trong `evals/prompts.md` ở cuộc trò chuyện mới: ca nên kích
hoạt, ca không nên kích hoạt sai, hồi quy ba trường hợp cài lỗi/thiếu
nguồn/đạt chuẩn, ca tiêm lệnh và ca ẩn danh.
