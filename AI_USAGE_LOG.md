# Nhật ký sử dụng AI

Ghi một mục cho mỗi task có dùng AI. Cập nhật liên kết PR/commit sau khi thay đổi được lưu vào Git. Chỉ ghi những gì đã thực sự làm; không dán prompt chứa dữ liệu nhạy cảm.

## Mẫu ghi nhận

### [Ngày] — [Tên task]

- **Người thực hiện:** [Tên thành viên]
- **Công cụ:** [Ví dụ: ChatGPT, Codex; ghi phiên bản nếu biết]
- **Mục đích và phạm vi:** [AI hỗ trợ việc gì, ở phần nào của dự án]
- **Prompt chính:** [Tóm tắt yêu cầu đã đưa cho AI, đủ để hiểu AI được giao việc gì]
- **Đầu ra AI được sử dụng:** [Tài liệu, ý tưởng, test hoặc đường dẫn file/hàm/đoạn mã; ghi "không dùng mã AI sinh" nếu phù hợp]
- **Phần tự làm hoặc đã chỉnh sửa:** [Các quyết định nghiệp vụ, sửa mã, bổ sung kiểm thử... do thành viên thực hiện]
- **Cách kiểm chứng:** [Review, tài liệu chính thức đã đối chiếu, lệnh/test đã chạy và kết quả; kiểm tra giấy phép nguồn tham khảo nếu có]
- **Lỗi hoặc đề xuất sai của AI đã phát hiện:** [Mô tả lỗi, nguyên nhân và cách sửa; ghi "không phát hiện" nếu không có]
- **Minh chứng:** [Link PR, commit liên quan, commit sửa lỗi, issue hoặc tài liệu]

<!-- Sao chép mục trên cho task tiếp theo. Không ghi nhận lỗi/kiểm thử chưa xảy ra. -->

### 2026-10-12 — Thiết lập API client và TanStack Query

- **Người thực hiện:** Hải Dương
- **Công cụ:** Codex
- **Mục đích và phạm vi:** Tham khảo cấu trúc Axios và TanStack Query của Postline frontend để thiết lập hạ tầng gọi API dùng chung cho Rewear frontend.
- **Prompt chính:** Hỗ trợ cấu hình Axios và query.
- **Đầu ra AI được sử dụng:** Cấu hình Axios client, API request/error helpers, QueryClient, QueryProvider và tích hợp provider vào root layout.
- **Phần tự làm hoặc đã chỉnh sửa:** Cấu hình biến môi trường API có sẵn được giữ lại và tích hợp vào API client; phạm vi triển khai được giới hạn ở hạ tầng dùng chung.
- **Cách kiểm chứng:** Đã chạy `pnpm check`, `pnpm build` và `git diff --check`; tất cả đều thành công.
- **Lỗi hoặc đề xuất sai của AI đã phát hiện:** Không phát hiện.
- **Minh chứng:** Các thay đổi trong branch triển khai API client và TanStack Query; cập nhật liên kết PR/commit sau khi tạo.

### 2026-10-13 — Review luồng xác thực trước PR

- **Người thực hiện:** Hải Dương
- **Công cụ:** Codex
- **Mục đích và phạm vi:** Review diff frontend trước PR, tập trung vào luồng đăng nhập, đăng ký, xác minh email, đặt lại mật khẩu, JWT session, refresh token và contract API với backend.
- **Prompt chính:** Review git diff hiện tại trước khi mở PR; đề xuất branch, commit, tiêu đề và mô tả PR theo template của repo.
- **Đầu ra AI được sử dụng:** Kết quả review và metadata PR đề xuất; không dùng mã AI sinh trong lần review này. Đối chiếu `src/modules/auth/services/auth.api.ts`, `auth.config.ts`, `src/proxy-policy.ts` và các form/hook xác thực với backend.
- **Phần tự làm hoặc đã chỉnh sửa:** Người thực hiện chấp nhận edge case logout khi nhiều request refresh dùng token cũ và chốt yêu cầu logout trước khi reset mật khẩu.
- **Cách kiểm chứng:** `pnpm check` và `pnpm build` đều pass; `git diff --check` pass tại thời điểm review. Tái hiện bằng script gọi mã nguồn với mock backend dùng refresh token một lần: lần refresh đầu thành công, request đến sau dùng token cũ thất bại. Kiểm tra policy xác nhận link reset mật khẩu và xác minh email bị redirect về trang chủ khi có session.
- **Lỗi hoặc đề xuất sai của AI đã phát hiện:** AI ban đầu đề xuất xem việc chặn reset mật khẩu khi còn đăng nhập là lỗi cần sửa; người thực hiện xác nhận đây là hành vi chủ đích, nên đã bỏ finding này. Rủi ro refresh token được chấp nhận và không coi là blocker cho PR.
- **Minh chứng:** Diff được review trên branch `feat/setup-api-query-client`; branch đề xuất `feat/auth-account-flows`, commit đề xuất `feat(auth): add account flows and JWT session integration`.

### 2026-10-27 — Dọn hạ tầng API cũ sau khi tích hợp Orval

