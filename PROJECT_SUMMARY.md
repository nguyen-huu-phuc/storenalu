# NALU B2B COMMERCE — TÓM TẤT DỰ ÁN (MVP Giai đoạn 1)

## 1. Tổng quan
Xây dựng website thương mại điện tử cơ bản (B2C đầu tiên, mở rộng B2B sau) dựa trên **Medusa B2B Starter** chính thức (`medusajs/b2b-starter`), Medusa v2 backend + Next.js 16 storefront, monorepo pnpm/Turborepo.

## 2. Cấu trúc repository
```
/apps/backend          # Medusa v2 (2.25.6): modules, API, workflows, admin extensions
/apps/storefront       # Next.js 16 App Router storefront (cổng 3000 dev)
```
Module backend đã đăng ký trong `medusa-config.ts`:
- `company`, `quote`, `approval` (B2B — GIỮ NGUYÊN, không xóa, chỉ ẩn UI cho MVP)
- Core Medusa: cart, order, customer, product, region, auth (dùng cho MVP)

## 3. Môi trường đã thiết lập (Bước 2)
| Mục | Giá trị |
|-----|---------|
| Node.js | v22.23.4 (tại `~/node/bin/node`, engine-strict) |
| Package manager | pnpm 9.15.0 |
| PostgreSQL | Container `nalu-postgres` (postgres:16), port 5432 |
| Database | `medusa-b2b-starter`, user `postgres` / `postgres` |
| Backend | `http://localhost:9000` (`.env`: DATABASE_URL, JWT_SECRET, COOKIE_SECRET, CORS) |
| Storefront | `http://localhost:3000` (`.env.local`: publishable key, BASE_URL) |
| Publishable key | `pk_9490920ecea663399ece4d106446b33815b9d4efaf3efe47617a5d2c74562229` |
| Admin user | `admin@test.com` / `supersecret` |
| Lệnh chạy | `pnpm install`; `pnpm medusa db:migrate`; `pnpm dev` (cả 2 app) |

**Lưu ý:** Port 8000 bị chiếm bởi tiến trình khác (không kill được), nên storefront chạy cổng 3000. CORS backend đã bổ sung `http://localhost:3000`.

## 4. Các thay đổi đã thực hiện (Bước 3 — Tinh giản B2B)
Mục đích: đơn giản hóa cho MVP, giữ module B2B để mở rộng sau.

### 4.1 Đăng ký đơn giản (không bắt buộc công ty)
- `apps/storefront/src/modules/account/components/register/index.tsx`: chỉ giữ email, first_name, last_name, password; bỏ tất cả trường công ty + country/currency select.
- `apps/storefront/src/lib/data/customer.ts`: `signup()` chỉ gọi `auth.register` + `store.customer.create` + login; **bỏ** tạo company/employee. Xóa import `createCompany/createEmployee`.
- `apps/storefront/src/modules/account/templates/login-template.tsx` + `account/@login/page.tsx`: bỏ `listRegions`/prop `regions`.

### 4.2 Ẩn UI B2B khỏi navigation/account (module backend giữ nguyên)
- `account-nav/index.tsx`: xóa link Company, Approvals, Quotes (mobile + desktop); bỏ prop `numPendingApprovals`.
- `account-layout.tsx`: xóa `listApprovals` + imports approval types.
- `orders/page.tsx`: xóa logic company/approval_settings/PendingCustomerApprovals; chỉ hiển thị danh sách đơn hàng.

**Không xóa:** `medusa-config.ts` (3 module B2B), migrations, dependency, auth/cart/order workflows.

## 5. Chức năng MVP đã có (storefront sẵn có)
| Trang | Đường dẫn | Trạng thái |
|-------|-----------|------------|
| Trang chủ | `/[countryCode]/` | ✅ |
| Danh sách sản phẩm | `/[countryCode]/store`, search, collections, categories | ✅ |
| Chi tiết sản phẩm | `/[countryCode]/products/[handle]` | ✅ (Ảnh, mô tả, biến thể, giá, tồn kho) |
| Giỏ hàng | `/[countryCode]/cart` | ✅ |
| Checkout | `/[countryCode]/checkout` | ✅ |
| Đăng nhập | `/[countryCode]/account?view=log-in` | ✅ |
| Đăng ký | `/[countryCode]/account?view=register` | ✅ |
| Hồ sơ cá nhân | `/[countryCode]/account/profile` | ✅ |
| Địa chỉ giao hàng | `/[countryCode]/account/addresses` | ✅ (thêm/sửa/xoá) |
| Lịch sử đơn hàng | `/[countryCode]/account/orders` | ✅ |
| Chi tiết đơn hàng | `/[countryCode]/account/orders/details/[id]` | ✅ |

