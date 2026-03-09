# Hướng dẫn thiết lập Firebase cho dự án

## Bước 1: Tạo Firebase Project

1. Truy cập [Firebase Console](https://console.firebase.google.com/)
2. Click "Add project" hoặc "Thêm dự án"
3. Nhập tên dự án (ví dụ: "lessons-learned-repo")
4. Chọn các tùy chọn phù hợp và click "Create project"

## Bước 2: Thiết lập Firebase Authentication

1. Trong Firebase Console, vào **Authentication** > **Get started**
2. Chọn tab **Sign-in method**
3. Enable **Email/Password** authentication
4. Click **Save**

## Bước 3: Thiết lập Firestore Database

1. Trong Firebase Console, vào **Firestore Database** > **Create database**
2. Chọn **Start in production mode** (chúng ta sẽ cấu hình rules sau)
3. Chọn location gần nhất với người dùng của bạn
4. Click **Enable**

## Bước 4: Tạo Collections và Security Rules

### Tạo Collections thủ công (Tùy chọn)

Bạn có thể tạo collections thủ công hoặc để code tự động tạo khi có dữ liệu đầu tiên:

1. **users** collection
   - Document ID: User UID
   - Fields: email, name, role, createdAt, updatedAt

2. **repository_items** collection
   - Document ID: Auto-generated
   - Fields: title, type, category, tags, description, content, authorId, authorName, createdAt, updatedAt, views

3. **bookmarks** collection
   - Document ID: Auto-generated
   - Fields: userId, itemId, createdAt

### Cấu hình Security Rules

Vào **Firestore Database** > **Rules** và paste rules sau:

\`\`\`javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    
    // Helper function to check if user is authenticated
    function isAuthenticated() {
      return request.auth != null;
    }
    
    // Helper function to check if user is admin
    function isAdmin() {
      return isAuthenticated() && 
             get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'admin';
    }
    
    // Helper function to check if user owns the document
    function isOwner(userId) {
      return isAuthenticated() && request.auth.uid == userId;
    }
    
    // Users collection
    match /users/{userId} {
      // Anyone authenticated can read user profiles
      allow read: if isAuthenticated();
      
      // Users can only update their own profile
      allow update: if isOwner(userId);
      
      // Only allow creation during signup (handled by Firebase Auth)
      allow create: if isOwner(userId);
      
      // No deletion allowed
      allow delete: if false;
    }
    
    // Repository items collection
    match /repository_items/{itemId} {
      // Anyone authenticated can read items
      allow read: if isAuthenticated();
      
      // Only admins can create, update, or delete items
      allow create, update, delete: if isAdmin();
    }
    
    // Bookmarks collection
    match /bookmarks/{bookmarkId} {
      // Users can only read their own bookmarks
      allow read: if isAuthenticated() && 
                     resource.data.userId == request.auth.uid;
      
      // Users can only create bookmarks for themselves
      allow create: if isAuthenticated() && 
                       request.resource.data.userId == request.auth.uid;
      
      // Users can only delete their own bookmarks
      allow delete: if isAuthenticated() && 
                       resource.data.userId == request.auth.uid;
      
      // No updates allowed
      allow update: if false;
    }
  }
}
\`\`\`

## Bước 5: Lấy Firebase Configuration

1. Trong Firebase Console, click vào icon **Settings** (bánh răng) > **Project settings**
2. Scroll xuống phần **Your apps**
3. Click vào icon **Web** (</>) để thêm web app
4. Nhập tên app (ví dụ: "Lessons Learned Web")
5. Click **Register app**
6. Copy các giá trị configuration

## Bước 6: Cấu hình Environment Variables

1. Tạo file \`.env\` trong thư mục root của dự án:

\`\`\`bash
cp .env.example .env
\`\`\`

2. Mở file \`.env\` và điền các giá trị từ Firebase Console:

\`\`\`env
VITE_FIREBASE_API_KEY=AIzaSy...
VITE_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your-project-id
VITE_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=123456789
VITE_FIREBASE_APP_ID=1:123456789:web:abc123
\`\`\`

## Bước 7: Tạo Admin User đầu tiên

Sau khi đăng ký user đầu tiên qua ứng dụng:

1. Vào **Firestore Database** trong Firebase Console
2. Tìm collection **users**
3. Tìm document của user bạn vừa tạo
4. Edit field **role** từ "user" thành "admin"
5. Click **Update**

## Bước 8: Test kết nối

1. Restart development server:

\`\`\`bash
npm run dev
\`\`\`

2. Mở browser console và kiểm tra log "[Firebase] Initialized successfully"
3. Thử đăng ký và đăng nhập

## Cấu trúc dữ liệu chi tiết

### Collection: users

\`\`\`typescript
{
  id: string,              // Document ID = Firebase Auth UID
  email: string,           // Email người dùng
  name: string,            // Tên hiển thị
  role: "admin" | "user",  // Vai trò
  createdAt: Timestamp,    // Thời gian tạo
  updatedAt: Timestamp     // Thời gian cập nhật
}
\`\`\`

### Collection: repository_items

\`\`\`typescript
{
  id: string,                                    // Auto-generated
  title: string,                                 // Tiêu đề
  type: "template" | "lesson" | "checklist",    // Loại item
  category: string,                              // Danh mục
  tags: string[],                                // Mảng tags
  description: string,                           // Mô tả
  content: object,                               // Nội dung (JSON)
  authorId: string,                              // ID tác giả
  authorName: string,                            // Tên tác giả
  createdAt: Timestamp,                          // Thời gian tạo
  updatedAt: Timestamp,                          // Thời gian cập nhật
  views: number                                  // Số lượt xem
}
\`\`\`

### Collection: bookmarks

\`\`\`typescript
{
  id: string,           // Auto-generated
  userId: string,       // ID người dùng
  itemId: string,       // ID repository item
  createdAt: Timestamp  // Thời gian tạo
}
\`\`\`

## Indexes (Tùy chọn - tạo khi cần)

Nếu bạn cần query phức tạp, Firebase sẽ tự động yêu cầu tạo index. Hoặc bạn có thể tạo trước:

1. Vào **Firestore Database** > **Indexes**
2. Click **Create index**
3. Tạo các composite indexes nếu cần:
   - repository_items: (type, createdAt DESC)
   - repository_items: (category, createdAt DESC)
   - bookmarks: (userId, createdAt DESC)

## Troubleshooting

### Lỗi "Firebase not initialized"
- Kiểm tra file \`.env\` có đúng format không
- Đảm bảo tất cả biến môi trường đều có giá trị
- Restart development server

### Lỗi "Permission denied"
- Kiểm tra Security Rules đã được cấu hình đúng chưa
- Đảm bảo user đã đăng nhập
- Kiểm tra role của user (admin/user)

### Lỗi "Missing or insufficient permissions"
- User chưa được authenticate
- User không có quyền thực hiện action đó
- Kiểm tra lại Security Rules

## Tài liệu tham khảo

- [Firebase Documentation](https://firebase.google.com/docs)
- [Firestore Security Rules](https://firebase.google.com/docs/firestore/security/get-started)
- [Firebase Authentication](https://firebase.google.com/docs/auth)
