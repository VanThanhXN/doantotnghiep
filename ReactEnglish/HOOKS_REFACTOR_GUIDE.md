# Hướng dẫn Refactor các trang sử dụng Hooks

## ✅ Đã hoàn thành

1. **Exams.tsx** - Đã refactor hoàn chỉnh với các hooks:
   - `useFetch` - Fetch danh sách exams
   - `useModals` - Quản lý modals (create/edit/delete)
   - `usePagination` - Phân trang
   - `useForm` - Form create/edit với validation
   - `useAsync` - CRUD operations

2. **Blog.tsx** - Đã refactor với:
   - `useModals` - Quản lý modals
   - `usePagination` - Phân trang
   - `useImageUpload` - Upload ảnh

## 📋 Các hooks có sẵn

### 1. useModal / useModals
```typescript
import { useModals } from "../../../hooks";

const modals = useModals(["create", "edit", "delete"] as const);
// modals.create.isOpen
// modals.create.open()
// modals.create.close()
```

### 2. usePagination
```typescript
import { usePagination } from "../../../hooks";

const pagination = usePagination({
  items: data,
  itemsPerPage: 8,
});
// pagination.paginatedItems
// pagination.currentPage
// pagination.setCurrentPage(page)
```

### 3. useImageUpload
```typescript
import { useImageUpload } from "../../../hooks";

const imageUpload = useImageUpload();
// imageUpload.imagePreview
// imageUpload.handleImageChange(e)
// imageUpload.handleRemoveImage()
```

### 4. useFetch
```typescript
import { useFetch } from "../../../hooks";

const { data, loading, error, refetch } = useFetch<DataType>({
  fetchFn: async () => {
    const response = await apiCall();
    return response.data;
  },
  debounceMs: 2000,
});
```

### 5. useForm
```typescript
import { useForm } from "../../../hooks";

const form = useForm({
  initialValues: { name: "", email: "" },
  validation: {
    name: [{ validator: (v) => v.length > 0, message: "Required" }],
  },
});
// form.values
// form.setFieldValue("name", value)
// form.validateForm()
```

### 6. useAsync
```typescript
import { useAsync } from "../../../hooks";

const createAsync = useAsync({
  asyncFn: async (data) => {
    return await createItem(data);
  },
  onSuccess: () => {
    refetch(); // Refresh data
  },
});
// createAsync.execute(data)
// createAsync.loading
// createAsync.error
```

## 🔄 Các trang cần refactor

1. **Users.tsx** - Pattern tương tự Exams.tsx
2. **Courses.tsx** - Có thêm image upload
3. **Questions.tsx** - Cần refactor
4. **Flashcards.tsx** - User page, cần refactor

## 📝 Pattern chung để refactor

### Bước 1: Import hooks
```typescript
import { useModals, usePagination, useFetch, useForm, useAsync } from "../../../hooks";
```

### Bước 2: Replace useState với hooks
```typescript
// OLD
const [showCreateModal, setShowCreateModal] = useState(false);
const [currentPage, setCurrentPage] = useState(1);

// NEW
const modals = useModals(["create"] as const);
const pagination = usePagination({ items: data, itemsPerPage: 8 });
```

### Bước 3: Replace fetch logic với useFetch
```typescript
// OLD
const [loading, setLoading] = useState(true);
const fetchData = async () => { ... };

// NEW
const { data, loading, error, refetch } = useFetch({ fetchFn: apiCall });
```

### Bước 4: Replace form với useForm
```typescript
// OLD
const [formData, setFormData] = useState({});
const handleInputChange = (e) => { ... };

// NEW
const form = useForm({ initialValues: {}, validation: {} });
```

### Bước 5: Replace CRUD với useAsync
```typescript
// OLD
const [creating, setCreating] = useState(false);
const handleCreate = async () => { ... };

// NEW
const createAsync = useAsync({ asyncFn: createItem, onSuccess: refetch });
```

## ✅ Checklist refactor

- [ ] Replace modal states với `useModals`
- [ ] Replace pagination logic với `usePagination`
- [ ] Replace fetch logic với `useFetch`
- [ ] Replace form states với `useForm`
- [ ] Replace CRUD operations với `useAsync`
- [ ] Replace image upload với `useImageUpload` (nếu có)
- [ ] Test lại các chức năng
- [ ] Kiểm tra TypeScript errors

