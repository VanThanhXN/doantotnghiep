# Cấu trúc Utils và Hooks

## ✅ Đã tách thành công

### 1. **Hooks** (`src/hooks/`)

- `useModal.ts` / `useModals.ts` - Quản lý modal state
- `usePagination.ts` - Logic phân trang
- `useImageUpload.ts` - Upload và preview ảnh
- `useFetch.ts` - Fetch data với loading/error states
- `useForm.ts` - Form state và validation
- `useAsync.ts` - Xử lý async operations (CRUD)
- `index.ts` - Export tất cả hooks

### 2. **Utilities** (`src/utils/`)

- `formatters.ts` - Format functions:
  - `formatPrice()` - Format giá tiền VND
  - `formatDate()` - Format ngày tháng
  - `formatDuration()` - Format thời lượng từ phút
  - `formatDurationHours()` - Format thời lượng từ giờ
  - `formatNumber()` - Format số với dấu phẩy
- `course.ts` - Course helper functions:
  - `getLevelColor()` - Lấy màu sắc cho level
  - `getLevelLabel()` - Lấy label tiếng Việt cho level
  - `getLevelBadge()` - Lấy thông tin badge cho level
- `storage.ts` - LocalStorage utilities (đã có sẵn)
- `validation.ts` - Validation functions (đã có sẵn)
- `passwordStrength.ts` - Password strength checker (đã có sẵn)
- `index.ts` - Export tất cả utils

### 3. **Services** (`src/services/`)

- API service functions (đã có sẵn, được tổ chức tốt)

### 4. **Types** (`src/types/`)

- Type definitions (đã có sẵn)

### 5. **Constants** (`src/constants/`)

- API constants (đã có sẵn)

## 📁 Cấu trúc thư mục

```
src/
├── hooks/              # Custom React hooks
│   ├── useModal.ts
│   ├── usePagination.ts
│   ├── useImageUpload.ts
│   ├── useFetch.ts
│   ├── useForm.ts
│   ├── useAsync.ts
│   └── index.ts
│
├── utils/              # Utility functions
│   ├── formatters.ts   # Format functions
│   ├── course.ts       # Course helpers
│   ├── storage.ts      # LocalStorage utils
│   ├── validation.ts   # Validation utils
│   ├── passwordStrength.ts
│   └── index.ts
│
├── services/           # API services
├── types/              # TypeScript types
├── constants/          # Constants
├── components/         # React components
└── pages/              # Page components
```

## 🔄 Cách sử dụng

### Import hooks:

```typescript
import { useModal, usePagination, useForm } from "../../../hooks";
// hoặc
import { useModals, useFetch, useAsync } from "../../../hooks";
```

### Import utils:

```typescript
import { formatPrice, formatDate, formatDuration } from "../../../utils";
// hoặc
import { getLevelColor, getLevelLabel } from "../../../utils/course";
```

## ✨ Lợi ích

1. **Code Reusability** - Tái sử dụng logic
2. **Maintainability** - Dễ bảo trì và cập nhật
3. **Testability** - Dễ test từng phần riêng biệt
4. **Consistency** - Đảm bảo tính nhất quán
5. **Clean Code** - Code sạch hơn, dễ đọc hơn

## 📝 Notes

- Tất cả hooks và utils đã được export qua `index.ts`
- Có thể import trực tiếp từ file hoặc qua `index.ts`
- Đã refactor `Blog.tsx` và `Exams.tsx` để sử dụng hooks mới
- Các trang khác có thể refactor theo pattern tương tự