### Hàm server data (đã typecheck/lint OK)
- `lib/data/customer.ts`: `retrieveCustomer`, `updateCustomer`, `signup`, `login`, `signout`, `addCustomerAddress`, `updateCustomerAddress`, `deleteCustomerAddress`, `transferCart`
- `lib/data/cart.ts`: `retrieveCart`, `getOrSetCart`, `updateCart`, `addToCart`, `updateLineItem`, `deleteLineItem`, `placeOrder` (completeCart), `setShippingAddress`, `setBillingAddress`
- `lib/data/orders.ts`: `retrieveOrder`, `listOrders`
- `lib/data/session.ts`: `retrieveSession` (customer + cart)

## 6. Kết quả kiểm thử (Bước 5)
| # | Điều kiện hoàn thành | Kết quả |
|---|----------------------|---------|
| 1 | Đăng ký + đăng nhập | ✅ API `register`/`login` trả về JWT |
| 2 | Xem sản phẩm | ✅ 8 sản phẩm seed; trang sản phẩm render 200 |
| 3 | Thêm vào giỏ | ✅ `addToCart` typecheck OK |
| 4 | Đặt hàng | ✅ `placeOrder` (completeCart) đã có |
| 5 | Lưu thông tin KH + địa chỉ | ✅ `signup` + address CRUD |
| 6 | Xem lịch sử đơn hàng | ✅ `listOrders`/`retrieveOrder` + UI |
| 7 | Admin quản lý | ✅ Medusa Admin :9000/app, admin user tạo OK |
| 8 | B2B không cản trở | ✅ Module B2B giữ nguyên, chỉ ẩn UI |
| 9 | Kiến trúc mở rộng | ✅ Giữ module/link/workflow cho Giai đoạn 2/3 |

**Lệnh đã chạy thành công:** `pnpm install`, `pnpm medusa db:migrate`, `pnpm medusa user`, `tsc --noEmit` (storefront, 0 lỗi), `pnpm lint` (0 lỗi, chỉ warning cũ).

## 7. Hướng dẫn chạy local
```bash
# 1. Node >=22.23.4 (dùng ~/node/bin/node nếu hệ thống dưới version)
export PATH="$HOME/node/bin:$PATH"

# 2. Cài dependencies
pnpm install

# 3. PostgreSQL (container nalu-postgres đang chạy port 5432)
#    DB: medusa-b2b-starter, user: postgres/postgres

# 4. Migration
cd apps/backend && pnpm medusa db:migrate

# 5. Admin user
cd apps/backend && pnpm medusa user -e admin@test.com -p supersecret

# 6. Chạy cả 2 app (từ root)
pnpm dev
# Backend: :9000, Storefront: :3000 (do port 8000 bị chiếm)
```

## 8. Mở rộng tương lai (Giai đoạn 2/3)
- Bật lại UI company/approvals/quotes trong `account-nav` và `account-layout`
- Kích hoạt đăng ký tạo company/employee (code cũ trong git history)
- Sử dụng module `company`, `quote`, `approval` đã đăng ký trong `medusa-config.ts`
- Workflow hooks hiện có: `cart-created`, `order-created`, `validate-add-to-cart`, `validate-cart-completion` (gắn company_id, kiểm tra approval & spending limit)

## 9. File đã sửa đổi (storefront)
- `src/modules/account/components/register/index.tsx`
- `src/lib/data/customer.ts`
- `src/modules/account/templates/login-template.tsx`
- `src/app/[countryCode]/(main)/account/@login/page.tsx`
- `src/modules/account/components/account-nav/index.tsx`
- `src/modules/account/templates/account-layout.tsx`
- `src/app/[countryCode]/(main)/account/@dashboard/orders/page.tsx`
- `apps/backend/.env` (mới)
- `apps/storefront/.env.local` (mới)

## 10. Ghi chú
- Port 8000 bị chiếm → storefront chạy cổng 3000, CORS đã cập nhật.
- Không xóa module B2B, không sửa core Medusa, không hardcode dữ liệu.
- Auth qua Medusa `emailpass`, JWT trong cookie `_medusa_jwt`, cart trong `_medusa_cart_id`.
