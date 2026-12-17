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

### Behaviors & Gestures
- **Header Back (`<`)**: Returns (`router.back()`) to the previous screen (Profile, Role Selection, or public screen that triggered login).
- **`Forgot password?` Link**: Navigates (`router.push`) to **Forgot Password** (`/(auth)/forgot-password` -> Section 3 below).
- **`PrimaryButton: Sign In`**: Validates email/password; if valid, signs in user and navigates (`router.replace`) to **Home** (`/(tabs)` -> [US-03](./US-03-explorer-discovery.wireframe.md)) or role home (`Teacher` / `Contributor`). Shows inline error text if invalid.
- **`Link: No account? Register`**: Navigates (`router.push`) to **Register** (`/(auth)/register` -> Section 2 below).
- **Hidden / Mobile Gestures**: Swipe right from left edge (iOS) / Android hardware Back goes back; tapping outside inputs dismisses keyboard.

---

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

### Behaviors & Gestures
- **Header Back (`<`)**: Returns (`router.back()`) to **Login** (`/(auth)/login`).
- **`PrimaryButton: Register`**: Validates name, email, and password; creates demo account, signs user in, and redirects to **Home** (`/(tabs)` -> [US-03](./US-03-explorer-discovery.wireframe.md)).
- **Hidden / Mobile Gestures**: Horizontal swipe-back / Android hardware Back returns to **Login**.

---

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

### Behaviors & Gestures
- **Header Back (`<`)**: Returns (`router.back()`) to **Login**.
- **`PrimaryButton: Send Request`**: Validates email and displays confirmation feedback (demo reset link sent), with action to return to **Login**.
- **Hidden / Mobile Gestures**: Horizontal swipe-back / Android hardware Back returns to **Login**.

---

## 4. Auth Required Modal (`apps/mobile/src/components/ui/AuthRequiredModal.tsx`)
- Triggered automatically when a Guest taps a protected action (Save Village `♥` or Contribute Story).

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

### Behaviors & Gestures
- **`PrimaryButton: Sign In`**: Closes modal (`dismissAuthPrompt()`) and navigates (`router.push`) to **Login** (`/(auth)/login` -> Section 1 above).
- **`SecondaryButton: Demo Login`**: Signs in immediately as Demo Explorer (`signInDemo()`), closes modal, and stays on the current screen with unlocked save/contribute actions.
- **`Maybe later, browse free` Link**: Closes modal (`dismissAuthPrompt()`) and keeps the user in Guest mode on the current screen.
- **Hidden / Mobile Gestures**: Android hardware Back (`onRequestClose`) dismisses the modal without navigating away.
