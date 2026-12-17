# US-02: Login, Register & Forgot Password

## 1. Login (`apps/mobile/app/(auth)/login.tsx`)
```text
+---------------------------------------+
|  [ApexHeader: <  Sign In           ]  |
|                                       |
|  [ApexLogo]                           |
|                                       |
|  Email                                |
|  [ Input: email@example.com        ]  |
|                                       |
|  Password                             |
|  [ Input: ••••••••                 ]  |
|                      Forgot password? |
|                                       |
|  [ PrimaryButton: Sign In          ]  |
|  [ Link: No account? Register      ]  |
+---------------------------------------+
```

## 2. Register (`apps/mobile/app/(auth)/register.tsx`)
```text
+---------------------------------------+
|  [ApexHeader: <  Create Account    ]  |
|                                       |
|  Full Name                            |
|  [ Input: Nguyen Van A             ]  |
|  Email                                |
|  [ Input: email@example.com        ]  |
|  Password                             |
|  [ Input: ••••••••                 ]  |
|                                       |
|  [ PrimaryButton: Register         ]  |
+---------------------------------------+
```

## 3. Forgot Password (`apps/mobile/app/(auth)/forgot-password.tsx`)
```text
+---------------------------------------+
|  [ApexHeader: <  Forgot Password   ]  |
|                                       |
|  Enter email to receive reset link    |
|  [ Input: email@example.com        ]  |
|                                       |
|  [ PrimaryButton: Send Request     ]  |
+---------------------------------------+
```

## 4. Auth Required Modal (`AuthRequiredModal.tsx`)
- Shown when a Guest taps Save Village or Contribute Story.

```text
+---------------------------------------+
|           (Dimmed Backdrop)           |
|   +-------------------------------+   |
|   |         [User Icon]           |   |
|   |     Sign in to continue       |   |
|   |   (Action-specific reason)    |   |
|   |                               |   |
|   | [PrimaryButton: Sign In]      |   |
|   | [SecondaryButton: Demo Login] |   |
|   |     Maybe later, browse free  |   |
|   +-------------------------------+   |
+---------------------------------------+
```
