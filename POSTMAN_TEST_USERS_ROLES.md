# Hướng dẫn Test API User và Role với Postman

Base URL: `http://localhost:3000`

---

## CÁCH CHẠY KHÔNG CẦN DATABASE

Dự án này sử dụng **in-memory storage** (lưu trữ trong bộ nhớ), không cần cài đặt database.

### Các bước chạy:

1. **Cài đặt dependencies** (nếu chưa có):
   ```bash
   npm install
   ```

2. **Chạy server**:
   ```bash
   npm start
   ```

3. Server sẽ chạy tại: `http://localhost:3000`

**Lưu ý:** Dữ liệu sẽ bị mất khi restart server vì chỉ lưu trong bộ nhớ.

---

## API ROLE

### 1. GET - Lấy tất cả roles

```
GET http://localhost:3000/roles
```

**Kết quả mong đợi:** Mảng các role (ban đầu sẽ rỗng `[]`)

---

### 2. GET - Lấy role theo ID

```
GET http://localhost:3000/roles/1
```

**Kết quả mong đợi:** 
- Nếu tìm thấy: Object role
- Nếu không tìm thấy: Status 404 - "id not found"

---

### 3. POST - Tạo role mới

```
POST http://localhost:3000/roles
Content-Type: application/json

{
  "name": "Admin",
  "description": "Administrator role"
}
```

**Kết quả mong đợi:** Object role mới được tạo với:
- `id`: tự động tạo
- `name`: "Admin"
- `description`: "Administrator role"
- `creationAt`: timestamp
- `updatedAt`: timestamp
- `isDeleted`: false

**Test validation - Thiếu name:**
```
POST http://localhost:3000/roles
Content-Type: application/json

{
  "description": "Test description"
}
```

**Kết quả mong đợi:** Status 400 - "name is required and cannot be empty"

**Test validation - Name trùng:**
```
POST http://localhost:3000/roles
Content-Type: application/json

{
  "name": "Admin"
}
```

**Kết quả mong đợi:** Status 400 - "name must be unique" (nếu đã có role "Admin")

---

### 4. PUT - Cập nhật role

```
PUT http://localhost:3000/roles/1
Content-Type: application/json

{
  "name": "Super Admin",
  "description": "Updated description"
}
```

**Kết quả mong đợi:** Object role đã được cập nhật

**Test validation - ID không tồn tại:**
```
PUT http://localhost:3000/roles/999
Content-Type: application/json

{
  "name": "Test"
}
```

**Kết quả mong đợi:** Status 404 - "id not found"

---

### 5. DELETE - Xóa role (soft delete)

```
DELETE http://localhost:3000/roles/1
```

**Kết quả mong đợi:** Object role với `isDeleted: true`

**Lưu ý:** Role đã xóa sẽ không xuất hiện trong GET all, nhưng vẫn tồn tại trong hệ thống.

---

## API USER

### 1. GET - Lấy tất cả users

```
GET http://localhost:3000/users
```

**Kết quả mong đợi:** Mảng các user (ban đầu sẽ rỗng `[]`)

---

### 2. GET - Lấy user theo ID

```
GET http://localhost:3000/users/1
```

**Kết quả mong đợi:** 
- Nếu tìm thấy: Object user
- Nếu không tìm thấy: Status 404 - "id not found"

---

### 3. POST - Tạo user mới

```
POST http://localhost:3000/users
Content-Type: application/json

{
  "username": "john_doe",
  "password": "password123",
  "email": "john@example.com",
  "fullName": "John Doe",
  "avatarUrl": "https://example.com/avatar.jpg",
  "status": false,
  "role": "1",
  "loginCount": 0
}
```

**Kết quả mong đợi:** Object user mới được tạo với:
- `id`: tự động tạo
- `username`: "john_doe"
- `password`: "password123"
- `email`: "john@example.com"
- `fullName`: "John Doe" (hoặc "" nếu không truyền)
- `avatarUrl`: "https://example.com/avatar.jpg" (hoặc default nếu không truyền)
- `status`: false (mặc định)
- `role`: "1" (hoặc null nếu không truyền)
- `loginCount`: 0 (mặc định, min=0)
- `creationAt`: timestamp
- `updatedAt`: timestamp
- `isDeleted`: false

**Test với giá trị mặc định:**
```
POST http://localhost:3000/users
Content-Type: application/json

{
  "username": "jane_doe",
  "password": "password456",
  "email": "jane@example.com"
}
```

**Kết quả mong đợi:** User được tạo với:
- `fullName`: ""
- `avatarUrl`: "https://i.sstatic.net/l60Hf.png"
- `status`: false
- `loginCount`: 0

**Test validation - Thiếu username:**
```
POST http://localhost:3000/users
Content-Type: application/json

{
  "password": "password123",
  "email": "test@example.com"
}
```

**Kết quả mong đợi:** Status 400 - "username is required and cannot be empty"

**Test validation - Username trùng:**
```
POST http://localhost:3000/users
Content-Type: application/json

{
  "username": "john_doe",
  "password": "password123",
  "email": "another@example.com"
}
```

**Kết quả mong đợi:** Status 400 - "username must be unique"

