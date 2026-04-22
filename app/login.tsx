import { Link, router } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { Alert, Platform, Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { ThemedText } from '../components/themed-text';
import { ThemedView } from '../components/themed-view';
import { Fonts } from '../constants/theme';
import { useThemeColor } from '../hooks/use-theme-color';
import { supabase } from '../lib/supabase';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function LoginScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [resetLoading, setResetLoading] = useState(false);
  const [emailError, setEmailError] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const textColor = useThemeColor({}, 'text');
  const placeholderColor = useThemeColor({ light: '#9d8266', dark: '#bea896' }, 'icon');
  const panelColor = useThemeColor(
    { light: 'rgba(255, 255, 255, 0.95)', dark: 'rgba(43, 35, 52, 0.96)' },
    'background'
  );
  const inputColor = useThemeColor({ light: '#fff2df', dark: '#3f344d' }, 'background');
  const inputBorderColor = useThemeColor({ light: '#f3c08c', dark: '#6a5a79' }, 'icon');
  const accentColor = useThemeColor({ light: '#ea580c', dark: '#fdba74' }, 'tint');
  const accentStrong = useThemeColor({ light: '#f97316', dark: '#fb923c' }, 'tint');
  const subtitleColor = useThemeColor({ light: '#9a3412', dark: '#f9c68e' }, 'icon');
  const titleColor = useThemeColor({ light: '#7c2d12', dark: '#ffedd5' }, 'text');

  useEffect(() => {
    const checkAuth = async () => {
      const {
        data: { session }
      } = await supabase.auth.getSession();

      if (session && session.user.email_confirmed_at) {
        router.replace('/(tabs)' as any);
      }
    };

    checkAuth();
  }, []);

  const validateEmail = (value: string) => {
    if (!value.trim()) return 'Email is required';
    if (!EMAIL_REGEX.test(value.trim())) return 'Please enter a valid email address';
    return '';
  };

  const validatePassword = (value: string) => {
    if (!value) return 'Password is required';
    if (value.length < 8) return 'Password must be at least 8 characters';
    return '';
  };

  const getFriendlyError = (message: string) => {
    const normalized = message.toLowerCase();

    if (normalized.includes('invalid login credentials')) {
      return 'Email or password is incorrect.';
    }
    if (normalized.includes('email not confirmed')) {
      return 'Please verify your email first, then try again.';
    }
    if (normalized.includes('too many requests')) {
      return 'Too many attempts. Please wait a moment and try again.';
    }

    return message;
  };

  const getPasswordResetRedirectTo = () => {
    if (Platform.OS === 'web' && typeof window !== 'undefined') {
      return `${window.location.origin}/reset-password`;
    }

    return 'cherie://reset-password';
  };

  const isBusy = loading || resetLoading;
  const isLoginDisabled = isBusy || Boolean(validateEmail(email) || validatePassword(password));

  const handleLogin = async () => {
    const trimmedEmail = email.trim();
    const nextEmailError = validateEmail(trimmedEmail);
    const nextPasswordError = validatePassword(password);

    setEmailError(nextEmailError);
    setPasswordError(nextPasswordError);

    if (nextEmailError || nextPasswordError) {
      return;
    }

    setLoading(true);
    const { error } = await supabase.auth.signInWithPassword({
      email: trimmedEmail,
      password
    });
    setLoading(false);
    if (error) {
      Alert.alert('Login failed', getFriendlyError(error.message));
    } else {
      router.replace('/(tabs)' as any);
    }
  };

  const handleResetPassword = async () => {
    const trimmedEmail = email.trim();
    const nextEmailError = validateEmail(trimmedEmail);

    setEmailError(nextEmailError);

    if (nextEmailError) {
      return;
    }

    setResetLoading(true);
    const { error } = await supabase.auth.resetPasswordForEmail(trimmedEmail, {
      redirectTo: getPasswordResetRedirectTo()
    });
    setResetLoading(false);

    if (error) {
      Alert.alert('Reset email failed', error.message);
      return;
    }

    Alert.alert(
      'Check your email',
      'We sent a password reset link. Open it to set a new password.'
    );
  };

  return (
    <ThemedView style={styles.screen} lightColor='#f8f6f2' darkColor='#17151c'>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps='handled'
        showsVerticalScrollIndicator={false}>
        <View style={[styles.card, { backgroundColor: panelColor }]}>
          <ThemedText style={[styles.kicker, { color: accentColor }]}>CHERIE ALARM</ThemedText>
          <ThemedText style={[styles.title, { color: titleColor }]}>Wake Up Happy</ThemedText>
          <ThemedText style={[styles.subtitle, { color: subtitleColor }]}>
            Start your day with a calm, cheerful routine.
          </ThemedText>

          <TextInput
            style={[
              styles.input,
              {
                color: textColor,
                backgroundColor: inputColor,
                borderColor: inputBorderColor
              }
            ]}
            placeholder='Email'
            placeholderTextColor={placeholderColor}
            value={email}
            onChangeText={text => {
              setEmail(text);
              if (emailError) {
                setEmailError(validateEmail(text));
              }
            }}
            keyboardType='email-address'
            autoCapitalize='none'
            autoCorrect={false}
            editable={!isBusy}
          />
          {emailError ? <ThemedText style={styles.errorText}>{emailError}</ThemedText> : null}

          <View
            style={[styles.passwordRow, { backgroundColor: inputColor, borderColor: inputBorderColor }]}>
            <TextInput
              style={[styles.passwordInput, { color: textColor }]}
              placeholder='Password'
              placeholderTextColor={placeholderColor}
              value={password}
              onChangeText={text => {
                setPassword(text);
                if (passwordError) {
                  setPasswordError(validatePassword(text));
                }
              }}
              secureTextEntry={!showPassword}
              autoCapitalize='none'
              autoCorrect={false}
              editable={!isBusy}
            />
            <Pressable
              onPress={() => setShowPassword(prev => !prev)}
              disabled={isBusy}
              style={({ pressed }) => [
                styles.visibilityButton,
                { borderLeftColor: inputBorderColor },
                pressed && !isBusy ? styles.pressedState : undefined
              ]}>
              <ThemedText style={[styles.visibilityButtonText, { color: accentColor }]}>
                {showPassword ? 'Hide' : 'Show'}
              </ThemedText>
            </Pressable>
          </View>
          {passwordError ? <ThemedText style={styles.errorText}>{passwordError}</ThemedText> : null}

          <Pressable
            onPress={handleLogin}
            disabled={isLoginDisabled}
            style={({ pressed }) => [
              styles.primaryButton,
              { backgroundColor: accentStrong },
              isLoginDisabled ? styles.primaryButtonDisabled : undefined,
              pressed && !isLoginDisabled ? styles.pressedState : undefined
            ]}>
            <ThemedText style={styles.primaryButtonText}>
              {loading ? 'Logging in...' : 'Login'}
            </ThemedText>
          </Pressable>

          <Pressable
            onPress={handleResetPassword}
            disabled={isBusy}
            style={({ pressed }) => [
              styles.resetButton,
              pressed && !isBusy ? styles.pressedState : undefined
            ]}>
            <ThemedText style={[styles.resetButtonText, { color: accentColor }]}>
              {resetLoading ? 'Sending reset email...' : 'Forgot password?'}
            </ThemedText>
          </Pressable>

          <Link href={'/signup' as any} style={styles.link}>
            <ThemedText style={[styles.linkText, { color: subtitleColor }]}>
              Don&apos;t have an account? Sign up
            </ThemedText>
          </Link>
        </View>
      </ScrollView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20
  },
  card: {
    width: '100%',
    maxWidth: 430,
    borderRadius: 26,
    padding: 22,
    shadowColor: '#7c2d12',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.15,
    shadowRadius: 24,
    elevation: 8
  },
  kicker: {
    fontSize: 11,
    letterSpacing: 2,
    fontWeight: '700'
  },
  title: {
    marginTop: 6,
    fontSize: 34,
    lineHeight: 38,
    fontFamily: Fonts.rounded,
    fontWeight: '800'
  },
  subtitle: {
    marginTop: 6,
    marginBottom: 18,
    fontSize: 14,
    lineHeight: 20
  },
  input: {
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 11,
    marginBottom: 8,
    borderRadius: 14
  },
  passwordRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 14,
    marginBottom: 8
  },
  passwordInput: {
    flex: 1,
    paddingHorizontal: 12,
    paddingVertical: 11
  },
  visibilityButton: {
    borderLeftWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 11
  },
  visibilityButtonText: {
    fontWeight: '700'
  },
  errorText: {
    fontSize: 12,
    color: '#ef4444',
    marginBottom: 10
  },
  primaryButton: {
    marginTop: 6,
    borderRadius: 14,
    paddingVertical: 13,
    alignItems: 'center'
  },
  primaryButtonDisabled: {
    opacity: 0.45
  },
  primaryButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700'
  },
  pressedState: {
    opacity: 0.82
  },
  resetButton: {
    marginTop: 14,
    alignItems: 'center'
  },
  resetButtonText: {
    fontWeight: '600'
  },
  link: {
    marginTop: 18,
    alignSelf: 'center'
  },
  linkText: {
    fontWeight: '600',
    textAlign: 'center'
  }
});
