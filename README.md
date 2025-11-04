# Visa App - React Native Authentication App

A React Native mobile application built with Expo that provides secure user registration, authentication, and password reset functionality. The app replicates the "Account setup" experience from the Visa General registration page with comprehensive validation, security features, and a polished user interface.

## Features

- **Registration Screen** - Complete account setup with email, password, personal information
- **Login Screen** - Secure authentication with account lockout protection
- **Password Reset Screen** - Two-step password reset flow (email verification → password update)
- **Home Screen** - User profile display with logout functionality
- **Dark Theme Support** - Toggle between light and dark themes with persistent preference
- **Session Management** - Persistent sessions across app restarts
- **Draft Persistence** - Registration form state saved across app restarts
- **Account Lockout** - Automatic lockout after 5 failed login attempts (5-minute cooldown)
- **Real-time Validation** - Inline error messages with Zod schema validation
- **Accessibility** - Screen reader support, proper labels, keyboard navigation

## Setup & Installation

### Prerequisites

- **Node.js** v20.18.1 or higher
- **npm** or **yarn** package manager
- **Expo CLI** (installed globally or via npx)
- **Android Emulator** or physical device

### Installation Steps

1. **Install dependencies**

   ```bash
   npm install
   ```

2. **Start the development server**

   ```bash
   npm start
   ```

   This opens the Expo DevTools in your browser.

3. **Run on your preferred platform**
   - **Android Emulator/Device**:
     ```bash
     npm run android
     ```
   - **Web Browser**:
     ```bash
     npm run web
     ```

## Available Commands

### Development

- `npm start` - Start Expo development server
- `npm run android` - Run on Android emulator/device
- `npm run web` - Run in web browser

### Code Quality

- `npm run lint` - Run ESLint to check code quality
- `npm run lint:fix` - Automatically fix ESLint errors
- `npm run format` - Format code with Prettier
- `npm run format:check` - Check code formatting without making changes
- `npm run type-check` - Run TypeScript type checking

### Testing

- `npm test` - Run all unit tests with Jest
- `npm run test:watch` - Run tests in watch mode

## Architecture

### Project Structure

```
visa-app/
├── src/
│   ├── __tests__/           # Unit tests
│   │   ├── authStore.test.ts
│   │   └── validation.test.ts
│   ├── components/          # Reusable UI components
│   │   ├── Button.tsx
│   │   ├── FormInput.tsx
│   │   └── Header.tsx
│   ├── constants/           # App constants
│   │   └── colors.ts        # Theme-aware color system
│   ├── navigation/          # Navigation configuration
│   │   └── AppNavigator.tsx
│   ├── screens/             # Screen components
│   │   ├── HomeScreen.tsx
│   │   ├── LoginScreen.tsx
│   │   ├── RegistrationScreen.tsx
│   │   └── ResetPasswordScreen.tsx
│   ├── store/               # State management (Zustand)
│   │   ├── authStore.ts
│   │   └── themeStore.ts    # Theme state management
│   ├── types/               # TypeScript type definitions
│   │   └── index.ts
│   └── utils/               # Utility functions
│       ├── storage.ts       # Secure storage wrapper
│       ├── toast.ts         # Toast notifications
│       └── validation.ts    # Zod validation schemas
├── App.tsx                  # Main app entry point
├── jest.config.js           # Jest test configuration
├── package.json
└── tsconfig.json            # TypeScript configuration
```

### Technology Stack

- **React Native** (0.81.5) - Mobile framework
- **Expo** (~54.0.22) - Development platform and tools
- **TypeScript** (~5.9.2) - Type safety
- **React Navigation** (v7) - Navigation system
- **Zustand** (v5.0.8) - Lightweight state management
- **React Hook Form** (v7.66.0) - Form handling
- **Zod** (v4.1.12) - Schema validation
- **Expo SecureStore** (v15.0.7) - Secure credential storage
- **Jest** - Testing framework
- **ESLint** + **Prettier** - Code quality tools

### State Management

The app uses **Zustand** for state management, providing a simple and efficient global state store:

- **Auth Store** (`src/store/authStore.ts`): Manages authentication state, user data, session, and failed login attempts
- **Theme Store** (`src/store/themeStore.ts`): Manages theme state (light/dark) with persistent preference storage
- **Reactive Updates**: Components automatically re-render when relevant state changes
- **Async Actions**: All storage operations are handled asynchronously

### Data Storage

- **Expo SecureStore**: Used for secure storage of:
  - User credentials (passwords)
  - Session tokens
  - User data
  - Failed login attempts
  - Lockout information
  - Theme preference (light/dark)
- **Platform-specific Security**:
  - Android: Uses EncryptedSharedPreferences with hardware-backed keystore

## Validation Rules

### Registration Form

1. **Email**
   - Required field
   - Must be a valid email format
   - Example: `user@example.com`

