# Conduit API Testing Project

## 1. Overview
Dự án thực hiện kiểm thử API cho ứng dụng RealWorld Conduit. Mục tiêu là đảm bảo chất lượng, tính toàn vẹn dữ liệu và trải nghiệm người dùng trong các luồng chính.

## 2. Testing Scope
*   **Authentication:** Đăng ký, đăng nhập.
*   **Articles:** Tạo, đọc, cập nhật, xóa bài viết.
*   **Profiles:** Follow/Unfollow user.

## 3. Tech Stack
*   **Tool:** Postman (Manual Testing), Newman (Automation Execution).
*   **Language/Framework:** JavaScript (cho phần automation sắp tới).
*   **Management:** GitHub Actions (để chạy test tự động).

## 4. Documentation & Resources
Đây là kho tài liệu chi tiết cho toàn bộ quá trình kiểm thử của dự án:
- 📄 [👉 Truy cập Test Case chi tiết trên Google Sheets](https://docs.google.com/spreadsheets/d/1xwvonwsJyyd1zNK0yFHIpeqHBnji4_Ce5jwpf6ah-Xo/edit?usp=drive_link)

## 5. Key Results & Bug Reports
### REG_02: Lỗ hổng trùng lặp Email (Duplicate Email)

> **Severity**: Critical | **Priority**: High | **Status**: Open

#### 1. Bối cảnh (Context)
- **Tính năng:** Đăng ký tài khoản mới (`POST /api/users`).
- **Mô tả:** Hệ thống cho phép đăng ký tài khoản mới với email đã tồn tại trong database thay vì từ chối.

#### 2. Phân tích tác động (Impact)
- **Data Integrity:** Gây xung đột dữ liệu nghiêm trọng, ảnh hưởng đến các luồng xác thực và khôi phục tài khoản sau này.
- **Trải nghiệm người dùng:** Sai lệch logic, gây nhầm lẫn khi người dùng nhận thông báo đăng ký thành công cho một email đã được sử dụng.

#### 3. Phân tích kỹ thuật (Technical Analysis)
- **Kết quả thực tế:** API trả về `201 Created` thay vì `422 Unprocessable Entity`.
- **Giả thuyết (Root Cause):** Backend thiếu bước kiểm tra (validation) tính duy nhất của email trước khi ghi vào database; hoặc thiếu ràng buộc `UNIQUE` ở tầng cơ sở dữ liệu.

#### 4. Đề xuất (Recommendation)
- **Backend:** Thêm logic kiểm tra sự tồn tại của email tại Controller.
- **Database:** Thêm ràng buộc `UNIQUE` cho trường `email` trong bảng `users`.

#### 5. Bằng chứng (Evidence)
![Test Case Definition](images/case_REG_02.png)
![Actual Response](images/bug_REG_02.png)

---

###REG_06: API Registration allows invalid email format

> **Severity**: Medium | **Priority**: Medium | **Status**: Open

#### 1. Bối cảnh (Context)
- **Tính năng:** Đăng ký tài khoản mới (`POST /api/users`).
- **Mô tả:** Hệ thống chấp nhận email có định dạng không hợp lệ (ví dụ: chứa khoảng trắng) thay vì từ chối yêu cầu.

#### 2. Phân tích tác động (Impact)
- **Data Quality:** Dữ liệu người dùng bị rác. 
- **Downstream Failure:** Gây lỗi cho các dịch vụ gửi email tự động (Notification/Reset Password) về sau do định dạng email không thể xử lý.

#### 3. Phân tích kỹ thuật (Technical Analysis)
- **Kết quả thực tế:** API trả về `201 Created` dù email đầu vào là `"minh nhat 135@gmail.com"`.
- **Giả thuyết (Root Cause):** Thiếu hoặc sai lệch trong việc áp dụng **Regular Expression (Regex)** validation tại tầng Backend (Controller/Service).

#### 4. Đề xuất (Recommendation)
- **Validation Logic:** Triển khai Regex validation nghiêm ngặt hơn (ví dụ: `^[^\s@]+@[^\s@]+\.[^\s@]+$`) để loại bỏ các email chứa khoảng trắng hoặc ký tự đặc biệt không hợp lệ.
- **Frontend/Backend Sync:** Đảm bảo cả hai phía đều kiểm tra định dạng email để tránh lãng phí request đến Server.

#### 5. Bằng chứng (Evidence)
![Test Case Definition](images/case_REG_06.png)
![Actual Response](images/bug_REG_06.png)

---

ART_GET_04: API returns 200 OK instead of 404 for invalid slug</b></summary>

> **Severity**: Medium | **Priority**: Medium | **Status**: Open

#### 1. Bối cảnh (Context)
- **Tính năng:** Lấy chi tiết bài viết (Get Article by Slug).
- **Mô tả:** Khi gửi request với slug chứa ký tự đặc biệt (ví dụ: `!@#$%`), hệ thống trả về mã `200 OK` kèm danh sách các bài viết thay vì mã lỗi `404 Not Found`.

#### 2. Phân tích tác động (Impact)
- **API Consistency:** Phá vỡ nguyên tắc RESTful API khi trả về kết quả thành công cho một tài nguyên không xác định.
- **Client Logic:** Các ứng dụng frontend hoặc mobile app có thể gặp lỗi khi xử lý dữ liệu trả về nếu họ mong đợi một đối tượng (object) chi tiết của bài viết nhưng lại nhận được một mảng (array) danh sách bài viết.

#### 3. Phân tích kỹ thuật (Technical Analysis)
- **Kết quả mong đợi:** Hệ thống cần xử lý slug không hợp lệ và trả về `404 Not Found`.
- **Kết quả thực tế:** API trả về `200 OK` và hiển thị danh sách bài viết hiện có.
- **Giả thuyết (Root Cause):** Có thể logic của API endpoint này đang bị lỗi trong việc định tuyến (routing) hoặc không thực hiện validate định dạng slug trước khi truy vấn vào database. Hệ thống có thể đang mặc định fallback về endpoint lấy tất cả danh sách bài viết.

#### 4. Đề xuất (Recommendation)
- **Validation:** Thêm kiểm tra đầu vào (input validation) cho tham số slug. Nếu slug không khớp với định dạng hợp lệ (ví dụ: chỉ chứa chữ cái, số và dấu gạch ngang), hệ thống nên trả về ngay lập tức lỗi `400 Bad Request` hoặc `404 Not Found`.
- **Backend Logic:** Đảm bảo controller phân biệt rõ ràng giữa endpoint "lấy danh sách" và "lấy chi tiết".

#### 5. Bằng chứng (Evidence)
![Test Case Definition](images/case_ART_GET_04.png)
![Actual Response](images/bug_ART_GET_04.png)

---

## 6. How to Run
Hướng dẫn cài đặt và chạy bộ test này trên máy local.
