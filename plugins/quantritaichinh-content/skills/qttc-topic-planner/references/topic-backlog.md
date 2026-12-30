# Plugin ChatGPT viết nội dung quantritaichinh.vn — đề xuất skill và chủ đề

Ngày soạn: 30/12/2026. Trạng thái: đề xuất, chưa chốt, chưa dựng plugin.

## 1. Định vị nội dung

Không viết theo hướng tin tức tài chính và không đăng lại bài báo. Sau đợt rà soát
29–30/12/2026, các chuyên mục tin gần như trống (Tin Chiến lược Tài chính còn
1/77 bài, Tin Quản trị Tài chính còn 6/57, Vấn đề Tài chính còn 1/46, Bài viết
Doanh nhân còn 0/34), trong khi thế mạnh còn lại của site là văn bản
thuế/kế toán và ba mảng dịch vụ công bố ở chân trang: Dịch vụ và Tư vấn
Thuế - Kế toán; Tư vấn quản lý và Nhà thầu; Tư vấn tổ chức và nhân sự.

Định vị mới: **nội dung chuyên môn gốc, thực hành, có căn cứ văn bản chính
thức, giúp chủ doanh nghiệp nhỏ và vừa, hộ kinh doanh, kế toán tổng hợp/kế
toán trưởng và nhà thầu làm đúng việc, đồng thời dẫn về dịch vụ tư vấn.**

Mỗi bài theo một công thức cố định:

1. Vấn đề thực tế người đọc đang gặp.
2. Căn cứ pháp lý: tên văn bản, số hiệu, điều/khoản, ngày hiệu lực, link nguồn
   chính thức (Công báo, Bộ Tài chính, Cục Thuế, Cổng Thông tin điện tử Chính
   phủ). Không dẫn báo chí làm căn cứ pháp lý.
3. Việc cần làm theo từng bước.
4. Ví dụ số hoặc tình huống mẫu tự dựng (số liệu giả định, ghi rõ).
5. Lỗi thường gặp và hệ quả.
6. Checklist tóm tắt cuối bài.
7. CTA đúng một dịch vụ liên quan + 2–3 link nội bộ tới bài/văn bản sẵn có.
8. Dòng cập nhật: "Cập nhật lần cuối: dd/mm/yyyy. Bài viết mang tính tham
   khảo, không thay thế tư vấn cho hồ sơ cụ thể."

Cấm trong skill: chép/diễn đạt lại bài báo, bịa số hiệu văn bản hoặc mức
phạt, trình bày dự thảo như quy định đã ban hành, hướng dẫn lách thuế/giấu
doanh thu, hotlink ảnh từ site khác.

## 2. Bộ skill đề xuất cho plugin

| Skill | Việc làm |
|---|---|
| `qttc-topic-planner` | Chọn chủ đề theo lịch thuế và mùa vụ, đối chiếu danh sách bài đã đăng để tránh trùng, chấm điểm theo nhu cầu tìm kiếm, khả năng chuyển đổi dịch vụ và rủi ro pháp lý. |
| `qttc-tax-explainer` | Biến một văn bản thuế thành bài "ai bị ảnh hưởng, thay đổi gì, phải làm gì, hạn nào" kèm ví dụ số và checklist. |
| `qttc-accounting-case` | Viết bài tình huống hạch toán: chứng từ cần có, bút toán, trình bày trên báo cáo tài chính, sai sót thường gặp. |
| `qttc-finance-manager` | Bài quản trị tài chính cho giám đốc SME/nhà thầu: dòng tiền, ngân sách, công nợ, giá thành, KPI, kiểm soát nội bộ. |
| `qttc-hr-payroll` | Bài lương, bảo hiểm xã hội, hợp đồng lao động, quy chế lương/thưởng, thuế TNCN từ tiền lương. |
| `qttc-source-check` | Kiểm chứng mọi khẳng định pháp lý trước khi xuất bản: nguồn chính thức, hiệu lực, điều khoản; gắn cờ nội dung chưa kiểm chứng được thay vì tự điền. |
| `qttc-joomla-publisher` | Xuất bài sẵn sàng đăng Joomla: tiêu đề, meta description, slug, chuyên mục, thẻ, ảnh đại diện tự tạo/tự host, link nội bộ, CTA, HTML sạch. |

## 3. Nhóm A — đăng ngay tháng 1–3/2027 (theo mùa quyết toán)

