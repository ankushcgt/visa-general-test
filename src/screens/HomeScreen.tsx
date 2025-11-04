import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { Button } from '../components/Button';
import { Header } from '../components/Header';
import { showSuccess } from '../utils/toast';
import { useAuthStore } from '../store/authStore';
import { useThemeStore } from '../store/themeStore';
import { getColors } from '../constants/colors';

export const HomeScreen: React.FC = () => {
  const navigation = useNavigation();
  const user = useAuthStore(state => state.user);
  const logout = useAuthStore(state => state.logout);
  const theme = useThemeStore(state => state.theme);
  const colors = getColors(theme);

  const handleLogout = async () => {
    await logout();
    showSuccess('Logged out successfully');
    navigation.navigate('Login' as never);
  };

  if (!user) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <Header />
        <View style={styles.errorContainer}>
          <Text style={[styles.errorText, { color: colors.error }]}>No user data available</Text>
          <Button title="Go to Login" onPress={() => navigation.navigate('Login' as never)} />
        </View>
      </View>
    );
  }

  const initials =
    `${user.firstName?.[0] ?? user.email[0]}${user.lastName?.[0] ?? ''}`.toUpperCase();

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Header
        rightAction={
          <TouchableOpacity
            onPress={handleLogout}
            accessibilityLabel="Logout"
            accessibilityRole="button"
            accessibilityHint="Log out of your account"
            style={[styles.logoutIconButton, { backgroundColor: colors.error }]}
          >
            <Ionicons name="log-out-outline" size={20} color={colors.textInverse} />
          </TouchableOpacity>
        }
      />
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        bounces={true}
        scrollEventThrottle={16}
      >
        <View
          style={[
            styles.profileContainer,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <View style={styles.headerRow}>
            <Text style={[styles.title, { color: colors.textPrimary }]} accessibilityRole="header">
              Profile
            </Text>
          </View>

          <View
            style={[
              styles.avatar,
              { backgroundColor: colors.primary + '15', borderColor: colors.primary },
            ]}
          >
            <Text style={[styles.avatarText, { color: colors.primary }]}>{initials}</Text>
          </View>

          <View style={styles.infoSection}>
            <View style={[styles.infoRow, { borderBottomColor: colors.border }]}>
              <Text style={[styles.label, { color: colors.textSecondary }]}>Email:</Text>
              <Text style={[styles.value, { color: colors.textPrimary }]} testID="profile-email">
                {user.email}
              </Text>
            </View>

            <View style={[styles.infoRow, { borderBottomColor: colors.border }]}>
              <Text style={[styles.label, { color: colors.textSecondary }]}>First Name:</Text>
              <Text
                style={[styles.value, { color: colors.textPrimary }]}
                testID="profile-first-name"
              >
                {user.firstName}
              </Text>
            </View>

            <View style={[styles.infoRow, { borderBottomColor: colors.border }]}>
              <Text style={[styles.label, { color: colors.textSecondary }]}>Last Name:</Text>
              <Text
                style={[styles.value, { color: colors.textPrimary }]}
                testID="profile-last-name"
              >
                {user.lastName}
              </Text>
            </View>

            <View style={[styles.infoRow, { borderBottomColor: colors.border }]}>
              <Text style={[styles.label, { color: colors.textSecondary }]}>Phone No:</Text>
              <Text style={[styles.value, { color: colors.textPrimary }]} testID="profile-phone">
                {user.phoneNumber}
              </Text>
            </View>
          </View>
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  content: {
    flexGrow: 1,
    paddingHorizontal: 20,
    paddingTop: 24,
    paddingBottom: 40,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  profileContainer: {
    borderRadius: 16,
    padding: 28,
    marginTop: 20,
    borderWidth: 1,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 8,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    textAlign: 'left',
    letterSpacing: -0.3,
  },
  logoutIconButton: {
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 4,
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    alignSelf: 'center',
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 20,
    borderWidth: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  avatarText: {
    fontSize: 28,
    fontWeight: '700',
  },
  infoSection: {
    marginTop: 12,
    marginBottom: 12,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 16,
    borderBottomWidth: 1,
  },
  label: {
    fontSize: 15,
    fontWeight: '600',
    flex: 1,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  value: {
    fontSize: 16,
    flex: 2,
    textAlign: 'right',
    fontWeight: '500',
  },
  errorText: {
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 20,
  },
});
