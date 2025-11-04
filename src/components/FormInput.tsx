import React, { useState } from 'react';
import { TextInput, Text, StyleSheet, View, TextInputProps, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useThemeStore } from '../store/themeStore';
import { getColors } from '../constants/colors';

interface FormInputProps extends TextInputProps {
  label: string;
  error?: string;
  testID?: string;
  showPasswordToggle?: boolean;
  onTogglePasswordVisibility?: () => void;
  isPasswordVisible?: boolean;
}

export const FormInput: React.FC<FormInputProps> = ({
  label,
  error,
  testID,
  showPasswordToggle,
  onTogglePasswordVisibility,
  isPasswordVisible,
  ...props
}) => {
  const [isFocused, setIsFocused] = useState(false);
  const theme = useThemeStore(state => state.theme);
  const colors = getColors(theme);

  return (
    <View style={styles.container}>
      <Text
        style={[styles.label, { color: colors.textPrimary }, error && { color: colors.error }]}
        accessibilityLabel={label}
        accessibilityRole="text"
      >
        {label}
      </Text>
      <View
        style={[
          styles.inputWrapper,
          {
            borderColor: error ? colors.borderError : colors.inputBorder,
            backgroundColor: colors.inputBackground,
          },
          isFocused && !error && { borderColor: colors.borderFocus, shadowColor: colors.primary },
          error && { borderColor: colors.borderError, shadowColor: colors.error },
        ]}
      >
        <TextInput
          style={[
            styles.input,
            { color: colors.textPrimary },
            error && styles.inputError,
            showPasswordToggle && styles.inputWithToggle,
            props.style,
          ]}
          placeholderTextColor={props.placeholderTextColor || colors.inputPlaceholder}
          accessibilityLabel={props.accessibilityLabel || label}
          accessibilityHint={error || `Enter your ${label.toLowerCase()}`}
          testID={testID}
          value={props.value}
          defaultValue={props.defaultValue}
          onChangeText={props.onChangeText}
          onBlur={e => {
            setIsFocused(false);
            props.onBlur?.(e);
          }}
          onFocus={e => {
            setIsFocused(true);
            props.onFocus?.(e);
          }}
          editable={props.editable !== false}
          secureTextEntry={props.secureTextEntry}
          placeholder={props.placeholder}
          keyboardType={props.keyboardType}
          autoCapitalize={props.autoCapitalize}
          autoCorrect={props.autoCorrect}
          autoComplete={props.autoComplete}
          textContentType={props.textContentType}
          maxLength={props.maxLength}
          returnKeyType={props.returnKeyType}
          onSubmitEditing={props.onSubmitEditing}
          blurOnSubmit={props.blurOnSubmit}
          selectTextOnFocus={props.selectTextOnFocus}
        />
        {showPasswordToggle && (
          <TouchableOpacity
            onPress={onTogglePasswordVisibility}
            style={styles.eyeIcon}
            accessibilityLabel={isPasswordVisible ? 'Hide password' : 'Show password'}
            accessibilityRole="button"
            accessibilityHint="Toggle password visibility"
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <Ionicons
              name={isPasswordVisible ? 'eye' : 'eye-off'}
              size={18}
              color={isPasswordVisible ? colors.primary : colors.textSecondary}
            />
          </TouchableOpacity>
        )}
      </View>
      {error && (
        <View style={styles.errorContainer} accessibilityRole="alert">
          <Ionicons name="alert-circle" size={16} color={colors.error} />
          <Text style={[styles.errorText, { color: colors.error }]}>{error}</Text>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: 20,
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
    marginBottom: 8,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  inputWrapper: {
    position: 'relative',
    borderWidth: 1.5,
    borderRadius: 8,
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 1,
    shadowRadius: 2,
    elevation: 1,
  },
  input: {
    paddingVertical: 14,
    paddingHorizontal: 16,
    fontSize: 16,
    backgroundColor: 'transparent',
    minHeight: 52,
    fontWeight: '500',
  },
  inputWithToggle: {
    paddingRight: 50,
  },
  inputError: {},
  eyeIcon: {
    position: 'absolute',
    right: 14,
    top: 12,
    padding: 4,
    minWidth: 30,
    minHeight: 30,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 18,
  },
  errorContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 6,
    gap: 6,
  },
  errorText: {
    fontSize: 13,
    fontWeight: '500',
    flex: 1,
  },
});