| # | Chủ đề | Skill | Chuyên mục gợi ý |
|---|---|---|---|
| A1 | Thuế GTGT từ 8% trở lại 10% từ 01/01/2027: hợp đồng và hóa đơn của giao dịch vắt qua hai năm xử lý thế nào | tax-explainer | Tin Chính sách Thuế |
| A2 | Hộ kinh doanh doanh thu từ 1 tỷ đồng trở xuống: không phải nộp thuế nhưng vẫn phải thông báo doanh thu năm 2026, hạn cuối tháng 01/2027 | tax-explainer | Tin Chính sách Thuế |
| A3 | Hộ kinh doanh doanh thu trên 1 tỷ đến 10 tỷ từ 2027 được chọn cách tính thuế TNCN: mô phỏng ba tình huống để chọn phương pháp có lợi | tax-explainer | Tin Chính sách Thuế |
| A4 | Lịch quyết toán năm 2026: các mốc 20/01, đầu tháng 02 và 31/03/2027, hồ sơ cần chuẩn bị cho từng mốc | tax-explainer | Văn bản Quản lý Thuế |
| A5 | Khóa sổ và lập báo cáo tài chính năm 2026 theo Thông tư 99/2025/TT-BTC lần đầu: đổi tên báo cáo, tài khoản thêm/bỏ, quy chế hạch toán | accounting-case | Văn bản Hướng dẫn Kế toán |
| A6 | Doanh nghiệp siêu nhỏ theo Thông tư 58/2026/TT-BTC: chọn hệ thống sổ theo cách nộp thuế, trường hợp nào không phải nộp báo cáo tài chính | accounting-case | Văn bản Hướng dẫn Kế toán |
| A7 | Hóa đơn điện tử theo khung Nghị định 254/2026/NĐ-CP và Thông tư 91/2026/TT-BTC: tiền đặt cọc khác tiền thu trước thế nào, khi nào phải lập hóa đơn dịch vụ | tax-explainer | Vấn đề Hóa đơn |
| A8 | Hóa đơn điện tử đã lập bị sai: khi nào chỉ thông báo, khi nào điều chỉnh, khi nào thay thế | tax-explainer | Vấn đề Hóa đơn |
| A9 | Chi phí được trừ khi tính thuế TNDN: điều kiện chứng từ và thanh toán không dùng tiền mặt, hồ sơ cần lưu | tax-explainer | Thuế Thu nhập Doanh nghiệp |
| A10 | Tạm nộp thuế TNDN quý IV/2026 và rủi ro tiền chậm nộp khi quyết toán nếu tạm nộp quá thấp | tax-explainer | Thuế Thu nhập Doanh nghiệp |
| A11 | Quyết toán thuế TNCN năm 2026: ai được ủy quyền quyết toán thay, ai phải tự quyết toán, hồ sơ giảm trừ gia cảnh | hr-payroll | Thuế Thu nhập Cá nhân |
| A12 | Rà soát lương và bảo hiểm xã hội đầu năm: đối chiếu hợp đồng lao động, thang bảng lương, mức đóng và tờ khai thuế TNCN | hr-payroll | Tin BHXH - Lao động |

Lưu ý kiểm chứng khi viết nhóm A: hạn nộp rơi vào ngày nghỉ phải đối chiếu
quy tắc lùi hạn trong văn bản hiện hành tại thời điểm viết; ngưỡng và phương
pháp tính thuế hộ kinh doanh phải dẫn đúng văn bản sửa đổi mới nhất.

## 4. Nhóm B — thuế thực hành (evergreen)

| # | Chủ đề |
|---|---|
| B1 | Điều kiện khấu trừ thuế GTGT đầu vào: hóa đơn, chứng từ thanh toán và các trường hợp bị loại |
| B2 | Hàng khuyến mại, biếu tặng, mẫu dùng thử: khi nào phải xuất hóa đơn, tính thuế GTGT và TNDN thế nào |
| B3 | Chi phí lãi vay, chi phí không có hóa đơn: ghi nhận kế toán khác chi phí được trừ ra sao |
| B4 | Doanh nghiệp nhỏ có giao dịch liên kết: khi nào phải kê khai, hồ sơ xác định giá giao dịch liên kết gồm gì |
| B5 | Hoàn thuế GTGT: điều kiện, hồ sơ và những điểm cơ quan thuế thường kiểm tra |
| B6 | Kê khai sai tự phát hiện trước thanh tra: khai bổ sung thế nào để giảm tiền chậm nộp và xử phạt |

## 5. Nhóm C — kế toán thực hành (evergreen)

