# AGENTS.md — Hệ thống Quản lý Nhân sự Nội bộ (Public Institution HR)

## 1. Bối cảnh & Mục tiêu
Hệ thống web nội bộ thay thế quản lý nhân sự bằng file Excel hàng tháng cho đơn vị sự nghiệp công lập (~1.050+ nhân sự).
Ưu tiên hàng đầu: **Chính xác tuyệt đối về số liệu báo cáo, bảo mật thông tin cá nhân (CCCD, BHXH), dễ bảo trì và review code nhanh.**

## 2. Tech Stack & Kiến trúc Monorepo
- **Package Manager:** `pnpm` (Monorepo workspaces).
- **Database:** PostgreSQL 16+ (chạy qua `docker-compose.yml` khi dev).
- **Backend (`apps/backend`):** NestJS + TypeScript + **Prisma ORM** + `exceljs` + `zod`.
- **Frontend (`apps/frontend`):** Next.js (App Router) + TypeScript + Tailwind CSS + `shadcn/ui` + TanStack Table.
- **Shared (`packages/shared`):** Chứa toàn bộ Zod schemas, TypeScript DTOs, Enums, và danh sách định nghĩa cột (`EXPORT_COLUMN_DEFINITIONS`).
- **Quy tắc chia sẻ:** Mọi DTO và Enum phải được khai báo ở `packages/shared` trước, sau đó import vào `apps/backend` và `apps/frontend`. Không định nghĩa trùng lặp.

## 3. Quy tắc Cơ sở dữ liệu & Prisma (17 bảng chuẩn hóa)
Tuân thủ nghiêm ngặt kiến trúc 5 nhóm bảng trong `apps/backend/prisma/schema.prisma`:
1. **Master Data:** `org_units` (cây phân cấp `parent_id`), `job_positions`, `professional_titles`, `training_majors`.
2. **Core Profile:** `employees` (`id` UUID làm PK; `staff_code` / Mã thẻ VC là khóa nghiệp vụ `UNIQUE`).
3. **Quá trình công tác (1-N):** `employment_contracts`, `employee_assignments` (`PRIMARY`, `CONCURRENT`, `DEPT_HEAD`, `ASSISTANT`), `employee_cddn_history`, `political_union_roles`.
4. **Đào tạo & Chứng chỉ (1-N):** `employee_degrees` (có `issuing_country` và `study_mode`: `DOMESTIC | ABROAD | JOINT_PROGRAM`), `academic_titles` (`GS | PGS`), `employee_certificates` (chuẩn hóa ngoại ngữ qua `cefr_level`: `A1..C2` và `is_international_cert`).
5. **Hệ thống & Lịch sử:** `employee_status_history`, `monthly_snapshots`, `export_templates`, `users`, `audit_logs`, `import_batches`.
6. **Prisma Client Path:** Import PrismaClient và các model types từ đường dẫn tương đối tới `apps/backend/generated/prisma` (không import từ `@prisma/client`).


### Ràng buộc dữ liệu & Quy tắc Prisma bắt buộc:
- **Không lưu cột tính toán động:** Không tạo cột `age` (tuổi) hay `seniority` (thâm niên) trong DB. Luôn tính động từ `date_of_birth` và `joined_school_date`.
- **Giữ số 0 đầu:** `staff_code`, `cccd_number`, `bhxh_number`, `phone` bắt buộc lưu kiểu `VARCHAR`. Chuyển chuỗi rỗng `""` thành `NULL` trước khi lưu để không vi phạm `UNIQUE`.
- **Truy vấn theo mốc thời gian (Point-in-time):** Khi lọc danh sách chốt đến một ngày cụ thể (vd: `31/10/2026`), không chỉ dựa vào `is_current = true` mà phải lọc theo `start_date <= target_date AND (end_date IS NULL OR end_date >= target_date)`.
- **Không xóa cứng (No Hard Delete):** Hồ sơ nhân sự không được xóa khỏi DB, chỉ chuyển `employment_status` (`RETIRED`, `RESIGNED`, `TRANSFERRED`) và ghi nhận vào `employee_status_history`.
- **Tạo Partial Unique Index cho bản ghi hiện hành:** Vì Prisma schema chưa khai báo trực tiếp index có điều kiện `WHERE`, khi tạo migration khởi tạo (`npx prisma migrate dev --create-only`), bắt buộc chèn thêm các câu lệnh SQL sau vào cuối file `.sql` trước khi apply:
  - `CREATE UNIQUE INDEX uq_one_current_contract ON employment_contracts(employee_id) WHERE is_current = true;`
  - `CREATE UNIQUE INDEX uq_one_current_primary_assignment ON employee_assignments(employee_id) WHERE is_current = true AND assignment_type = 'PRIMARY';`
- **Truy vấn báo cáo thống kê tổng hợp (`Thongke`):** Không dùng `prisma.groupBy` lồng nhau cho các bảng thống kê đếm chéo nhiều chiều (theo đơn vị, giới tính, hợp đồng, trình độ). Sử dụng `prisma.$queryRaw` với cú pháp SQL `COUNT(*) FILTER (WHERE ...)` hoặc truy vấn trực tiếp từ PostgreSQL View `v_employee_master_search` để đảm bảo hiệu năng và dễ đối soát số liệu.

## 4. Bảo mật & Phân quyền
- **Xác thực:** Đăng nhập bằng `username` + `password` (`bcrypt`), cấp Access Token (JWT 30 phút) + Refresh Token lưu trong **`HttpOnly`, `SameSite=Strict` Cookie**. Tuyệt đối không lưu token vào `localStorage`.
- **Audit Log:** Mọi thao tác `INSERT`, `UPDATE`, `DELETE` trên các bảng nhân sự đều phải ghi lại `user_id`, `old_data`, `new_data` (JSONB) vào bảng `audit_logs`.

## 5. Quy chuẩn Code & Review (Tối ưu cho Vibecoding)
- Viết code rõ ràng, tách service theo từng module nghiệp vụ (`employees`, `reports`, `excel-sync`, `master-data`).
- Mỗi hàm xử lý nghiệp vụ không dài quá 50 dòng; ưu tiên đặt tên biến/hàm tiếng Anh sát nghĩa nghiệp vụ hành chính công.
- Sau khi phương án được duyệt ở Phase 3, khi triển khai tính năng luôn sinh kèm:
  1. Migration/Schema update (nếu có).
  2. Validation Zod ở `packages/shared`.
  3. Tóm tắt ngắn gọn các file đã tạo/sửa và hướng dẫn test nhanh (curl hoặc bước click trên UI) ở cuối câu trả lời để người dùng review.