2. **Password**
   - Minimum 8 characters
   - Must contain at least one uppercase letter (A-Z)
   - Must contain at least one lowercase letter (a-z)
   - Must contain at least one number (0-9)
   - Must contain at least one special character (!@#$%^&\*...)
   - Example: `Password123!`

3. **Confirm Password**
   - Required field
   - Must match the password field exactly

4. **First Name**
   - Required field
   - Automatically trimmed of whitespace

5. **Last Name**
   - Required field
   - Automatically trimmed of whitespace

6. **Phone Number**
   - Required field
   - Must contain exactly 10 digits (after removing formatting)
   - Accepts various formats: `1234567890`, `(123) 456-7890`, `123-456-7890`
   - Example: `1234567890`

### Login Form

1. **Email**
   - Required field
   - Must be a valid email format

2. **Password**
   - Required field

### Password Reset Form

1. **Email (Step 1)**
   - Required field
   - Must be a valid email format
   - Must exist in the system

2. **New Password (Step 2)**
   - Minimum 8 characters
   - Must contain at least one letter (A-Z or a-z)
   - Must contain at least one number (0-9)
   - Cannot be the same as the old password
   - Example: `NewPass123`

3. **Confirm Password (Step 2)**
   - Required field
   - Must match the new password exactly

## Dark Theme

The app includes comprehensive dark theme support with a professional, consistent UI across all screens.

### Features

- **Theme Toggle**: Accessible theme toggle button in the header on all screens
- **Persistent Preference**: Theme choice is saved and restored on app restart
- **Consistent Design**: All components, screens, and UI elements adapt to the selected theme
- **Smooth Transitions**: Seamless switching between light and dark modes

### Theme Toggle Locations

1. **Header Component**: Theme toggle icon (sun/moon) available in the header on all screens
   - Login Screen
   - Registration Screen
   - Home Screen (Profile)
   - Reset Password Screen

2. **Registration Screen**: Additional theme toggle above the account setup form for easy access during registration

### Theme Colors

The app uses a comprehensive color system that adapts to the selected theme:

- **Light Theme**: Clean, bright interface with light backgrounds and dark text
- **Dark Theme**: Modern dark interface with dark slate backgrounds and light text
- **Accent Colors**: Primary colors (blue) and secondary colors (purple) remain vibrant in both themes
- **Status Colors**: Success, error, and warning colors are consistent across themes

### Implementation Details

- **Theme Store** (`src/store/themeStore.ts`): Zustand store managing theme state
- **Color System** (`src/constants/colors.ts`): Theme-aware color scheme with `getColors()` function
- **Component Support**: All components (Button, FormInput, Header) automatically adapt to theme
- **Storage**: Theme preference stored securely using Expo SecureStore

### Usage

Users can toggle between light and dark themes by:

1. Clicking the theme toggle icon (sun/moon) in the header on any screen
2. Clicking the theme toggle icon above the registration form during account setup

The selected theme preference persists across app restarts and is applied immediately throughout the entire application.

## Security Approach

### Authentication Security

1. **Secure Storage**
   - All passwords stored using Expo SecureStore (Keychain/Keystore)
   - No plaintext password storage
   - Hardware-backed encryption on supported devices

2. **Account Lockout**
   - Maximum 5 failed login attempts per email
   - Automatic 5-minute lockout after threshold reached
   - Lockout expires automatically after timeout
   - Prevents brute-force attacks

3. **Session Management**
   - Unique session tokens generated on successful login
   - Session persists across app restarts
   - Session cleared on explicit logout
   - User data remains stored for future logins

4. **Password Reset Security**
   - Two-step verification process
   - Email existence validation before password reset
   - Old password comparison to prevent reuse
   - No old password required (streamlined UX)

### Data Protection

- **User Data**: Stored securely in device Keychain/Keystore
- **No Network Calls**: All data stored locally (no external API calls)
- **Type Safety**: TypeScript strict mode prevents type-related vulnerabilities
- **Input Validation**: All user inputs validated with Zod schemas

## Testing

### Test Coverage

The app includes comprehensive unit tests covering:

- **Validation Schemas** (`validation.test.ts`):
  - Registration form validation
  - Login form validation
  - Password reset validation
  - Phone number format validation

- **Authentication Store** (`authStore.test.ts`):
  - User registration
  - Login/logout functionality
  - Password reset and update
  - Account lockout mechanism
  - Email existence checking

### Running Tests

```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Run tests with coverage
npm test -- --coverage
```

### Test Results

- **31 tests** covering validation and auth logic
- **100% pass rate** for all test suites
- Tests use Jest with mocked storage layer

## Development Guidelines

### Code Style

- **TypeScript**: Strict mode enabled
- **ESLint**: Configured with TypeScript and React Native rules
- **Prettier**: Automatic code formatting
- **Naming**: camelCase for variables/functions, PascalCase for components

### Best Practices

1. **Component Structure**: Functional components with hooks
2. **State Management**: Zustand for global state, local state for UI
3. **Form Handling**: React Hook Form with Zod validation
4. **Error Handling**: Try-catch blocks with user-friendly error messages
5. **Accessibility**: Proper labels, hints, and keyboard navigation

## Known Limitations

1. **No Backend Integration**: All data is stored locally
2. **No Multi-Device Sync**: Data doesn't sync across devices
3. **No Password Recovery Email**: Password reset requires existing email
4. **No CAPTCHA**: As per requirements, CAPTCHA is skipped
5. **No Biometric Auth**: No fingerprint/face ID support

## Future Enhancements

Potential improvements for production use:

- Server-side password hashing (bcrypt/argon2)
- Email verification for registration
- Password recovery via email
- Multi-device synchronization
- Biometric authentication
- Two-factor authentication (2FA)
- Password strength meter
- Account deletion functionality
- Data export/import


