# Hướng dẫn sử dụng Firebase trong ứng dụng

## Tổng quan

Ứng dụng đã được tích hợp Firebase Firestore để lưu trữ dữ liệu. Khi Firebase được cấu hình đúng (file `.env` có đầy đủ thông tin), ứng dụng sẽ tự động sử dụng Firebase thay vì localStorage.

## Cách hoạt động

### 1. Authentication (Đăng nhập/Đăng ký)

Khi bạn đăng ký tài khoản mới:
- Firebase Authentication tạo user account
- Tự động tạo document trong collection `users` với thông tin:
  - `email`: Email người dùng
  - `name`: Tên hiển thị
  - `role`: "user" (mặc định)
  - `createdAt`: Timestamp
  - `updatedAt`: Timestamp

### 2. Lưu trữ dữ liệu tự động

Tất cả dữ liệu sẽ được lưu vào Firestore:

**Collection `users`:**
```javascript
{
  id: "user-uid-from-firebase-auth",
  email: "user@example.com",
  name: "Tên người dùng",
  role: "user" hoặc "admin",
  createdAt: Timestamp,
  updatedAt: Timestamp
}
```

**Collection `repository_items`:**
```javascript
{
  id: "auto-generated-id",
  title: "Tiêu đề",
  type: "template" | "lesson" | "checklist",
  category: "Danh mục",
  tags: ["tag1", "tag2"],
  description: "Mô tả",
  content: { /* JSON content */ },
  authorId: "user-id",
  authorName: "Tên tác giả",
  createdAt: Timestamp,
  updatedAt: Timestamp,
  views: 0
}
```

**Collection `bookmarks`:**
```javascript
{
  id: "auto-generated-id",
  userId: "user-id",
  itemId: "repository-item-id",
  createdAt: Timestamp
}
```

## Sử dụng Firebase Service trong code

### Import service

```typescript
import {
  createUserProfile,
  getUserProfile,
  updateUserProfile,
  createRepositoryItem,
  getRepositoryItems,
  getRepositoryItem,
  updateRepositoryItem,
  deleteRepositoryItem,
  addBookmark,
  removeBookmark,
  getUserBookmarks,
  isItemBookmarked,
} from '../lib/firebase-service';
```

### Ví dụ sử dụng

#### Tạo repository item mới

```typescript
const newItem = await createRepositoryItem({
  title: "My Template",
  type: "template",
  category: "Planning",
  tags: ["planning", "template"],
  description: "A useful template",
  content: { sections: [] },
  authorId: user.id,
  authorName: user.name,
});
```

#### Lấy tất cả items

```typescript
const items = await getRepositoryItems();
console.log(items); // Array of repository items
```

#### Thêm bookmark

```typescript
const bookmarkId = await addBookmark(userId, itemId);
```

#### Kiểm tra item đã được bookmark chưa

```typescript
const isBookmarked = await isItemBookmarked(userId, itemId);
```

## Kiểm tra Firebase đã kết nối

Mở browser console (F12) và kiểm tra:

```
[Firebase] Initialized successfully
[Auth] Firebase user loaded: user@example.com
```

## Xem dữ liệu trong Firebase Console

1. Truy cập https://console.firebase.google.com/
2. Chọn project "kms301"
3. Vào **Firestore Database**
4. Bạn sẽ thấy các collections: `users`, `repository_items`, `bookmarks`
5. Click vào collection để xem documents

## Tạo Admin User

Sau khi đăng ký user đầu tiên:

1. Vào Firebase Console > Firestore Database
2. Mở collection `users`
3. Tìm document của user bạn vừa tạo
4. Click vào document
5. Edit field `role` từ "user" thành "admin"
6. Click **Update**
7. Logout và login lại để áp dụng quyền admin

## Security Rules

Ứng dụng đã được cấu hình với Security Rules an toàn:

- ✅ Chỉ user đã đăng nhập mới xem được dữ liệu
- ✅ User chỉ sửa được profile của chính mình
- ✅ Chỉ admin mới tạo/sửa/xóa repository items
- ✅ User chỉ xem/tạo/xóa bookmark của chính mình

## Troubleshooting

### Lỗi "Firebase not initialized"
- Kiểm tra file `.env` có đầy đủ thông tin không
- Restart development server

### Lỗi "Permission denied"
- User chưa đăng nhập
- User không có quyền thực hiện action đó
- Kiểm tra Security Rules trong Firebase Console

### Dữ liệu không hiển thị
- Kiểm tra browser console có lỗi không
- Kiểm tra Firebase Console xem dữ liệu có trong Firestore không
- Kiểm tra Security Rules có đúng không

## Demo Accounts

Ứng dụng vẫn giữ demo accounts để test nhanh:

```
Admin:
- Email: admin@lessonslearned.com
- Password: LL#Admin2026!

User:
- Email: user@lessonslearned.com
- Password: LL#User2026!
```

Demo accounts không lưu dữ liệu vào Firebase.