| # | Chủ đề |
|---|---|
| C1 | Chọn chế độ kế toán Thông tư 99 hay Thông tư 133: tiêu chí và hệ quả khi chuyển đổi |
| C2 | Khung quy chế hạch toán kế toán cho doanh nghiệp tự thiết kế chứng từ, sổ và tài khoản chi tiết |
| C3 | Kiểm kê cuối năm: xử lý chênh lệch hàng tồn kho, tiền mặt và công nợ không đối chiếu được |
| C4 | Trích lập dự phòng phải thu khó đòi và giảm giá hàng tồn kho: điều kiện, hồ sơ, ảnh hưởng thuế |
| C5 | Sửa chữa lớn, nâng cấp tài sản cố định: phân biệt chi phí trong kỳ và ghi tăng nguyên giá |
| C6 | Doanh thu chờ phân bổ và hợp đồng hợp tác kinh doanh: ghi nhận theo bản chất giao dịch |

## 6. Nhóm D — quản trị tài chính SME và nhà thầu

| # | Chủ đề |
|---|---|
| D1 | Dự báo dòng tiền 13 tuần cho doanh nghiệp nhỏ: mẫu bảng và cách cập nhật hằng tuần |
| D2 | Lập ngân sách năm cho SME: từ mục tiêu doanh thu đến hạn mức chi từng phòng ban |
| D3 | Điểm hòa vốn và biên lợi nhuận theo sản phẩm/dịch vụ: giám đốc cần xem số nào mỗi tháng |
| D4 | Quản trị công nợ phải thu: hạn mức tín dụng cho khách hàng, tuổi nợ và chính sách nhắc nợ |
| D5 | Kế toán nhà thầu xây dựng: nghiệm thu, doanh thu dở dang, tiền giữ lại bảo hành và giá thành công trình |
| D6 | Bộ chỉ số tài chính tối thiểu cho giám đốc không phải kế toán: 8 số phải xem mỗi tháng |

## 7. Nhóm E — tổ chức, nhân sự, tiền lương

| # | Chủ đề |
|---|---|
| E1 | Xây dựng thang lương, bảng lương và quy chế trả lương đúng quy định, dùng được trong quản trị |
| E2 | Thưởng và phúc lợi cho người lao động: xử lý thuế TNCN, bảo hiểm xã hội và chi phí được trừ |
| E3 | Cộng tác viên, khoán việc hay hợp đồng lao động: rủi ro khi phân loại sai quan hệ lao động |
| E4 | Lương theo KPI/3P cho doanh nghiệp nhỏ: thiết kế đơn giản, tránh tranh chấp cuối kỳ |

## 8. Nhóm F — kiểm soát nội bộ và chuyển đổi số

| # | Chủ đề |
|---|---|
| F1 | Phần mềm kế toán cần đáp ứng yêu cầu gì về lưu vết sửa số liệu và kiểm soát can thiệp |
| F2 | Phân quyền phê duyệt chi trong doanh nghiệp nhỏ: tách người đề nghị, người duyệt, người chi |
| F3 | Lưu trữ chứng từ điện tử: thời hạn, định dạng và cách xuất trình khi cơ quan thuế kiểm tra |
| F4 | Dùng AI hỗ trợ kế toán: việc nào giao được, việc nào bắt buộc người kiểm chứng |

## 9. Nhóm G — thay thế chuyên mục Bài viết Doanh nhân (nội dung gốc)

| # | Chủ đề |
|---|---|
| G1 | Phỏng vấn khách hàng/đối tác về bài học quản trị tài chính (chỉ đăng khi có đồng ý của nhân vật) |
| G2 | Tình huống tư vấn ẩn danh: doanh nghiệp sửa sai sót thuế/kế toán trước khi thanh tra như thế nào |
| G3 | Cập nhật hồ sơ đối tác, khách hàng kèm lĩnh vực hoạt động và dịch vụ đã sử dụng |

## 10. Chủ đề không làm

- Tin thị trường, chứng khoán, vàng, bất động sản kiểu báo chí.
- Đăng lại hoặc diễn đạt lại bài của báo, tạp chí, trang tin.
- Đăng toàn văn văn bản mà không có phần phân tích "việc cần làm" (site đã
  có nhiều bài dạng này).
- Nội dung dự thảo trình bày như quy định đã có hiệu lực.
- Hướng dẫn giấu doanh thu, mua bán hóa đơn, lách thuế.

## 11. Nhịp đăng đề xuất

- Tháng 1–3/2027: 2 bài/tuần, ưu tiên nhóm A theo thứ tự hạn nộp.
- Sau mùa quyết toán: 1 bài/tuần luân phiên B → C → D → E → F, xen 1 bài
  nhóm G mỗi tháng nếu có nhân vật đồng ý.
- Mỗi bài cũ được rà soát lại khi văn bản căn cứ thay đổi; ghi ngày cập nhật
  thay vì viết bài trùng chủ đề.
