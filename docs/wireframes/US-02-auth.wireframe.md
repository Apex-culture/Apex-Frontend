# US-02: Đăng nhập, Đăng ký & Quên mật khẩu

## 1. Đăng nhập (`apps/mobile/app/(auth)/login.tsx`)
```text
+---------------------------------------+
|  [ApexHeader: <  Đăng nhập         ]  |
|                                       |
|  [ApexLogo]                           |
|                                       |
|  Email                                |
|  [ Input: email@example.com        ]  |
|                                       |
|  Mật khẩu                             |
|  [ Input: ••••••••                 ]  |
|                        Quên mật khẩu? |
|                                       |
|  [ PrimaryButton: Đăng nhập        ]  |
|  [ Link: Chưa có tài khoản? Đăng ký ] |
+---------------------------------------+
```

## 2. Đăng ký (`apps/mobile/app/(auth)/register.tsx`)
```text
+---------------------------------------+
|  [ApexHeader: <  Tạo tài khoản     ]  |
|                                       |
|  Họ và tên                            |
|  [ Input: Nguyễn Văn A             ]  |
|  Email                                |
|  [ Input: email@example.com        ]  |
|  Mật khẩu                             |
|  [ Input: ••••••••                 ]  |
|                                       |
|  [ PrimaryButton: Đăng ký          ]  |
+---------------------------------------+
```

## 3. Quên mật khẩu (`apps/mobile/app/(auth)/forgot-password.tsx`)
```text
+---------------------------------------+
|  [ApexHeader: <  Quên mật khẩu     ]  |
|                                       |
|  Nhập email để nhận liên kết đặt lại  |
|  [ Input: email@example.com        ]  |
|                                       |
|  [ PrimaryButton: Gửi yêu cầu      ]  |
+---------------------------------------+
```

## 4. Popup Yêu cầu Đăng nhập (`AuthRequiredModal.tsx`)
- Hiển thị khi Khách bấm Lưu làng nghề hoặc Đóng góp tư liệu.

```text
+---------------------------------------+
|           (Backdrop mờ)               |
|   +-------------------------------+   |
|   |         [User Icon]           |   |
|   |    Đăng nhập để tiếp tục      |   |
|   |  (Lý do yêu cầu đăng nhập)    |   |
|   |                               |   |
|   | [PrimaryButton: Đăng nhập]    |   |
|   | [SecondaryButton: Demo nhanh] |   |
|   |     Để sau, xem tự do         |   |
|   +-------------------------------+   |
+---------------------------------------+
```
