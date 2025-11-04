# Development Prompts - Visa App

This document contains the key prompts and instructions used during the development of the  App. These prompts can be reused or adapted for similar projects or when working with different AI assistants.

## Project Initialization Prompt

```
Create a React Native mobile application using Expo that replicates the "Account setup"
experience from the Visa General registration page. The app should include:

1. Registration Screen with:
   - Email validation
   - Password with strength requirements (min 8 chars, uppercase, lowercase, number, special char)
   - Confirm password matching
   - First name, last name
   - Phone number (10 digits)
   - Form validation with real-time error messages
   - Draft persistence (save form state across app restarts)

2. Login Screen with:
   - Email and password authentication
   - Account lockout after 5 failed attempts (5-minute cooldown)
   - Failed attempt tracking and messaging

3. Password Reset Screen with:
   - Two-step process: email verification, then password update
   - Password validation matching registration requirements
   - Old password comparison to prevent reuse

4. Home Screen with:
   - User profile display
   - Logout functionality

Technical Requirements:
- TypeScript with strict mode
- Zustand for state management
- React Hook Form with Zod validation
- Expo SecureStore for secure credential storage
- React Navigation for screen navigation
- Professional UI with proper styling
- Accessibility support
- Comprehensive error handling

Use modern React Native patterns and best practices.
```

## Dark Theme Implementation Prompt

```
Add comprehensive dark theme functionality to this React Native app:

1. Create a theme store using Zustand to manage theme state (light/dark)
2. Update the color system to support both light and dark themes
3. Create a reusable Header component with theme toggle button
4. Add theme toggle to RegistrationScreen (Account Setup) above the form
5. Update HomeScreen to use Header component with theme toggle
6. Update all screens (Login, ResetPassword) to use theme-aware colors
7. Persist theme preference in secure storage
8. Initialize theme on app start

Requirements:
- Theme toggle should be accessible in header on all screens
- Theme preference should persist across app restarts
- All components should adapt to selected theme
- Professional UI with smooth transitions
- Use proper color contrasts for accessibility

The theme toggle should be available:
- In a professional header that appears on all screens
- Above the registration form for easy access during account setup
- Should be an icon button (sun/moon) matching the Header component style
```

## Password Validation Fix Prompt

```
Fix the password matching validation in the registration form:

Current Issue:
- When user types password and confirm password that match, validation passes
- But if user then changes the password, the confirm password field doesn't
  re-validate immediately
- Also, validation should only check password match when confirmPassword
  has a value (not when it's empty)

Requirements:
1. When password field changes, trigger validation of confirmPassword field
   (but only if confirmPassword has a value)
2. Update validation schema to only check password match when confirmPassword
   is not empty
3. Apply the same logic to ResetPasswordScreen for consistency
4. Ensure real-time validation updates as user types
```

## Testing Requirements Prompt

```
Update test cases to match the new validation behavior:

1. Add test case to verify password matching only validates when confirmPassword
   has a value
2. Add test case to verify no password mismatch error when confirmPassword is empty
3. Update existing test names for clarity
4. Ensure all tests pass with the new validation logic

The validation should:
- Only check password match when confirmPassword field has a value
- Show required field error when confirmPassword is empty (not mismatch error)
- Re-validate immediately when either field changes
```

## Validation Schema Enhancement Prompt

```
Update the registration validation schema:

The password matching validation should only check if passwords match when the
confirmPassword field has a value. If confirmPassword is empty, it should only
show the required field error, not a password mismatch error.

Update the refine function to:
1. Check if confirmPassword is empty first
2. If empty, return true (pass validation, let required field validation handle it)
3. If not empty, check if passwords match
4. Apply same logic consistently across the codebase
```

## Storage Integration Prompt

```
Add theme preference storage to the storage utility:

1. Add THEME_PREFERENCE key to STORAGE_KEYS
2. Implement saveThemePreference() function
3. Implement getThemePreference() function
4. Use Expo SecureStore for secure storage
5. Handle errors gracefully
6. Return null if no preference is stored (defaults to light theme)
```

## Code Quality Prompt

```
Review and improve code quality:

1. Ensure all TypeScript types are properly defined
2. Remove any unused imports or variables
3. Ensure consistent code formatting
4. Add proper error handling
5. Ensure accessibility attributes are present
6. Verify all components follow React Native best practices
7. Check for any console.log statements (remove or replace with proper logging)
8. Ensure all functions have proper return types
9. Verify consistent naming conventions
10. Check for any hardcoded values that should be constants
```

## Feature Implementation Checklist Prompt

```
When implementing a new feature, ensure:

1. ✅ Feature works correctly
2. ✅ TypeScript types are properly defined
3. ✅ Error handling is implemented
4. ✅ Accessibility attributes are added
5. ✅ Code follows existing patterns
6. ✅ Tests are updated/added
7. ✅ Documentation is updated
8. ✅ No linting errors
9. ✅ Theme support (if UI component)
10. ✅ Proper validation (if form input)
11. ✅ User feedback (toasts/errors)
12. ✅ State management (if needed)
```
