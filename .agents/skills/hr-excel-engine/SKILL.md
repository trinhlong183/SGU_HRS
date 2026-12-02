---
name: hr-excel-engine
description: Xây dựng và bảo trì tính năng Xuất Excel tùy chọn cột động (Dynamic Column Export) và Quy trình Xuất-Sửa-Nhập lại an toàn có Diff Preview & Rollback (Safe Re-import). Sử dụng skill này khi làm việc với file .xlsx, biểu mẫu báo cáo, hoặc luồng migrate/import dữ liệu nhân sự.
---

# Hướng dẫn Kỹ thuật: HR Excel Engine

## Phần A: Xuất Excel tùy chọn cột động (Dynamic Column Export)
Hệ thống phải cho phép người dùng lọc danh sách nhân sự trên UI, sau đó tích chọn các cột muốn xuất ra file `.xlsx` (hoặc chọn từ bảng `export_templates`).

1. **Nguồn dữ liệu phẳng (Flat Projection):**
   - Tạo một query/view tổng hợp từ `employees` kết hợp các bảng hiện hành (`employment_contracts`, `employee_assignments`, `employee_degrees`, `academic_titles`, `employee_certificates`).
   - Hỗ trợ tham số `asOfDate` (mặc định là ngày hiện tại) để trích xuất đúng dữ liệu tại thời điểm báo cáo yêu cầu.

2. **Xử lý cột đặc thù biểu mẫu hành chính Việt Nam:**
   - **Cột tách giới tính ngày sinh (`dob_split_gender`):** Nếu người dùng chọn kiểu hiển thị tách Nam/Nữ, tự động tạo header gộp 2 tầng bằng `exceljs` (`mergeCells`): Hàng 1 là `Ngày sinh`, Hàng 2 chia 2 cột `Nam` (điền ngày sinh nếu `gender === 'NAM'`) và `Nữ` (điền ngày sinh nếu `gender === 'NU'`).
   - **Định dạng chuẩn:** Font mặc định `Times New Roman`, cỡ chữ `11` hoặc `12`, tự động căn độ rộng cột (`autoWidth`), kẻ viền mảnh (`thin border`) toàn bộ vùng dữ liệu, và định dạng ngày tháng `dd/mm/yyyy`.

---

## Phần B: Quy trình Export -> Edit -> Re-import An toàn & Rollback
Cho phép xuất toàn bộ nhân sự ra Excel để chỉnh sửa hàng loạt và nạp ngược lại hệ thống mà không làm hỏng dữ liệu.

### Bước 1: Export phục vụ chỉnh sửa
- Luôn xuất kèm cột `staff_code` (Mã thẻ VC) ở cột A và khóa chỉnh sửa cột này (`protection.locked = true`) để làm khóa đối chiếu bất biến.
- Các cột danh mục (`org_unit`, `labor_type`, `degree_level`, `cefr_level`) nên gắn Excel Data Validation (Dropdown list) lấy từ bảng Master Data để hạn chế gõ sai chính tả.

### Bước 2: Upload & Phân tích Diff Preview (Chưa ghi DB)
Khi nhận file `.xlsx` upload lên endpoint `POST /api/excel-sync/preview`:
1. Đọc và làm sạch dữ liệu:
   - Chuẩn hóa ngày tháng hỗn hợp (`dd.mm.yyyy`, `dd/mm/yyyy`, số serial Excel) sang ISO `YYYY-MM-DD`.
   - Bù số `0` đầu cho `cccd_number` (12 ký tự), `phone` (10 ký tự), `bhxh_number` (10 ký tự).
   - **Quy tắc Safe Null:** Nếu ô trên Excel để trống (`null`/`""`), **không** coi là lệnh xóa dữ liệu cũ trên DB trừ khi người dùng bật cờ `allowClearEmptyFields = true`.
2. Đối chiếu theo `staff_code` và trả về JSON gồm 3 danh sách:
   - `unchangedCount`: Số hồ sơ không có thay đổi.
   - `changes`: Danh sách chi tiết từng trường bị thay đổi (`staffCode`, `fullName`, `field`, `oldValue`, `newValue`).
   - `errors`: Danh sách dòng lỗi định dạng hoặc không khớp danh mục Master Data (kèm số dòng Excel để user sửa).

### Bước 3: Xác nhận lưu (Commit) & Hoàn tác (Rollback)
- Endpoint `POST /api/excel-sync/commit`:
  - Lưu bản sao file `.xlsx` gốc vào thư mục lưu trữ nội bộ (`uploads/import-batches/`).
  - Bọc toàn bộ thao tác cập nhật trong một **Database Transaction** duy nhất.
  - Tạo 1 bản ghi trong `import_batches` (`batch_code`, `status = 'COMPLETED'`) và ghi toàn bộ `old_data` / `new_data` của các dòng thay đổi vào `audit_logs` gắn với `batch_id` này.
- Endpoint `POST /api/excel-sync/rollback/:batchId`:
  - Đọc tất cả bản ghi `audit_logs` thuộc `batch_id` theo thứ tự ngược lại (`ORDER BY id DESC`), khôi phục giá trị từ `old_data` trong một Transaction và cập nhật `import_batches.status = 'ROLLED_BACK'`.