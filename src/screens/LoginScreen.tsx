import React, { useState } from 'react';
import { View, Text, StyleSheet, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useNavigation } from '@react-navigation/native';
import { FormInput } from '../components/FormInput';
import { Button } from '../components/Button';
import { Header } from '../components/Header';
import { loginSchema, LoginFormData } from '../utils/validation';
import { useAuthStore } from '../store/authStore';
import { useThemeStore } from '../store/themeStore';
import { showSuccess, showError } from '../utils/toast';
import { getColors } from '../constants/colors';

export const LoginScreen: React.FC = () => {
  const navigation = useNavigation();
  const login = useAuthStore(state => state.login);
  const isLockedOut = useAuthStore(state => state.isLockedOut);
  const failedLoginAttempts = useAuthStore(state => state.failedLoginAttempts);
  const maxFailedAttempts = useAuthStore(state => state.maxFailedAttempts);
  const theme = useThemeStore(state => state.theme);
  const colors = getColors(theme);
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const {
    control,
    handleSubmit,
    formState: { errors, isValid },
    reset,
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    mode: 'onChange',
    defaultValues: {
      email: '',
      password: '',
    },
  });

  const onSubmit = async (data: LoginFormData) => {
    const locked = await isLockedOut(data.email);
    if (locked) {
      showError(
        'Too many failed login attempts. Your account has been blocked for 5 minutes. Please try again later.',
      );
      return;
    }

    setIsLoading(true);
    try {
      const success = await login(data.email, data.password);
      if (success) {
        showSuccess('Signed in successfully');
        navigation.navigate('Home' as never);
      } else {
        const remaining = maxFailedAttempts - failedLoginAttempts - 1;
        if (remaining > 0) {
          showError(
            `Invalid email or password. ${remaining} attempt${remaining !== 1 ? 's' : ''} remaining.`,
          );
        } else {
          showError(
            'Too many failed login attempts. Your account has been locked  blocked for 5 minutes.',
          );
        }
        reset({ email: '', password: '' });
      }
    } catch (error) {
      showError('An error occurred. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <SafeAreaView
      style={[styles.safeArea, { backgroundColor: colors.background }]}
      edges={['bottom']}
    >
      <Header />
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
      >
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          bounces={true}
          scrollEventThrottle={16}
        >
          <View style={styles.content}>
            <View
              style={[
                styles.formContainer,
                { backgroundColor: colors.surface, borderColor: colors.border },
              ]}
            >
              <Text
                style={[styles.title, { color: colors.textPrimary }]}
                accessibilityRole="header"
              >
                Sign In
              </Text>
              <Controller
                control={control}
                name="email"
                render={({ field: { onChange, onBlur, value } }) => (
                  <FormInput
                    label="Email Address"
                    placeholder="enter your email"
                    value={value}
                    onChangeText={onChange}
                    onBlur={onBlur}
                    keyboardType="email-address"
                    autoCapitalize="none"
                    autoComplete="email"
                    textContentType="emailAddress"
                    error={errors.email?.message}
                    testID="login-email-input"
                  />
                )}
              />

              <Controller
                control={control}
                name="password"
                render={({ field: { onChange, onBlur, value } }) => (
                  <FormInput
                    label="Password"
                    placeholder="enter your password"
                    value={value}
                    onChangeText={onChange}
                    onBlur={onBlur}
                    secureTextEntry={!showPassword}
                    autoCapitalize="none"
                    autoComplete="password"
                    textContentType="password"
                    error={errors.password?.message}
                    testID="login-password-input"
                    showPasswordToggle
                    onTogglePasswordVisibility={() => setShowPassword(!showPassword)}
                    isPasswordVisible={showPassword}
                  />
                )}
              />

              <Button
                title="Sign In"
                onPress={handleSubmit(onSubmit)}
                disabled={!isValid}
                loading={isLoading}
                testID="login-button"
                style={styles.submitButton}
              />

              <View style={styles.linksContainer}>
                <Text
                  style={[styles.forgotLink, { color: colors.primary }]}
                  onPress={() => navigation.navigate('ResetPassword' as never)}
                  accessibilityRole="link"
                  accessibilityLabel="Forgot your password? Reset it here"
                  accessibilityHint="Navigate to password reset screen"
                >
                  Forgot your password? Reset it here
                </Text>
                <Text
                  style={[styles.registerLink, { color: colors.primary }]}
                  onPress={() => navigation.navigate('Registration' as never)}
                  accessibilityRole="link"
                  accessibilityLabel="No account? Register here"
                  accessibilityHint="Navigate to registration screen"
                >
                  No account? Register here
                </Text>
              </View>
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
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 40,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    minHeight: '100%',
  },
  header: {
    marginBottom: 32,
    alignItems: 'center',
  },
  formContainer: {
    borderRadius: 16,
    padding: 28,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 8,
    borderWidth: 1,
  },
  title: {
    fontSize: 26,
    fontWeight: '700',
    marginBottom: 28,
    textAlign: 'center',
    letterSpacing: -0.3,
  },
  submitButton: {
    marginTop: 8,
    marginBottom: 20,
  },
  linksContainer: {
    gap: 12,
  },
  registerLink: {
    textAlign: 'center',
    fontSize: 15,
    fontWeight: '600',
    textDecorationLine: 'underline',
  },
  forgotLink: {
    textAlign: 'center',
    fontSize: 15,
    fontWeight: '600',
    textDecorationLine: 'underline',
  },
});
