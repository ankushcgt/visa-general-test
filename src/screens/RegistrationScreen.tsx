import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Alert,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useNavigation } from '@react-navigation/native';
import { FormInput } from '../components/FormInput';
import { Button } from '../components/Button';
import { registrationSchema, RegistrationFormData } from '../utils/validation';
import { useAuthStore } from '../store/authStore';
import { useThemeStore } from '../store/themeStore';
import { storage } from '../utils/storage';
import { showSuccess, showError } from '../utils/toast';
import { getColors } from '../constants/colors';

export const RegistrationScreen: React.FC = () => {
  const navigation = useNavigation();
  const register = useAuthStore(state => state.register);
  const theme = useThemeStore(state => state.theme);
  const toggleTheme = useThemeStore(state => state.toggleTheme);
  const colors = getColors(theme);

  const {
    control,
    handleSubmit,
    formState: { errors, isValid },
    watch,
    setValue,
    trigger,
  } = useForm<RegistrationFormData>({
    resolver: zodResolver(registrationSchema),
    mode: 'onChange',
    defaultValues: {
      email: '',
      password: '',
      confirmPassword: '',
      firstName: '',
      lastName: '',
      phoneNumber: '',
    },
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  useEffect(() => {
    const loadDraft = async () => {
      try {
        const session = await storage.getSession();
        const hasUsers = await storage.getAllUsers();
        const hasAnyUsers = Object.keys(hasUsers).length > 0;

        if (!session && !hasAnyUsers) {
          await storage.clearRegistrationDraft();
          return;
        }

        const draft = await storage.getRegistrationDraft();
        if (draft) {
          const data = JSON.parse(draft);
          const fieldsToValidate: (keyof RegistrationFormData)[] = [];

          Object.keys(data).forEach(key => {
            const fieldKey = key as keyof RegistrationFormData;
            const value = data[fieldKey];

            if (value && value.toString().trim().length > 0) {
              setValue(fieldKey, value, { shouldValidate: false });
              fieldsToValidate.push(fieldKey);
            } else {
              setValue(fieldKey, '', { shouldValidate: false });
            }
          });

          if (fieldsToValidate.length > 0) {
            await trigger(fieldsToValidate);
          }
        }
      } catch (error) {
        console.error('Error loading draft:', error);
      }
    };
    loadDraft();
  }, [setValue, trigger]);

  useEffect(() => {
    const subscription = watch(async value => {
      try {
        await storage.saveRegistrationDraft(JSON.stringify(value));
      } catch (error) {
        console.error('Error saving draft:', error);
      }
    });
    return () => subscription.unsubscribe();
  }, [watch]);

  const onSubmit = async (data: RegistrationFormData) => {
    try {
      await register(data);
      showSuccess('User successfully registered');
      await storage.clearRegistrationDraft();
      navigation.navigate('Login' as never);
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : 'Failed to register. Please try again.';
      showError(errorMessage);
    }
  };

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]}>
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 100 : 0}
      >
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          bounces={true}
          scrollEventThrottle={16}
        >
          <View style={styles.themeToggleContainer}>
            <TouchableOpacity
              onPress={toggleTheme}
              style={[styles.themeToggle, { backgroundColor: colors.surface }]}
              accessibilityLabel={
                theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'
              }
              accessibilityRole="button"
              accessibilityHint="Toggle between light and dark theme"
            >
              <Ionicons
                name={theme === 'dark' ? 'sunny' : 'moon'}
                size={20}
                color={colors.primary}
              />
            </TouchableOpacity>
          </View>

          <View
            style={[
              styles.formContainer,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <Text style={[styles.title, { color: colors.textPrimary }]} accessibilityRole="header">
              Account Setup
            </Text>

            <Controller
              control={control}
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
                  error={errors.email?.message}
                  testID="email-input"
                />
              )}
            />

            <Controller
              control={control}
              name="password"
              render={({ field: { onChange, onBlur, value } }) => {
                const confirmPasswordValue = watch('confirmPassword');
                return (
                  <FormInput
                    label="Password"
                    placeholder="enter a password"
                    value={value}
                    onChangeText={text => {
                      onChange(text);
                      if (confirmPasswordValue && confirmPasswordValue.length > 0) {
                        trigger('confirmPassword');
                      }
                    }}
                    onBlur={onBlur}
                    secureTextEntry={!showPassword}
                    autoCapitalize="none"
                    autoComplete="password-new"
                    textContentType="newPassword"
                    error={errors.password?.message}
                    testID="password-input"
                    showPasswordToggle
                    onTogglePasswordVisibility={() => setShowPassword(!showPassword)}
                    isPasswordVisible={showPassword}
                  />
                );
              }}
            />

            <Controller
              control={control}
              name="confirmPassword"
              render={({ field: { onChange, onBlur, value } }) => (
                <FormInput
                  label="Confirm Password"
                  placeholder="confirm your password"
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  secureTextEntry={!showConfirmPassword}
                  autoCapitalize="none"
                  autoComplete="password-new"
                  textContentType="newPassword"
                  error={errors.confirmPassword?.message}
                  testID="confirm-password-input"
                  showPasswordToggle
                  onTogglePasswordVisibility={() => setShowConfirmPassword(!showConfirmPassword)}
                  isPasswordVisible={showConfirmPassword}
                />
              )}
            />

            <Controller
              control={control}
              name="firstName"
              render={({ field: { onChange, onBlur, value } }) => (
                <FormInput
                  label="First Name"
                  placeholder="enter your first name"
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  autoCapitalize="words"
                  autoComplete="given-name"
                  textContentType="givenName"
                  error={errors.firstName?.message}
                  testID="first-name-input"
                />
              )}
            />

            <Controller
              control={control}
              name="lastName"
              render={({ field: { onChange, onBlur, value } }) => (
                <FormInput
                  label="Last Name"
                  placeholder="enter your last name"
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  autoCapitalize="words"
                  autoComplete="family-name"
                  textContentType="familyName"
                  error={errors.lastName?.message}
                  testID="last-name-input"
                />
              )}
            />

            <Controller
              control={control}
              name="phoneNumber"
              render={({ field: { onChange, onBlur, value } }) => (
                <FormInput
                  label="Phone Number"
                  placeholder="enter a phone number"
                  value={value}
                  onChangeText={text => onChange(text.replace(/\D/g, '').slice(0, 10))}
                  onBlur={() => {
                    onBlur();
                    trigger('phoneNumber');
                  }}
                  keyboardType="number-pad"
                  autoComplete="tel"
                  textContentType="telephoneNumber"
                  maxLength={10}
                  error={errors.phoneNumber?.message}
                  testID="phone-input"
                />
              )}
            />

            <Button
              title="Save & Start"
              onPress={handleSubmit(onSubmit)}
              disabled={!isValid}
              testID="submit-button"
              style={styles.submitButton}
            />
          </View>

          <Text
            style={[styles.loginLink, { color: colors.primary }]}
            onPress={() => navigation.navigate('Login' as never)}
            accessibilityRole="link"
            accessibilityLabel="Already registered? Sign in here"
          >
            Already registered? Sign in here
          </Text>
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
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 40,
  },
  themeToggleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    paddingHorizontal: 0,
    paddingVertical: 12,
    marginBottom: 20,
  },
  themeToggle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  formContainer: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 28,
    width: '100%',
    marginBottom: 20,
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
    fontSize: 28,
    fontWeight: '700',
    marginBottom: 28,
    textAlign: 'center',
    letterSpacing: -0.3,
  },
  submitButton: {
    marginTop: 8,
  },
  loginLink: {
    textAlign: 'right',
    fontSize: 15,
    paddingHorizontal: 4,
    fontWeight: '600',
    textDecorationLine: 'underline',
  },
});