- **Người thực hiện:** Hải Dương
- **Công cụ:** Codex
- **Mục đích và phạm vi:** Rà soát `src/shared/api` và dọn các thành phần của kiến trúc gọi API trước Orval.
- **Prompt chính:** Chấp thuận thực hiện bốn đề xuất: bỏ `api-request.ts`, bỏ barrel `api/index.ts`, thống nhất cách đọc lỗi và gom cấu hình HTTP dùng chung.
- **Đầu ra AI được sử dụng:** Xóa `src/shared/api/api-request.ts` và `src/shared/api/index.ts` sau khi kiểm tra không còn nơi sử dụng; thêm `axios-config.ts` để chia sẻ base URL, JSON headers và timeout; cập nhật `axios-client.ts` và `orval-request.ts` dùng cấu hình chung. Nhánh auth dùng `getApiErrorMessage()` để đọc message giống các request khác và vẫn giữ error code trong `Error.cause` cho Auth.js. Bảng `authResponses` và validation response auth được giữ lại.
- **Phần tự làm hoặc đã chỉnh sửa:** Người thực hiện xác nhận các lớp cần bỏ thuộc kiến trúc cũ trước Orval và chốt phạm vi thực hiện ở các mục 1–4; mục cân nhắc bảng `authResponses` chưa được chấp thuận thay đổi.
- **Cách kiểm chứng:** `pnpm check` pass (TypeScript và ESLint); `pnpm test` pass với một test schema auth; `git diff --check` pass. `pnpm build` ban đầu dừng ở cảnh báo bảo mật của Next.js 16.4.0, chạy lại thành công nhưng cảnh báo vẫn còn. Chưa kiểm tra đăng nhập với backend thật, Google OAuth, email delivery hoặc E2E dùng database seed; test hiện có không xác minh transport bằng request thật.
- **Lỗi hoặc đề xuất sai của AI đã phát hiện:** Chưa phát hiện lỗi trong phần cleanup này qua các kiểm tra đã chạy; kiểm chứng runtime với backend thật vẫn chưa thực hiện.
- **Minh chứng:** [PR #3](https://github.com/buihaiduongdev/rewear-fe/pull/3), commit [c0ac958](https://github.com/buihaiduongdev/rewear-fe/commit/c0ac958) trên branch `refactor/auth-orval-cleanup`.

### 2026-10-27 — Triển khai trang Home từ Figma

- **Người thực hiện:** Hải Dương
- **Công cụ:** Codex, Figwright MCP
- **Mục đích và phạm vi:** Triển khai Home desktop/mobile theo thiết kế Re.wear, ưu tiên trang chủ và dùng API backend thật.
- **Prompt chính:** Làm trang chủ trước; kết nối Figwright sau khi cập nhật plugin và triển khai thiết kế.
- **Đầu ra AI được sử dụng:** Module `src/features/home`, header/footer, hero, danh sách sản phẩm và cửa hàng, tìm kiếm/lọc qua URL, phân trang, xem nhanh sản phẩm, trạng thái tải/rỗng/lỗi; sử dụng Orval hooks và model types có sẵn. Ảnh editorial và wordmark được xuất từ Figma. Cho phép khách truy cập `/`, giữ policy bảo vệ các route khác. Không thêm mock API hoặc dữ liệu sản phẩm giả.
- **Phần tự làm hoặc đã chỉnh sửa:** Phạm vi được người thực hiện chốt ở Home. Orders, Cart, Messages và công cụ đăng bán chưa triển khai nên các nút tương ứng được vô hiệu hóa; khách có thể đến đăng ký từ CTA bán hàng. Chưa triển khai luồng mua hàng hoặc trang chi tiết sản phẩm đầy đủ.
- **Cách kiểm chứng:** `pnpm check`, `pnpm test` (2 file, 4 test), `pnpm build` và `git diff --check` pass. Kiểm tra Chrome ở 1280px và 390px: không tràn ngang, không có JavaScript exception, API products trả 200 và trạng thái rỗng hiển thị đúng. Backend chưa có sản phẩm/cửa hàng, nên chưa kiểm chứng thẻ sản phẩm, ảnh media và modal bằng dữ liệu thật; chưa chạy E2E với database seed. Tìm kiếm cập nhật URL, xóa filter và focus ô tìm kiếm mobile đã được kiểm tra trên bản production; trong lượt này backend port 5001 đã ngừng lắng nghe nên chưa xác minh kết quả tìm kiếm bằng API production.
- **Lỗi hoặc đề xuất sai của AI đã phát hiện:** Khối theme mới ban đầu chưa sinh utility màu trong dev; sau khi gom vào `@theme inline`, màu đã hiển thị đúng. Đã bỏ chiều cao tối thiểu thừa ở danh sách rỗng. Next.js vẫn cảnh báo phiên bản hiện tại có lỗ hổng bảo mật; chưa nâng cấp dependency trong phạm vi này.
- **Minh chứng:** Branch `feat/homepage`; Figma Home desktop `1:4134`, mobile `48:2525`. Chưa tạo PR.

### 2026-10-28 — Đồng bộ Home với product contract và kiểm tra bằng seed thật

- **Người thực hiện:** Hải Dương
- **Công cụ:** Codex, Orval, Cypress, Chrome DevTools Protocol
- **Prompt chính:** Tiếp tục Home FE; phối hợp trực tiếp với agent cart BE, giữ phạm vi source ở `rewear-fe`; sau đó tạo PR Home theo yêu cầu “ok lên 2 PR đi”.
- **Đầu ra AI được sử dụng:** Lưu OpenAPI đầy đủ từ backend product PR #18 và regenerate Axios functions, React Query hooks, model types, Zod schemas. Home dùng `coverUrl` từ danh sách sản phẩm cho thẻ, ảnh shop và xem nhanh, bỏ request media riêng từng thẻ; xử lý title/condition/price nullable. Xem nhanh dùng `Dialog.Trigger`/handle của Base UI. Đưa DM Sans lên layout chung để font trong portal đúng với trang; sửa font token tự tham chiếu và metadata mặc định. Tìm kiếm dùng được trên cả mobile/tablet. Thêm E2E dùng API thật, tsconfig Cypress riêng và hướng dẫn tại `docs/home-testing.md`.
- **Kiểm chứng:** `pnpm check`, `pnpm test` (2 file, 4 test), `pnpm test:e2e:typecheck`, `pnpm build`, Prettier và `git diff --check` pass. Cypress Chrome 143: 4/4 E2E pass với API Nest thật và PostgreSQL `rewear_home_test` riêng, gồm mở/đóng xem nhanh bằng chuột/Escape, không có request media từng thẻ, search/empty/clear/reload URL, category/shop filters, pagination và mobile/tablet search. Kiểm tra Chrome ở 1280/768/390px: không tràn ngang, ảnh sản phẩm hiển thị; inspector không có FAIL. Native Chrome input xác nhận trả focus về thẻ sau đóng bằng chuột/keyboard, font popup DM Sans, mobile popup không tràn ngang và không có JS exception.
- **Điều chỉnh khi kiểm tra:** Assertion focus bên trong Cypress iframe không khớp với input thật của Chrome. E2E giữ kiểm tra mở/đóng và các luồng catalog; focus được xác minh riêng bằng native Chrome, không dùng assertion iframe làm bằng chứng. Font popup ban đầu rơi về Times New Roman do font chỉ đặt ở wrapper Home và token sans tự tham chiếu; đã sửa ở layout/font token chung.
- **Giới hạn:** Chưa triển khai Cart/Orders/Messages, công cụ seller hoặc trang product detail đầy đủ. Chưa chạy luồng đăng nhập/đăng ký, upload R2, checkout/payment trong E2E Home. Backend QA chạy từ build của worktree product PR #18, dùng DB local riêng và cấu hình SSL false chỉ trong bootstrap tạm; không sửa source BE hoặc DB của agent cart. Next.js 16.4.0 vẫn phát cảnh báo bảo mật; build chạy lại thành công theo hướng dẫn CLI, chưa nâng dependency.
- **Minh chứng:** [PR #4](https://github.com/buihaiduongdev/rewear-fe/pull/4), branch `feat/homepage`, commit code [657e14f](https://github.com/buihaiduongdev/rewear-fe/commit/657e14f); base `refactor/auth-orval-cleanup` do FE PR #3 chưa merge. PR phụ thuộc product contract của BE #18; chưa merge. Runtime QA: frontend `http://localhost:5000`, API `http://localhost:5001/api`, PostgreSQL riêng port 55440. Không thêm mock API, dữ liệu giả ở FE hoặc dependency mới.

### 2026-10-29 — Cart frontend

- **Phạm vi:** Nối API giỏ hàng qua Orval, thêm sản phẩm từ quick view, xem giỏ theo người bán, xử lý trạng thái không khả dụng và xóa sản phẩm. Checkout chưa triển khai.
- **Kiểm chứng:** TypeScript, ESLint, unit tests và production build; Cypress Chrome đăng nhập bằng tài khoản seed rồi thêm, xem và xóa sản phẩm qua backend và PostgreSQL riêng.
- **Giới hạn:** Chưa đối chiếu màn Cart với Figma trong phiên này; chưa kiểm thử checkout hoặc thanh toán. Next.js cảnh báo phiên bản hiện tại có lỗ hổng và đề nghị nâng cấp.

### 2026-10-29 — Checkout reservation UI

- **Yêu cầu:** Nối BE/FE checkout, viết test và kiểm tra trực tiếp trên Chrome.
- **Đầu ra:** Chọn món và địa chỉ đã lưu, bắt đầu giữ hàng, URL khôi phục lượt checkout, đồng hồ đếm ngược, hiển thị snapshot theo người bán và xác nhận hủy. Sinh Axios/React Query/Zod bằng Orval từ OpenAPI backend. Khóa lựa chọn khi đang gửi; lưu request ID cho retry mất phản hồi.
- **Kiểm chứng:** TypeScript, ESLint và build đạt; Cypress Chrome với BE/PostgreSQL thật kiểm tra giữ hàng, tải lại deadline, hủy và giữ lại bằng checkout ID mới. Chrome MCP kiểm tra trực tiếp trạng thái HELD, deadline không đổi sau reload và CANCELLED sau hủy.
- **Giới hạn:** Chỉ chọn địa chỉ hiện có; chưa có màn tạo địa chỉ, quote shipping hoặc payment. Màn hình dùng cấu trúc/tokens của Figma checkout nhưng không giả lập giá ship hay cổng thanh toán. Next.js phiên bản hiện tại có cảnh báo bảo mật; cần nâng cấp riêng.

### 2026-10-29 — Delivery address during checkout

- **Yêu cầu:** Tiếp tục vòng triển khai, kiểm thử Chrome và PR/review.
- **Đầu ra:** Dialog thêm địa chỉ dùng API và Zod sinh từ OpenAPI; chọn tỉnh/phường thật, reset phường khi đổi tỉnh, validate và focus trường lỗi, chọn ngay địa chỉ mới từ cache theo tài khoản. Tái sử dụng BaseInputField và token sẵn có; bố cục tham chiếu frame Figma 48:646.
- **Kiểm chứng:** E2E Chrome gọi backend/PostgreSQL thật, kiểm tra trường bắt buộc/điện thoại, đổi tỉnh, lưu mặc định, tự chọn địa chỉ mới, snapshot checkout và hủy. Đã mở dialog trên Chrome MCP để kiểm tra bố cục.
- **Giới hạn:** Chỉ địa chỉ Việt Nam; sửa/xóa địa chỉ và màn address book chưa nằm trong PR này. Không sửa contract backend hoặc client sinh tự động.

### 2026-10-30 — Seller khai báo thông số đóng gói

- **Yêu cầu và quyết định:** Seller được chọn khoảng hoặc tự nhập khối lượng/kích thước. Người thực hiện yêu cầu dùng agent-browser MCP để test thay Chrome DevTools; chưa xác nhận tự đọc toàn bộ diff.
- **Phần AI hỗ trợ:** Form tại /selling/packages, chọn tin thuộc seller, API/Zod sinh qua Orval, preview upper bounds/làm tròn cm, trạng thái lưu/gửi duyệt và khóa tin HELD/SOLD/SUSPENDED. Dùng chung component/logic với CSS responsive.
- **Thiết kế:** Figwright đọc editor 48:985 và Field 41:30, kiểm tra screenshot Field. Tái sử dụng token/header/input; chưa có frame Figma riêng cho page package, không coi là khớp toàn màn seller editor.
- **Kiểm chứng:** Agent-browser MCP dùng login seed thật, lưu khoảng/custom, reload, gửi duyệt, khóa tin đã bán và screenshot desktop/mobile. Viewport 390×912 được đặt qua CLI agent-browser cùng session vì MCP core chưa có viewport tool; đo kích thước và thao tác qua MCP. Cypress luồng package với BE/PostgreSQL thật qua, gồm invalid input không gọi save, persistence, DRAFT/PENDING_REVIEW và không tràn ngang.
- **Giới hạn:** Chưa có quote vận chuyển hoặc gộp kiện; đây là tiện ích package, chưa phải seller editor hoàn chỉnh. Branch gồm dependency checkout-addresses và merge fix/next-security để chạy Next 16.4.1.
- **Kiểm tra mã:** TypeScript ứng dụng/Cypress, ESLint, 4 unit tests và production build Next 16.4.1 qua. Không chỉnh tay các file API sinh tự động.

### 2026-10-30 — Địa chỉ lấy hàng cá nhân và shop

- **Yêu cầu:** Phát triển, test và review pickup address. Người thực hiện chốt tiếp tục dùng agent-browser headless; chưa xác nhận đã tự đọc toàn bộ diff.
- **AI hỗ trợ:** Form /selling/pickup, scope cá nhân/shop owner, directory tỉnh/phường thật, validate/focus lỗi, cache theo user/source và khóa khi lưu. Sinh API/React Query/Zod qua Orval; liên kết từ account và package workspace.
- **Thiết kế:** Figwright đọc đầy đủ frame 63:2315, screenshot, component/token map và motion inventory. Tái sử dụng BaseInputField/Button; form 720px và nút 360×52 trên desktop. Selector nguồn bán bổ sung và geometry shared field được ghi rõ, không nhận là pixel-identical toàn frame.
- **Kiểm chứng:** Typecheck ứng dụng/Cypress, ESLint và 4 unit tests qua. Cypress 2 ca gọi BE/PostgreSQL/JWT thật: validate không lưu, reset ward, personal save/edit/reload, shop riêng và không lộ contact qua public shop. Agent-browser MCP kiểm tra lưu/reload và screenshot 1280px/390px, không tràn ngang. Viewport đặt qua CLI cùng session vì MCP core chưa có tool tương ứng.
- **Giới hạn:** Chỉ cấu hình địa chỉ; chưa carrier registration, availability, quote hoặc shipment. Không dùng Chrome DevTools MCP. Thử headed bị thiếu DISPLAY trong môi trường MCP; quay lại headless theo yêu cầu, không đổi cấu hình MCP toàn cục.
- **Production:** Build Next 16.4.1 qua; agent-browser mở bản production và sửa/lưu địa chỉ thành công.
- **Tự review:** Tách cache key personal và shop kể cả khi shop hook bị tắt/chưa chọn shop, tránh hai queryFn khác nhau cùng key. Production build lại qua; 2 E2E chạy lại trên bản production đều qua cho thay đổi này.

### 2026-10-31 — Sandbox shipping estimate

- **Yêu cầu/quyết định:** Hoàn tất BE/FE, test, tự review và mở PR. Một seller/shop là một kiện, một phí; test bằng agent-browser MCP headless. Người thực hiện chưa xác nhận đọc toàn bộ diff.
- **AI hỗ trợ:** Sinh OpenAPI/Axios/React Query/Zod bằng Orval; UI phí/kiện/tổng theo nguồn bán, refresh, TTL, partial/unavailable/invalidated và giữ payment disabled. Tham chiếu Figma checkout 53:2098 và summary 53:2127, dùng shared component/token; không nhận toàn frame là pixel-identical.
- **Kiểm chứng:** 5 unit tests, TypeScript ứng dụng/Cypress, ESLint phần thay đổi và production build Next 16.4.1 qua. Test đồng hồ quan sát RED (150 thay vì 120 giây sau quote đến muộn), sửa và GREEN. Cypress bản production cuối gọi JWT/API/PostgreSQL thật + GHN sandbox qua: hai món một kiện 800g/30×20×25cm, phí 20.900đ và tổng bằng subtotal + fee, reload, 390px, hết hạn/hủy ẩn tổng cũ. Các intercept chỉ quan sát, không stub API. Agent-browser MCP kiểm tra bản cuối desktop 1280 và mobile 390, screenshot, reload giữ quote; đồng hồ bắt đầu 119 giây, không tràn ngang. Viewport đặt qua CLI cùng session vì MCP core thiếu viewport tool.
- **Giới hạn:** Sandbox preview; chưa production carrier/booking/payment. DB QA local riêng cổng 55441, API 5014/UI 5015; không chạy fixture vào DB dev dùng chung. Cypress sửa thời điểm gắn fake clock sau fixture để tránh đóng băng mốc trước lúc quote được tạo.

### 2026-11-19 — Trang chi tiết sản phẩm, skeletons chống layout shift và tinh gọn proxy

- **Người thực hiện:** Bùi Hải Dương.
- **Công cụ:** Antigravity (Gemini 3.8 Flash).
- **Mục đích và phạm vi:** Triển khai trang chi tiết sản phẩm đầy đủ (/products/[id]), thay thế các placeholder text loading đơn điệu bằng các skeleton component chuyên biệt theo từng feature để chống giật layout (CLS), tinh chỉnh hệ thống Toast notification và mở quyền truy cập công khai (public access) cho khách vãng lai duyệt sản phẩm.
- **Prompt chính:** Làm trang chi tiết sản phẩm, thay thế toàn bộ text loading bằng skeleton trong folder skeletons/ riêng biệt, tinh chỉnh toast, cấu hình gitignore cho graphify, và sửa proxy-policy cho phép khách truy cập /products và /products/[id].
- **Phần AI hỗ trợ:** Triển khai dynamic route `src/app/products/[id]/page.tsx` và component `ProductDetailPage` kết nối API `useProductControllerFindOne` + `useMediaControllerFindAll`, cấu trúc gallery ảnh, thuộc tính chi tiết, tích hợp `AddToCartAction`; tạo `ProductDetailSkeleton`, `CheckoutSkeleton`, `CatalogSkeleton`, `CartSkeleton`; tinh chỉnh style `toast.tsx` và `toast.store.ts`; sửa logic `isPublicMarketplaceRoute` trong `proxy-policy.ts` và viết unit test.
- **Phần tự làm hoặc đã chỉnh sửa:** Định hướng trải nghiệm responsive mobile/desktop, phân tách thư mục skeletons ngang cấp components, xác nhận quy tắc giỏ hàng và nghiệm thu toàn bộ chất lượng mã nguồn.
- **Cách kiểm chứng:** Chạy `pnpm lint` (0 lỗi, 0 cảnh báo), `pnpm test` (3/3 suites, 5 tests pass 100%), `pnpm build` (compile và static prerender 14 routes thành công), Vercel CI/CD preview deployment ready.
- **Lỗi hoặc đề xuất sai của AI đã phát hiện:** Đề xuất ban đầu gom skeletons trực tiếp trong components/ gây loãng danh sách component; đã điều chỉnh tách ra thư mục `skeletons/` độc lập theo yêu cầu.
- **Minh chứng:** Nhánh `feat/product-detail-page`, PR #12 (rewear-fe).

### 2026-11-19 — Nâng cấp bảo mật Next.js 16.4.1 lên 16.4.6 theo khuyến cáo an ninh

- **Người thực hiện:** Bùi Hải Dương.
- **Công cụ:** Antigravity (Gemini 3.8 Flash), Next.js CLI (`next upgrade --agent=security`).
- **Mục đích và phạm vi:** Thực hiện cập nhật bảo mật cùng phiên bản chính (same-major security upgrade) từ Next.js `16.4.1` lên `16.4.6` nhằm vá các lỗ hổng bảo mật được công bố theo security advisory chính thức của Next.js; đồng thời cập nhật `eslint-config-next` đồng bộ và cấu hình `experimental.agentUpgrade = 'security'`.
- **Prompt chính:** Khởi chạy `next upgrade --agent=security`, rà soát các kiểm tra trùng lặp trên GitHub PR/nhánh, cập nhật Next.js lên phiên bản đích 16.4.6 trong worktree độc lập, bật cờ cấu hình experimental tương ứng và thực hiện đầy đủ quy trình kiểm chứng.
- **Phần AI hỗ trợ:** Quét và kiểm tra trùng lặp PR/nhánh, cập nhật `next` và `eslint-config-next` lên `16.4.6`, bổ sung `agentUpgrade: 'security'` vào `experimental` trong `next.config.ts`, chạy telemetry báo cáo kết quả `success` và thực hiện kiểm thử tự động.
- **Phần tự làm hoặc đã chỉnh sửa:** Thiết lập worktree độc lập `fix/security-upgrade-next-16.4.6`, đồng bộ biến môi trường `.env` cho tiến trình build static pages, rà soát typecheck và chạy toàn bộ bộ kiểm thử.
- **Cách kiểm chứng:** Chạy `next --version` xác nhận `16.4.6`, `pnpm check` (tsc + eslint) 0 lỗi, `pnpm test` pass 3/3 test suites (5 tests), `pnpm build` biên dịch và prerender thành công 14/14 static pages qua Turbopack.
- **Lỗi hoặc đề xuất sai của AI đã phát hiện:** Không phát hiện.
- **Minh chứng:** Nhánh `fix/security-upgrade-next-16.4.6`.

### 2026-11-19 — Tái cấu trúc tách module Address và Shop dùng chung chống lặp mã (DRY)

- **Người thực hiện:** Bùi Hải Dương.
- **Công cụ:** Antigravity (Gemini 3.8 Flash).
- **Mục đích và phạm vi:** Chuẩn hóa kiến trúc module tầng frontend theo nguyên tắc DRY và ranh giới ESLint; bóc tách logic chọn địa giới hành chính và quản lý địa chỉ từ checkout và pickup thành `src/modules/address`; bóc tách thẻ thông tin người bán và huy hiệu xác thực thành `src/modules/shop` để các feature sử dụng chéo mà không vi phạm quy tắc cô lập layer; chuyển đổi các thành phần UI viết thủ công sang component chuẩn shadcn (`Skeleton`, `Badge`, `Dialog`, `Combobox` có ô search địa chỉ hỗ trợ tiếng Việt); chuẩn hóa toàn bộ form địa chỉ sang `react-hook-form` + `zodResolver` với hook và form component độc lập; tối ưu hóa luồng mua hàng thành 2 màn hình chuẩn mực (tích chọn sản phẩm, tính tổng tiền real-time và chọn địa chỉ nhận hàng trực tiếp tại Giỏ hàng `/cart`, tự động gọi API giữ hàng chuyển thẳng sang `/checkout?id=...`).
- **Prompt chính:** Rà soát các thành phần bị trùng lặp logic hoặc vi phạm nguyên tắc DRY trên frontend, tiến hành bóc tách các domain dùng chung thành các module chuẩn mực trong thư mục `src/modules/` (Address và Shop), thay thế các thành phần viết thủ công bằng component shadcn có sẵn kèm ô search cho địa chỉ, chuyển đổi toàn bộ form thủ công sang react-hook-form bóc tách thành hook và component riêng biệt; gộp bước giữ hàng pre-reserve vào luôn giỏ hàng (/cart), bổ sung checkbox chọn món cấp toàn bộ/shop/sản phẩm, tính subtotal trực tiếp và chọn địa chỉ nhận hàng để chuyển thẳng sang checkout giữ hàng.
- **Phần AI hỗ trợ:** Khởi tạo module `src/modules/address` với hook `useAdministrativeDivisions`, hook `useUserAddressForm`, UI component `AdministrativeDivisionFields`, `UserAddressForm` và `AddAddressDialog`; khởi tạo hook `usePickupAddressForm` cho `features/pickup`; khởi tạo module `src/modules/shop` với `ShopCard`, `ShopSummaryCard` và `SellerVerifiedBadge`; tích hợp shadcn `Skeleton`, `Badge`, `Dialog`, `Combobox` và nâng cấp bộ chọn Tỉnh/Thành, Phường/Xã có ô tìm kiếm gõ lọc tiếng Việt; chuẩn hoá toàn bộ các skeleton (`CatalogSkeleton`, `ProductDetailSkeleton`, `CartSkeleton`, `CheckoutSkeleton`); cập nhật `PickupAddressForm`, `AddDeliveryAddress`, `HomePage` và `ProductDetailPage` dùng module mới; di chuyển `CartPage` sang `src/features/cart` bổ sung checkbox đa cấp (select all, shop, item), tính tổng linh hoạt theo các món được tick, tích hợp chọn địa chỉ giao hàng và gọi mutation `useCheckoutControllerCreate` chuyển thẳng sang `/checkout?id=...`.
- **Phần tự làm hoặc đã chỉnh sửa:** Định nghĩa ranh giới trách nhiệm giữa `shared` và `modules`, tối ưu kiểu dữ liệu component để tránh phụ thuộc chặt vào generic TanStack Query, giữ nguyên tương thích ngược cho các import hiện tại.
- **Cách kiểm chứng:** Chạy `pnpm check` (pass TypeScript và ESLint architecture zones với 0 lỗi, 0 cảnh báo), `pnpm test` (3/3 test suites pass), `pnpm build` (compile và prerender 14/14 static routes thành công).
- **Lỗi hoặc đề xuất sai của AI đã phát hiện:** Lỗi type checking do ép kiểu generic chặt của `UseQueryResult` với `unknown`; đã nới lỏng interface dữ liệu đầu vào của `AdministrativeDivisionFields` để component thuần túy nhận data/error mà không phụ thuộc sâu vào TanStack Query type.
- **Minh chứng:** [PR #13](https://github.com/buihaiduongdev/rewear-fe/pull/13) trên branch `refactor/extract-shared-modules` (rewear-fe).

### 2026-11-19 — Hoàn thiện luồng Cart & Checkout khớp 100% thiết kế Figma

- **Người thực hiện:** Bùi Hải Dương.
- **Công cụ:** Antigravity (Gemini 3.8 Flash).
- **Mục đích và phạm vi:** Đồng bộ hóa toàn diện giao diện Giỏ hàng và Thanh toán (`CartPage` và `CheckoutPage`) khớp 100% với Figma (Section `06 · Buyer / Cart & checkout`), loại bỏ màn hình trung gian thừa, kết nối modal chọn địa chỉ, chọn phương thức vận chuyển theo shop và phương thức thanh toán, tối ưu hóa luồng thoát thanh toán 1-click mượt mà.
- **Prompt chính:** Rà soát và chỉnh sửa giao diện Giỏ hàng (/cart) và Checkout (/checkout) theo đúng thiết kế Figma: bỏ các checkbox thừa trong giỏ, xóa bỏ màn hình checkout trung gian pre-reserve; khi bấm Continue to checkout ở giỏ thì tự động giữ chỗ bằng địa chỉ mặc định và chuyển thẳng sang checkout; tạo custom DeliveryAddressModal, DeliveryMethodModal cho từng shop, PaymentMethodModal với các cổng thanh toán chưa kích hoạt được làm mờ; loại bỏ popup xác nhận Leave checkout và màn hình trung gian Checkout cancelled để quay về giỏ hàng mượt mà 1-click; kết nối cước và ngày giao hàng dự kiến từ API GHN Sandbox thực tế.
- **Phần AI hỗ trợ:** Khởi tạo `DeliveryAddressModal` (Figma `48:174`), `DeliveryMethodModal` (Figma `75:453`), `PaymentMethodModal` (Figma `47:1414`); cập nhật `CartPage.tsx` bỏ checkbox/dropdown địa chỉ và cấu hình nút "Continue to checkout" tự động reserve chuyển thẳng sang `/checkout?id=...`; cập nhật `CheckoutPage.tsx` xóa hơn 160 dòng giao diện trung gian cũ, kết nối các modal và xử lý hủy đơn chuyển thẳng về giỏ hàng; cập nhật `ShippingEstimate.tsx` đọc thời gian giao dự kiến `estimatedDeliveryAt` và kết nối các nút mở modal.
- **Phần tự làm hoặc đã chỉnh sửa:** Định hướng trải nghiệm người dùng, quyết định loại bỏ các bước xác nhận rườm rà khi thoát checkout, kiểm tra đối chiếu trực quan từng frame Figma qua MCP figwright và kiểm chứng toàn bộ mã nguồn.
- **Cách kiểm chứng:** Chạy `pnpm check` (pass TypeScript và ESLint với 0 lỗi, 0 cảnh báo), `pnpm test` (5/5 unit tests pass 100%), `pnpm build` (compile và static prerender 14/14 static pages thành công).
- **Lỗi hoặc đề xuất sai của AI đã phát hiện:** Ban đầu AI vẫn giữ lại khung giao diện pre-reserve và popup hỏi xác nhận hủy checkout gây gián đoạn luồng người dùng; đã phát hiện và yêu cầu dọn dẹp triệt để để người dùng chuyển trang mượt mà 1-click.
- **Minh chứng:** [PR #13](https://github.com/buihaiduongdev/rewear-fe/pull/13) trên branch `refactor/extract-shared-modules` (rewear-fe).

### 2026-11-20 — Triển khai tính năng Wishlist và Lưu để mua sau (Save for later)

- **Người thực hiện:** Bùi Hải Dương.
- **Công cụ:** Antigravity (Gemini 3.8 Flash).
- **Mục đích và phạm vi:** Triển khai tính năng Wishlist (Danh sách yêu thích) thành trang riêng biệt (`/wishlist`) độc lập với giỏ hàng (`/cart`) để giữ chuẩn Figma; kết nối đồng bộ giữa Backend NestJS và Frontend Next.js; tích hợp nút lưu trên trang chi tiết sản phẩm và liên kết luồng chuyển qua lại giữa Giỏ hàng và Trang Wishlist.
- **Prompt chính:** Triển khai tính năng Wishlist trang riêng, không nhét vào cart; kết nối nút "Save for later" trên giỏ hàng; bổ sung nút bookmark/lưu trên trang chi tiết sản phẩm; thêm điều hướng Wishlist trên header và mobile navigation.
- **Phần AI hỗ trợ:**
  - Backend (`rewear-be`): Thiết kế `WishlistItem` entity, migration TypeORM, Zod schemas, `WishlistService` và `WishlistController` với các endpoint `GET /api/wishlist`, `PUT /api/wishlist/items/:productId`, `DELETE /api/wishlist/items/:productId`; viết unit test `wishlist.service.spec.ts` đạt 100% test pass.
  - Frontend (`rewear-fe`): Tái tạo API client và React Query hooks thông qua Orval; xây dựng hook `useWishlist`, `useAddToWishlist`, `useRemoveFromWishlist`; tạo component `SaveToWishlistButton` tích hợp vào `ProductDetailPage`; tạo route `/wishlist`, component `WishlistPage` và `WishlistSkeleton`; cập nhật `CartPage.tsx` gắn action "Save for later" chuyển sản phẩm từ giỏ sang Wishlist; bổ sung liên kết Wishlist trên `MarketplaceHeader` và `MobileNavigation`.
- **Phần tự làm hoặc đã chỉnh sửa:** Định hướng trải nghiệm tách riêng trang Wishlist thay vì nhúng trong giỏ hàng; xử lý ranh giới kiến trúc restricted zone giữa `src/shared` và `src/modules`; kiểm soát ranh giới xác thực JWT, chuẩn hóa định dạng dữ liệu trả về theo quy chuẩn API của dự án.
- **Cách kiểm chứng:** Chạy `pnpm check` và `test:unit` trên cả BE và FE; chạy `pnpm build` trên FE thành công 15/15 static pages; kiểm thử tích hợp thực tế bằng HTTP request thêm/xóa/truy vấn sản phẩm trong danh sách lưu.
- **Lỗi hoặc đề xuất sai của AI đã phát hiện:** Lỗi sai tên biến param khi đồng bộ Orval (`productId` thay vì `id`) trong `PackageForm` và `ShippingPackagesPage`; lỗi vi phạm import restricted zone trong `MobileNavigation`; đã kịp thời hiệu chỉnh để `pnpm check` pass hoàn toàn.
- **Minh chứng:** Branch `feat/wishlist` (rewear-be) và [PR #13](https://github.com/buihaiduongdev/rewear-fe/pull/13) trên branch `refactor/extract-shared-modules` (rewear-fe).

### 2026-11-20 — Triển khai luồng Mở shop (Shop Onboarding) và Seller Dashboard

- **Người thực hiện:** Bùi Hải Dương.
- **Công cụ:** Antigravity (Gemini 3.8 Flash).
- **Mục đích và phạm vi:** Triển khai luồng Mở shop / Thiết lập cửa hàng người bán (`/selling/open`, `/selling/new`) và Bảng điều khiển người bán (`/selling`) khớp 100% với Figma Design (Section `12 · Seller / Open shop & pickup` Frame `63:2226`, `66:311` và Section `11 · Seller / Dashboard` Frame `1:1162`); kết nối gọi API tạo shop `POST /api/shops`, tự động chuyển hướng và điền `shopId` vào trang thiết lập địa chỉ lấy hàng GHN (`/selling/pickup?shopId=...`); liên kết điều hướng từ trang chủ và header.
- **Prompt chính:** Mở shop / tạo shopid và làm seller dashboard theo đúng Figma design; kết nối luồng tạo shop sang cấu hình địa chỉ lấy hàng; hiển thị trạng thái shop đã có và thông số hoạt động của người bán.
- **Phần AI hỗ trợ:**
  - Khởi tạo `OpenShopPage.tsx` và route `/selling/open`, `/selling/new`: Stepper timeline 3 bước (`Shop details`, `Pickup address`, `Shop ready`), form nhập tên shop, tự động sinh slug URL `rewear.vn/shops/[slug]` hỗ trợ tiếng Việt có dấu kèm nút copy, mô tả shop, avatar chữ cái đầu; thẻ xem trước trực quan `Your shop, at a glance` và nút `Continue to pickup address` gọi API `useShopControllerCreate`; hỗ trợ thông báo `Your shop is already set up` (Figma `66:311`) khi user đã sở hữu shop.
  - Cập nhật `PickupAddressPage.tsx` và route `/selling/pickup`: Tự động đọc và chọn `shopId` từ URL search parameters, tối ưu hóa việc suy diễn `shopId` trong render để tránh re-render cascading theo chuẩn React 19; bao bọc `Suspense` trên route.
  - Khởi tạo `SellerDashboardPage.tsx` và route `/selling`: Banner chào mừng không gian làm việc (`● SELLER WORKSPACE`, tên shop, huy hiệu `VERIFIED BOUTIQUE`, nút thêm sản phẩm `+ List New Archive Piece` và `Pickup Settings`), 4 thẻ chỉ số hiệu suất (`NET REVENUE (MTD)`, `ORDERS TO DISPATCH`, `ACTIVE LISTINGS`, `AUTHENTICITY PASS`), bảng danh sách đơn hàng cần xử lý `Orders Awaiting Action` kèm SLA đếm ngược, thẻ chấm điểm chất lượng `Quality Scorecard` và khối liên kết cài đặt workspace; hỗ trợ giao diện zero-state hướng dẫn mở shop khi tài khoản chưa có shop.
  - Cập nhật `MarketplaceHeader.tsx` và `HomePage.tsx`: Thêm liên kết `Seller workspace` vào menu tài khoản, kích hoạt nút "Start selling" chuyển thẳng vào dashboard người bán khi đã đăng nhập.
  - Bổ sung unit tests `tests/shop-onboarding.test.ts` kiểm thử logic sinh URL slug tiếng Việt và avatar monogram.
- **Phần tự làm hoặc đã chỉnh sửa:** Định hướng trải nghiệm liền mạch từ tạo shop sang cài đặt địa chỉ lấy hàng GHN; xử lý cấu trúc derive state thay vì `useEffect` lồng `setState` theo đúng khuyến nghị của React Compiler / ESLint; kiểm chứng giao diện so với Figma frame gốc.
- **Cách kiểm chứng:** Chạy `pnpm check` (pass TypeScript và ESLint 0 lỗi), `pnpm test` (4/4 test suites, 7/7 unit tests pass 100%), `pnpm build` (compile và static prerender 18/18 static pages thành công).
- **Lỗi hoặc đề xuất sai của AI đã phát hiện:** Lỗi type checking do ép kiểu `unknown` trong biểu thức JSX `{createShop.error && ...}` (đã sửa thành `!!createShop.error`); lỗi cảnh báo ESLint `react-hooks/set-state-in-effect` khi cập nhật `shopId` từ URL trong effect (đã chuyển sang `useMemo` suy diễn trực tiếp trong render); thiếu header `X-Shop-Id` khi truy cập endpoint cấu hình địa chỉ kho lấy hàng GHN của shop dẫn đến lỗi NestJS PermissionGuard 400 `X-Shop-Id must be a UUID` (đã bổ sung interceptor tự động trích xuất `x-shop-id` từ route `/shops/:shopId` trong `axios-client.ts` và gán tường minh trong `usePickupLocationControllerFindShop` / `usePickupLocationControllerSaveShop`); thiếu cơ chế interceptor tự làm mới (auto-refresh) session và access token khi hết hạn (đã bổ sung route `/api/auth/refresh-session` gọi `unstable_update`, cơ chế chủ động xin lại token trước 60 giây hết hạn trong request interceptor, và interceptor 401 tự gọi refresh rồi retry request mượt mà không làm gián đoạn người dùng); loại bỏ dropdown thừa `Selling as`, chuyển toàn bộ placeholder của Combobox tỉnh thành / phường xã sang full tiếng Anh, bổ sung placeholder chuẩn Figma cho các trường nhập liệu trên `/selling/pickup` và đồng bộ layout với Frame `63:2256` / `63:2291`; đồng bộ layout live preview card 2 cột và bổ sung placeholder sang `PackageForm` (`/selling/packages`) và `UserAddressForm`; sửa lỗi Combobox tìm kiếm Tỉnh / Thành phố và Phường / Xã không lọc danh sách theo text nhập do render tĩnh bằng `map()` thay vì dùng `ComboboxCollection` render callback của Base UI, đồng thời bổ sung unit test `tests/administrative-division-fields.test.tsx` kiểm thử tự động; sửa lỗi không load được danh sách Phường / Xã khi chọn Tỉnh / Thành phố do `useAdministrativeDivisions` chỉ khởi tạo state 1 lần mà không đồng bộ theo `provinceCode` thay đổi ở parent, kèm lỗi validate sớm `wardCode` rỗng kích hoạt thông báo regex thô `Invalid string: must match pattern /^\d{5}$/` (đã đồng bộ `provinceCode` dạng controlled trong `useAdministrativeDivisions`, tắt validate sớm khi reset ward và chuẩn hóa thông báo lỗi người dùng sang tiếng Anh thân thiện).
- **Minh chứng:** [PR #15](https://github.com/buihaiduongdev/rewear-fe/pull/15) trên branch `feat/seller-dashboard` (rewear-fe).

### 2026-11-21 — Đồng bộ hóa luồng Mở shop và Cài đặt địa chỉ lấy hàng theo Figma (Frames 63:2315, 63:2256, 63:2291)

- **Người thực hiện:** Bùi Hải Dương.
- **Công cụ:** Antigravity (Gemini 3.8 Flash) kết nối Figwright MCP Server.
- **Mục đích và phạm vi:** Khắc phục triệt để các bất cập trong luồng người bán (`/selling/pickup`, `/selling/new`, `/selling`) và dọn dẹp điều hướng trên `MarketplaceHeader`: phân tách rành mạch chế độ Thiết lập lần đầu (Onboarding - Figma `63:2256`) và Cập nhật địa chỉ kho khi đã có shop (Settings - Figma `63:2315`); sửa lỗi form địa chỉ bị trắng do mất đồng bộ bất đồng bộ khi nạp dữ liệu từ API; gỡ bỏ liên kết sai trỏ nhầm vào `/selling/packages` và chuẩn hóa điểm đến cho nút _"Create your first listing"_ và _"+ List New Archive Piece"_.
- **Prompt chính:** figwright đang mở á, làm theo figma 90% thấy thiết kế có gì bất logic gì báo tôi; ok lên branch hiện tại luôn.
- **Phần AI hỗ trợ:**
  - Đối chiếu trực tiếp cấu trúc cây node Figma qua Figwright MCP: phát hiện Frame `63:2315` (_Seller / Update pickup address_) dành riêng cho việc cập nhật địa chỉ kho khi shop đã tồn tại, đối lập với Frame `63:2256` (_Seller / Set your pickup address_) chỉ dùng khi mở shop lần đầu; phát hiện luồng `Package` trong Figma vốn nằm trong flow xử lý đơn hàng (`Order → package → review → label` - Figma `66:329`, `63:2410`), không phải trang độc lập nhét trên Header.
  - Tái cấu trúc `PickupAddressPage.tsx`: nhận diện trạng thái `isSettingsMode` dựa trên địa chỉ kho hiện có và cờ `onboarding`. Khi ở chế độ cài đặt (Figma `63:2315`), ẩn Stepper 3 bước, hiển thị breadcrumb `Shop settings / Pickup`, tiêu đề `Update pickup address`, form chuyển sang `isEditing={true}`, nút submit `Save pickup address`, và thẻ bối cảnh `Keep existing shipments intact`; khi lưu thành công không bị chuyển màn hình sang "Your shop is ready".
  - Cập nhật `use-pickup-address-form.ts`: bổ sung `useEffect` và `reset()` từ `react-hook-form` để tự động điền lại dữ liệu địa chỉ khi `initial` được query tải về từ backend, giải quyết dứt điểm lỗi bị "nhập lại từ đầu".
  - Sửa lỗi điều hướng ở `Your shop is ready` (Figma `63:2291`): nút chính đổi thành `Open seller workspace` (`/selling`) và nút phụ là `Manage pickup address` (`/selling/pickup`).
  - Dọn dẹp `MarketplaceHeader.tsx`: loại bỏ các liên kết nội bộ người bán (`Listing packages`, `Pickup address`) khỏi dropdown tài khoản người mua, chỉ giữ `Seller workspace` làm đầu mối duy nhất.
  - Cập nhật `SellerDashboardPage.tsx`: gỡ bỏ `Listing packages` khỏi thanh điều hướng chính, trỏ nút `+ List New Archive Piece` sang `/selling/new`.
  - Khởi tạo trang tạm `/selling/new` với giao diện thông báo chu đáo thay vì tái sử dụng nhầm `OpenShopPage`.
- **Phần tự làm hoặc đã chỉnh sửa:** Định hướng cấu trúc phân nhánh hiển thị theo ngữ cảnh người dùng (người dùng mới mở shop vs người bán đã có shop đang quản lý kho); kiểm chứng toàn bộ thông tin hiển thị trên Figma và đảm bảo tuân thủ thiết kế design system.
- **Cách kiểm chứng:** Chạy `pnpm check` (pass TypeScript và ESLint 0 lỗi), `pnpm test` (5/5 suites, 9/9 unit tests pass 100%), `pnpm build` (compile và static prerender 19/19 routes thành công).
- **Lỗi hoặc đề xuất sai của AI đã phát hiện:** Nhầm lẫn ban đầu khi xem `/selling/packages` là trang độc lập cho người bán mới đăng ký; sau khi tra cứu Figma qua Figwright đã phát hiện trang này chỉ thuộc khâu xác nhận đơn hàng (`Confirm package`), từ đó dọn dẹp các đường link gây rối rắm.
- **Minh chứng:** Commit trên branch `feat/seller-dashboard` thuộc [PR #15](https://github.com/buihaiduongdev/rewear-fe/pull/15) (rewear-fe).

### 2026-11-21 — Tinh gọn Marketplace Header và chuẩn hóa Footer 1 dòng theo Figma 48:684

- **Người thực hiện:** Bùi Hải Dương.
- **Công cụ:** Antigravity (Gemini 3.8 Flash) kết nối Figwright MCP Server.
- **Mục đích và phạm vi:** Khắc phục phản hồi thiết kế trên trang chủ (`/`): gỡ bỏ chuyển đổi ngôn ngữ `EN / VI` khỏi `MarketplaceHeader`; loại bỏ chữ `across Vietnam` trong lời giới thiệu trên `HomePage`; chuẩn hóa Footer trang chủ sang mẫu 1 dòng tối giản thanh lịch đúng chuẩn Figma (`UX / Footer` Frame `48:684`, `48:314`), xóa bỏ khối Footer 2 tầng cồng kềnh trước đó.
- **Prompt chính:** figma chỉ có 1 dòng mà đúng ko; bỏ khỏi header; bỏ text vietnam; sao tới tận 2 footer.
- **Phần AI hỗ trợ:**
  - Kiểm tra trực tiếp qua Figwright MCP trên node Figma `48:684` (_UX / Footer_) và `1:4134`: xác nhận thiết kế chuẩn của Figma toàn bộ hệ thống đều dùng Footer 1 dòng ngang (`layout: HORIZONTAL`, `height: 64px`, `justify-between`) gồm `© 2026 RE.WEAR` bên trái và `Help · Returns · Privacy` bên phải; khối Footer 2 tầng trước đây là do triển khai nhầm từ các bản nháp cũ.
  - Tái cấu trúc [MarketplaceFooter.tsx](file:///Users/buihaiduong/Workspace/projects/rewear/rewear-fe/src/shared/components/marketplace/MarketplaceFooter.tsx) thành chuẩn 1 dòng thanh lịch đồng bộ với các trang Cart, Checkout, Wishlist.
  - Cập nhật [MarketplaceHeader.tsx](file:///Users/buihaiduong/Workspace/projects/rewear/rewear-fe/src/shared/components/marketplace/MarketplaceHeader.tsx): gỡ bỏ thẻ `<span>EN / VI</span>`.
  - Cập nhật [HomePage.tsx](file:///Users/buihaiduong/Workspace/projects/rewear/rewear-fe/src/features/home/components/HomePage.tsx): xóa cụm từ `across Vietnam` trong subtitle hero.
- **Phần tự làm hoặc đã chỉnh sửa:** Định hướng chuyển đổi toàn bộ footer về chuẩn tối giản thống nhất của dự án.
- **Cách kiểm chứng:** Chạy `pnpm check` (pass TypeScript và ESLint 0 lỗi), `pnpm test` (5/5 suites, 9/9 unit tests pass 100%), `pnpm build` (compile và static prerender 19/19 routes thành công).
- **Minh chứng:** Commit trên branch `feat/seller-dashboard` thuộc [PR #15](https://github.com/buihaiduongdev/rewear-fe/pull/15) (rewear-fe).

### 2026-11-21 — Đồng bộ icon mũi tên Start selling theo Figma Node 53:644

- **Người thực hiện:** Bùi Hải Dương.
- **Công cụ:** Antigravity (Gemini 3.8 Flash) kết nối Figwright MCP Server.
- **Mục đích và phạm vi:** Thay thế ký tự Unicode `↗` bị vỡ/lệch font trên trình duyệt bằng vector icon `ArrowUpRight` (kích thước 16px, `strokeWidth: 2.5`) khớp chính xác với thiết kế Figma Node `53:644` (_Start selling ↗_).
- **Prompt chính:** https://www.figma.com/design/xjyTlIecBwx0SdTILgBkFL/Re.wear-design?node-id=53-644&t=S07OybIvWfKNzBCm-11 dùng đúng icon mũi tên.
- **Phần AI hỗ trợ:**
  - Kiểm tra trực tiếp qua Figwright MCP trên node `53:644` và xuất ảnh chụp kiểm chứng (`media_0.png`): xác định độ dày nét, hướng nghiêng góc 45 độ và vị trí căn hàng ngang với chữ `Start selling`.
  - Cập nhật [HomePage.tsx](file:///Users/buihaiduong/Workspace/projects/rewear/rewear-fe/src/features/home/components/HomePage.tsx): tích hợp icon `ArrowUpRight` từ `lucide-react` kèm căn chỉnh `inline-flex items-center gap-1`.
- **Phần tự làm hoặc đã chỉnh sửa:** Định hướng cấu trúc flex và kích thước icon đảm bảo nét vẽ tương đồng với font SemiBold của DM Sans.
- **Cách kiểm chứng:** Chạy `pnpm check` (pass TypeScript và ESLint 0 lỗi), `pnpm test` (5/5 suites, 9/9 unit tests pass 100%), `pnpm build` (compile và static prerender 19/19 routes thành công).
- **Minh chứng:** Commit trên branch `feat/seller-dashboard` thuộc [PR #15](https://github.com/buihaiduongdev/rewear-fe/pull/15) (rewear-fe).

### 2026-11-21 — Tích hợp Modal Trợ giúp mua hàng và Đổi trả (Figma 67:419 / 48:114) vào Footer

- **Người thực hiện:** Bùi Hải Dương.
- **Công cụ:** Antigravity (Gemini 3.8 Flash) kết nối Figwright MCP Server.
- **Mục đích và phạm vi:** Kết nối các liên kết ở Footer (`Help`, `Returns`, `Privacy`) mở trực tiếp Modal thông tin chính sách chuẩn thiết kế Figma Node `48:114` (_Buying secondhand_) và Node `71:2174` thuộc Section `03 · Shared / Buying help` (Node `67:419`); loại bỏ các liên kết chết (404), giúp người mua dễ dàng tra cứu quyền lợi đổi trả trong 72h và cam kết bảo vệ thanh toán ký quỹ (escrow).
- **Prompt chính:** https://www.figma.com/design/xjyTlIecBwx0SdTILgBkFL/Re.wear-design?node-id=67-419&t=S07OybIvWfKNzBCm-11 footer thì cho xem các modal này nhỉ.
- **Phần AI hỗ trợ:**
  - Khảo sát trực tiếp cấu trúc cây node Figma qua Figwright MCP trên Node `67:419`, `48:114` và `71:2174`: trích xuất chính xác toàn bộ nội dung bản quyền, thông báo kiểm tra đồ cũ trước khi mua (_Check photos, measurements and disclosed flaws_), thời hạn báo cáo sự cố 72h (_Within 72h of delivery_), chính sách hoàn tiền sau xác minh (_Returns & refunds_).
  - Khởi tạo [PolicyModals.tsx](file:///Users/buihaiduong/Workspace/projects/rewear/rewear-fe/src/shared/components/marketplace/PolicyModals.tsx): triển khai Modal `Buying secondhand` chuẩn Figma `48:114` và Modal `Privacy policy` theo ngôn ngữ thiết kế tối giản góc cạnh của RE.WEAR.
  - Cập nhật [MarketplaceFooter.tsx](file:///Users/buihaiduong/Workspace/projects/rewear/rewear-fe/src/shared/components/marketplace/MarketplaceFooter.tsx): chuyển các thẻ `Link` thành các nút bấm tương tác mở Modal tương ứng.
- **Phần tự làm hoặc đã chỉnh sửa:** Định hướng trải nghiệm tại chỗ không reload trang, tối ưu hóa hiển thị trên cả desktop và mobile.
- **Cách kiểm chứng:** Chạy `pnpm check` (pass TypeScript và ESLint 0 lỗi), `pnpm test` (5/5 suites, 9/9 unit tests pass 100%), `pnpm build` (compile và static prerender 19/19 routes thành công).
- **Minh chứng:** Commit trên branch `feat/seller-dashboard` thuộc [PR #15](https://github.com/buihaiduongdev/rewear-fe/pull/15) (rewear-fe).

### 2026-11-21 — Triển khai bộ lọc sản phẩm (Search & Filters) và Filter Modal chuẩn Figma 53:1061 & 48:143

- **Người thực hiện:** Bùi Hải Dương.
- **Công cụ:** Antigravity (Gemini 3.8 Flash) kết nối Figwright MCP Server.
- **Mục đích và phạm vi:** Triển khai đầy đủ thanh công cụ tìm kiếm và lọc sản phẩm (_Search and filters_ - Figma Node `53:1061`) trên trang danh mục All clothing (`/products`), tích hợp Modal lọc chi tiết (_Filters modal_ - Figma Node `48:143` desktop & `48:2559` mobile) bao gồm Category, Size, Condition, Price và menu sắp xếp Sort: Newest / Price low to high / Price high to low.
- **Prompt chính:** https://www.figma.com/design/xjyTlIecBwx0SdTILgBkFL/Re.wear-design?node-id=53-1061&t=S07OybIvWfKNzBCm-11 thiếu filter.
- **Phần AI hỗ trợ:**
  - Khảo sát trực tiếp cấu trúc cây node Figma qua Figwright MCP trên Node `53:1052` (_Refined / All clothing_), `53:1061` (_Search and filters_), `53:1065` (_Filter controls_), `48:143` (_Filters modal_): xác định đầy đủ các trường thuộc tính lọc (Category, Size, Condition, Price), nút hành động chính _Show items_, liên kết mở modal `Filters  ↓` và menu `Sort: Newest  ↓`.
  - Khởi tạo component [ProductFilterModal.tsx](file:///Users/buihaiduong/Workspace/projects/rewear/rewear-fe/src/features/home/components/ProductFilterModal.tsx): triển khai Modal lọc chuẩn Figma với 4 trường `RE.WEAR/Field` (Category, Size, Condition, Price) và nút bấm `Show items` màu xanh neon `bg-rewear-accent`. Nâng cấp bộ lọc Price sang dạng linh hoạt: kết hợp 2 ô nhập tùy chỉnh `Từ (₫)` – `Đến (₫)` cùng hàng nút chọn nhanh 1 chạm theo phân khúc secondhand (`Dưới 300k`, `300k - 600k`, `600k - 1tr`, `Trên 1tr`).
  - Cập nhật hook [use-home-catalog.ts](file:///Users/buihaiduong/Workspace/projects/rewear/rewear-fe/src/features/home/hooks/use-home-catalog.ts): mở rộng hỗ trợ nhận và đồng bộ các query parameters `size`, `condition`, `minPrice`, `maxPrice`, `sortBy` khớp với API contract phân trang của backend (`filter.price=$gte:min`, `filter.price=$lte:max`).
  - Tái cấu trúc [ProductsPage.tsx](file:///Users/buihaiduong/Workspace/projects/rewear/rewear-fe/src/features/home/components/ProductsPage.tsx): đổi tiêu đề thành `All clothing` chuẩn Figma `53:1053`, bổ sung khung Search lớn (Figma `53:1062`), tích hợp nút mở bộ lọc `Filters  ↓`, menu sắp xếp giá/mới nhất `Sort  ↓` và dải ruy-băng hiển thị các tag lọc đang kích hoạt kèm nút xóa tiện lợi.
- **Phần tự làm hoặc đã chỉnh sửa:** Định hướng cấu trúc form tách biệt trong modal để tránh cascading renders theo chuẩn React 19; kiểm tra khớp nối chính xác với NestJS `nestjs-paginate` backend.
- **Cách kiểm chứng:** Chạy `pnpm check` (pass TypeScript và ESLint 0 lỗi), `pnpm test` (5/5 suites, 9/9 unit tests pass 100%), `pnpm build` (compile và static prerender 19/19 routes thành công). Kiểm tra gọi trực tiếp API `filter.condition`, `filter.size`, `filter.price`, `sortBy` trên backend.
- **Minh chứng:** Commit trên branch `feat/seller-dashboard` thuộc [PR #15](https://github.com/buihaiduongdev/rewear-fe/pull/15) (rewear-fe).

### 2026-11-21 — Tích hợp shadcn pagination và tùy biến chuẩn Pagination Footer Figma 86:1606

- **Người thực hiện:** Bùi Hải Dương.
- **Công cụ:** Antigravity (Gemini 3.8 Flash) kết nối Figwright MCP Server & shadcn CLI.
- **Mục đích và phạm vi:** Tải component phân trang shadcn (`@/shared/components/ui/pagination.tsx`) và tùy biến lại giao diện theo đúng Figma Node `86:1606` (_Pagination footer_): gồm cụm bên trái điều khiển `Items per page` (12, 24, 48) và cụm bên phải gồm các nút thẻ `‹ Previous`, các số trang (active trang nền xanh neon `#c3f832`), và `Next ›`.
- **Prompt chính:** ok tai paginate shadcn ve roi custom lai thoi cho it code.
- **Phần AI hỗ trợ:**
  - Chạy `pnpm dlx shadcn@latest add pagination` tải component nền tảng chuẩn của thư viện.
  - Tùy biến [pagination.tsx](file:///Users/buihaiduong/Workspace/projects/rewear/rewear-fe/src/shared/components/ui/pagination.tsx): bổ sung sub-component `PaginationPageSize` theo chuẩn thiết kế Figma Node `86:1607`, tùy biến các nút `PaginationLink`, `PaginationPrevious`, `PaginationNext` theo phong cách `RE.WEAR/Button/Secondary` vuông góc (cao 40px, padding 20px, trạng thái disabled `opacity-45`).
  - Cập nhật [use-home-catalog.ts](file:///Users/buihaiduong/Workspace/projects/rewear/rewear-fe/src/features/home/hooks/use-home-catalog.ts) hỗ trợ param `limit` (12, 24, 48).
  - Tích hợp component vào [ProductsPage.tsx](file:///Users/buihaiduong/Workspace/projects/rewear/rewear-fe/src/features/home/components/ProductsPage.tsx) thay thế phân trang viết tay cũ.
- **Phần tự làm hoặc đã chỉnh sửa:** Định hướng giữ nguyên `button.tsx` gốc của dự án khi shadcn CLI nhắc ghi đè, thuật toán chia trang thông minh `getPageNumbers` với dấu chấm lửng `ellipsis`.
- **Cách kiểm chứng:** Chạy `pnpm check` (pass TypeScript và ESLint 0 lỗi), `pnpm test` (5/5 suites, 9/9 unit tests pass 100%), `pnpm build` (compile và static prerender 19/19 routes thành công).
- **Minh chứng:** Commit trên branch `feat/seller-dashboard` thuộc [PR #15](https://github.com/buihaiduongdev/rewear-fe/pull/15) (rewear-fe).

### 2026-11-21 — Chuẩn hóa toàn bộ giao diện và mã nguồn sang 100% tiếng Anh (Full English UI Standardization)

- **Người thực hiện:** Bùi Hải Dương.
- **Công cụ:** Antigravity (Gemini 3.8 Flash).
- **Mục đích và phạm vi:** Rà soát và loại bỏ toàn bộ các chuỗi văn bản tiếng Việt còn sót lại trên giao diện frontend (UI text, placeholder, aria-label, metadata, toast notification, form buttons và badges), chuẩn hóa 100% giao diện dự án sang tiếng Anh thống nhất theo đúng yêu cầu dự án RE.WEAR.
- **Prompt chính:** full english mà sao bạn cứ code vie vào v.
- **Phần AI hỗ trợ:**
  - Rà soát tự động toàn bộ codebase trong thư mục `src/` bằng script quét ký tự Unicode và từ vựng tiếng Việt.
  - Chuẩn hóa [ProductFilterModal.tsx](file:///Users/buihaiduong/Workspace/projects/rewear/rewear-fe/src/features/home/components/ProductFilterModal.tsx): chuyển các tag giá nhanh sang tiếng Anh (`Under 300k`, `300k – 600k`, `600k – 1M`, `Over 1M`), nhãn `From (₫)` và `To (₫)`.
  - Chuẩn hóa [ProductDetailPage.tsx](file:///Users/buihaiduong/Workspace/projects/rewear/rewear-fe/src/features/product-detail/components/ProductDetailPage.tsx): chuyển toàn bộ thông báo share toast, 404 text, button labels, breadcrumbs, status labels, attributes, measurements, condition notes, shipping inspection sang tiếng Anh.
  - Chuẩn hóa các skeleton component: [CatalogSkeleton.tsx](file:///Users/buihaiduong/Workspace/projects/rewear/rewear-fe/src/features/home/skeletons/CatalogSkeleton.tsx), [ProductDetailSkeleton.tsx](file:///Users/buihaiduong/Workspace/projects/rewear/rewear-fe/src/features/product-detail/skeletons/ProductDetailSkeleton.tsx), [CartSkeleton.tsx](file:///Users/buihaiduong/Workspace/projects/rewear/rewear-fe/src/modules/cart/skeletons/CartSkeleton.tsx), [CheckoutSkeleton.tsx](file:///Users/buihaiduong/Workspace/projects/rewear/rewear-fe/src/features/checkout/skeletons/CheckoutSkeleton.tsx) (cập nhật các aria-label và sr-only loading text).
  - Chuẩn hóa shared components: [toast.tsx](file:///Users/buihaiduong/Workspace/projects/rewear/rewear-fe/src/shared/components/ui/toast.tsx) (`View details`, `Close notification`), [SellerVerifiedBadge.tsx](file:///Users/buihaiduong/Workspace/projects/rewear/rewear-fe/src/modules/shop/components/SellerVerifiedBadge.tsx) (`Verified`), [ShopSummaryCard.tsx](file:///Users/buihaiduong/Workspace/projects/rewear/rewear-fe/src/modules/shop/components/ShopSummaryCard.tsx) (`Seller`), [UserAddressForm.tsx](file:///Users/buihaiduong/Workspace/projects/rewear/rewear-fe/src/modules/address/components/UserAddressForm.tsx) (`Cancel`), [ProductPreview.tsx](file:///Users/buihaiduong/Workspace/projects/rewear/rewear-fe/src/features/home/components/ProductPreview.tsx) (`View full piece details`), [LoginShell.tsx](file:///Users/buihaiduong/Workspace/projects/rewear/rewear-fe/src/features/access-account/components/LoginShell.tsx), [app/products/[id]/page.tsx](file:///Users/buihaiduong/Workspace/projects/rewear/rewear-fe/src/app/products/[id]/page.tsx).
- **Phần tự làm hoặc đã chỉnh sửa:** Định hướng giữ lại các hàm slugify / chuẩn hóa ký tự tiếng Việt trong bộ tìm kiếm địa chỉ GHN để phục vụ người dùng nhập địa chỉ Việt Nam mà không ảnh hưởng đến ngôn ngữ hiển thị.
- **Cách kiểm chứng:** Chạy `pnpm check` (pass TypeScript và ESLint 0 lỗi), `pnpm test` (5/5 suites, 9/9 unit tests pass 100%), `pnpm build` (compile và static prerender 19/19 routes thành công). Quét lại toàn bộ codebase xác nhận không còn chuỗi tiếng Việt trên UI.
- **Minh chứng:** Commit trên branch `feat/seller-dashboard` thuộc [PR #15](https://github.com/buihaiduongdev/rewear-fe/pull/15) (rewear-fe).

### 2026-11-21 — Tinh gọn Filter Modal, loại bỏ nút Clear all filters trùng lặp theo Figma 48:143

- **Người thực hiện:** Bùi Hải Dương.
- **Công cụ:** Antigravity (Gemini 3.8 Flash).
- **Mục đích và phạm vi:** Loại bỏ nút "Clear all filters" bên trong `ProductFilterModal` để giao diện modal gọn gàng, chuẩn xác theo thiết kế gốc Figma Node `48:143` (chỉ có duy nhất nút hành động `Show items`); hành động xóa toàn bộ bộ lọc đã có sẵn tại thanh ruy-băng active filter tags trên trang `/products`.
- **Prompt chính:** bỏ cái này vì có clear bên ngoài page rồi nhỉ? (Feedback về nút Clear all filters trong FilterForm).
- **Phần AI hỗ trợ:**
  - Cập nhật [ProductFilterModal.tsx](file:///Users/buihaiduong/Workspace/projects/rewear/rewear-fe/src/features/home/components/ProductFilterModal.tsx): loại bỏ nút bấm `Clear all filters`, lược bỏ logic `hasAnyFilter` và `handleReset` dư thừa bên trong modal, giữ lại nút chính `Show items`.
  - Cập nhật [ProductsPage.tsx](file:///Users/buihaiduong/Workspace/projects/rewear/rewear-fe/src/features/home/components/ProductsPage.tsx): đồng bộ interface gọi modal không cần truyền `onReset`.
- **Phần tự làm hoặc đã chỉnh sửa:** Đối chiếu với Figma Node `48:143` xác nhận thiết kế gốc không có nút clear trong modal.
- **Cách kiểm chứng:** Chạy `pnpm check` (pass TypeScript và ESLint 0 lỗi), `pnpm test` (5/5 suites, 9/9 unit tests pass 100%), `pnpm build` (compile và static prerender 19/19 routes thành công).
- **Minh chứng:** Commit trên branch `feat/seller-dashboard` thuộc [PR #15](https://github.com/buihaiduongdev/rewear-fe/pull/15) (rewear-fe).

### 2026-11-21 — Tối ưu UX thanh tìm kiếm Search và chuẩn hóa token màu bg-rewear-soft

- **Người thực hiện:** Bùi Hải Dương.
- **Công cụ:** Antigravity (Gemini 3.8 Flash).
- **Mục đích và phạm vi:** Tối ưu hóa UX của thanh tìm kiếm Search trên trang `/products`, giải quyết triệt để vấn đề ô tìm kiếm bị chìm/hòa vào nền trắng do thiếu affordance; sửa lỗi class màu `bg-rewear-card` không tồn tại trong cấu hình Tailwind v4 sang `bg-rewear-soft` (`#f3f3f5`) kèm viền `border border-rewear-border` và tương tác `focus-within:border-rewear-text`.
- **Prompt chính:** search bị hoà vào background có tốt ux -> người dùng chọn Phương án 1 (chuẩn Figma + viền + focus contrast).
- **Phần AI hỗ trợ:**
  - Bổ sung `--color-rewear-card: #f3f3f5;` vào `@theme inline` trong [globals.css](file:///Users/buihaiduong/Workspace/projects/rewear/rewear-fe/src/app/globals.css).
  - Tinh chỉnh ô Search trong [ProductsPage.tsx](file:///Users/buihaiduong/Workspace/projects/rewear/rewear-fe/src/features/home/components/ProductsPage.tsx): gán `bg-rewear-soft border border-rewear-border focus-within:border-rewear-text transition-colors`, cập nhật màu các filter pill tags và menu sort.
  - Chuẩn hóa các trường input trong [ProductFilterModal.tsx](file:///Users/buihaiduong/Workspace/projects/rewear/rewear-fe/src/features/home/components/ProductFilterModal.tsx) và nút trang trong [pagination.tsx](file:///Users/buihaiduong/Workspace/projects/rewear/rewear-fe/src/shared/components/ui/pagination.tsx).
- **Phần tự làm hoặc đã chỉnh sửa:** Đánh giá affordance & accessibility theo chuẩn WCAG và Figma Node `53:1062`.
- **Cách kiểm chứng:** Chạy `pnpm check` (pass TypeScript và ESLint 0 lỗi), `pnpm test` (5/5 suites, 9/9 unit tests pass 100%), `pnpm build` (compile và static prerender 19/19 routes thành công).
- **Minh chứng:** Commit trên branch `feat/seller-dashboard` thuộc [PR #15](https://github.com/buihaiduongdev/rewear-fe/pull/15) (rewear-fe).

### 2026-11-21 — Tinh gọn ô Search thành thanh tìm kiếm 1 dòng (48px) kèm icon kính lúp

- **Người thực hiện:** Bùi Hải Dương.
- **Công cụ:** Antigravity (Gemini 3.8 Flash).
- **Mục đích và phạm vi:** Thu gọn ô tìm kiếm Search trên trang `/products` từ khối 80px (`h-20`) cồng kềnh với label trùng lặp thành thanh tìm kiếm 1 dòng chuẩn mực 48px (`h-12`), bổ sung icon kính lúp (`Search` từ `lucide-react`) và chuyển label sang `sr-only` cho accessibility.
- **Prompt chính:** chắc bỏ label khỏi field nhỉ, nhìn field to quá.
- **Phần AI hỗ trợ:** Cập nhật [ProductsPage.tsx](file:///Users/buihaiduong/Workspace/projects/rewear/rewear-fe/src/features/home/components/ProductsPage.tsx), tích hợp icon kính lúp và bố cục 1 dòng gọn gàng, cân đối hoàn hảo với các nút `Filters` và `Sort`.
- **Phần tự làm hoặc đã chỉnh sửa:** Đảm bảo nhãn accessibility cho screen reader (`sr-only`), kiểm tra responsive trên mobile và desktop.
- **Cách kiểm chứng:** Chạy `pnpm check` (pass TypeScript và ESLint 0 lỗi), `pnpm test` (5/5 suites, 9/9 unit tests pass 100%), `pnpm build` (compile và static prerender 19/19 routes thành công).
- **Minh chứng:** Commit trên branch `feat/seller-dashboard` thuộc [PR #15](https://github.com/buihaiduongdev/rewear-fe/pull/15) (rewear-fe).

### 2026-11-21 — Khởi tạo hook dùng chung useDebounce và áp dụng Instant Search cho ô tìm kiếm

- **Người thực hiện:** Bùi Hải Dương.
- **Công cụ:** Antigravity (Gemini 3.8 Flash).
- **Mục đích và phạm vi:** Tạo hook dùng chung toàn cục `useDebounce` trong `src/shared/hooks/` phục vụ lọc dữ liệu thời gian thực; áp dụng cơ chế tự động tìm kiếm sau 350ms ngừng gõ kết hợp Enter tức thì cho ô Search trên trang `/products`, viết bộ unit test toàn diện cho hook.
- **Prompt chính:** ok thêm hook debounce cho share global nhỉ.
- **Phần AI hỗ trợ:**
  - Khởi tạo [use-debounce.ts](file:///Users/buihaiduong/Workspace/projects/rewear/rewear-fe/src/shared/hooks/use-debounce.ts) và barrel export [index.ts](file:///Users/buihaiduong/Workspace/projects/rewear/rewear-fe/src/shared/hooks/index.ts).
  - Viết 3 unit tests cho hook trong [use-debounce.test.ts](file:///Users/buihaiduong/Workspace/projects/rewear/rewear-fe/tests/use-debounce.test.ts) (kiểm tra trả về giá trị tức thì, debounce đúng thời gian delay và tự hủy timer cũ khi gõ nhanh liên tục).
  - Tích hợp hook vào [ProductsPage.tsx](file:///Users/buihaiduong/Workspace/projects/rewear/rewear-fe/src/features/home/components/ProductsPage.tsx): tự động gọi `updateFilters` sau 350ms không cần ấn Enter, đồng thời giữ nguyên hỗ trợ bấm Enter hoặc nút Clear `✕` phản hồi lập tức.
- **Phần tự làm hoặc đã chỉnh sửa:** Thiết kế cờ `isInitialMount` để tránh trigger lọc thừa khi vừa mở trang lần đầu.
- **Cách kiểm chứng:** Chạy `pnpm check` (pass TypeScript và ESLint 0 lỗi), `pnpm test` (6/6 suites, 12/12 unit tests pass 100%), `pnpm build` (compile và static prerender 19/19 routes thành công).
- **Minh chứng:** Commit trên branch `feat/seller-dashboard` thuộc [PR #15](https://github.com/buihaiduongdev/rewear-fe/pull/15) (rewear-fe).

### 2026-11-22 — Hiển thị Shop trên ProductCard, nâng cấp Slider khoảng giá và tối ưu bộ lọc

- **Người thực hiện:** Bùi Hải Dương.
- **Công cụ:** Antigravity (Gemini 3.8 Flash).
- **Mục đích và phạm vi:** Thể hiện rõ tính chất sàn thương mại đa người bán (multi-vendor marketplace) trên danh mục sản phẩm: bổ sung avatar logo shop và định dạng `@shop_name` gọn gàng trên thẻ ProductCard, cho phép bấm trực tiếp vào tên Shop để lọc nhanh; nâng cấp bộ chọn giá Price thành Dual Range Slider trực quan cùng lưới ô gợi ý giá nhanh lấp đầy chiều rộng modal.
- **Prompt chính:** Hoàn thiện giao diện thẻ sản phẩm với avatar logo và tên người bán, hỗ trợ bấm vào shop để lọc ngay danh mục, nâng cấp trường chọn giá trong modal lọc thành Dual Range Slider và lưới ô gợi ý giá nhanh toàn màn hình.
- **Phần AI hỗ trợ:**
  - Cập nhật [ProductCard.tsx](file:///Users/buihaiduong/Workspace/projects/rewear/rewear-fe/src/features/home/components/ProductCard.tsx): hiển thị `[Avatar] @{product.shop.name} · {size} · {condition}`, tự động đọc `logoUrl` từ server (kèm fallback chữ cái đầu), gắn sự kiện click có `e.stopPropagation()` gọi callback `onSelectShop` để lọc nhanh mà không mở popup xem trước.
  - Cập nhật [ProductFilterModal.tsx](file:///Users/buihaiduong/Workspace/projects/rewear/rewear-fe/src/features/home/components/ProductFilterModal.tsx): thay thế 2 ô nhập văn bản bằng Dual Range Slider từ `@base-ui/react/slider` (từ `0₫` đến `2.000.000₫+`), hiển thị khoảng giá động linh hoạt; chuyển 4 mức giá gợi ý thành lưới ô chữ nhật sắc nét lấp đầy 100% container.
  - Cập nhật [ProductsPage.tsx](file:///Users/buihaiduong/Workspace/projects/rewear/rewear-fe/src/features/home/components/ProductsPage.tsx): tính `shopId` vào `activeFilterCount`, kết nối `onSelectShop` và dải ruy-băng tag lọc `Shop: @name ✕`.
  - Cập nhật [HomePage.tsx](file:///Users/buihaiduong/Workspace/projects/rewear/rewear-fe/src/features/home/components/HomePage.tsx): kết nối `onSelectShop` để chuyển hướng mượt mà sang catalog lọc theo shop.
  - Cập nhật [ProductPreview.tsx](file:///Users/buihaiduong/Workspace/projects/rewear/rewear-fe/src/features/home/components/ProductPreview.tsx): chuyển dòng "Sold by {shop}" thành đường link lọc trực tiếp theo shop.
  - Viết 5 unit tests trong [product-card.test.tsx](file:///Users/buihaiduong/Workspace/projects/rewear/rewear-fe/tests/product-card.test.tsx) kiểm thử hiển thị chi tiết sản phẩm, logo từ server, fallback initials, sự kiện lọc shop và sản phẩm không có shop.
- **Phần tự làm hoặc đã chỉnh sửa:** Rà soát trải nghiệm người dùng, gỡ bỏ dropdown chọn shop thừa trong modal lọc để tránh quá tải danh sách shop sàn, tinh chỉnh responsive và khoảng cách thanh slider.
- **Cách kiểm chứng:** Chạy `pnpm check` (pass TypeScript và ESLint 0 lỗi), `pnpm test` (7/7 suites, 17/17 unit tests pass 100%), `pnpm build` (compile và static prerender 19/19 routes thành công).
- **Minh chứng:** Commit trên branch `feat/seller-dashboard` thuộc [PR #15](https://github.com/buihaiduongdev/rewear-fe/pull/15) (rewear-fe).

### 2026-11-22 — Tái cấu trúc giao diện Seller Workspace theo chuẩn Figma (Products & Listing Editor)

- **Người thực hiện:** Bùi Hải Dương.
- **Công cụ:** Antigravity (Gemini 3.8 Flash), Figwright MCP.
- **Mục đích và phạm vi:** Triển khai lại toàn diện giao diện không gian làm việc của người bán (Seller Workspace) theo thiết kế Figma node `67-422` ("13 · Seller / Products & listings"), bao gồm màn hình quản lý sản phẩm Products (Frame `1:2`), trình tạo/chỉnh sửa listing sản phẩm (Frame `43:24` / `48:985`), và 3 modal nghiệp vụ chuẩn mực: Listing checklist (Frame `48:242`), Draft saved (Frame `56:2067`), Submitted for review (Frame `56:2060`).
- **Prompt chính:** https://www.figma.com/design/xjyTlIecBwx0SdTILgBkFL/Re.wear-design?node-id=67-422&t=BTz0EyGZWS9O3zhB-11 sua lai seller theo thiet ke.
- **Phần AI hỗ trợ:**
  - Khởi tạo [SellerWorkspaceLayout.tsx](file:///Users/buihaiduong/Workspace/projects/rewear/rewear-fe/src/features/seller-dashboard/components/SellerWorkspaceLayout.tsx): khung layout chia cột chuẩn mực với sidebar điều hướng cố định (RE.WEAR, tên shop, các mục Overview, Products với highlight xanh chanh `#C3F832`, Orders, Returns, Funds, Shop settings, Messages, liên kết View marketplace ↗), thanh top header với chuông thông báo và avatar profile người bán, chân trang chuẩn bản quyền.
  - Khởi tạo [SellerProductsPage.tsx](file:///Users/buihaiduong/Workspace/projects/rewear/rewear-fe/src/features/seller-dashboard/components/SellerProductsPage.tsx): giao diện bảng danh sách sản phẩm với thanh tìm kiếm tiêu đề/mã, dropdown lọc trạng thái (Active, Held, In review, Draft), nút Create listing xanh chanh, bảng danh sách sản phẩm (ảnh thu nhỏ, tiêu đề, size/condition, giá, trạng thái, nút Edit / Locked khi bị giữ hàng) và phân trang. Tích hợp dữ liệu API `useProductControllerFindMine` với fallback dữ liệu mẫu từ thiết kế.
  - Khởi tạo [SellerListingEditorPage.tsx](file:///Users/buihaiduong/Workspace/projects/rewear/rewear-fe/src/features/seller-dashboard/components/SellerListingEditorPage.tsx): trình tạo sản phẩm 2 cột với các trường thông tin chuẩn xác (Title, Category & Size, Condition & Price, Measurements, Disclosed defects / repairs), khu vực tải lên 4 ảnh chi tiết kèm liên kết mở checklist, cùng thẻ xem trước bản nháp (Draft card) dính bên phải hỗ trợ 2 hành động: Submit for review và Save draft.
  - Khởi tạo [SellerModals.tsx](file:///Users/buihaiduong/Workspace/projects/rewear/rewear-fe/src/features/seller-dashboard/components/SellerModals.tsx): 3 popup Base UI Dialog chuẩn thiết kế gồm `ListingChecklistModal`, `DraftSavedModal` và `SubmittedForReviewModal`.
  - Cập nhật [SellerDashboardPage.tsx](file:///Users/buihaiduong/Workspace/projects/rewear/rewear-fe/src/features/seller-dashboard/components/SellerDashboardPage.tsx) và [new/page.tsx](file:///Users/buihaiduong/Workspace/projects/rewear/rewear-fe/src/app/selling/new/page.tsx) kết nối layout và xử lý routing mượt mà.
  - Viết 7 unit tests mới trong [seller-components.test.tsx](file:///Users/buihaiduong/Workspace/projects/rewear/rewear-fe/tests/seller-components.test.tsx) kiểm thử bảng sản phẩm, tìm kiếm, lọc trạng thái, form editor và đóng mở cả 3 modal.
- **Phần tự làm hoặc đã chỉnh sửa:** Kiểm tra responsive cho thiết bị di động với menu trượt, bọc `React.Suspense` cho các trang dùng `useSearchParams()`, trích xuất tài nguyên hình ảnh mẫu chính xác từ Figma vào `public/images/seller/`.
- **Cách kiểm chứng:** Chạy `pnpm check` (pass TypeScript và ESLint 0 lỗi), `pnpm test` (8/8 suites, 24/24 unit tests pass 100%), `pnpm build` (compile và static prerender 19/19 routes thành công).
- **Minh chứng:** Commit trên branch `feat/seller-dashboard` thuộc [PR #15](https://github.com/buihaiduongdev/rewear-fe/pull/15) (rewear-fe).

### 2026-11-22 — Thay thế dữ liệu mock trong seller dashboard bằng API thật

- **Người thực hiện:** Bùi Hải Dương
- **Công cụ:** Antigravity (Claude Opus 4.6)
- **Mục đích và phạm vi:** Loại bỏ toàn bộ dữ liệu giả lập (mock orders, hardcoded KPI, sản phẩm mẫu, localStorage logo) trong luồng seller dashboard và thay bằng dữ liệu thật từ API backend, đồng thời bổ sung các trạng thái tải, rỗng, lỗi cho giao diện.
- **Prompt chính:** Rà soát và thay thế các danh sách mock (orders, products, chỉ số KPI) trong seller dashboard bằng dữ liệu thật từ API backend. Nối luồng tạo/sửa/gửi duyệt sản phẩm qua API, bỏ localStorage logo và chuyển sang đọc logoUrl từ server, thêm trạng thái tải và lỗi cho từng phần.
- **Đầu ra AI được sử dụng:**
  - Tạo component SellerPendingOrders gọi API lấy đơn chờ xác nhận, hỗ trợ chấp nhận/từ chối đơn và phân trang.
  - Cập nhật SellerProductsPage đọc sản phẩm theo shop từ API, bỏ fallback bốn sản phẩm mẫu.
  - Cập nhật SellerListingEditorPage nối luồng tạo/sửa/gửi duyệt và upload ảnh sản phẩm qua API.
  - Cập nhật SellerDashboardPage bỏ bốn thẻ KPI giả, dùng số lượng sản phẩm thật.
  - Cập nhật OpenShopPage chuyển logo từ localStorage sang nhập URL công khai.
  - Trích hook useShopMemberships để giảm logic trùng lặp giữa các trang seller.
  - Viết 6 test mới cho pending orders và listing editor.
- **Phần tự làm hoặc đã chỉnh sửa:** Quyết định giữ placeholder Hanoi Archive chỉ ở gợi ý nhập liệu, loại bỏ ở mọi fallback hiển thị. Kiểm tra luồng FE–BE thực tế với dữ liệu seed.
- **Cách kiểm chứng:** Chạy `pnpm check` (pass TypeScript và ESLint 0 lỗi), `pnpm test` (10/10 suites, 30/30 unit tests pass 100%).
- **Lỗi hoặc đề xuất sai của AI đã phát hiện:** Không phát hiện.
- **Minh chứng:** PR [#16](https://github.com/buihaiduongdev/rewear-fe/pull/16), branch `buihaiduongdev/fe-cleanup-review`, commit `46e6b9d`.

### 2026-11-22 — Bổ sung đơn mua và sửa tính toán giỏ hàng

- **Người thực hiện:** Bùi Hải Dương
- **Công cụ:** Codex (OpenAI)
- **Mục đích và phạm vi:** Bổ sung danh sách đơn hàng của người mua và sửa các trường hợp giỏ hàng hiển thị hoặc xử lý không đúng.
- **Prompt chính:** Tiếp tục hoàn thiện frontend và gộp các thay đổi vào cùng worktree và PR dọn code FE.
- **Đầu ra AI được sử dụng:** Trang đơn hàng sử dụng API buyer, lọc trạng thái, phân trang, trạng thái tải/rỗng/lỗi; liên kết điều hướng; sửa tổng tiền giỏ hàng và thứ tự chuyển sản phẩm sang wishlist; bổ sung kiểm thử.
- **Phần tự làm hoặc đã chỉnh sửa:** Người dùng yêu cầu gộp các thay đổi frontend vào cùng worktree và PR hiện có.
- **Cách kiểm chứng:** `pnpm check`, `pnpm test` (12 suites, 36 tests), `pnpm build` đạt. Kiểm tra trình duyệt với buyer seed: danh sách ba đơn và lọc trạng thái gọi API thành công; phiên kiểm thử dùng CORS nới riêng.
- **Giới hạn:** Chưa có trang chi tiết đơn hoặc luồng thanh toán hoàn chỉnh; kiểm thử trình duyệt không xác nhận cấu hình CORS triển khai.
- **Minh chứng:** PR #16, branch `buihaiduongdev/fe-cleanup-review`.

### 2026-11-22 — Chuẩn hóa trang Chi tiết sản phẩm (/products/[id]) theo thiết kế Figma 53:754 và kết nối dữ liệu thật

- **Người thực hiện:** Bùi Hải Dương.
- **Công cụ:** Antigravity (Gemini 3.8 Flash).
- **Mục đích và phạm vi:** Tái cấu trúc toàn diện trang chi tiết sản phẩm (`/products/[id]`) bám sát chuẩn thiết kế Figma (Frame `1:3556`, `53:754`, `48:2527`), loại bỏ hoàn toàn các phần hiển thị sơ sài hoặc mockup tạm bợ, đảm bảo 100% dữ liệu thực từ Backend (ảnh thực tế từ người bán, thuộc tính, tình trạng, số đo, thông tin shop, sản phẩm liên quan từ cùng shop và chính sách kiểm hàng 72 giờ).
- **Prompt chính:** Sửa lại trang product detail giống Figma (Frame `53:754`, `1:3556`), dùng data thật 100% từ API, không dùng mockup hay phương án tạm thời.
- **Phần AI hỗ trợ:**
  - Thiết kế và phát triển `ProductModals.tsx` gồm: `ProductFullDetailsModal` (Figma Frame `71:2159`), `ProductHowToMeasureModal` (Figma Frame `71:2190`) hiển thị hướng dẫn đo tương ứng theo đúng số đo thực của trang phục, và `ProductDeliveryPolicyModal` minh bạch quy trình vận chuyển GHN & bảo vệ người mua 72h.
  - Tái cấu trúc `ProductDetailPage.tsx` theo bố cục 2 cột bất đối xứng của Figma:
    - Cột trái: Gallery ảnh người bán với ảnh lớn chính, thumbnail strip chọn ảnh động (`5 seller photos · Select a photo to inspect`), nhãn trạng thái HELD/SOLD.
    - Cột phải: Thương hiệu, Tiêu đề, Giá bán nổi bật; 2 khối hộp Size & Condition song song; khối Seller's note khi có khuyết điểm/sửa chữa; cụm nút hành động "Thêm vào giỏ hàng" và "Mua ngay" (chuyển tiếp thẳng Checkout); thông tin Shop xác thực kèm link "Ghé shop"; mô tả trích lược kèm nút xem đầy đủ.
    - Khối "Góc nhìn cận cảnh" (A closer look - `53:802`) với 2 ảnh phóng to chi tiết chất liệu/phụ kiện.
    - Khối "Kiểm tra độ vừa vặn" (Find your fit - `53:808`) với thẻ số đo trực quan và hướng dẫn đối chiếu.
    - Khối "Các món khác từ người bán / Gợi ý tương tự" (`53:821`) truy vấn trực tiếp qua API `useProductControllerFindAll`.
    - Thanh hành động cố định dưới chân trang trên thiết bị di động (Mobile Sticky Action Bar - `48:2655`).
  - Đồng bộ `ProductDetailSkeleton.tsx` khớp hoàn toàn cấu trúc mới để triệt tiêu hiện tượng layout shift (CLS).
  - Viết bộ kiểm thử unit tests `tests/product-detail.test.tsx` kiểm tra render và tương tác các modal.
- **Phần tự làm hoặc đã chỉnh sửa:** Đối chiếu trực tiếp cấu trúc từng node Figma qua Figwright MCP (`1:3556`, `53:754`, `71:2159`, `71:2190`), loại bỏ dữ liệu cứng, xử lý fallback hợp lý khi shop chưa có nhiều sản phẩm.
- **Cách kiểm chứng:** `pnpm check` (oxlint, prettier, tsc) pass 100%, `pnpm test` (4 test suites, 8 tests) pass 100%, `next build` biên dịch thành công 14/14 static & dynamic routes.
- **Lỗi hoặc đề xuất sai của AI đã phát hiện:** Phát hiện tham số `filter.shopId` và `filter.categoryId` trong Orval API client yêu cầu kiểu `string[]` thay vì chuỗi đơn lẻ, đã sửa đúng cú pháp `['$eq:...']`.
- **Minh chứng:** Worktree `/Users/buihaiduong/orca/workspaces/rewear-fe/product-detail-figma`, nhánh `feat/product-detail`.

### 2026-11-22 — Gộp giao diện chi tiết sản phẩm vào PR frontend

- **Người thực hiện:** Bùi Hải Dương
- **Công cụ:** Codex (OpenAI)
- **Mục đích và phạm vi:** Gộp branch giao diện chi tiết sản phẩm đã đồng bộ main vào PR frontend hiện có, giữ layout và nhật ký của cả hai branch.
- **Prompt chính:** Gộp thay đổi trang chi tiết sản phẩm vào worktree cleanup và PR frontend chung.
- **Đầu ra AI được sử dụng:** Gộp giao diện, skeleton, modal và test từ branch product detail; giải quyết xung đột nhật ký và loại bỏ khoảng trắng thừa.
- **Phần tự làm hoặc đã chỉnh sửa:** Người dùng chọn gộp product detail vào worktree cleanup.
- **Cách kiểm chứng:** `pnpm check`, `pnpm test` (13 suites, 39 tests) và `pnpm build` đạt.
- **Giới hạn:** Giao diện được gộp còn hiển thị thông tin đánh giá và địa điểm mẫu; nút lưu wishlist trước đó không có trong phiên bản mới, cần xử lý tiếp. Chưa kiểm tra lại Figma hoặc các luồng mua hàng qua trình duyệt sau khi gộp.
- **Minh chứng:** PR #16; branch `buihaiduongdev/fe-cleanup-review`; commit nguồn `2da8d69`.

### 2026-11-22 — Hoàn thiện giao diện chi tiết sản phẩm

- **Người thực hiện:** Bùi Hải Dương
- **Công cụ:** Codex (OpenAI)
- **Mục đích và phạm vi:** Khôi phục header, footer và cải thiện bố cục trang chi tiết sản phẩm trên desktop, tablet và mobile.
- **Prompt chính:** Phần thông tin shop quá chật, thiếu header và footer; tiếp tục polish trang sản phẩm trong PR frontend chung.
- **Đầu ra AI được sử dụng:** Dùng lại layout marketplace, nới khoảng cách thông tin shop, bỏ đánh giá và địa điểm mẫu, khôi phục nút wishlist, sửa liên kết lọc shop và danh mục, điều chỉnh layout và skeleton theo kích thước màn hình; bổ sung kiểm thử.
- **Phần tự làm hoặc đã chỉnh sửa:** Người dùng chỉ ra vấn đề giao diện và yêu cầu gộp vào worktree, PR hiện có.
- **Cách kiểm chứng:** `pnpm check` và `pnpm test` (14 suites, 41 tests) đạt; kiểm tra trang sản phẩm, trạng thái không tìm thấy và liên kết lọc shop trên trình duyệt với dữ liệu BE, ở desktop, tablet và mobile.
- **Giới hạn:** Chưa kiểm tra lại luồng mua và thanh toán; chưa chạy lại build sau thay đổi giao diện này.
- **Minh chứng:** PR #16; branch `buihaiduongdev/fe-cleanup-review`.

### 2026-11-22 — Hoàn thiện thông tin shop trên trang sản phẩm

- **Người thực hiện:** Bùi Hải Dương
- **Công cụ:** Codex (OpenAI)
- **Mục đích và phạm vi:** Cải thiện card shop trên trang chi tiết sản phẩm và hiển thị thông tin shop từ API.
- **Prompt chính:** Chỉnh card shop để giao diện bớt sơ sài và phản ánh dữ liệu thực tế.
- **Đầu ra AI được sử dụng:** Lấy mô tả từ API shop, chỉnh phân cấp thông tin và ảnh đại diện dự phòng, bỏ nút nhắn tin chưa hoạt động.
- **Phần tự làm hoặc đã chỉnh sửa:** Người dùng góp ý trực tiếp về giao diện card shop.
- **Cách kiểm chứng:** `pnpm check`, `pnpm test` (14 suites, 41 tests), `git diff --check`; kiểm tra hiển thị dữ liệu shop trên trình duyệt.
- **Giới hạn:** API hiện tại không trả logo của shop được kiểm tra; tính năng nhắn tin từ trang sản phẩm chưa được kết nối.
- **Minh chứng:** PR #16; branch `buihaiduongdev/fe-cleanup-review`.

### 2026-11-22 — Điều chỉnh card shop và nút mua hàng

- **Người thực hiện:** Bùi Hải Dương
- **Công cụ:** Codex (OpenAI)
- **Mục đích và phạm vi:** Tinh gọn card shop và sắp xếp lại các thao tác trên trang chi tiết sản phẩm.
- **Prompt chính:** Bỏ mô tả shop, đặt nút chính trên một hàng và hai nút còn lại cùng hàng.
- **Đầu ra AI được sử dụng:** Bỏ mô tả và truy vấn shop không còn cần thiết; sắp xếp hai hàng nút mua hàng và wishlist.
- **Phần tự làm hoặc đã chỉnh sửa:** Người dùng cung cấp góp ý trực tiếp trên giao diện.
- **Cách kiểm chứng:** `pnpm check`, `pnpm test` (14 suites, 41 tests), `git diff --check`; kiểm tra vị trí hai nút ở màn hình mobile trên trình duyệt.
- **Minh chứng:** PR #16; branch `buihaiduongdev/fe-cleanup-review`.

### 2026-11-22 — Tinh gọn thông tin chi tiết sản phẩm

- **Người thực hiện:** Bùi Hải Dương
- **Công cụ:** Codex (OpenAI)
- **Mục đích và phạm vi:** Giảm nội dung trùng lặp giữa trang sản phẩm và hộp thoại chi tiết.
- **Prompt chính:** Sắp xếp lại phần thông tin sản phẩm theo phương án phù hợp, tránh hiển thị trùng lặp.
- **Đầu ra AI được sử dụng:** Hiển thị đầy đủ mô tả và số đo trên trang, bỏ hộp thoại trùng lặp và thông tin ảnh không có dữ liệu xác nhận.
- **Phần tự làm hoặc đã chỉnh sửa:** Người dùng lựa chọn để AI đề xuất cách trình bày.
- **Cách kiểm chứng:** `pnpm check`, `pnpm test` (14 suites, 40 tests), `git diff --check`; kiểm tra nội dung trang sản phẩm từ dữ liệu BE trên trình duyệt.
- **Giới hạn:** Thông số kiện hàng không còn hiển thị trên trang sản phẩm.
- **Minh chứng:** PR #16; branch `buihaiduongdev/fe-cleanup-review`.

### 2026-11-22 — Tinh gọn liên kết shop

- **Người thực hiện:** Bùi Hải Dương
- **Công cụ:** Codex (OpenAI)
- **Mục đích và phạm vi:** Tinh gọn thông tin shop trên trang sản phẩm.
- **Prompt chính:** Bỏ dòng Sold by và liên kết Explore shop; cho phép mở shop bằng tên shop.
- **Đầu ra AI được sử dụng:** Chuyển liên kết lọc sản phẩm theo shop sang tên shop.
- **Phần tự làm hoặc đã chỉnh sửa:** Người dùng góp ý trực tiếp trên giao diện.
- **Cách kiểm chứng:** `pnpm check`, `pnpm test` (14 suites, 40 tests), `git diff --check`; kiểm tra liên kết tên shop trên trình duyệt.
- **Minh chứng:** PR #16; branch `buihaiduongdev/fe-cleanup-review`.

### 2026-11-22 — Loại bỏ ảnh sản phẩm trùng lặp

- **Người thực hiện:** Bùi Hải Dương
- **Công cụ:** Codex (OpenAI)
- **Mục đích và phạm vi:** Tinh gọn gallery và phần số đo trên trang sản phẩm.
- **Prompt chính:** Bỏ dòng hướng dẫn ảnh thừa và phần ảnh lặp lại bên dưới gallery.
- **Đầu ra AI được sử dụng:** Bỏ ảnh và dòng chữ trùng lặp, điều chỉnh bố cục số đo và skeleton tương ứng.
- **Phần tự làm hoặc đã chỉnh sửa:** Người dùng góp ý trực tiếp trên giao diện.
- **Cách kiểm chứng:** `pnpm check`, `pnpm test` (14 suites, 40 tests), `git diff --check`; kiểm tra trang sản phẩm trên trình duyệt.
- **Minh chứng:** PR #16; branch `buihaiduongdev/fe-cleanup-review`.

### 2026-11-22 — Điều chỉnh hướng dẫn đo và chính sách hiển thị

- **Người thực hiện:** Bùi Hải Dương
- **Công cụ:** Codex (OpenAI)
- **Mục đích và phạm vi:** Làm rõ hướng dẫn số đo và bỏ nội dung chính sách trùng trên trang sản phẩm.
- **Prompt chính:** Kiểm tra hướng dẫn đo theo sản phẩm, tránh cố định tên hãng vận chuyển và bỏ nút chính sách trùng footer.
- **Đầu ra AI được sử dụng:** Hiển thị hướng dẫn theo trường số đo có dữ liệu, bỏ phép quy đổi không được xác nhận; bỏ modal chính sách riêng và tên hãng cố định trong footer.
- **Phần tự làm hoặc đã chỉnh sửa:** Người dùng góp ý trực tiếp trên giao diện.
- **Cách kiểm chứng:** `pnpm check`, `pnpm test` (14 suites, 39 tests), `git diff --check`; kiểm tra hướng dẫn đo trên trình duyệt với dữ liệu seed.
- **Giới hạn:** Hướng dẫn là nội dung chung theo từng loại số đo; chưa có quy ước đo theo danh mục hay đơn vị cung cấp bởi API.
- **Minh chứng:** PR #16; branch `buihaiduongdev/fe-cleanup-review`.

### 2026-11-22 — Sắp xếp thông tin sản phẩm và shop

- **Người thực hiện:** Bùi Hải Dương
- **Công cụ:** Codex (OpenAI)
- **Mục đích và phạm vi:** Điều chỉnh bố cục mô tả sản phẩm, số đo và thông tin shop.
- **Prompt chính:** Đưa mô tả sản phẩm xuống cùng khối số đo và thu gọn phần shop.
- **Đầu ra AI được sử dụng:** Bố trí mô tả và số đo trong cùng khối; thu gọn hàng shop và cập nhật skeleton tương ứng.
- **Phần tự làm hoặc đã chỉnh sửa:** Người dùng góp ý trực tiếp trên giao diện.
- **Cách kiểm chứng:** `pnpm check`, `pnpm test` (14 suites, 39 tests), `git diff --check`; kiểm tra trang sản phẩm và bố cục mobile trên trình duyệt.
- **Minh chứng:** PR #16; branch `buihaiduongdev/fe-cleanup-review`.

### 2026-11-22 — Cân chỉnh bố cục đầu trang sản phẩm

- **Người thực hiện:** Bùi Hải Dương
- **Công cụ:** Codex (OpenAI)
- **Mục đích và phạm vi:** Cân đối phần ảnh và thông tin mua hàng sau khi chuyển mô tả xuống dưới.
- **Prompt chính:** Giảm khoảng trống ở phần đầu trang chi tiết sản phẩm.
- **Đầu ra AI được sử dụng:** Điều chỉnh tỷ lệ hai cột, tỷ lệ khung ảnh và skeleton tương ứng.
- **Phần tự làm hoặc đã chỉnh sửa:** Người dùng góp ý trực tiếp trên giao diện.
- **Cách kiểm chứng:** `pnpm check`, `pnpm test` (14 suites, 39 tests), `git diff --check`; kiểm tra trang sản phẩm trên trình duyệt.
- **Minh chứng:** PR #16; branch `buihaiduongdev/fe-cleanup-review`.

### 2026-11-22 — Đặt shop cạnh thông tin sản phẩm

- **Người thực hiện:** Bùi Hải Dương
- **Công cụ:** Codex (OpenAI)
- **Mục đích và phạm vi:** Đưa thông tin shop về cùng khu vực mô tả sản phẩm.
- **Prompt chính:** Chuyển thông tin shop xuống phía trên phần About this piece.
- **Đầu ra AI được sử dụng:** Di chuyển liên kết shop và điều chỉnh skeleton tương ứng.
- **Phần tự làm hoặc đã chỉnh sửa:** Người dùng góp ý trực tiếp trên giao diện.
- **Cách kiểm chứng:** `pnpm check`, `pnpm test` (14 suites, 39 tests), `git diff --check`; kiểm tra thứ tự nội dung trên trình duyệt.
- **Minh chứng:** PR #16; branch `buihaiduongdev/fe-cleanup-review`.

### 2026-11-22 — Căn chỉnh khu vực mua và chi tiết sản phẩm

- **Người thực hiện:** Bùi Hải Dương
- **Công cụ:** Codex (OpenAI)
- **Mục đích và phạm vi:** Làm rõ bố cục shop, mô tả, số đo và căn lại cụm mua hàng.
- **Prompt chính:** Sắp xếp lại phần thông tin sản phẩm cho bớt rối và căn cụm nút mua xuống dưới.
- **Đầu ra AI được sử dụng:** Tách shop thành hàng riêng, đặt mô tả và số đo thành hai cột; căn cụm mua hàng theo chiều cao ảnh trên màn hình lớn và đồng bộ skeleton.
- **Phần tự làm hoặc đã chỉnh sửa:** Người dùng góp ý trực tiếp trên giao diện.
- **Cách kiểm chứng:** `pnpm check`, `pnpm test` (14 suites, 39 tests), `git diff --check`; kiểm tra trang sản phẩm trên trình duyệt.
- **Minh chứng:** PR #16; branch `buihaiduongdev/fe-cleanup-review`.

### 2026-11-22 — Hiển thị chi tiết tình trạng sản phẩm

- **Người thực hiện:** Bùi Hải Dương
- **Công cụ:** Codex (OpenAI)
- **Mục đích và phạm vi:** Trình bày rõ các thuộc tính và tình trạng thực tế của sản phẩm secondhand.
- **Prompt chính:** Hiển thị riêng và đầy đủ các thông tin sản phẩm hiện có để trang chi tiết dễ xem hơn.
- **Đầu ra AI được sử dụng:** Hiển thị màu, danh mục, thương hiệu; tách sửa chữa và từng khuyết điểm, kèm ảnh tương ứng khi có; bổ sung kiểm thử.
- **Phần tự làm hoặc đã chỉnh sửa:** Người dùng lựa chọn hướng hiển thị chi tiết hơn cho sản phẩm secondhand.
- **Cách kiểm chứng:** `pnpm check`, `pnpm test` (15 suites, 41 tests), `git diff --check`; kiểm tra dữ liệu sản phẩm seed trên trình duyệt và kiểm thử trường hợp khuyết điểm có ảnh.
- **Giới hạn:** Sản phẩm seed được xem không có sửa chữa hay khuyết điểm; kiểm thử các trường hợp này dùng dữ liệu test.
- **Minh chứng:** PR #16; branch `buihaiduongdev/fe-cleanup-review`.

### 2026-11-22 — Mở trực tiếp trang chi tiết sản phẩm

- **Người thực hiện:** Bùi Hải Dương
- **Công cụ:** Codex (OpenAI)
- **Mục đích và phạm vi:** Bỏ bước xem nhanh trùng nội dung khi chọn sản phẩm trên trang chủ và danh sách.
- **Prompt chính:** Tinh gọn thao tác xem sản phẩm vì popup xem nhanh trùng với trang chi tiết.
- **Đầu ra AI được sử dụng:** Chuyển ảnh và tên sản phẩm thành liên kết tới trang chi tiết, giữ nút lọc shop riêng; loại bỏ popup không còn sử dụng và cập nhật kiểm thử.
- **Phần tự làm hoặc đã chỉnh sửa:** Người dùng góp ý về popup xem nhanh.
- **Cách kiểm chứng:** `pnpm check`, `pnpm test` (15 suites, 41 tests), `git diff --check`; kiểm tra điều hướng từ danh sách trên trình duyệt.
- **Minh chứng:** PR #16; branch `buihaiduongdev/fe-cleanup-review`.

### 2026-11-22 — Đưa thuộc tính lên đầu trang sản phẩm

- **Người thực hiện:** Bùi Hải Dương
- **Công cụ:** Codex (OpenAI)
- **Mục đích và phạm vi:** Chuyển thông tin danh mục, thương hiệu và màu vào khu vực thông tin chính.
- **Prompt chính:** Đưa các thuộc tính sản phẩm lên phía trên, cạnh size và tình trạng.
- **Đầu ra AI được sử dụng:** Sắp xếp thuộc tính vào cùng lưới và điều chỉnh skeleton; bỏ dòng thương hiệu trùng phía trên tên sản phẩm.
- **Phần tự làm hoặc đã chỉnh sửa:** Người dùng góp ý trực tiếp trên giao diện.
- **Cách kiểm chứng:** `git diff --check`; không chạy test theo yêu cầu người dùng, để CI kiểm tra.
- **Minh chứng:** PR #16; branch `buihaiduongdev/fe-cleanup-review`.

### 2026-11-22 — Làm mới ảnh trang chủ

- **Người thực hiện:** Bùi Hải Dương
- **Công cụ:** Codex (OpenAI)
- **Mục đích và phạm vi:** Thay ảnh trang chủ bằng ảnh quần áo không có người.
- **Prompt chính:** Chọn lại ảnh chỉ có quần áo và phụ kiện, đồng thời làm mới ảnh trang chủ.
- **Đầu ra AI được sử dụng:** Hai ảnh quần áo trên giá và nội dung thay thế tương ứng.
- **Phần tự làm hoặc đã chỉnh sửa:** Người dùng yêu cầu không dùng ảnh có người.
- **Cách kiểm chứng:** Kiểm tra trực tiếp ảnh nguồn và `git diff --check`; không chạy test theo yêu cầu người dùng.
- **Nguồn ảnh:** [Polina Kuzovkova, Unsplash](https://unsplash.com/photos/clothes-hanging-on-a-rack-in-a-boutique-pt3EBzQcxP0); [Adiel Gavish, Unsplash](https://unsplash.com/photos/a-bunch-of-clothes-hanging-on-a-rack-7E-bTt8i28k).
- **Minh chứng:** PR #16; branch `buihaiduongdev/fe-cleanup-review`.

### 2026-11-22 — Căn footer cho trang ít nội dung

- **Người thực hiện:** Bùi Hải Dương
- **Công cụ:** Codex (OpenAI)
- **Mục đích và phạm vi:** Giữ footer ở đáy màn hình trên các trang marketplace và đăng nhập khi nội dung ngắn.
- **Prompt chính:** Sửa footer bị đẩy lên cao ở các trang thiếu dữ liệu.
- **Đầu ra AI được sử dụng:** Điều chỉnh layout co giãn ở các trang có footer; chỉ dành khoảng trống cho thanh mua khi thanh đang hiển thị.
- **Phần tự làm hoặc đã chỉnh sửa:** Người dùng chỉ ra vấn đề footer khi thiếu dữ liệu.
- **Cách kiểm chứng:** `git diff --check`; kiểm tra trang sản phẩm không tồn tại trên desktop và mobile, kiểm tra khoảng trống thanh mua bằng DOM trên trình duyệt. Không chạy test theo yêu cầu người dùng.
- **Giới hạn:** Backend không phản hồi trong lúc kiểm tra nên chưa kiểm tra lại trang sản phẩm có dữ liệu thật.
- **Minh chứng:** PR #16; branch `buihaiduongdev/fe-cleanup-review`.

### 2026-11-22 — Tách logic và giao diện các luồng frontend

- **Người thực hiện:** Bùi Hải Dương
- **Công cụ:** Codex (OpenAI)
- **Mục đích và phạm vi:** Giảm trách nhiệm của các component lớn trong phạm vi PR frontend.
- **Prompt chính:** Tách logic và hook khỏi component, tổ chức lại các luồng frontend hiện có theo trách nhiệm rõ ràng.
- **Đầu ra AI được sử dụng:** Tách logic truy vấn và thao tác trong catalog, sản phẩm, giỏ hàng, checkout, đơn hàng, seller và onboarding; tách component hiển thị, kiểu dữ liệu và hàm chuyển đổi form; thêm CI cho kiểm tra frontend.
- **Phần tự làm hoặc đã chỉnh sửa:** Người dùng yêu cầu giữ nguyên phạm vi trong PR hiện tại và không chạy test trên máy.
- **Cách kiểm chứng:** TypeScript incremental, ESLint và Prettier trên các file thay đổi, `git diff --check`. Không chạy test local; CI được bổ sung để chạy kiểm tra và test.
- **Giới hạn:** Chưa kiểm thử thủ công các luồng có tương tác BE sau refactor; kết quả test và build phụ thuộc CI.
- **Minh chứng:** PR #16; branch `buihaiduongdev/fe-cleanup-review`.

### 2026-11-24 — Chi tiết đơn hàng và các thao tác người mua

- **Người thực hiện:** Bùi Hải Dương
- **Công cụ:** Antigravity (Gemini 3.8 Flash)
- **Mục đích và phạm vi:** Triển khai trang chi tiết đơn hàng người mua `/orders/[id]`, kết nối dữ liệu đơn hàng, hiển thị tiến trình giao nhận và các dialog thao tác (hủy đơn, xác nhận đã nhận hàng, khiếu nại); bổ sung skeleton chống layout shift cho trang và tích hợp vào Suspense fallback.
- **Prompt chính:** Triển khai trang chi tiết đơn hàng cho người mua (/orders/[id]), hiển thị timeline tiến trình đơn, địa chỉ giao hàng, thông tin sản phẩm và tóm tắt thanh toán; tích hợp các dialog thao tác (hủy đơn, xác nhận đã nhận hàng, khiếu nại đơn hàng); bổ sung OrderDetailSkeleton chống layout shift và cập nhật API client tương ứng.
- **Đầu ra AI được sử dụng:** Trang `src/app/orders/[id]/page.tsx`, `BuyerOrderDetailPage`, `OrderTimeline`, `ConfirmReceiptDialog`, `OrderActionDialogs`, `OrderDetailSkeleton`, các hook `useBuyerOrderDetail`, `useOrderActions`, `useDisputeWindow`, và cập nhật mô hình dữ liệu API sinh từ OpenAPI.
- **Phần tự làm hoặc đã chỉnh sửa:** Định hướng cấu trúc component, quy tắc thao tác theo trạng thái đơn hàng, kiểm tra responsive và nghiệm thu kiểm thử.
- **Cách kiểm chứng:** Chạy `pnpm check` (tsc + eslint) pass 0 lỗi, `pnpm test` (15/15 suites, 41/41 tests) pass 100%, `pnpm build` thành công toàn bộ routes qua Turbopack.
- **Lỗi hoặc đề xuất sai của AI đã phát hiện:** Không phát hiện.
- **Minh chứng:** PR #17; branch `buihaiduongdev/buyer-orders-2`.

### 2026-11-24 — Tối ưu hóa form địa chỉ lấy hàng và tích hợp GHN trực tiếp

- **Người thực hiện:** Bùi Hải Dương
- **Công cụ:** Antigravity (Gemini 3.8 Flash)
- **Mục đích và phạm vi:** Hợp nhất form thiết lập địa chỉ lấy hàng tại `/selling/pickup` thành một form 3 cấp duy nhất (Tỉnh, Huyện, Xã), loại bỏ dropdown địa chỉ trùng lặp của GHN; kết nối trực tiếp với GHN qua Shop ID dựa trên thông tin địa chỉ đã lưu.
- **Prompt chính:** Tối ưu hóa giao diện thiết lập địa chỉ lấy hàng của người bán, chuyển sang form địa chỉ 3 cấp chuẩn logistics và tích hợp một chạm với đơn vị vận chuyển GHN mà không cần điền lại địa chỉ lần hai.
- **Đầu ra AI được sử dụng:** Cập nhật `AdministrativeDivisionFields`, `useAdministrativeDivisions`, `PickupAddressForm`, `usePickupAddressForm`, `GhnPickupProvider`, `useGhnConnection`, tách `AddressDivisionSelect` dùng chung và cập nhật kiểm thử unit tương ứng.
- **Phần tự làm hoặc đã chỉnh sửa:** Định hướng lược bỏ form chọn địa chỉ GHN thừa, tối ưu trải nghiệm người bán, đồng bộ trạng thái lưu và kết nối.
- **Cách kiểm chứng:** Chạy `pnpm check` (TypeScript noEmit pass, ESLint 0 errors, Prettier pass), `vitest run tests/administrative-division-fields.test.tsx` pass 2/2.
- **Lỗi hoặc đề xuất sai của AI đã phát hiện:** Lỗi type casting `any` kích hoạt cảnh báo lint trong `use-pickup-address-form.ts`; đã điều chỉnh dùng `as unknown as PickupLocationControllerSaveShopBody`.
- **Minh chứng:** PR #18; branch `buihaiduongdev/ghn-pickup-settings`.

### 2026-11-26 — Trang tài khoản người mua cùng thiết lập cửa hàng và phân quyền

- **Người thực hiện:** Bùi Hải Dương
- **Công cụ:** Antigravity (Gemini 4 Carbon)
- **Mục đích và phạm vi:** Triển khai trang tài khoản và sổ địa chỉ 3 cấp cho người mua (`/account`), hoàn thiện tab cài đặt cửa hàng kèm tài khoản ngân hàng và quản lý nhóm/phân quyền RBAC (`/selling?tab=settings` cùng bước mở cửa hàng), xây dựng trang gian hàng công khai (`/shops/[id]`) và trang hướng dẫn mua hàng (`/help`) theo thiết kế Figma `RE.WEAR` (`FEAT-01`, `FEAT-02`, `FEAT-05`).
- **Prompt chính:** Triển khai màn hình tài khoản người mua (`/account`) có sửa hồ sơ, quản lý sổ địa chỉ Việt Nam 3 cấp và tóm tắt đơn gần đây; thay mục cài đặt cửa hàng đang chờ bằng màn hình cài đặt thông tin cửa hàng, tài khoản ngân hàng nhận tiền và phân quyền thành viên RBAC; bổ sung trang gian hàng công khai `/shops/[id]` kèm nút theo dõi/đánh giá và trang trợ giúp `/help` sửa liên kết chết ở chân trang, kèm bộ kiểm thử Vitest.
- **Đầu ra AI được sử dụng:** Xây dựng `AccountPage`, `AccountAddressesSection`, `AccountRecentOrdersCard`, `EditProfileDialog`, `AddressFormDialog` tại `/account`; xây dựng `SellerSettingsSection`, `SellerBankAccountsSection`, `SellerTeamSection`, `SellerRolesSection`, `SellerTeamModals` tại `/selling?tab=settings` và bổ sung thông tin tài khoản ngân hàng ở `/selling/open`; xây dựng trang `/shops/[id]` và `/help`, cập nhật `proxy-policy.ts` và liên kết cửa hàng trên trang chi tiết sản phẩm; bổ sung kiểm thử tại `tests/account-and-help.test.tsx`, `tests/seller-settings-and-rbac.test.tsx`, `tests/shop-storefront.test.tsx` và `tests/proxy-policy.test.ts`.
- **Phần tự làm hoặc đã chỉnh sửa:** Đối chiếu bố cục và token từ Figma (`05 · Buyer / Profile & addresses`, `17 · Seller / Shop settings & team`), rà soát tách nhỏ hai component quá dài (`AccountPage` và `SellerTeamSection`), sửa lỗi giữ trạng thái cũ của hộp thoại sửa hồ sơ và thêm bước xác nhận nội tuyến trước khi xóa tài khoản ngân hàng.
- **Cách kiểm chứng:** `pnpm check` (`tsc --noEmit` + ESLint) pass 100% (0 lỗi, 0 cảnh báo); `pnpm test` pass 18/18 files (47/47 tests); `pnpm build` pass (24/24 routes bao gồm `/account`, `/help`, `/shops/[id]`); `git diff --check` pass 0 lỗi.
- **Lỗi hoặc đề xuất sai của AI đã phát hiện:** Lần đầu AI để `EditProfileDialog` giữ trạng thái cũ khi mở lại bằng controlled state, gộp `AccountPage` (700 dòng) và `SellerTeamSection` (876 dòng) quá dài khó đọc và cho xóa ngay tài khoản ngân hàng không xác nhận; toàn bộ đã được khắc phục ở commit `e99c163`.
- **Minh chứng:** PR #20; branch `feat/account-shop-rbac-and-storefront`, commits `5b3c038`, `e99c163`.

### 2026-11-26 — Gợi ý mô tả Gemini AI cùng bộ lọc khu vực và quản trị danh mục

- **Người thực hiện:** Bùi Hải Dương
- **Công cụ:** Antigravity (Gemini 4 Carbon)
- **Mục đích và phạm vi:** Hoàn thiện giao diện đăng/sửa tin bán với nút gợi ý mô tả bằng Gemini AI và cảnh báo kiểm duyệt lại, bổ sung bộ lọc khu vực cửa hàng (`provinceId`) trên danh mục sản phẩm, và xây dựng hai màn hình quản trị duyệt sản phẩm (`/admin/products`) cùng quản lý danh mục (`/admin/categories`) theo thiết kế Figma `RE.WEAR` (`FEAT-03`).
- **Prompt chính:** Cải thiện trang chỉnh sửa tin đăng của người bán khớp bố cục workspace, tích hợp nút gợi ý mô tả bằng Gemini AI (`POST /api/products/suggest-description`) kèm banner nhắc kiểm duyệt lại khi sửa tin đang hoạt động/đang ẩn; thêm bộ lọc khu vực cửa hàng (`provinceId`) vào hộp lọc danh mục công khai kèm thẻ lọc đang chọn; xây dựng giao diện quản trị kiểm duyệt sản phẩm và quản lý danh mục phẳng một cấp kèm bảo vệ quyền ADMIN và kiểm thử Vitest.
- **Đầu ra AI được sử dụng:** Hoàn thiện `SellerListingEditorPage` và `use-seller-listing-editor` cùng `/selling/new`; bổ sung bộ lọc `provinceId` trong `ProductFilterModal`, `ProductsPage`, `use-home-catalog`, `use-products-page` và `use-administrative-divisions`; xây dựng `AdminWorkspaceLayout`, `AdminProductModerationPage`, `AdminReviewListingModal`, `AdminCategoriesPage`, `AdminCategoryModal` và các route `/admin/products`, `/admin/categories`; bổ sung kiểm thử tại `tests/seller-listing-editor.test.tsx`, `tests/product-region-filter.test.tsx`, `tests/admin-moderation-and-categories.test.tsx`.
- **Phần tự làm hoặc đã chỉnh sửa:** Đối chiếu bố cục và token thiết kế từ Figma (`13 · Seller / Products & listings`, `18 · Admin / Product moderation`, `20 · Admin / Categories`), kiểm tra hợp đồng API với backend, rà soát độ rõ ràng dễ đọc và xác minh toàn bộ kết quả lint, build và kiểm thử trước khi mở PR.
- **Cách kiểm chứng:** `pnpm check` (`tsc --noEmit` + ESLint) pass 100% (0 lỗi, 0 cảnh báo); `pnpm test` pass 17/17 files (51/51 tests, gồm 13 tests mới cho Gemini AI, bộ lọc khu vực và quản trị sản phẩm/danh mục); `pnpm build` pass (23/23 routes); `git diff --check` pass 0 lỗi.
- **Lỗi hoặc đề xuất sai của AI đã phát hiện:** Không phát hiện.
- **Minh chứng:** PR #19; branch `feat/gemini-ai-region-filter-and-admin-catalog`, commit `aad5e88`.

### 2026-11-26 — Màn hình khiếu nại hoàn trả cùng KYC và bảng điều khiển quản trị

- **Người thực hiện:** Bùi Thành Tâm
- **Công cụ:** Antigravity (Gemini 4 Carbon)
- **Mục đích và phạm vi:** Xây dựng không gian quản trị dùng chung kèm bảo vệ quyền `ADMIN`, hoàn thiện giao diện kháng cáo 2 ngày và theo dõi hoàn hàng của người mua trên `/orders/[id]`, mục trả hàng/khiếu nại và định danh KYC của người bán (`/selling?tab=returns`, `/selling/kyc`), cùng ba trang quản trị xét xử tranh chấp (`/admin/disputes`), người dùng/cửa hàng/KYC (`/admin/users`) và đối soát COD/cấu hình (`/admin/settings`) (`FEAT-09`, `FEAT-07`).
- **Prompt chính:** Triển khai vỏ giao diện quản trị có kiểm tra quyền ADMIN theo thiết kế Figma, bổ sung bảng khiếu nại/kháng cáo 2 ngày và vận đơn hoàn hàng ở chi tiết đơn người mua, thay thế tab returns của người bán và thêm trang KYC người bán (`/selling/kyc`), đồng thời xây dựng các màn hình quản trị xét xử khiếu nại, duyệt KYC/người dùng/cửa hàng và đối soát COD kèm kiểm thử Vitest.
- **Đầu ra AI được sử dụng:** Xây dựng `AdminWorkspaceLayout` và trang chuyển hướng `/admin`; bổ sung `BuyerDisputePanel` và `BuyerDisputeDialogs` vào trang chi tiết đơn hàng; xây dựng `SellerReturnsSection`, `SellerKycPage` và `SellerKycForm` tại `/selling/kyc`; xây dựng các màn hình quản trị `/admin/disputes`, `/admin/users`, `/admin/settings` và client `src/modules/disputes/api.ts`, `src/modules/kyc/api.ts` bám sát API thực tế của `rewear-be`; bổ sung kiểm thử tại `tests/admin-workspace-and-disputes.test.tsx`.
- **Phần tự làm hoặc đã chỉnh sửa:** Đối chiếu quy trình tranh chấp/kháng cáo/KYC và API thực tế bên backend, ghi nhận lỗi snapshot OpenAPI/Orval bị cũ trên repo frontend thành Issue theo dõi riêng, rà soát tách form KYC và hộp thoại tranh chấp cho dễ đọc, sửa lỗi trạng thái khi đổi loại giấy tờ `PASSPORT`/`NATIONAL_ID` và gỡ trường nhập lý do không được lưu ở hộp thoại tài khoản người dùng.
- **Cách kiểm chứng:** `pnpm check` (`tsc --noEmit` + ESLint) pass 100% (0 lỗi, 0 cảnh báo); `pnpm test` pass 16/16 files (48/48 tests, trong đó 7/7 tests cho tranh chấp/KYC/quản trị); `pnpm build` pass (26/26 routes); `git diff --check` pass 0 lỗi.
- **Lỗi hoặc đề xuất sai của AI đã phát hiện:** Lần đầu AI dùng biểu thức fallback `||` trong `SellerKycPage` làm lệch slot tải ảnh khi chọn `PASSPORT`/`NEEDS_INFO` và không xóa trắng được trường nhập, giữ lại textarea lý do không gửi lên API ở `UserAccountModal`, và viết `BuyerDisputePanel` hơi dài (741 dòng); toàn bộ đã được khắc phục ở commit `373aba9`. Đồng thời phát hiện snapshot `openapi/rewear.json` và các hook Orval sinh sẵn bị cũ so với `rewear-be` và đã mở Issue #21 theo dõi riêng.
- **Minh chứng:** PR #22, Issue #21; branch `feat/disputes-kyc-and-admin-console`, commits `1c49fd2`, `373aba9`.

### 2026-11-26 — Thanh toán đa phương thức cùng vận hành đơn hàng người bán

- **Người thực hiện:** Bùi Thành Tâm
- **Công cụ:** Antigravity (Gemini 4 Carbon)
- **Mục đích và phạm vi:** Kích hoạt đầy đủ luồng đặt hàng và thanh toán trên trang checkout (MoMo Sandbox, PayOS VietQR, COD, ví hoàn tiền và xu thưởng 0.5%), xây dựng hai trang kết quả/hủy thanh toán (`/payment-result`, `/payment-cancel`), đồng thời xây dựng màn hình tổng quan cửa hàng (`overview`) và quản lý toàn vòng đời đơn hàng kèm đặt vận đơn/in nhãn GHN A5 (`orders`) cho người bán (`FEAT-06`, `FEAT-07`, `FEAT-08`).
- **Prompt chính:** Thay nút thanh toán bị vô hiệu hóa ở checkout bằng nút đặt hàng thật hỗ trợ MoMo Sandbox, PayOS VietQR, COD, dùng ví hoàn tiền 100% và xu thưởng tối đa 10% tiền hàng kèm bảng tính tổng trực quan; bổ sung hai trang `/payment-result` và `/payment-cancel` có kiểm tra trạng thái và thông báo hoàn tiền nếu thanh toán trễ; thay tab tổng quan đang bị trùng bằng dashboard KPI người bán và nâng cấp tab đơn hàng sang quản lý đủ mọi trạng thái kèm duyệt hủy COD, tạo vận đơn GHN, in nhãn A5 và đếm ngược 72h tạm giữ tiền.
- **Đầu ra AI được sử dụng:** Hoàn thiện `CheckoutPage`, `use-checkout-page`, `PaymentMethodModal`, `ShippingEstimate` và `checkout-payment.api.ts`; tạo `PaymentResultPage` và `PaymentCancelPage` kèm cập nhật `proxy-policy.ts`; xây dựng `SellerOverviewSection`, `SellerOrdersSection`, `SellerOrderRowDetail`, `use-seller-orders`, `seller-order-display`; nối hộp thoại chính sách vào chân trang checkout và khu vực người bán; bổ sung bộ kiểm thử `tests/checkout-payments.test.tsx`, `tests/payment-return.test.tsx`, `tests/seller-orders-overview.test.tsx`, `tests/proxy-policy.test.ts`.
- **Phần tự làm hoặc đã chỉnh sửa:** Đối chiếu hợp đồng API thực tế với backend (bao gồm endpoint MoMo mới và cấu trúc gọi ví hoàn tiền mới không còn `requestId`), kiểm tra độ rõ ràng dễ đọc và xác minh toàn bộ bộ test, lint và build trước khi mở PR.
- **Cách kiểm chứng:** `pnpm check` (`tsc --noEmit` + ESLint) pass 100% (0 lỗi, 0 cảnh báo); `pnpm test` pass 18/18 files (54/54 tests); `pnpm build` pass (23/23 routes bao gồm `/payment-result` và `/payment-cancel`); `git diff --check` pass 0 lỗi.
- **Lỗi hoặc đề xuất sai của AI đã phát hiện:** Không phát hiện (đã né các hook Orval cũ ở Issue #21 bằng cách gọi trực tiếp endpoint thực tế qua `orvalRequest`).
- **Minh chứng:** PR #23; branch `feat/checkout-payments-and-seller-fulfillment`, commit `d235311`.

### 2026-11-26 — Ví hoàn tiền cùng rút tiền cửa hàng và trò chuyện tương tác

- **Người thực hiện:** Bùi Thành Tâm
- **Công cụ:** Antigravity (Gemini 4 Carbon)
- **Mục đích và phạm vi:** Triển khai nhóm tính năng tài chính ví/xu/rút tiền và tương tác cộng đồng (`FEAT-10`): trang ví hoàn tiền và xu thưởng 0.5% (`/wallet`), mục doanh thu và rút tiền cửa hàng (`/selling?tab=funds`), trang duyệt chi trả quản trị kèm tải ảnh chứng từ UNC (`/admin/payouts`), hệ thống trò chuyện Buyer–Shop hỗ trợ đính kèm thẻ sản phẩm và thẻ đơn hàng (`/messages`, `/selling?tab=messages`), cùng đánh giá cửa hàng 1–5 sao, chuông thông báo, theo dõi cửa hàng và báo cáo vi phạm.
- **Prompt chính:** Xây dựng màn hình ví hoàn tiền và lịch sử xu thưởng (`/wallet`), hoàn thiện tab quản lý doanh thu/rút tiền của người bán (`/selling?tab=funds`) và trang quản trị chi trả (`/admin/payouts`) có tải lên và xem trước ảnh chứng từ UNC; hoàn thiện trò chuyện giữa người mua và cửa hàng cho phép gắn thẻ sản phẩm lẫn thẻ đơn hàng theo hợp đồng backend mới; bổ sung hộp thoại đánh giá cửa hàng 1–5 sao, chuông thông báo chưa đọc trên thanh điều hướng, nút theo dõi cửa hàng và báo cáo vi phạm kèm bộ kiểm thử Vitest.
- **Đầu ra AI được sử dụng:** Tạo `WalletPage` và `wallet-api.ts`; thay placeholder tab `funds` bằng `SellerFundsSection` và `SellerFundsModals`; xây dựng `AdminPayoutsPage` và `AdminPayoutModals` tại `/admin/payouts` tích hợp tải chứng từ riêng tư và xem trước URL có chữ ký; hoàn thiện `MessageWorkspace`, `ChatAttachmentBar` và `chat-api.ts` cho `/messages` và `/selling?tab=messages`; bổ sung `RateShopDialog`, `ShopRatingSummary`, `NotificationBell`, `FollowShopButton`, `ReportViolationDialog`; viết bộ kiểm thử `tests/wallet-page.test.tsx`, `tests/seller-funds.test.tsx`, `tests/admin-payouts.test.tsx`, `tests/messages.test.tsx`, `tests/notifications-and-social.test.tsx`.
- **Phần tự làm hoặc đã chỉnh sửa:** Đối chiếu hợp đồng API thực tế của backend (`wallet`, `coins`, `shop-finance`, `chat`, `ratings`, `reports`, `shop-follows`, `notifications`), kiểm tra thiết kế Figma (`10 · Buyer / Messages`, `16 · Seller / Funds & withdrawals`, `22 · Admin / Withdrawals`) và rà soát toàn bộ kiểm thử, lint và build trước khi mở PR.
- **Cách kiểm chứng:** `pnpm check` (`tsc --noEmit` + ESLint) pass 100% (0 lỗi, 0 cảnh báo); `pnpm test` pass 20/20 files (54/54 tests); `pnpm build` pass (24/24 routes bao gồm `/wallet`, `/messages`, `/admin/payouts`); `git diff --check` pass 0 lỗi.
- **Lỗi hoặc đề xuất sai của AI đã phát hiện:** Không phát hiện.
- **Minh chứng:** PR #24; branch `feat/wallet-payouts-chat-and-social`, commit `21d2399`.

### 2026-11-29 — Hoàn thiện an toàn thanh toán đa phương thức

- **Người thực hiện:** Bùi Thành Tâm; Codex hỗ trợ triển khai và kiểm chứng theo phạm vi đã yêu cầu.
- **Phạm vi:** Hoàn thiện checkout trên main đã hợp nhất, giữ MoMo/PayOS/COD/Wallet/Coins. Tách hook thanh toán online và dùng chung trang result/cancel xác minh qua backend; không sửa backend hoặc generated clients.
- **Xử lý chính:** Lưu phiên theo tài khoản, lưu request ID và dấu yêu cầu chưa rõ kết quả qua reload, chống bấm trùng và chặn đổi phương thức/xu/ví khi chưa xác định giao dịch cũ. Chỉ chuyển tới HTTPS đúng host cổng thanh toán sau khi lưu context thành công. Số tiền backend thay đổi yêu cầu xem lại; ví thiếu tiền không tự chuyển sang online.
- **Tra soát:** Chỉ backend quyết định kết quả; URL cancel/status không chứng minh đã hủy hoặc đã trả. Polling tối đa 24 lần, dừng khi lỗi và cho tra soát thủ công. PAID cập nhật đúng cache buyer-orders/cart/checkout/wallet/coins. Không tự hủy checkout khi quay về cancel.
- **Phát hiện qua review đã sửa:** Marker không được khóa vĩnh viễn sau phản hồi từ chối rõ ràng của yêu cầu đầu tiên; phản hồi bị mất trước đó vẫn được giữ an toàn dù lần tra lại bị từ chối. Chọn xu, đặt đơn và hủy checkout dùng chung khóa đồng bộ. Polling không lặp vô hạn khi cache PENDING gặp lỗi mạng.
- **Font:** Dùng font DM Sans/Geist Mono gốc lưu local, giữ nguồn và giấy phép SIL OFL; không tải Google Fonts lúc build.
- **Kiểm chứng:** 33 Vitest files / 159 tests đạt; TypeScript noEmit, ESLint toàn dự án và production build đạt. Kiểm tra trình duyệt với URL cancel có status=PAID vẫn yêu cầu đăng nhập xác minh. Review độc lập không còn finding Important trong phạm vi sửa.
- **Giới hạn:** Test giao dịch dùng mock; chưa tạo/chuyển tiền thật và chưa nghiệm thu PayOS/MoMo/GHN end-to-end. Storage cũ không gắn tài khoản không được dùng để suy đoán giao dịch; thiết bị/phiên mới có hướng dẫn tra cứu đơn hàng.
- **Minh chứng:** Nhánh local feat/payment-flow-hardening; docs/payment-flow-hardening-plan.md. Chưa commit/push/merge trong lần triển khai này.

### 2026-11-29 — Sửa nhầm payment-link ID PayOS với UUID nội bộ

- **Người thực hiện:** Bùi Thành Tâm; Codex hỗ trợ chẩn đoán và sửa lỗi.
- **Hiện tượng:** Người dùng tự thanh toán PayOS, đơn đã xuất hiện nhưng trang kết quả báo UUID không hợp lệ.
- **Nguyên nhân:** Tham số callback id của PayOS là payment-link ID; trang return lấy nó trước context nội bộ và gửi vào endpoint chỉ nhận UUID Rewear.
- **Sửa:** Bỏ generic id khỏi chọn ID nội bộ. Chỉ dùng paymentId có UUID hợp lệ hoặc UUID trong phiên gắn tài khoản; khi không có context thì hướng dẫn tra cứu Orders. Hook chặn request ID sai định dạng. Backend tiếp tục xác minh quyền sở hữu và trạng thái, không tin status trên URL.
- **Kiểm chứng:** Regression tests tái hiện lỗi trước sửa rồi đạt sau sửa. 33 files / 162 Vitest tests đạt; TypeScript và ESLint đạt. Tra API local bằng tài khoản seed tái hiện 400/UUID với provider ID và 200/PAID với ID nội bộ. DB xác nhận capture khớp số tiền và có đơn liên kết; không tạo thanh toán hoặc chuyển tiền mới trong quá trình sửa.
- **Minh chứng:** Nhánh local feat/payment-flow-hardening; tests/payment-return.test.tsx, tests/payment-return-hook.test.tsx. Chưa commit/push/merge.

### 2026-11-29 — Giao diện Admin xử lý hoàn tiền thanh toán trễ

- **Người thực hiện:** Bùi Thành Tâm; Codex hỗ trợ triển khai và kiểm chứng.
- **Phạm vi:** Bổ sung /admin/refunds cho API hoàn tiền đã có, gồm lọc trạng thái, danh sách, chi tiết khoản tiền/giao dịch/người mua, lịch sử xử lý và form xác nhận phương án. Thêm liên kết Refunds vào ba biến thể điều hướng Admin hiện có, giữ các liên kết cũ.
- **Hợp đồng:** Module API riêng kiểm tra schema response/request theo backend; không chỉnh generated client. Chỉ REVIEW_REQUIRED được xử lý trên giao diện; QUEUED/UNKNOWN chờ đối soát và COMPLETED chỉ xem. CREDIT_WALLET ghi rõ ví SIMULATION; MANUAL_TRANSFER chỉ ghi nhận chuyển khoản đã thực hiện ngoài hệ thống, yêu cầu ghi chú hoặc mã tham chiếu.
- **An toàn thao tác:** Chỉ Admin hợp lệ tải dữ liệu hoặc gửi yêu cầu. Query/selection/feedback gắn tài khoản; đổi tài khoản không giữ dialog cũ. Chặn gửi đồng thời, không retry mutation tự động; lỗi phản hồi yêu cầu tải lại danh sách trước khi cho thao tác tiếp. Không optimistic-update kết quả tài chính.
- **Kiểm chứng:** 36 files / 201 Vitest tests đạt; TypeScript noEmit, ESLint toàn frontend và Next production build đạt. Kiểm tra trình duyệt bằng Admin seed với hàng đợi trống từ backend và mobile 390x844. Review độc lập không phát hiện Important/Critical trong phạm vi.
- **Giới hạn:** Chi tiết và các thao tác xử lý được kiểm thử bằng mock; không tạo hay xử lý hoàn tiền thật khi kiểm tra. Danh sách BE giới hạn 100 bản ghi mới nhất theo trạng thái; UI thông báo giới hạn này.
- **Minh chứng:** src/features/admin/refunds, src/modules/payment/admin-refunds-api.ts, tests/admin-payment-refunds.test.tsx, tests/admin-refunds-api.test.ts, tests/admin-navigation.test.tsx; docs/admin-payment-refunds-testing.md. Nhánh local feat/payment-flow-hardening; chưa commit/push/merge.

### 2026-11-29 — Xử lý frontend issues #30 và #31

- **Người thực hiện:** Bùi Thành Tâm; Codex hỗ trợ triển khai và kiểm chứng.
- **Công cụ:** Codex.
- **Mục đích và phạm vi:** Hiển thị ảnh ngữ cảnh chat; quản lý shop đã theo dõi, report shop và thống nhất số lượt đánh giá. Đã đọc nội dung hai issue và xem cả ba ảnh đính kèm.
- **Prompt chính:** Xử lý issues #30/#31 trên code mới nhất, lấy thay đổi chat PR #29 làm nền ở local.
- **Đầu ra được sử dụng:** Chat đọc context riêng với ProductPhoto fallback; trang /account/followed-shops; follow API/client Orval và cache chung theo tài khoản; shop report đúng SHOP target; số lượt reviews và bố cục seller actions trên mobile.
- **Phần kiểm tra/chỉnh sửa:** Giữ các thay đổi thanh toán/admin đang có. Review phát hiện order-context cache thiếu user ID; đã tái hiện bằng regression rồi sửa, reset trạng thái chat khi đổi tài khoản. Sửa input/card chat gây tràn ngang và bỏ toast mutation trùng.
- **Kiểm chứng:** 38 Vitest files / 218 tests đạt; TypeScript, ESLint và production build đạt. BE 64 unit suites / 361 tests đạt, TypeScript/Oxlint/Nest build đạt. Browser seed xác nhận ảnh thật tải được, follow/unfollow/list đồng bộ, form shop report và 0 reviews; desktop/mobile 390px không tràn ngang. Không gửi report thử hoặc thực hiện giao dịch tiền.
- **Giới hạn:** Dedicated database e2e chưa chạy được vì PostgreSQL authentication và Redis của môi trường test; không ghi nhận các case đó là đã pass. PR #29 chỉ tích hợp local; chưa commit/push/merge/đóng issue.
- **Minh chứng:** docs/issues-30-31-testing.md; tests/messages.test.tsx, tests/followed-shops.test.tsx, tests/shop-storefront.test.tsx, tests/shop-report-and-rating.test.tsx; BE test/unit/modules/shop-follows/shop-follow-routes.spec.ts và test/e2e/shop-follows.spec.ts.

- **Kiểm chứng bản đưa lên PR:** Đạt 32 tệp Vitest với 113 ca, TypeScript và ESLint. Build production của nhánh chỉ sửa issue bị chặn ở bước tải Google Fonts. Bản local đầy đủ có phần font riêng đã build thành công.

### 2026-11-29 — Xuất bản phần thanh toán, font local và Admin hoàn tiền

- **Người thực hiện:** Bùi Thành Tâm; Codex hỗ trợ theo yêu cầu đẩy code lên GitHub.
- **Phạm vi:** Checkout đa phương thức, xác minh trang return/cancel, sửa nhầm provider ID PayOS với UUID nội bộ, font local có giấy phép và trang Admin xử lý khoản hoàn tiền trễ. Giữ nguyên phần shop/chat đã xuất bản trong FE #32; PR mới nối tiếp nhánh đó.
- **Kiểm chứng:** 38 Vitest files / 218 tests, TypeScript, ESLint và production build 38 pages đạt. Không thực hiện giao dịch thanh toán/hoàn tiền mới khi xuất bản; các tình huống lỗi/hủy/hết hạn và resolution được kiểm thử tự động.
- **Minh chứng:** docs/payment-flow-hardening-plan.md và docs/admin-payment-refunds-testing.md. Mô tả PR ghi rõ phụ thuộc FE #32 và giới hạn kiểm thử provider thực tế.

### 2026-11-30 — Tích hợp các PR với backend refactor mới

- **Người thực hiện:** Bùi Thành Tâm; Codex hỗ trợ theo yêu cầu merge các PR.
- **Phạm vi:** Giữ PayOS là lựa chọn online duy nhất, giữ COD/ví/xu; cập nhật strict API không còn mode cho ví/xu/payout/reviews/return label và số dư thống nhất. Admin giữ cấu hình COD, ngừng gọi các endpoint đối soát thủ công đã bỏ trên BE.
- **Lỗi phát hiện qua review:** Form tạo nhãn hoàn hàng vẫn gửi mode, bị schema strict từ chối. Regression tái hiện extra mode trước sửa, pass sau sửa. Hai query reviews cũng được đồng bộ trong PR32.
- **Kiểm chứng:** 40 Vitest files / 222 tests đạt, TypeScript, ESLint và diff check đạt; production build chạy lại trước merge. Không tạo thanh toán, chuyển tiền, kho hay vận đơn thật.
- **Minh chứng:** tests/latest-finance-contract.test.ts, tests/ratings-api-contract.test.ts và test return-label trong tests/admin-workspace-and-disputes.test.tsx. PR28 là bản cũ trùng phạm vi, giữ draft; không force-push hoặc merge bản đó.

### 2026-11-28 — Đọc ngữ cảnh sản phẩm và đơn hàng từ tham số đường dẫn trong trò chuyện

- **Người thực hiện:** Bùi Thành Tâm
- **Công cụ:** Antigravity (Gemini 4 Hydrogen)
- **Mục đích và phạm vi:** Tinh gọn luồng trò chuyện phía giao diện để không gửi kèm mã sản phẩm hay mã đơn hàng vào API gửi tin nhắn, mà đọc tham số đường dẫn (`productId`, `orderId`) và tự tra cứu qua API sản phẩm/đơn hàng riêng cho đồng bộ với backend.
- **Prompt chính:** Cập nhật màn hình trò chuyện để bỏ gửi `productId`/`orderId` vào API chat, chuyển sang đọc tham số từ URL và gọi API lấy thông tin sản phẩm/đơn hàng hiển thị ngữ cảnh trực tiếp, đồng thời cập nhật lại kiểm thử liên quan.
- **Đầu ra AI được sử dụng:** Bỏ `product`/`orderId`/`order` khỏi payload và kiểu tin nhắn trong `src/modules/chat/chat-api.ts` và thêm hàm tra cứu ngữ cảnh sản phẩm/đơn hàng riêng; tinh gọn `src/modules/chat/components/MessageWorkspace.tsx` để hiển thị banner ngữ cảnh từ query param có thể đóng gọn và chỉ gửi nội dung văn bản; xóa `ChatAttachmentBar.tsx` không còn dùng và cập nhật `tests/messages.test.tsx`.
- **Phần tự làm hoặc đã chỉnh sửa:** Đối chiếu hợp đồng API chat thuần văn bản/tệp đính kèm với backend và xác minh bộ kiểm thử, lint và build trước khi mở PR.
- **Cách kiểm chứng:** `pnpm check` (`tsc --noEmit` + ESLint) pass 100% (0 lỗi, 0 cảnh báo); `pnpm test` pass 30/30 files (96/96 tests); `pnpm build` pass (36/36 routes).
- **Lỗi hoặc đề xuất sai của AI đã phát hiện:** Không phát hiện.
- **Minh chứng:** PR #28; branch `feat/chat-query-param-cards`.

### 2026-11-30 — Rà tương thích API trò chuyện và cửa hàng trước khi merge

- Tích hợp lịch sử PR #29 và giữ các thay đổi ở PR #32 về ảnh sản phẩm, ngữ cảnh theo tài khoản và giao diện di động. Giữ cả hai mục nhật ký AI.
- Bỏ bộ lọc chế độ đánh giá đã cũ để khớp schema truy vấn trên main mới. Thêm test hồi quy tại lớp giao tiếp HTTP.

### 2026-11-30 — Đồng bộ frontend địa chỉ sau refactor

- **Người thực hiện:** Bùi Thành Tâm; Codex hỗ trợ khôi phục luồng địa chỉ.
- **Nguyên nhân:** API mới dùng addressLine và strict body đã bỏ các trường cũ, trong khi form/list frontend vẫn gửi/đọc addressLine1 và countryCode.
- **Sửa:** Cập nhật riêng hợp đồng User Addresses trong OpenAPI/models/Zod; form gửi đúng các trường mới, danh sách/chỉnh sửa/modal chọn địa chỉ/checkout đọc addressLine. Giữ addressLine1 cho pickup và checkout snapshot theo API riêng.
- **Kiểm chứng:** Regression create/update payload và hiển thị đường phố đã fail trước sửa rồi pass sau sửa. 41 files / 224 tests, TypeScript, ESLint và production build 38 pages đạt. Browser seed: trang chủ tải dữ liệu, địa chỉ đầy đủ, form Edit có street; lưu lại cùng dữ liệu nhận PATCH200 và Address updated. 13/13 street values vẫn khớp backup sau thử lưu; không tạo kho GHN hay giao dịch tiền.
- **Minh chứng:** tests/user-address-contract.test.tsx, tests/account-and-help.test.tsx và thay đổi trong src/modules/address. Chỉ sửa local, chưa push/merge trong lần khôi phục này.

### 2026-11-30 — Hoàn thiện checkout, giỏ hàng và luồng quay về từ PayOS

- **Người thực hiện:** Bùi Thành Tâm; Codex hỗ trợ triển khai và kiểm chứng.
- **Thay đổi:** Lưu địa chỉ mới cho checkout, làm mới báo phí GHN, hiển thị ngày giao theo giờ Việt Nam và cho phép thử lại khi GHN từ chối. Điều chỉnh thanh toán theo sản phẩm đã chọn, Buy now, Save for later, và xử lý phiên khi người mua hủy trên PayOS.
- **Kiểm chứng:** Vitest 42 tệp và 234 bài kiểm thử, TypeScript và ESLint đạt. Đổi địa chỉ qua backend local với GHN Sandbox cho kết quả phí 20.900 đ và 53.900 đ trên cùng checkout.
- **Giới hạn:** Chưa tạo giao dịch PayOS hoặc vận đơn trong lượt kiểm chứng cho PR này.

### 2026-12-01 — Báo giá khi đổi địa chỉ và khôi phục checkout

- **Người thực hiện** Bùi Thành Tâm.
- **Công cụ** Codex.
- **Phạm vi** Checkout, giỏ hàng và PayOS.
- **Prompt chính** Đổi địa chỉ phải tải lại cước. Phân biệt Back của trình duyệt với nút Hủy trên PayOS.
- **Đầu ra AI được sử dụng** Cập nhật lấy giá, phiên checkout và trạng thái thanh toán khi quay lại.
- **Phần sinh viên kiểm tra hoặc điều chỉnh** Tâm tự thử hai cách quay lại từ PayOS và báo tình huống link đã hủy vẫn hiện nút tiếp tục.
- **Kiểm chứng** Commit có test về checkout, trang PayOS quay về và ước tính giao hàng.
- **Vấn đề phát hiện khi rà soát** Đổi địa chỉ từng giữ cước cũ trên màn hình. Hai hành động Back và Hủy PayOS cần giữ tín hiệu khác nhau.
- **Minh chứng** [FE #40](https://github.com/buihaiduongdev/rewear-fe/pull/40) · [`3d2193a`](https://github.com/buihaiduongdev/rewear-fe/commit/3d2193a).

### 2026-12-01 — Chi tiết đơn seller khi chưa book GHN

- **Người thực hiện** Bùi Thành Tâm.
- **Công cụ** Codex.
- **Phạm vi** Chi tiết đơn trong Seller Workspace.
- **Prompt chính** Mở chi tiết đơn trước khi book GHN cần hiện sản phẩm và thông tin đơn, kể cả khi chưa có vận đơn.
- **Đầu ra AI được sử dụng** Xử lý trạng thái chưa có vận đơn trong chi tiết và cập nhật test giao diện.
- **Phần sinh viên kiểm tra hoặc điều chỉnh** Tâm mở Detail trước khi đặt vận đơn, báo lỗi Resource not found và đề nghị thêm ảnh sản phẩm để dễ đối chiếu.
- **Kiểm chứng** Có regression test cho màn hình đơn seller trong PR.
- **Vấn đề phát hiện khi rà soát** Trước bản sửa, màn hình chi tiết báo lỗi khi chưa có vận đơn. Bản sửa xử lý trường hợp này như trạng thái bình thường của đơn.
- **Minh chứng** [FE #43](https://github.com/buihaiduongdev/rewear-fe/pull/43) · [`b9962f2`](https://github.com/buihaiduongdev/rewear-fe/commit/b9962f2).

### 2026-12-09 — Hiển thị thông tin hoàn tiền, trả hàng và xét lại

- **Người thực hiện** Bùi Thành Tâm.
- **Công cụ** Codex.
- **Phạm vi** Chi tiết đơn buyer và hồ sơ tranh chấp admin.
- **Prompt chính** Cho buyer theo dõi kết quả đã xử lý. Làm rõ trường hợp đang chờ nhãn trả và còn hạn xét lại.
- **Đầu ra AI được sử dụng** Cập nhật nội dung tiến trình, thông tin vận đơn trả và trạng thái xét lại.
- **Phần sinh viên kiểm tra hoặc điều chỉnh** Tâm thử hồ sơ Wrong item, chỉ ra điểm buyer và admin khó biết ai cần thao tác tiếp.
- **Kiểm chứng** Commit có test buyer orders và admin disputes.
- **Minh chứng** [FE #59](https://github.com/buihaiduongdev/rewear-fe/pull/59) · [`a178106`](https://github.com/buihaiduongdev/rewear-fe/commit/a178106).

### 2026-12-11 — Màn hình đối soát COD

- **Người thực hiện** Bùi Thành Tâm.
- **Công cụ** Codex.
- **Phạm vi** Admin COD Receipts.
- **Prompt chính** Cho admin theo dõi hàng chờ nhận tiền và lịch sử đối soát theo từng đợt.
- **Đầu ra AI được sử dụng** Thêm giao diện ghi nhận khoản về và danh sách đối soát, cập nhật điều hướng admin.
- **Phần sinh viên kiểm tra hoặc điều chỉnh** Tâm yêu cầu thử nhận một phần, nhập vượt số tiền, gửi trùng mã và ghi nốt khoản còn thiếu.
- **Kiểm chứng** Commit có test admin COD receipts và điều hướng. Giao dịch kiểm thử sử dụng dữ liệu QA.
- **Minh chứng** [FE #63](https://github.com/buihaiduongdev/rewear-fe/pull/63) · [`a5bedff`](https://github.com/buihaiduongdev/rewear-fe/commit/a5bedff).

### 2026-12-11 — Hiển thị tách tiền hoàn và xu hoàn

- **Người thực hiện** Bùi Thành Tâm.
- **Công cụ** Codex.
- **Phạm vi** Wallet của buyer.
- **Prompt chính** Hiện riêng số tiền cộng vào ví và số xu trả lại khi hủy hoặc khiếu nại được chấp nhận.
- **Đầu ra AI được sử dụng** Cập nhật dòng lịch sử ví cho giao dịch có cả tiền và xu.
- **Phần sinh viên kiểm tra hoặc điều chỉnh** Tâm chốt cách tách tiền và xu để buyer đối chiếu số đã thanh toán.
- **Kiểm chứng** Kiểm tra hợp đồng với BE #119 và các thành phần hiển thị ví trong commit.
- **Minh chứng** [FE #64](https://github.com/buihaiduongdev/rewear-fe/pull/64) · [`d625e22`](https://github.com/buihaiduongdev/rewear-fe/commit/d625e22).

### 2026-12-12 — Tạo hoặc gắn vận đơn trả từ hồ sơ tranh chấp

- **Người thực hiện** Bùi Thành Tâm.
- **Công cụ** Codex.
- **Phạm vi** Admin disputes và phạm vi shop của seller.
- **Prompt chính** Cho admin tạo vận đơn trả với GHN hoặc gắn mã có sẵn. Tải đơn seller đúng shop.
- **Đầu ra AI được sử dụng** Thêm lựa chọn tạo/gắn mã và xử lý thông tin kiện hàng trong giao diện admin.
- **Phần sinh viên kiểm tra hoặc điều chỉnh** Tâm yêu cầu các ca cấp mã mới, nhập mã sẵn và buyer xem hướng dẫn bàn giao.
- **Kiểm chứng** Commit có test giao diện admin tranh chấp và seller. BE #105 là issue theo dõi vận đơn chiều trả.
- **Minh chứng** [FE #65](https://github.com/buihaiduongdev/rewear-fe/pull/65) · [`be5b04f`](https://github.com/buihaiduongdev/rewear-fe/commit/be5b04f).

### 2026-12-13 — Tinh gọn giao diện trang chủ, đăng nhập và danh mục sản phẩm

- **Người thực hiện:** Bùi Hải Dương
- **Công cụ:** Antigravity
- **Mục đích và phạm vi:** Cải thiện giao diện và dọn mã lặp trên các trang đăng nhập, trang chủ, danh mục sản phẩm, hộp thoại chính sách và màn hình khởi tạo shop.
- **Prompt chính:** Chỉnh sửa giao diện trang đăng nhập, trang chủ, danh mục sản phẩm và hộp thoại chính sách theo phản hồi thiết kế; dọn mã trùng lặp, kiểm thử trên trình duyệt và cập nhật PR.
- **Đầu ra AI được sử dụng:** Thay ảnh minh họa mới, đồng bộ footer/header/navigation, tách khối lọc và lưới sản phẩm dùng chung, gom thẻ lọc và tách form lọc thành phần riêng, xóa ảnh mẫu dư thừa.
- **Phần tự làm hoặc đã chỉnh sửa:** Kiểm tra trực quan từng màn hình trên trình duyệt, chỉnh ngưỡng kiểm tra độ phức tạp cho Next.js và rà soát toàn bộ test trước khi đẩy PR.
- **Cách kiểm chứng:** `pnpm check`, `pnpm test` (48/48 files, 245/245 tests) và kiểm tra trình duyệt tại `/`, `/login`, `/products` đều đạt.
- **Lỗi hoặc đề xuất sai của AI đã phát hiện:** Khắc phục lỗi lệch ô điều hướng mobile của nút giỏ hàng và cập nhật test hộp thoại trợ giúp.
- **Minh chứng:** PR #69, branch `refactor/catalog-filter-cleanup`, commit `850cc70`.

### 2026-12-13 — Đồng bộ avatar shop, trang chi tiết sản phẩm và mục trả lời đánh giá cho người bán

- **Người thực hiện:** Bùi Hải Dương
- **Công cụ:** Antigravity
- **Mục đích và phạm vi:** Đồng bộ hiển thị avatar shop dùng chung, tinh gọn chi tiết sản phẩm và bổ sung mục xem/trả lời đánh giá cho seller.
- **Prompt chính:** Gom hiển thị avatar shop thành phần dùng chung, chỉnh giao diện chi tiết sản phẩm và drawer đánh giá, tắt toast thành công dư thừa và bổ sung tab trả lời đánh giá trong trang quản lý shop.
- **Đầu ra AI được sử dụng:** Tạo component avatar shop dùng chung kèm fallback khi ảnh lỗi, cập nhật thẻ sản phẩm liên quan và nút giỏ hàng ở trang chi tiết, chuyển xem đánh giá sang drawer cạnh trái, bỏ global success toast và thêm tab quản lý/trả lời đánh giá cho seller.
- **Phần tự làm hoặc đã chỉnh sửa:** Kiểm tra trực quan từng màn hình, đề xuất bố cục drawer, rà soát toast và chạy toàn bộ bộ kiểm thử trước khi mở PR.
- **Cách kiểm chứng:** `pnpm check` pass 100%, `pnpm test` pass 48/48 files (245/245 tests).
- **Lỗi hoặc đề xuất sai của AI đã phát hiện:** Đã bổ sung header `X-Shop-Id` cho API trả lời đánh giá để qua guard phân quyền ở backend.
- **Minh chứng:** PR #70, branch `feat/shop-avatar-reviews-and-detail-polish`, commit `046bb5a`.

### 2026-12-13 — Đồng bộ sản phẩm và kiểm duyệt với backend

- **Người thực hiện** Bùi Thành Tâm.
- **Công cụ** Codex.
- **Phạm vi** Danh mục, trang sản phẩm, form seller và admin.
- **Prompt chính** Dùng đúng API và trạng thái kiểm duyệt mới. Kiểm tra lọc khu vực và phạm vi shop.
- **Đầu ra AI được sử dụng** Sửa các chỗ gọi API và hiển thị theo hợp đồng backend, cập nhật test liên quan.
- **Phần sinh viên kiểm tra hoặc điều chỉnh** Tâm yêu cầu rà lại FE #54 và đồng bộ frontend theo backend.
- **Kiểm chứng** Có test cho lọc khu vực, trang chi tiết, form seller và màn hình admin moderation.
- **Minh chứng** [FE #66](https://github.com/buihaiduongdev/rewear-fe/pull/66) · [`3671345`](https://github.com/buihaiduongdev/rewear-fe/commit/3671345).

### 2026-12-14 — Đồng bộ client API sinh tự động từ Orval và xoá các lớp bọc thủ công

- **Người thực hiện:** Bùi Hải Dương
- **Công cụ:** Antigravity
- **Mục đích và phạm vi:** Đồng bộ client API theo OpenAPI mới nhất từ backend, bỏ theo dõi tệp đặc tả JSON trung gian trên Git và thay thế toàn bộ các lớp gọi API viết tay bằng hàm sinh tự động từ Orval.
- **Prompt chính:** Tạo lại client API từ OpenAPI bằng Orval, đưa tệp đặc tả JSON vào danh sách bỏ qua trên Git và thu gọn diff sinh tự động, xoá các tệp bọc API viết tay để toàn bộ module và feature dùng thống nhất hàm generated, đồng thời cập nhật lại kiểm thử.
- **Đầu ra AI được sử dụng:** Sinh lại bộ client, hook query, schema và model từ Orval; thêm quy tắc bỏ qua tệp đặc tả JSON và cấu hình thu gọn diff mã sinh tự động; xoá 10 tệp API viết tay; chuyển các lời gọi trực tiếp trong module và feature sang client generated và cập nhật toàn bộ bộ kiểm thử liên quan.
- **Phần tự làm hoặc đã chỉnh sửa:** Yêu cầu rà soát lại toàn bộ các module và feature bằng quét cú pháp để không bỏ sót lời gọi thủ công, quyết định bỏ theo dõi tệp JSON và ẩn diff mã sinh tự động khi mở PR, kiểm tra kết quả kiểm thử.
- **Cách kiểm chứng:** `pnpm check` pass 100%, `pnpm test` pass 48/48 files (244/244 tests).
- **Lỗi hoặc đề xuất sai của AI đã phát hiện:** Phát hiện và cập nhật lại các mock kiểm thử bị lệch chữ ký hàm khi chuyển từ lớp bọc viết tay sang client Orval.
- **Minh chứng:** PR #71, branch `refactor/orval-api-sync`, commit `41766c8`.

### 2026-12-14 — Dọn mã chết và gộp các cụm giao diện lặp theo kết quả quét rule

- **Người thực hiện:** Bùi Hải Dương
- **Công cụ:** Antigravity
- **Mục đích và phạm vi:** Loại bỏ toàn bộ tệp, export, kiểu dữ liệu không còn sử dụng và gộp các đoạn giao diện trùng lặp trên frontend nhằm giữ codebase gọn sạch trước khi rà soát chi tiết từng tính năng.
- **Prompt chính:** Quét toàn bộ mã nguồn frontend bằng bộ kiểm tra quy tắc để phát hiện và dọn sạch tệp thừa, export/type không dùng và các cụm giao diện bị lặp, sau đó kiểm chứng lại toàn bộ kiểm thử và mở PR.
- **Đầu ra AI được sử dụng:** Xoá 5 tệp không sử dụng, dọn toàn bộ export và type dư thừa theo báo cáo knip, tách thành phần dùng chung cho phần hiển thị đánh giá và khung hộp thoại quản lý đội ngũ/chi trả để xoá toàn bộ trùng lặp theo jscpd.
- **Phần tự làm hoặc đã chỉnh sửa:** Quyết định phạm vi dọn nhóm mã chết và trùng lặp trước khi đi sâu từng phân hệ, rà soát kết quả quét lại và kiểm thử.
- **Cách kiểm chứng:** Quét lại `slop-lint` đạt 0 lỗi `knip` và 0 lỗi `jscpd`, `pnpm check` pass 100%, `pnpm test` pass 48/48 files (244/244 tests).
- **Lỗi hoặc đề xuất sai của AI đã phát hiện:** Khôi phục lại import icon ngôi sao bị gỡ nhầm trong quá trình tách thành phần đánh giá dùng chung.
- **Minh chứng:** PR #73, branch `refactor/dead-code-and-duplication-cleanup`, commit `858bf19`.

### 2026-12-14 — Gom tiện ích ngày giờ, hộp thoại địa chỉ/ngân hàng và badge trạng thái dùng chung

- **Người thực hiện:** Bùi Hải Dương
- **Công cụ:** Antigravity
- **Mục đích và phạm vi:** Tái sử dụng thống nhất các thành phần và tiện ích đang bị viết lặp giữa nhiều phân hệ frontend (định dạng ngày giờ Việt Nam, hộp thoại thêm/sửa địa chỉ, hộp thoại tài khoản ngân hàng shop, badge trạng thái chi trả và nhãn trạng thái đơn hàng).
- **Prompt chính:** Rà soát các phần giao diện và tiện ích bị trùng lặp giữa các feature trên frontend, đưa ra module/shared dùng chung để các trang đồng bộ hành vi, kiểm chứng lại toàn bộ bộ test và mở PR.
- **Đầu ra AI được sử dụng:** Tạo tiện ích định dạng ngày giờ Việt Nam dùng chung cho 13 tệp; đưa hộp thoại địa chỉ dùng chung vào module địa chỉ cho trang thanh toán và tài khoản; đưa hộp thoại tài khoản ngân hàng shop và badge trạng thái chi trả vào module cửa hàng dùng chung giữa các tab người bán và quản trị; gom bảng nhãn trạng thái đơn hàng dùng chung.
- **Phần tự làm hoặc đã chỉnh sửa:** Rà soát danh sách trùng lặp giữa các feature, chốt gom đồng bộ cả 4 nhóm trước khi đi sâu từng tính năng và kiểm tra lại kết quả test.
- **Cách kiểm chứng:** Quét lại `slop-lint` giữ vững 0 lỗi `knip` và 0 lỗi `jscpd`, `pnpm check` pass 100%, `pnpm test` pass 48/48 files (244/244 tests).
- **Lỗi hoặc đề xuất sai của AI đã phát hiện:** Không phát hiện.
- **Minh chứng:** PR #74, branch `refactor/unify-shared-modules`, commit `d4705d2`.

### 2026-12-14 — Gỡ bỏ giao diện và lời gọi duyệt huỷ đơn COD không tồn tại ở backend

- **Người thực hiện:** Bùi Hải Dương
- **Công cụ:** Antigravity
- **Mục đích và phạm vi:** Dọn bỏ phần giao diện duyệt/từ chối yêu cầu huỷ đơn COD ở bảng điều khiển người bán vốn lệch với thiết kế huỷ tự động của backend và xoá lời gọi API thủ công cuối cùng.
- **Prompt chính:** Kiểm tra lại luồng huỷ đơn COD và đơn đã thanh toán ở backend, sau đó xoá phần giao diện duyệt huỷ COD không còn phù hợp ở trang quản lý đơn hàng của người bán và cập nhật kiểm thử.
- **Đầu ra AI được sử dụng:** Gỡ bỏ nút, hộp thoại, banner và hàm xử lý duyệt/từ chối yêu cầu huỷ COD ở trang tổng quan và danh sách đơn của người bán; cập nhật bộ kiểm thử tương ứng.
- **Phần tự làm hoặc đã chỉnh sửa:** Đối chiếu nghiệp vụ huỷ đơn trước khi lấy hàng ở backend và quyết định bỏ luồng duyệt thủ công trên giao diện người bán.
- **Cách kiểm chứng:** `pnpm check` pass 100%, `pnpm test` pass kiểm thử bảng điều khiển đơn hàng người bán (4/4 tests) và xác nhận không còn lời gọi `axiosClient`/`orvalRequest` thủ công trong toàn bộ module và feature.
- **Lỗi hoặc đề xuất sai của AI đã phát hiện:** Không phát hiện.
- **Minh chứng:** PR #72, branch `refactor/remove-unused-cod-cancel-ui`, commit `5c035e4`.

### 2026-12-14 — Dọn quick-win lint rules, bỏ state dư và xoá các hàm bọc API 1 dòng

- **Người thực hiện:** Bùi Hải Dương
- **Công cụ:** Antigravity
- **Mục đích và phạm vi:** Khắc phục toàn bộ các lỗi quick-win của bộ kiểm tra chất lượng mã nguồn, bỏ `try/catch` quanh mutation và state loading/error trùng lặp trong component/hook, đồng thời xoá nốt các hàm bọc API 1 dòng còn sót lại trong các phân hệ frontend.
- **Prompt chính:** Dọn các lỗi quick-win và dead state từ kết quả quét quy tắc, bỏ `try/catch` thừa quanh mutation trong component/hook, đồng thời xoá nốt các hàm bọc API 1 dòng ở tầng nghiệp vụ để gọi thẳng client sinh tự động rồi mở PR.
- **Đầu ra AI được sử dụng:** Làm phẳng interceptor và sửa lỗi optional chaining/link điều hướng trong kiểm thử; tách xử lý parse form và upload biên lai ra khỏi component; chuyển các thao tác mutation sang callback `onSuccess`/`onError` thay cho `try/catch` và state trùng; xoá tệp bọc API thanh toán checkout cùng các hàm bọc 1 dòng ở tài khoản ngân hàng shop, KYC và tranh chấp.
- **Phần tự làm hoặc đã chỉnh sửa:** Quyết định tách riêng PR này khỏi phần tái cấu trúc component lớn để giữ diff gọn, rà soát lại các hàm helper đa bước cần giữ lại và kiểm tra kết quả bộ kiểm thử.
- **Cách kiểm chứng:** Quét lại `slop-lint` giảm từ 177 xuống 140 issues (giảm từ 13 xuống 6 rules), `pnpm check` pass 100% (0 lỗi, 0 cảnh báo), `pnpm test` pass 48/48 files (244/244 tests).
- **Lỗi hoặc đề xuất sai của AI đã phát hiện:** Phát hiện và cập nhật lại chữ ký mock `mutate` tại 4 tệp kiểm thử bị lệch khi chuyển từ `mutateAsync` sang `mutate`.
- **Minh chứng:** PR #75, branch `refactor/fe-quick-wins-and-dead-state`, commit `804a897`.

### 2026-12-14 — Dọn test dư thừa, gom helper kiểm thử dùng chung và bổ sung property-based test

- **Người thực hiện:** Bùi Hải Dương
- **Công cụ:** Antigravity
- **Mục đích và phạm vi:** Loại bỏ các tệp kiểm thử chỉ kiểm tra hợp đồng URL sinh tự động từ Orval, chuẩn hoá phần khởi tạo QueryClient và mock mutation lặp lại trong bộ kiểm thử frontend, đồng thời bổ sung kiểm thử dựa trên bất biến bằng `fast-check` cho các hàm thuần.
- **Prompt chính:** Dọn các tệp kiểm thử trùng lặp và boilerplate dư thừa trong thư mục kiểm thử frontend, tách helper dùng chung cho QueryClient và mock mutation, đồng thời áp dụng `fast-check` cho các hàm tính toán thuần rồi mở PR.
- **Đầu ra AI được sử dụng:** Xoá 3 tệp test hợp đồng Orval dư thừa; tạo bộ helper kiểm thử dùng chung và chuẩn hoá lại 24 tệp kiểm thử; cài đặt `fast-check` và viết thêm kiểm thử bất biến cho tính tổng thanh toán và định dạng ngày tháng.
- **Phần tự làm hoặc đã chỉnh sửa:** Quyết định giữ lại kiểm thử membership có chứa logic nghiệp vụ thực tế, lựa chọn phạm vi áp dụng `fast-check` cho hàm thuần thay vì viết lại toàn bộ kiểm thử giao diện, và kiểm tra lại toàn bộ bộ test.
- **Cách kiểm chứng:** `pnpm check` pass 100% (0 lỗi, 0 cảnh báo), `pnpm test` pass 46/46 files (243/243 tests), đồng thời review diff qua `gemini-web`.
- **Lỗi hoặc đề xuất sai của AI đã phát hiện:** Phát hiện thiếu import `render` và `QueryClientProvider` ở 2 tệp kiểm thử khi dọn import hàng loạt; đã bổ sung lại và chạy pass toàn bộ bộ kiểm thử.
- **Minh chứng:** PR #76, branch `refactor/clean-test-slop`, commit `e1a9e10`.

### 2026-12-14 — Tách hook, tiện ích thuần và component con trên toàn bộ mã nguồn frontend

- **Người thực hiện:** Bùi Hải Dương
- **Công cụ:** Antigravity, Claude Code
- **Mục đích và phạm vi:** Tách toàn bộ logic gọi dữ liệu, trạng thái form và hàm xử lý thuần ra khỏi các component giao diện, chia nhỏ các tệp chứa nhiều component và các hàm có độ phức tạp cao để đưa toàn bộ mã nguồn frontend về 0 cảnh báo trên bộ kiểm tra kiến trúc `slop-lint`.
- **Prompt chính:** Chia nhỏ và refactor từng nhóm phân hệ trong mã nguồn frontend (ví, tài khoản, địa chỉ lấy hàng, gói hàng, cửa hàng, trang chủ, thanh toán, đơn hàng, quản trị, bảng điều khiển người bán và các module dùng chung) theo chuẩn component chỉ thuần hiển thị, hook quản lý state/query/mutation, util chỉ chứa logic thuần rồi kiểm thử toàn bộ và mở PR.
- **Đầu ra AI được sử dụng:** Tách các custom hook quản lý truy vấn, mutation và state biểu mẫu cho từng màn hình; tách các hàm tính toán/định dạng thuần ra tầng tiện ích và tách riêng từng hộp thoại/phần hiển thị thành mỗi component một tệp; tái sử dụng chung thành phần hiển thị hội thoại tranh chấp và xoá các kiểu xuất không dùng.
- **Phần tự làm hoặc đã chỉnh sửa:** Chốt ranh giới giữa hằng số giao diện (giữ ở component) với logic thuần (đưa sang tiện ích), chia batch song song trên worktree riêng, rà soát diff phát hiện và bổ sung xoá lỗi validation trước khi gửi cùng kiểm tra chống ghi đè trạng thái hộp thoại cũ khi xem biên lai.
- **Cách kiểm chứng:** `slop-lint` trên toàn bộ `src/` đạt 0 issues trên 406 tệp, `pnpm check` pass 100% (0 lỗi, 0 cảnh báo), `pnpm test` pass 46/46 files (243/243 tests), `pnpm build` build production thành công (39/39 trang tĩnh).
- **Lỗi hoặc đề xuất sai của AI đã phát hiện:** Phát hiện một số lỗi cú pháp JSX/TypeScript phát sinh khi chạy qua gateway ở phân hệ quản trị và một số lỗi kiểu dữ liệu nhỏ sau khi tách component; đã tự kiểm tra, sửa lại toàn bộ và chạy lại đủ 4 cổng kiểm tra.
- **Minh chứng:** Branch `refactor/clean-fe-slop-lint` (PR #77).

### 2026-12-14 — Sắp xếp lại cấu trúc thư mục phân hệ quản trị và người bán

- **Người thực hiện:** Bùi Hải Dương
- **Công cụ:** Antigravity, Claude Code
- **Mục đích và phạm vi:** Chuẩn hoá cấu trúc thư mục con theo 3 tầng (giao diện, hook và tiện ích) cho các màn hình quản trị và gom toàn bộ các phân hệ của người bán về một nhóm thư mục thống nhất mà không thay đổi hành vi nghiệp vụ.
- **Prompt chính:** Di chuyển và sắp xếp lại các tệp trong phân hệ quản trị và phân hệ người bán về cấu trúc thư mục đồng nhất theo từng mảng chức năng, cập nhật toàn bộ đường dẫn import tương ứng, giữ nguyên logic hiện có và kiểm chứng lại trước khi mở PR.
- **Đầu ra AI được sử dụng:** Di chuyển các tệp bằng `git mv` để chuẩn hoá cấu trúc thư mục cho các mảng đối soát COD, tranh chấp, người dùng và chi trả của quản trị; gom toàn bộ bảng điều khiển người bán, trình soạn tin đăng, đơn hàng, hoàn trả, tài chính, định danh KYC, cài đặt, đánh giá, địa chỉ lấy hàng, gói vận chuyển và mở cửa hàng về cùng nhóm thư mục người bán; cập nhật các đường dẫn import liên quan trong mã nguồn và kiểm thử.
- **Phần tự làm hoặc đã chỉnh sửa:** Chốt cấu trúc thư mục chuẩn giữa hai phân hệ, kiểm soát phạm vi chỉ di chuyển tệp và cập nhật import không đổi logic, chạy lại đủ 4 cổng kiểm tra chất lượng trước khi mở PR.
- **Cách kiểm chứng:** `slop-lint --preset nextjs` đạt 0 issues trên 464 tệp, `pnpm check` pass 100% (0 lỗi, 0 cảnh báo), `pnpm test` pass 46/46 files (243/243 tests), `pnpm build` pass 39/39 routes, `git diff --check` pass 0 lỗi.
- **Lỗi hoặc đề xuất sai của AI đã phát hiện:** Không phát hiện.
- **Minh chứng:** PR #78, branch `refactor/reorganize-fe-folders`, commit `8148640`.

### 2026-12-14 — Cài đặt nuqs và đồng bộ trạng thái bộ lọc, tab, phân trang trên URL

- **Người thực hiện:** Bùi Hải Dương
- **Công cụ:** Antigravity
- **Mục đích và phạm vi:** Tích hợp thư viện `nuqs` cho Next.js App Router và đồng bộ trạng thái bộ lọc, tìm kiếm, tab và phân trang của các màn hình danh mục sản phẩm, người mua, gian hàng, ví, người bán và quản trị lên URL để hỗ trợ chia sẻ liên kết, tải lại trang và điều hướng trình duyệt nhất quán.
- **Prompt chính:** Cài đặt `nuqs`, gắn adapter ở tầng layout gốc và bộ trợ giúp kiểm thử, chuyển trạng thái bộ lọc/tab/tìm kiếm/phân trang của các màn hình sang `useQueryState`/`useQueryStates` kèm parser trang/offset dùng chung và debounce cập nhật URL cho ô tìm kiếm rồi mở PR.
- **Đầu ra AI được sử dụng:** Cài `nuqs`, thêm provider adapter ở layout gốc và tích hợp `NuqsTestingAdapter` vào bộ tiện ích kiểm thử; tạo parser dùng chung cho trang (`>= 1`), offset (`>= 0`) và cấu hình debounce cập nhật URL; chuyển toàn bộ các hook danh sách, bộ lọc và tab ở các phân hệ danh mục, người mua, gian hàng, ví, người bán và quản trị sang `useQueryStates`/`useQueryState` kèm ranh giới `<Suspense>` phù hợp.
- **Phần tự làm hoặc đã chỉnh sửa:** Đối chiếu kiến trúc `nuqs` với dự án tham chiếu, yêu cầu tách parser dùng chung, gom các hook nhiều tham số về `useQueryStates` để reset trang/offset nguyên tử trong một lần cập nhật, tách helper debounce dùng chung và nghiệm thu kiểm tra.
- **Cách kiểm chứng:** `pnpm check` pass 100% (0 lỗi, 0 cảnh báo); bộ kiểm thử ban đầu pass 46/46 files (243/243 tests) và `pnpm build` pass 39/39 routes; sau bước tinh gọn bổ sung đã chạy `tsc --noEmit` 0 lỗi và kiểm thử mục tiêu (59 + 16 tests) pass 100%, đầy đủ CI chạy tiếp trên GitHub Actions.
- **Lỗi hoặc đề xuất sai của AI đã phát hiện:** Phát hiện ban đầu còn tách rời nhiều `useQueryState` ở một số hook nhiều tham số và lặp cấu hình `debounce(300)` ở 5 nơi; đã yêu cầu gom về `useQueryStates` và tách helper dùng chung trước khi mở PR.
- **Minh chứng:** PR #80, branch `buihaiduongdev/nuqs-url-state`, commits `ca3bb13`, `aac89d2`, `8134662`.

### 2026-12-14 — Chuẩn hoá các form nhiều trường sang React Hook Form và Zod

- **Người thực hiện:** Bùi Hải Dương
- **Công cụ:** Antigravity
- **Mục đích và phạm vi:** Chuyển toàn bộ 21 biểu mẫu nhiều trường đang quản lý trạng thái thủ công ở các phân hệ quản trị, người bán, người mua và module dùng chung sang chuẩn `react-hook-form` kết hợp `zodResolver` đặt trong custom hook, giữ component giao diện thuần hiển thị.
- **Prompt chính:** Rà soát và chuyển các form nhiều trường còn đang dùng `useState` hoặc `FormData` thủ công trên frontend sang `react-hook-form` cùng `zodResolver` trong tầng hook, giữ nguyên hành vi nghiệp vụ và cập nhật kiểm thử liên quan rồi mở PR.
- **Đầu ra AI được sử dụng:** Chuyển đổi 8 form quản trị (đối soát COD, ghi nhận/đánh dấu lỗi chi trả, quyết định tranh chấp, nhãn hoàn hàng, danh mục, tài khoản người dùng, duyệt KYC), 8 form người bán (gói vận chuyển, soạn tin đăng, mở cửa hàng, KYC, cài đặt shop, vai trò, mời thành viên, rút tiền) và 5 form người mua/module dùng chung (tài khoản ngân hàng shop, báo cáo vi phạm, đánh giá shop, kháng cáo, báo lỗi đơn hàng) sang `useForm` + `zodResolver` trong hook tương ứng.
- **Phần tự làm hoặc đã chỉnh sửa:** Khảo sát phạm vi form nhiều trường cần chuẩn hoá, tách ranh giới không xung đột với nhánh đồng bộ URL state, rà soát quy ước tách lớp component/hook và nghiệm thu kết quả kiểm thử.
- **Cách kiểm chứng:** `slop-lint --preset nextjs` đạt 0 issues trên 469 tệp, `pnpm check` pass 100% (0 lỗi, 0 cảnh báo), `pnpm test` pass 46/46 files (243/243 tests), `pnpm build` pass 39/39 routes, `git diff --check` pass 0 lỗi.
- **Lỗi hoặc đề xuất sai của AI đã phát hiện:** Không phát hiện.
- **Minh chứng:** PR #79, branch `buihaiduongdev/rhf-forms`, commit `8f49380`.

### 2026-12-14 — Tổ chức lại thư mục kiểm thử thành 3 tầng và bổ sung property-based tests

- **Người thực hiện:** Bùi Hải Dương
- **Công cụ:** Antigravity
- **Mục đích và phạm vi:** Sắp xếp lại toàn bộ bộ kiểm thử frontend thành 3 tầng rõ ràng (tiện ích dùng chung, unit test chạy thuần Node và integration test chạy jsdom theo phân hệ), gộp gọn các tệp kiểm thử trùng lặp, bổ sung property-based test bằng `fast-check` cho 8 nhóm hàm thuần mới tách và dọn nốt 2 export không còn sử dụng.
- **Prompt chính:** Tổ chức lại thư mục kiểm thử frontend thành 3 tầng theo nhóm helper, unit chạy môi trường Node nhẹ và integration theo phân hệ buyer/seller/admin/shared, gộp gọn các tệp test giao diện trùng lặp, bổ sung kiểm thử thuộc tính với `fast-check` cho các hàm tiện ích thuần mới tách, đồng thời bỏ 2 export thừa trên nhánh chính rồi mở PR.
- **Đầu ra AI được sử dụng:** Di chuyển toàn bộ tệp kiểm thử bằng `git mv` vào 3 tầng và cấu hình tách 2 project `unit` (`node`) và `integration` (`jsdom`) trong cấu hình Vitest; gộp gọn nhóm test chi tiết sản phẩm (3 tệp thành 1) và đơn hàng người bán (2 tệp thành 1) mà không mất assertion; tách hàm định dạng ngày giao dự kiến khỏi component để unit test chạy thuần Node; chuyển test slug sang gọi hàm thật; bổ sung property-based tests cho 8 nhóm hàm thuần (phân trang URL, truy vấn danh mục, kiểm tra form biên lai COD, gói vận chuyển, sổ ví/xu, rút tiền shop, tính trang và tạo slug); bỏ 2 export không dùng ở nhóm cấu hình tham số tìm kiếm quản trị.
- **Phần tự làm hoặc đã chỉnh sửa:** Khảo sát phân loại toàn bộ 46 tệp kiểm thử và top 8 hàm thuần cần viết `fast-check`, chốt cấu hình tách môi trường `node`/`jsdom` để giảm tải CPU khi chạy kiểm thử, chạy quét lại `slop-lint` và nghiệm thu trước khi mở PR.
- **Cách kiểm chứng:** `slop-lint --preset nextjs` đạt 0 issues trên 474 tệp, `pnpm check` pass 100% (0 lỗi, 0 cảnh báo), `vitest --project unit` pass 34/34 tests, các tệp integration gộp/sửa pass 18/18 tests, toàn bộ bộ kiểm thử tiếp tục chạy đầy đủ trên GitHub CI.
- **Lỗi hoặc đề xuất sai của AI đã phát hiện:** Không phát hiện.
- **Minh chứng:** PR #81, branch `refactor/reorganize-tests-and-pbt`, commit `e3813c8`.

### 2026-12-14 — Sửa lỗi báo cáo vi phạm, đồng bộ đánh giá cửa hàng và hiển thị logo shop trong hội thoại

- **Người thực hiện:** Bùi Hải Dương
- **Công cụ:** Antigravity
- **Mục đích và phạm vi:** Khắc phục lỗi CORS khi gửi báo cáo vi phạm cửa hàng/sản phẩm, tái sử dụng thẻ đánh giá dùng chung cho trang gian hàng công khai, hiển thị avatar cửa hàng trong hội thoại tin nhắn và dọn bỏ các dòng mô tả thừa trên giao diện.
- **Prompt chính:** Sửa 5 điểm phản hồi giao diện và lỗi ở trang yêu thích, trang tin nhắn và trang gian hàng công khai: bỏ subtitle thừa ở trang yêu thích và hộp thoại báo cáo, gỡ header gây lỗi CORS khi gửi báo cáo vi phạm, đồng bộ thẻ đánh giá trên trang cửa hàng với drawer chi tiết sản phẩm, đồng thời sinh lại client API qua Orval và hiển thị logo cửa hàng trong hội thoại rồi mở PR.
- **Đầu ra AI được sử dụng:** Gỡ header `Idempotency-Key` không nằm trong whitelist CORS và state thừa khỏi luồng gửi báo cáo vi phạm; chuyển phần đánh giá trên trang gian hàng sang dùng chung thành phần thẻ đánh giá có đủ tên người mua, ngày và phản hồi shop; sinh lại client API từ OpenAPI qua Orval và gắn avatar cửa hàng vào danh sách cùng tiêu đề hội thoại phía người mua; bỏ 2 dòng mô tả thừa ở trang yêu thích và hộp thoại báo cáo, đồng thời cập nhật kiểm thử liên quan.
- **Phần tự làm hoặc đã chỉnh sửa:** Kiểm tra trực tiếp từng màn hình trên trình duyệt, phát hiện lỗi gửi báo cáo không hiện log ở backend, yêu cầu sinh lại client API bằng Orval thay vì sửa tay và nghiệm thu trước khi mở PR.
- **Cách kiểm chứng:** `pnpm check` pass 100% (TypeScript và ESLint, 0 lỗi, 0 cảnh báo), 5 tệp kiểm thử liên quan pass 22/22 tests; toàn bộ bộ kiểm thử tiếp tục chạy trên GitHub CI.
- **Lỗi hoặc đề xuất sai của AI đã phát hiện:** Lần đầu worker sửa tay trường `shopLogoUrl` trong tệp model generated thay vì chạy Orval; đã tải OpenAPI mới nhất từ backend và chạy lại `pnpm api:generate` cho chuẩn đồng bộ.
- **Minh chứng:** PR #82, branch `fix/ui-feedback-and-report-cors`, commit `90dcc64`.

### 2026-12-14 — Ảnh, video, hạng đánh giá và dấu KYC

- **Người thực hiện** Bùi Thành Tâm.
- **Công cụ** Codex, Chrome DevTools MCP và GitHub plugin.
- **Phạm vi** Đơn buyer, hộp thoại đánh giá và trang shop.
- **Prompt chính** Dùng API điều kiện đánh giá. Thêm ảnh/video và hiển thị sao ngay khi shop có đánh giá.
- **Đầu ra AI được sử dụng** Cập nhật nút Rate shop, thành phần hiển thị ảnh/video và biểu tượng hạng, dấu xác minh.
- **Phần sinh viên kiểm tra hoặc điều chỉnh** Tâm yêu cầu bỏ thông báo chưa đủ đánh giá khi đã có sao và dùng biểu tượng riêng cho hạng.
- **Kiểm chứng** CI FE #83 đạt. 264 test frontend đạt ở lượt kiểm tra local. Chrome DevTools kiểm tra chọn tệp và phần hiển thị. Chưa thử tải tệp lên kho thật trong lượt này.
- **Minh chứng** [FE #83](https://github.com/buihaiduongdev/rewear-fe/pull/83) · [`364dec6`](https://github.com/buihaiduongdev/rewear-fe/commit/364dec6).

### 2026-12-15 — Thêm nút thêm nhanh vào giỏ hàng khi rê chuột trên thẻ sản phẩm

- **Người thực hiện:** Bùi Hải Dương
- **Công cụ:** Antigravity
- **Mục đích và phạm vi:** Bổ sung nút `+ Add to cart` xuất hiện khi rê chuột vào ảnh sản phẩm trên desktop giúp người mua lướt chọn nhanh nhiều món đồ mà không cần mở từng trang chi tiết, dùng chung cache giỏ hàng và tái sử dụng logic thêm vào giỏ giữa thẻ sản phẩm và trang chi tiết.
- **Prompt chính:** Thêm nút `+ Add to cart` gọn gàng hiện ở chân ảnh khi hover trên thẻ sản phẩm (không làm mờ ảnh, giữ nguyên luồng `Buy now` ở trang chi tiết), kiểm tra trạng thái đã có trong giỏ hàng từ cache dùng chung, ẩn nút với món không khả dụng hoặc của shop mình, bổ sung kiểm thử và mở PR.
- **Đầu ra AI được sử dụng:** Bổ sung nút thêm nhanh vào giỏ trên thẻ sản phẩm khi hover ở desktop kèm chặn lan truyền sự kiện điều hướng; tách hook thao tác thêm vào giỏ dùng chung để tránh lặp mã giữa thẻ sản phẩm và trang chi tiết sản phẩm đồng thời giữ ranh giới tầng `shared`; bổ sung các ca kiểm thử cho trạng thái thêm vào giỏ, chuyển hướng đăng nhập, trạng thái đã nằm trong giỏ và ẩn nút với sản phẩm không khả dụng hoặc của chính cửa hàng.
- **Phần tự làm hoặc đã chỉnh sửa:** Chốt trải nghiệm chỉ hiển thị 1 nút `+ Add to cart` không làm mờ ảnh, phát hiện và xử lý lỗi ranh giới tầng `shared` cùng trùng lặp mã qua `slop-lint` trước khi mở PR.
- **Cách kiểm chứng:** `slop-lint --preset nextjs` đạt 0 issues trên 478 tệp, `pnpm check` pass 100% (0 lỗi, 0 cảnh báo), kiểm thử thẻ sản phẩm và chi tiết sản phẩm pass 14/14 tests; toàn bộ bộ kiểm thử tiếp tục chạy trên GitHub CI.
- **Lỗi hoặc đề xuất sai của AI đã phát hiện:** Quét `slop-lint` phát hiện ban đầu hook mới trong `shared` import ngược từ `modules/` và lặp 34 dòng logic thêm vào giỏ với trang chi tiết; đã gộp thành hook dùng chung trong `shared` gọi thẳng client sinh tự động để đạt 0 issues.
- **Minh chứng:** PR #84, branch `feat/product-card-hover-add-to-cart`, commit `b380acd`.

### 2026-12-15 — Đồng bộ font chữ toàn ứng dụng về font global sans

- **Người thực hiện:** Bùi Hải Dương
- **Công cụ:** Antigravity
- **Mục đích và phạm vi:** Loại bỏ các class `font-mono` bị gắn rải rác trên giao diện thanh toán, đơn hàng, ví, cửa hàng và trang quản trị để đồng bộ toàn bộ kiểu chữ hiển thị theo font mặc định của ứng dụng (`DM Sans`).
- **Prompt chính:** Quét toàn bộ mã nguồn giao diện bằng công cụ phân tích AST để không bỏ sót tệp nào, gỡ bỏ các class `font-mono` lệch font global, đồng bộ lại kiểu chữ toàn trang và tách thành một Pull Request riêng.
- **Đầu ra AI được sử dụng:** Chạy biến đổi AST bằng `jscodeshift` trên toàn bộ các phân hệ giao diện và thông báo dùng chung để gỡ `font-mono` đồng loạt trên 62 tệp mà không làm ảnh hưởng các thuộc tính căn số `tabular-nums`, sau đó chuẩn hóa định dạng mã nguồn.
- **Phần tự làm hoặc đã chỉnh sửa:** Phát hiện sự lệch font ở phần tóm tắt thanh toán và chỉ đạo dùng công cụ quét AST thay vì sửa tay từng tệp để đảm bảo đồng bộ triệt để và tách riêng PR cho gọn khi review.
- **Cách kiểm chứng:** `tsc --noEmit` (0 lỗi), kiểm thử tích hợp giỏ hàng và thanh toán pass 19/19 tests, `git diff --check` pass 0 lỗi.
- **Lỗi hoặc đề xuất sai của AI đã phát hiện:** Không phát hiện.
- **Minh chứng:** PR #85, branch `refactor/sync-global-font`, commit `b1abbad`.

### 2026-12-15 — Đồng bộ thành phần phân trang dùng chung trên các trang danh sách

- **PR:** #86 (branch `refactor/sync-pagination`, commit `269c980`)
- **Mục tiêu:** Đưa thành phần phân trang dùng chung về một nơi duy nhất và thay thế toàn bộ các cụm phân trang viết tay rải rác ở trang mua sắm, gian hàng, người bán và quản trị viên.
- **AI đã hỗ trợ:** Thiết kế component phân trang dùng chung hỗ trợ cả chế độ có tổng số trang (`totalPages` + dấu `...`) lẫn chế độ `hasNext` và tùy chọn chọn số dòng mỗi trang; thay thế 10 vị trí phân trang rời rạc; kiểm tra TypeScript (`tsc --noEmit`) và chạy test mục tiêu.
- **Sinh viên đã rà soát & đối chiếu:** Xác nhận giữ nguyên logic điều hướng phân trang dạng stack cursor ở màn hình đối soát COD để không làm sai luồng trang; kiểm tra diff và test đạt trước khi mở PR.

### 2026-12-16 — Tinh chỉnh trải nghiệm luồng thanh toán, đơn hàng, tài khoản, cửa hàng và không gian người bán

- **PR:** #87 (branch `feat/ux-checkout-orders-shop-seller-ui`, commit `6752a4c`)
- **Mục tiêu:** Cải thiện trải nghiệm người dùng theo phản hồi thiết kế thực tế trên các luồng Checkout, Orders, Account, Shop Storefront, Product Detail và Seller Workspace, đồng thời thay thế toàn bộ native select bằng custom dropdown đồng bộ giao diện.
- **AI đã hỗ trợ:** Tái cấu trúc tóm tắt thanh toán, đồng bộ item card giữa giỏ hàng và thanh toán, nhóm bộ lọc đơn hàng Before/After delivery, chuyển trang tài khoản sang chỉnh sửa inline, gom đánh giá cửa hàng vào drawer bên trái kèm tab About và dấu tích xác thực xanh lá, chia tab cho form tạo sản phẩm và xây dựng component Select dùng chung theo theme sáng.
- **Sinh viên đã rà soát & đối chiếu:** Kiểm tra trực tiếp từng màn hình trên trình duyệt để bỏ các subtitle thừa, cân chỉnh ngữ nghĩa icon và xác nhận toàn bộ kiểm thử lint/type/integration đạt 100%.

### 2026-12-17 — Tinh gọn không gian người bán, gỡ trang gói vận chuyển thừa và đồng bộ API xu mới

- **Người thực hiện:** Bùi Hải Dương
- **Công cụ:** Antigravity
- **Mục đích và phạm vi:** Đồng bộ client API và màn hình ví/xu với cấu trúc sổ cái xu mới từ backend, tinh gọn các màn hình tài chính, cài đặt, KYC, đánh giá, khiếu nại và soạn tin đăng, đồng bộ xem ảnh riêng tư dạng lightbox và gỡ bỏ màn hình gói vận chuyển rời không còn dùng.
- **Prompt chính:** Gỡ trang quản lý gói vận chuyển rời ở khu vực người bán, gom tab gọn cho phần tài chính và cài đặt cửa hàng, chuẩn hoá phần tải tệp/chứng từ, định danh KYC, hộp xem ảnh riêng tư và ngăn kéo đánh giá shop; đồng bộ lại client API qua Orval cho cấu trúc lịch sử xu mới và route tải bằng chứng báo cáo, chạy kiểm thử và mở PR.
- **Đầu ra AI được sử dụng:** Gỡ màn hình và kiểm thử E2E của gói vận chuyển rời; tách thành phần tab gạch chân dùng chung, khối gửi hồ sơ KYC, hộp xem ảnh riêng tư dùng chung cho KYC/khiếu nại/hoàn hàng và ngăn kéo đánh giá thống nhất; đồng bộ lại client API qua Orval cho lịch sử xu mới và route tải chứng từ báo cáo; cập nhật màn hình ví/xu và các bộ kiểm thử liên quan.
- **Phần tự làm hoặc đã chỉnh sửa:** Rà soát diff trên toàn nhánh, yêu cầu xử lý dứt điểm các cảnh báo chất lượng mã nguồn, thống nhất trải nghiệm xem ảnh riêng tư và đánh giá giữa các màn hình rồi nghiệm thu kết quả kiểm thử.
- **Cách kiểm chứng:** `pnpm check` pass 100% (TypeScript và ESLint, 0 lỗi); `pnpm test` pass 45/45 test files (270/270 tests).
- **Lỗi hoặc đề xuất sai của AI đã phát hiện:** Phát hiện còn sót tệp cũ không dùng, 21 dòng lặp thanh tab giữa hai màn hình và cảnh báo độ phức tạp ở khung KYC; đã tách thành phần dùng chung và xoá tệp thừa trước khi mở PR.
- **Minh chứng:** PR #91, branch `feat/seller-ux-cleanup-and-coin-sync`, commit `e7ab34c`.

### 2026-12-18 — Đồng bộ API bằng chứng khiếu nại theo mediaIds và bỏ cơ chế gắn nhãn giả

- **Người thực hiện:** Bùi Hải Dương
- **Công cụ:** Antigravity
- **Mục đích và phạm vi:** Đồng bộ client API và toàn bộ luồng tải lên/xem bằng chứng khiếu nại ở người mua, người bán và quản trị viên sau khi backend bỏ bảng trung gian `dispute_evidence` và cơ chế nhãn `tags` (PR #134).
- **Prompt chính:** Chạy lại Orval sinh client API từ OpenAPI mới của backend, gỡ bỏ `DisputeEvidenceTag`, `requiredEvidenceTags`, `attachDisputeEvidence` và các trường `tags`, chuyển luồng tạo khiếu nại/nhắn tin/kháng cáo sang tải tệp riêng tư trực tiếp và gửi `mediaIds`, cập nhật tải ảnh bằng chứng theo cặp `(orderId, mediaId)` rồi kiểm thử và mở PR.
- **Đầu ra AI được sử dụng:** Sinh lại client API/React Query/Zod qua Orval; xóa logic gắn nhãn và gọi endpoint gắn bằng chứng trung gian; cập nhật các hook và thành phần hiển thị bằng chứng khiếu nại ở cả 3 vai trò (người mua, người bán, quản trị viên) sang dùng `mediaIds` và `(orderId, mediaId)`; cập nhật kiểm thử tích hợp đơn hàng và khiếu nại.
- **Phần tự làm hoặc đã chỉnh sửa:** Đối chiếu thực tế giao diện xác nhận `tags` chỉ là kiểm tra hình thức, yêu cầu đồng bộ bằng Orval không sửa tay thư mục `src/shared/api/` và nghiệm thu toàn bộ bộ kiểm thử.
- **Cách kiểm chứng:** `pnpm check` pass 100% (TypeScript và ESLint, 0 lỗi); `pnpm test` pass 45/45 test files (270/270 tests).
- **Lỗi hoặc đề xuất sai của AI đã phát hiện:** Không phát hiện.
- **Minh chứng:** PR #92, branch `refactor/drop-dispute-evidence`, commit `8312ef6`.

### 2026-12-18 — Sửa chế độ validate sớm trên các form khiếu nại và tự điều hướng Admin/Seller sau đăng nhập

- **Người thực hiện:** Bùi Hải Dương
- **Công cụ:** Antigravity
- **Mục đích và phạm vi:** Sửa lỗi các form khiếu nại chỉ báo lỗi khi bấm gửi và cải thiện trải nghiệm đăng nhập bằng cách tự chuyển Admin sang `/admin`, Seller sang `/selling` khi đăng nhập bình thường.
- **Prompt chính:** Chuyển chế độ kiểm tra biểu mẫu của 4 form khiếu nại (tạo khiếu nại, kháng cáo, ra quyết định, tạo nhãn hoàn hàng) sang `onTouched`, rút gọn câu hướng dẫn bằng chứng không còn nhắc nhãn cũ, và bổ sung điều hướng tự động sau khi đăng nhập cho quản trị viên và người bán khi không có đường dẫn quay lại cụ thể.
- **Đầu ra AI được sử dụng:** Đặt `mode: 'onTouched'` cho 4 hook `useForm` của phân hệ khiếu nại, rút gọn câu hướng dẫn đính kèm bằng chứng và bổ sung hàm xác định trang đích sau đăng nhập trong `use-login.ts` (kiểm tra quyền `ADMIN` hoặc thành viên shop qua `/api/shops/me`).
- **Phần tự làm hoặc đã chỉnh sửa:** Phát hiện trực tiếp khi kiểm thử giao diện rằng form khiếu nại chưa hiện lỗi sớm và đề xuất tự chuyển thẳng vào không gian làm việc cho Admin/Seller; kiểm tra lại toàn bộ kiểm thử trước khi mở PR.
- **Cách kiểm chứng:** `pnpm check` pass 100% (TypeScript và ESLint, 0 lỗi); `pnpm test` pass 45/45 test files (270/270 tests).
- **Lỗi hoặc đề xuất sai của AI đã phát hiện:** Không phát hiện.
- **Minh chứng:** PR #93, branch `fix/dispute-form-validation-mode`, commit `e47fead`.

### 2026-12-20 — Thống nhất giao diện Admin/Seller, bổ sung trang vận hành Admin, biểu đồ doanh thu và tối ưu UX E2E

- **Người thực hiện:** Bùi Hải Dương
- **Công cụ:** Antigravity
- **Mục đích và phạm vi:** Chuẩn hóa giao diện quản trị theo chuẩn Seller (shell, bảng, tab, badge, nút bấm góc vuông), hoàn thiện các màn hình vận hành còn thiếu (đơn hàng toàn sàn, báo cáo vi phạm, biểu đồ doanh thu Admin & Seller) và khắc phục các lỗi UX phát hiện trong quá trình kiểm thử E2E.
- **Prompt chính:** Thống nhất bố cục, bảng dữ liệu và hệ nút vuông chuẩn Rewear cho khu vực Admin và Seller; tái sử dụng thành phần đơn hàng dùng chung cho màn hình tra cứu đơn toàn sàn; bổ sung trang duyệt báo cáo vi phạm và trang biểu đồ doanh thu 7/14/30 ngày cho Admin và Seller; đồng bộ API qua Orval cho các endpoint mới (giả lập book GHN, danh mục Admin, chi tiết phí sàn, ảnh kiểm duyệt sản phẩm); bổ sung nút sao chép mã đơn/vận đơn, nút tự điền đối soát COD và khắc phục các lỗi luồng giỏ hàng, thanh toán và xác nhận nhận hàng.
- **Đầu ra AI được sử dụng:** Tạo bảng dùng chung `WorkspaceTableShell`, `WorkspaceOrdersView`, `RevenueAnalyticsView`, `CopyButton` và chuẩn hóa `button.tsx`/`dialog.tsx` góc vuông; xây dựng các trang `/admin/orders`, `/admin/reports`, `/admin/analytics`, `/selling?tab=analytics` và nâng cấp modal duyệt sản phẩm sang 2 cột đầy đủ ảnh; bổ sung tìm kiếm/sao chép/auto-fill ở đối soát COD, nút giả lập book đơn trên `/demo/shipper`, hiển thị phí sàn trên đơn hàng và bảng `Order funds`; đồng bộ client API qua Orval và sửa các lỗi giỏ hàng, địa chỉ trống, màn hình kết quả thanh toán.
- **Phần tự làm hoặc đã chỉnh sửa:** Trực tiếp kiểm thử E2E từng màn hình trên trình duyệt để phát hiện lỗi UX, độ trễ thông tin và sự không đồng nhất giữa các vai trò; yêu cầu tách thành phần đơn hàng dùng chung thay vì viết lại riêng, giữ thiết kế góc vuông thương hiệu và nghiệm thu toàn bộ kiểm thử.
- **Cách kiểm chứng:** `pnpm check` pass 100% (TypeScript và ESLint, 0 lỗi); `pnpm test` pass 45/45 test files (269/269 tests).
- **Lỗi hoặc đề xuất sai của AI đã phát hiện:** Ban đầu AI viết lại trang đơn hàng Admin riêng và áp class bo tròn `rounded-lg`/`rounded-md` từ shadcn khiến giao diện lệch chuẩn Rewear; đã yêu cầu tách thành phần dùng chung và chuẩn hóa toàn bộ sang góc vuông `rounded-none`.
- **Minh chứng:** PR #95, branch `refactor/unify-admin-with-seller-ui`.

### 2026-12-20 — Dọn tài liệu nháp cũ và gỡ tệp snapshot thiết kế khỏi Git

- **Người thực hiện:** Bùi Hải Dương
- **Công cụ:** Antigravity
- **Mục đích và phạm vi:** Lưu trữ cục bộ các ghi chú kiểm thử cũ trong thư mục tài liệu và gỡ các tệp snapshot thiết kế đã được cấu hình ignore khỏi lịch sử theo dõi Git.
- **Prompt chính:** Chuyển các tài liệu kiểm thử và backlog cũ sang lưu trữ cục bộ, đồng thời gỡ thư mục snapshot thiết kế khỏi Git tracking.
- **Đầu ra AI được sử dụng:** Gỡ các tệp ghi chú cũ khỏi `docs/` và gỡ các tệp snapshot cũ khỏi index Git.
- **Phần tự làm hoặc đã chỉnh sửa:** Đối chiếu danh sách tệp cần lưu trữ cục bộ trước khi gỡ khỏi repository.
- **Cách kiểm chứng:** Đã chạy kiểm tra tĩnh `pnpm check` và kiểm tra trạng thái cây thư mục sạch.
- **Lỗi hoặc đề xuất sai của AI đã phát hiện:** Không phát hiện.
- **Minh chứng:** PR #96, branch `docs/cleanup-stale-notes`.


### 2026-12-22 — Bổ sung cảnh báo rủi ro Users/Shops, nút khóa cửa hàng và thu gọn hộp thoại phân xử Admin

- **Người thực hiện:** Bùi Hải Dương
- **Công cụ:** Antigravity
- **Mục đích và phạm vi:** Hỗ trợ quản trị viên phát hiện nhanh tài khoản người mua có nhiều đơn COD hoàn và cửa hàng có nhiều khiếu nại ngay trên trang quản lý Users & Shops, bổ sung thao tác khóa/mở cửa hàng trực tiếp và rút gọn thao tác ra phán quyết khiếu nại phía Admin.
- **Prompt chính:** Hiển thị số đơn hoàn COD và số khiếu nại trên bảng Users & Shops của Admin, bổ sung nút tạm khóa/mở lại cửa hàng trong ngăn kéo chi tiết cửa hàng và thu gọn hộp thoại ghi nhận phán quyết khiếu nại thành ba thẻ chọn nhanh tự điền trách nhiệm và lý do mặc định.
- **Đầu ra AI được sử dụng:** Cập nhật `AdminUsersTable`, `AdminShopsTable`, `AdminUsersShopsPage`, `use-admin-users-shops`, `DisputeDecisionDialog`, `use-dispute-decision-dialog` và cập nhật bộ kiểm thử tích hợp `admin-workspace-and-disputes.test.tsx`.
- **Phần tự làm hoặc đã chỉnh sửa:** Trực tiếp kiểm thử hiển thị trên `/admin/users` và `/admin/disputes`, xác nhận bố cục và nghiệm thu kết quả kiểm thử tự động trước khi mở PR.
- **Cách kiểm chứng:** `pnpm check` đạt 0 lỗi (TypeScript và ESLint); `pnpm test` pass 45/45 suites (266/266 tests).
- **Lỗi hoặc đề xuất sai của AI đã phát hiện:** Không phát hiện.
- **Minh chứng:** PR #100 (FE), PR #146 (BE), branch `feat/admin-risk-and-ruling-ui`.


### 2026-12-24 — Hoàn thiện RBAC Seller, giỏ hàng guest tự đồng bộ, trang thông báo SSE real-time, tag đơn hàng/sản phẩm trong chat và âm thanh UI

- **Người thực hiện:** Bùi Hải Dương
- **Công cụ:** Antigravity
- **Mục đích và phạm vi:** Cải thiện trải nghiệm thực tế trên các luồng Seller, giỏ hàng cho khách vãng lai, quản lý đơn hàng, thông báo real-time, nhắn tin Buyer–Shop và phản hồi âm thanh tương tác trên toàn giao diện.
- **Prompt chính:** Chặn truy cập tab không có quyền cho nhân viên cửa hàng thay vì báo lỗi chung; cho phép khách vãng lai thêm và xem giỏ hàng bằng `localStorage` rồi tự động gộp vào giỏ DB khi đăng nhập kèm toast thông báo; cải thiện trang đơn hàng (lọc theo nhóm Before/After delivery, hiển thị logo cửa hàng, quay lại giữ nguyên filter); bổ sung trang `/notifications`, bỏ cắt dòng text ở chuông thông báo và nối SSE real-time; tự gắn chip đơn hàng/sản phẩm vào tin nhắn chat và mở sẵn ngăn kéo đơn hàng phía người bán; thêm bộ âm thanh UI gọn nhẹ bằng `zzfx` kèm nút bật/tắt tiếng; hiển thị tên người dùng trên header và gọn lại header trang đăng nhập.
- **Đầu ra AI được sử dụng:** Cập nhật các module `seller`, `cart`, `orders`, `notifications`, `chat`, `wishlist`, `home`, `access-account`, `query-provider`, `NotificationBell`, `MarketplaceHeader`, `OrderStatusFilter`, `CopyButton`, thêm `guest-cart.store.ts`, `sound.util.ts` và cập nhật các bài kiểm thử tích hợp tương ứng.
- **Phần tự làm hoặc đã chỉnh sửa:** Trực tiếp kiểm thử các luồng trên trình duyệt local (guest cart, đăng nhập gộp giỏ, lọc đơn hàng, chat hai phía Buyer–Shop, chuông real-time và âm thanh), gửi phản hồi chỉnh sửa UI và duyệt toàn bộ thay đổi trước khi mở PR.
- **Cách kiểm chứng:** `pnpm check` đạt 0 lỗi (TypeScript và ESLint); `pnpm test` pass 45/45 suites (266/266 tests).
- **Lỗi hoặc đề xuất sai của AI đã phát hiện:** Phát hiện và sửa lỗi `GuestCartSync` xóa `localStorage` trước khi `window.location.assign` hoàn tất; phát hiện `proxy-policy.ts` chặn khách vào `/cart`; phát hiện `zzfx` khởi tạo `AudioContext` ở mức module gây lỗi SSR/Vitest và chuyển sang dynamic lazy import.
- **Minh chứng:** PR #102, branch `feat/rbac-permission-denied-ui`.


### 2026-12-27 — Cấu hình và xuất báo cáo độ phủ kiểm thử Frontend (Vitest V8 Coverage)

- **Người thực hiện:** Bùi Hải Dương
- **Công cụ:** Antigravity
- **Mục đích và phạm vi:** Bổ sung báo cáo độ phủ mã nguồn phía Frontend theo góp ý trong phiếu nhận xét để hoàn thiện hồ sơ kiểm thử `TC2.5`.
- **Prompt chính:** Cài `@vitest/coverage-v8` khớp phiên bản Vitest hiện tại, cấu hình loại trừ các tệp tự sinh của Orval và `.d.ts`, chạy kiểm thử xuất báo cáo độ phủ và lưu bản tóm tắt vào `docs/submission_docs/quality_reports/` phía backend.
- **Đầu ra AI được sử dụng:** Cài `@vitest/coverage-v8@5.0.5` và cập nhật cấu hình `coverage` trong `vitest.config.mts`.
- **Phần tự làm hoặc đã chỉnh sửa:** Đối chiếu kết quả độ phủ thực tế và ghi chú rõ trong Phụ lục F báo cáo rằng ngưỡng `KPI-04` (≥ 70%) chủ yếu xem xét ở backend.
- **Cách kiểm chứng:** `pnpm check` đạt 0 lỗi (TypeScript, ESLint); `pnpm vitest run --coverage` pass 45/45 suites (266/266 tests), đạt `59.93%` Lines (`59.10%` Statements, `53.92%` Branches, `48.99%` Functions).
- **Lỗi hoặc đề xuất sai của AI đã phát hiện:** Không phát hiện.
- **Minh chứng:** PR #103, branch `feat/vitest-coverage-report`.


### 2026-12-29 — Hoàn thiện kiểm soát RBAC và tinh chỉnh UX trên không gian làm việc Seller

- **Người thực hiện:** Bùi Hải Dương
- **Công cụ:** Antigravity
- **Mục đích và phạm vi:** Đồng bộ hóa kiểm soát quyền truy cập RBAC trên toàn bộ luồng `/selling`, `/selling/new`, `/selling/pickup`, khắc phục các trạng thái kẹt loading/403 giả cho tài khoản nhân viên, chuẩn hóa nhãn/nhóm quyền và tinh chỉnh các chi tiết UX khi kiểm thử thực tế.
- **Prompt chính:** Rà soát và sửa các lỗi RBAC cùng trải nghiệm người dùng trên Seller workspace gồm màn Overview, ẩn mục/tab chỉ dành cho chủ cửa hàng, nhóm và gắn icon cho danh sách quyền, hiển thị role và email trên thanh bên, validate form địa chỉ lấy hàng bằng `react-hook-form` + `zodResolver`, sửa chặn nhầm nhân viên ở `/selling/new`, ẩn nút thao tác đơn/trả lời đánh giá/AI gợi ý mô tả khi thiếu quyền, sửa bố cục và hiệu ứng xoay nút làm mới đơn hàng, chuyển nút hủy gửi duyệt xuống thanh thao tác dưới và đổi các thông báo trạng thái thành tooltip hiện ngay khi di chuột.
- **Đầu ra AI được sử dụng:** Cập nhật các thành phần và hook trong `src/app/selling/new/`, `src/features/seller/` (`workspace`, `settings`, `pickup`, `orders`, `reviews`, `listing-editor`), `src/modules/orders/components/WorkspaceOrdersView.tsx`, `src/shared/components/marketplace/OrderFilterBar.tsx` và `WorkspaceShell.tsx`.
- **Phần tự làm hoặc đã chỉnh sửa:** Trực tiếp kiểm thử từng quyền RBAC với tài khoản `owner@demo.dev` và `staff@demo.dev` trên trình duyệt local, góp ý tinh chỉnh giao diện từng màn hình, quyết định ẩn `Returns`/`Funds`/`Team & roles` với non-owner và duyệt toàn bộ thay đổi trước khi mở PR.
- **Cách kiểm chứng:** `pnpm check` đạt 0 lỗi (TypeScript, ESLint); `pnpm test` pass 45/45 suites (266/266 tests); `git diff --check` pass 0 lỗi.
- **Lỗi hoặc đề xuất sai của AI đã phát hiện:** Phát hiện lỗi `SellerOverviewSection` kẹt chữ loading do query bị tắt vẫn có `isPending = true` trong TanStack Query v5, và lỗi `/selling/new` hardcode `memberRole === 'OWNER'` chặn nhầm nhân viên có quyền tạo/sửa bài đăng.
- **Minh chứng:** PR #104, branch `fix/seller-rbac-and-ux-polish`.


### 2026-12-30 — Hoàn thiện giao diện quản trị người dùng, báo cáo, kiểm duyệt, khiếu nại và biểu mẫu đăng sản phẩm

- **Người thực hiện:** Bùi Hải Dương
- **Công cụ:** Antigravity
- **Mục đích và phạm vi:** Chuẩn hóa và tinh gọn trải nghiệm trên các màn hình quản trị (`/admin/users`, `/admin/products`, `/admin/reports`, `/admin/disputes`, `/admin/analytics`), luồng tạo/sửa bài đăng (`/selling/new`) và toàn bộ luồng khiếu nại/hoàn trả đồng bộ giữa Admin, Seller và Buyer.
- **Prompt chính:** Nối API chi tiết cửa hàng vào ngăn kéo Admin Users, gọn hóa hộp thoại duyệt KYC và màn báo cáo vi phạm (gộp kết quả xử lý vào 1 chọn màu trực quan, hiện ID mục tiêu, khóa khi đã xử lý); sửa lỗi Select bọc trong label bị tự mở lại; chuẩn hóa kiểm tra biểu mẫu đăng sản phẩm theo Zod báo lỗi trực tiếp tại từng trường và tô đỏ tab có lỗi, đổi mục chọn ảnh sang các ô góc chụp trực quan; chuẩn hóa luồng khiếu nại trên cả Admin, Seller và Buyer với bộ lọc 3 nhóm cha–con (`First review`, `Appeal`, `Final`), thanh tiến độ 5 bước, danh sách kèm ảnh sản phẩm, thu gọn `Case details`/`Replies`/`Ruling details`, đơn giản hóa hộp thoại phán quyết và cấp mã hoàn hàng `Book return carrier` tích hợp link `Simulate ↗`.
- **Đầu ra AI được sử dụng:** Tạo mới `src/modules/disputes/components/` (`DisputeAppealDue.tsx`, `DisputeCaseDetails.tsx`, `DisputeConversationSection.tsx`), cập nhật các màn hình và hook trong `src/features/admin/`, `src/features/seller/`, `src/features/orders/`, `src/modules/disputes/`, `src/shared/components/` và cập nhật các file test tích hợp tương ứng.
- **Phần tự làm hoặc đã chỉnh sửa:** Trực tiếp kiểm thử từng màn hình trên trình duyệt local, góp ý cắt bỏ các phần thông tin thừa/rối mắt, thống nhất thuật ngữ `Appeal` và luồng mô phỏng vận đơn hoàn trên cả 3 vai trò, duyệt toàn bộ thay đổi trước khi mở PR.
- **Cách kiểm chứng:** `pnpm check` đạt 0 lỗi (TypeScript, ESLint); `pnpm test` pass 45/45 suites (266/266 tests); `git diff --check` pass 0 lỗi.
- **Lỗi hoặc đề xuất sai của AI đã phát hiện:** Phát hiện lỗi validation form đăng sản phẩm lúc đầu dùng `setError` thủ công bị sót trường khi `categoryId` lỗi, và hiển thị trùng hai mốc hạn khiếu nại/kháng cáo ở trạng thái `Appeal review`; đã chuyển sang dynamic `zodResolver` và gom gọn mốc thời gian theo từng trạng thái.
- **Minh chứng:** PR #105, branch `feat/admin-seller-dispute-and-listing-ux`.
