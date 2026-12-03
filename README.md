# Zok – Chấm công theo giờ

Next.js (Vercel) + Supabase. Không có backend riêng: server actions của Next.js gọi thẳng Supabase, phân quyền bằng Row Level Security trong DB.

## Chức năng

- **User**: đăng ký, đăng nhập, xem/sửa hồ sơ, đổi email đăng nhập, đổi mật khẩu, thêm/sửa/lưu trữ/xoá công việc, chấm công vào/ra, xem log theo công việc và ngày, báo cáo dạng biểu đồ.
- **Admin**: thêm/xoá người dùng, đổi vai trò (họ tên và email của người khác chỉ đọc; không xem hay đổi được mật khẩu của họ), sửa/lưu trữ/xoá (không thêm) công việc của từng người, xem tổng quan, báo cáo và log. Admin không chấm công.

Quy tắc:

- Giờ vào/ra lấy từ DB, không lấy từ máy người dùng. Log không sửa hay xoá được từ ứng dụng.
- Tổng thời gian tính theo phút: số giây lẻ trên 30 thì lên 1 phút, từ 30 trở xuống thì bỏ.
- Mỗi người chỉ có một lượt chấm công đang mở tại một thời điểm.
- Công việc đã có log thì không xoá được, chỉ lưu trữ.
- Ngày tính theo giờ Việt Nam; ca qua đêm tính vào ngày chấm công vào.

## Thương hiệu

Trang công khai `/about` (về chúng tôi) và `/brand` (logo, màu, kiểu chữ, giọng văn). Màu khai báo trong [src/app/globals.css](src/app/globals.css), logo trong [src/components/logo.tsx](src/components/logo.tsx) và [public/brand](public/brand).

## Cài đặt

### 1. Supabase

1. Tạo project tại [supabase.com](https://supabase.com), region **Singapore**.
2. **SQL Editor**: lần lượt dán và Run từng file trong [supabase/migrations](supabase/migrations) theo thứ tự số, mỗi file chỉ một lần.
3. **Authentication > Sign In / Providers > Email**: tắt **Confirm email**. Dịch vụ email có sẵn của Supabase giới hạn rất chặt, nếu để bật thì người dùng có thể không nhận được email xác nhận.
4. Lấy **Project URL**, **Publishable key** (`sb_publishable_...`) và **Secret key** (`sb_secret_...`) trong Project Settings. Secret key có toàn quyền với DB, chỉ đặt trong `.env.local` và biến môi trường Vercel.

### 2. Chạy trên máy

```bash
conda activate msa        # tuỳ chọn, project chỉ cần Node.js >= 20.9
npm install
cp .env.example .env.local   # rồi điền URL và hai key
npm run dev                  # http://localhost:3000
```

### 3. Tạo admin đầu tiên

Đăng ký tài khoản trên ứng dụng, rồi chạy trong SQL Editor:

```sql
update public.profiles set role = 'admin' where email = 'email-cua-ban@example.com';
```

### 4. Vercel

1. Push code lên GitHub, import repo tại [vercel.com](https://vercel.com).
2. Thêm ba biến môi trường `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY` và `SUPABASE_SECRET_KEY`, rồi Deploy.

Supabase free tạm dừng project sau khoảng 7 ngày không hoạt động. `vercel.json` đã đặt cron gọi `/api/ping` mỗi ngày để tránh việc này. Có thể cho UptimeRobot gọi thêm `https://<domain>/api/ping`.

## Kiểm tra

```bash
npm test        # chạy migration trên Postgres nhúng: làm tròn, chấm công, phân quyền, báo cáo
npm run lint
npm run build
```