**Test validation - Email trùng:**
```
POST http://localhost:3000/users
Content-Type: application/json

{
  "username": "another_user",
  "password": "password123",
  "email": "john@example.com"
}
```

**Kết quả mong đợi:** Status 400 - "email must be unique"

**Test validation - loginCount < 0:**
```
POST http://localhost:3000/users
Content-Type: application/json

{
  "username": "test_user",
  "password": "password123",
  "email": "test@example.com",
  "loginCount": -1
}
```

**Kết quả mong đợi:** Status 400 - "loginCount must be a non-negative integer"

---

### 4. PUT - Cập nhật user

```
PUT http://localhost:3000/users/1
Content-Type: application/json

{
  "fullName": "John Updated",
  "status": true,
  "loginCount": 5
}
```

**Kết quả mong đợi:** Object user đã được cập nhật

---

### 5. DELETE - Xóa user (soft delete)

```
DELETE http://localhost:3000/users/1
```

**Kết quả mong đợi:** Object user với `isDeleted: true`

---

### 6. POST /enable - Kích hoạt user

```
POST http://localhost:3000/users/enable
Content-Type: application/json

{
  "email": "john@example.com",
  "username": "john_doe"
}
```

**Kết quả mong đợi:** Object user với `status: true`

**Test validation - Thiếu thông tin:**
```
POST http://localhost:3000/users/enable
Content-Type: application/json

{
  "email": "john@example.com"
}
```

**Kết quả mong đợi:** Status 400 - "email and username are required"

**Test validation - User không tồn tại:**
```
POST http://localhost:3000/users/enable
Content-Type: application/json

{
  "email": "wrong@example.com",
  "username": "wrong_user"
}
```

**Kết quả mong đợi:** Status 404 - "User not found with provided email and username"

---

### 7. POST /disable - Vô hiệu hóa user

```
POST http://localhost:3000/users/disable
Content-Type: application/json

{
  "email": "john@example.com",
  "username": "john_doe"
}
```

**Kết quả mong đợi:** Object user với `status: false`

**Test validation - Thiếu thông tin:**
```
POST http://localhost:3000/users/disable
Content-Type: application/json

{
  "username": "john_doe"
}
```

**Kết quả mong đợi:** Status 400 - "email and username are required"

**Test validation - User không tồn tại:**
```
POST http://localhost:3000/users/disable
Content-Type: application/json

{
  "email": "wrong@example.com",
  "username": "wrong_user"
}
```

**Kết quả mong đợi:** Status 404 - "User not found with provided email and username"

---

## QUY TRÌNH TEST ĐẦY ĐỦ

### Bước 1: Tạo Role
```
POST http://localhost:3000/roles
Content-Type: application/json

{
  "name": "Admin",
  "description": "Administrator role"
}
```

Lưu lại `id` của role (ví dụ: `1`)

### Bước 2: Tạo User với Role
```
POST http://localhost:3000/users
Content-Type: application/json

{
  "username": "admin_user",
  "password": "admin123",
  "email": "admin@example.com",
  "fullName": "Admin User",
  "role": "1",
  "status": false
}
```

Lưu lại `email` và `username` của user

### Bước 3: Enable User
```
POST http://localhost:3000/users/enable
Content-Type: application/json

{
  "email": "admin@example.com",
  "username": "admin_user"
}
```

Kiểm tra `status` đã chuyển thành `true`

### Bước 4: Disable User
```
POST http://localhost:3000/users/disable
Content-Type: application/json

{
  "email": "admin@example.com",
  "username": "admin_user"
}
```

Kiểm tra `status` đã chuyển thành `false`

### Bước 5: Xem tất cả Users
```
GET http://localhost:3000/users
```

### Bước 6: Xem tất cả Roles
```
GET http://localhost:3000/roles
```

---

## LƯU Ý KHI TEST

1. **Đảm bảo server đang chạy**: `npm start`
2. **Sử dụng Postman hoặc công cụ tương tự**
3. **Kiểm tra Content-Type**: `application/json` cho POST/PUT
4. **Kiểm tra Status Code và Response Message**
5. **Test cả các trường hợp hợp lệ và không hợp lệ**
6. **Dữ liệu sẽ mất khi restart server** (vì dùng in-memory storage)

---

## TÓM TẮT CÁC TÍNH NĂNG

✅ **Role CRUD:**
- Create role (với validation name unique, required)
- Read all roles
- Read role by ID
- Update role (với validation name unique)
- Delete role (soft delete)

✅ **User CRUD:**
- Create user (với validation username/email unique, required)
- Read all users
- Read user by ID
- Update user (với validation username/email unique)
- Delete user (soft delete)

✅ **User Enable/Disable:**
- POST /users/enable (chuyển status về true)
- POST /users/disable (chuyển status về false)
- Validation email và username phải đúng

✅ **Default Values:**
- User: fullName = "", avatarUrl = "https://i.sstatic.net/l60Hf.png", status = false, loginCount = 0
- Role: description = ""

✅ **Constraints:**
- Username: unique, required
- Email: unique, required
- Role name: unique, required
- loginCount: min = 0

