import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useForm, Controller } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { useNavigation } from '@react-navigation/native';
import { FormInput } from '../components/FormInput';
import { Button } from '../components/Button';
import { Header } from '../components/Header';
import { showSuccess, showError } from '../utils/toast';
import { useAuthStore } from '../store/authStore';
import { useThemeStore } from '../store/themeStore';
import { getColors } from '../constants/colors';

const emailSchema = z.object({
  email: z.string().email('Enter a valid email'),
});

const passwordSchema = z.object({
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .regex(/^(?=.*[A-Za-z])(?=.*\d).+$/, 'Must include letters and numbers'),
  confirmPassword: z.string().min(1, 'Please confirm your password'),
});

type EmailFormData = z.infer<typeof emailSchema>;
type PasswordFormData = z.infer<typeof passwordSchema>;

export const ResetPasswordScreen: React.FC = () => {
  const navigation = useNavigation();
  const checkEmailExists = useAuthStore(state => state.checkEmailExists);
  const updatePassword = useAuthStore(state => state.updatePassword);
  const getOldPassword = useAuthStore(state => state.getOldPassword);
  const theme = useThemeStore(state => state.theme);
  const colors = getColors(theme);
  const [step, setStep] = useState<'email' | 'password'>('email');
  const [userEmail, setUserEmail] = useState('');
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [passwordValue, setPasswordValue] = useState('');
  const [confirmPasswordValue, setConfirmPasswordValue] = useState('');
  const [passwordError, setPasswordError] = useState<string | undefined>();
  const [confirmPasswordError, setConfirmPasswordError] = useState<string | undefined>();

  const emailForm = useForm<EmailFormData>({
    resolver: zodResolver(emailSchema),
    mode: 'onChange',
    defaultValues: { email: '' },
  });

  const passwordForm = useForm<PasswordFormData>({
    resolver: zodResolver(passwordSchema),
    mode: 'onSubmit',
    defaultValues: { password: '', confirmPassword: '' },
  });

  const onEmailSubmit = async (data: EmailFormData) => {
    const exists = await checkEmailExists(data.email);
    if (exists) {
      setUserEmail(data.email);
      setPasswordValue('');
      setConfirmPasswordValue('');
      setPasswordError(undefined);
      setConfirmPasswordError(undefined);
      passwordForm.reset();
      setStep('password');
    } else {
      showError('Email not found. Please check your email address.');
    }
  };

  const validatePassword = (value: string) => {
    if (value.length === 0) {
      setPasswordError(undefined);
      return;
    }
    if (value.length < 8) {
      setPasswordError('Password must be at least 8 characters');
      return;
    }
    if (!/^(?=.*[A-Za-z])(?=.*\d).+$/.test(value)) {
      setPasswordError('Must include letters and numbers');
      return;
    }
    setPasswordError(undefined);
  };

  const validatePasswordMatch = (password: string, confirmValue: string) => {
    if (!confirmValue || confirmValue.length === 0) {
      setConfirmPasswordError(undefined);
      return;
    }
    if (password !== confirmValue) {
      setConfirmPasswordError('Passwords do not match');
      return;
    }
    setConfirmPasswordError(undefined);
  };

  const handlePasswordChange = (value: string) => {
    setPasswordValue(value);
    passwordForm.setValue('password', value, { shouldValidate: false });
    validatePassword(value);
    // Only validate password match if confirmPassword has a value
    if (confirmPasswordValue && confirmPasswordValue.length > 0) {
      validatePasswordMatch(value, confirmPasswordValue);
    }
  };

  const handleConfirmPasswordChange = (value: string) => {
    setConfirmPasswordValue(value);
    passwordForm.setValue('confirmPassword', value, { shouldValidate: false });
    // Use current passwordValue to validate match
    validatePasswordMatch(passwordValue, value);
  };

  const onPasswordSubmit = async () => {
    passwordForm.setValue('password', passwordValue);
    passwordForm.setValue('confirmPassword', confirmPasswordValue);

    const isValid = await passwordForm.trigger();

    if (!isValid) {
      const errors = passwordForm.formState.errors;
      if (errors.password) {
        setPasswordError(errors.password.message);
      }
      if (errors.confirmPassword) {
        setConfirmPasswordError(errors.confirmPassword.message);
      }
      return;
    }
    if (passwordValue !== confirmPasswordValue) {
      setConfirmPasswordError('Passwords do not match');
      return;
    }

    const oldPassword = await getOldPassword(userEmail);

    if (oldPassword && oldPassword === passwordValue) {
      showError('New password cannot be the same as your old password.');
      return;
    }

    const success = await updatePassword(userEmail, passwordValue);
    if (success) {
      showSuccess('Password updated successfully');
      navigation.goBack();
    } else {
      showError('Failed to update password. Please try again.');
    }
  };

  const isPasswordFormValid =
    passwordValue.length >= 8 &&
    /^(?=.*[A-Za-z])(?=.*\d).+$/.test(passwordValue) &&
    confirmPasswordValue.length > 0 &&
    passwordValue === confirmPasswordValue &&
    !passwordError &&
    !confirmPasswordError;

  return (
    <SafeAreaView
      style={[styles.safeArea, { backgroundColor: colors.background }]}
      edges={['bottom']}
    >
      <Header showBackButton onBackPress={() => navigation.goBack()} />
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          bounces={false}
        >
          <View style={styles.content}>
            <View
              style={[
                styles.formContainer,
                { backgroundColor: colors.surface, borderColor: colors.border },
              ]}
            >
              <Text style={[styles.title, { color: colors.textPrimary }]}>Password Reset</Text>
              {step === 'email' ? (
                <>
                  <Controller
                    control={emailForm.control}
                    name="email"
                    render={({ field: { onChange, onBlur, value } }) => (
                      <FormInput
                        label="Email Address"
                        placeholder="enter a email"
                        value={value}
                        onChangeText={onChange}
                        onBlur={onBlur}
                        keyboardType="email-address"
                        autoCapitalize="none"
                        autoComplete="email"
                        textContentType="emailAddress"
                        error={emailForm.formState.errors.email?.message}
                      />
                    )}
                  />

                  <Button
                    title="Reset Password"
                    onPress={emailForm.handleSubmit(onEmailSubmit)}
                    disabled={!emailForm.formState.isValid}
                    style={styles.submitButton}
                  />
                </>
              ) : (
                <>
                  <FormInput
                    label="New Password"
                    placeholder="enter a new password"
                    value={passwordValue}
                    onChangeText={handlePasswordChange}
                    secureTextEntry={!showNewPassword}
                    autoCapitalize="none"
                    autoComplete="password-new"
                    textContentType="newPassword"
                    error={passwordError}
                    showPasswordToggle
                    onTogglePasswordVisibility={() => setShowNewPassword(!showNewPassword)}
                    isPasswordVisible={showNewPassword}
                  />

                  <FormInput
                    label="Confirm Password"
                    placeholder="confirm your new password"
                    value={confirmPasswordValue}
                    onChangeText={handleConfirmPasswordChange}
                    secureTextEntry={!showConfirmPassword}
                    autoCapitalize="none"
                    autoComplete="password-new"
                    textContentType="newPassword"
                    error={confirmPasswordError}
                    showPasswordToggle
                    onTogglePasswordVisibility={() => setShowConfirmPassword(!showConfirmPassword)}
                    isPasswordVisible={showConfirmPassword}
                  />

                  <Button
                    title="Update Password"
                    onPress={onPasswordSubmit}
                    disabled={!isPasswordFormValid}
                    style={styles.submitButton}
                  />
                </>
              )}
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  container: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    padding: 20,
  },
  formContainer: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 28,
    width: '100%',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 8,
  },
  title: {
    fontSize: 26,
    fontWeight: '700',
    marginBottom: 24,
    textAlign: 'center',
    letterSpacing: -0.3,
  },
  cancelLink: {
    marginTop: 8,
    marginBottom: 16,
  },
  cancelText: {
    fontSize: 15,
    textDecorationLine: 'underline',
    fontWeight: '600',
  },
  submitButton: {
    marginTop: 8,
  },
});
