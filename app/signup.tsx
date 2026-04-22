import { Link, router } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { Alert, Platform, Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { ThemedText } from '../components/themed-text';
import { ThemedView } from '../components/themed-view';
import { Fonts } from '../constants/theme';
import { useThemeColor } from '../hooks/use-theme-color';
import { supabase } from '../lib/supabase';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function SignupScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [emailError, setEmailError] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [confirmPasswordError, setConfirmPasswordError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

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
    if (!value.trim()) {
      return 'Email is required';
    }
    if (!EMAIL_REGEX.test(value.trim())) {
      return 'Please enter a valid email address';
    }
    return '';
  };

  const validatePassword = (value: string) => {
    if (!value) {
      return 'Password is required';
    }
    if (value.length < 8) {
      return 'Password must be at least 8 characters long';
    }
    if (!/\d/.test(value)) {
      return 'Password must contain at least one number';
    }
    if (!/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(value)) {
      return 'Password must contain at least one special character';
    }
    return '';
  };

  const validateConfirmPassword = (value: string, currentPassword: string) => {
    if (!value) {
      return 'Please confirm your password';
    }
    if (value !== currentPassword) {
      return 'Passwords do not match';
    }
    return '';
  };

  const getFriendlySignupError = (message: string) => {
    const normalized = message.toLowerCase();

    if (normalized.includes('already registered')) {
      return 'This email is already registered. Please log in instead.';
    }
    if (normalized.includes('invalid email')) {
      return 'Please check your email address and try again.';
    }
    if (normalized.includes('password')) {
      return 'Please check your password requirements and try again.';
    }

    return message;
  };

  const getEmailRedirectTo = () => {
    if (Platform.OS === 'web' && typeof window !== 'undefined') {
      return `${window.location.origin}/auth/callback`;
    }

    return 'cherie://auth/callback';
  };

  const handleSignup = async () => {
    const trimmedEmail = email.trim();
    const nextEmailError = validateEmail(trimmedEmail);
    const nextPasswordError = validatePassword(password);
    const nextConfirmPasswordError = validateConfirmPassword(confirmPassword, password);

    setEmailError(nextEmailError);
    setPasswordError(nextPasswordError);
    setConfirmPasswordError(nextConfirmPasswordError);

    if (nextEmailError || nextPasswordError || nextConfirmPasswordError) {
      return;
    }

    setLoading(true);
    const emailRedirectTo = getEmailRedirectTo();
    const { error } = await supabase.auth.signUp({
      email: trimmedEmail,
      password,
      options: {
        emailRedirectTo
      }
    });
    setLoading(false);
    if (error) {
      Alert.alert('Signup failed', getFriendlySignupError(error.message));
    } else {
      Alert.alert(
        'Success',
        'Account created! Please check your email to confirm your account.'
      );
    }
  };

  const isSignupDisabled =
    loading ||
    Boolean(
      validateEmail(email) ||
        validatePassword(password) ||
        validateConfirmPassword(confirmPassword, password)
    );

  return (
    <ThemedView style={styles.screen} lightColor='#f8f6f2' darkColor='#17151c'>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps='handled'
        showsVerticalScrollIndicator={false}>
        <View style={[styles.card, { backgroundColor: panelColor }]}>
          <ThemedText style={[styles.kicker, { color: accentColor }]}>CHERIE ALARM</ThemedText>
          <ThemedText style={[styles.title, { color: titleColor }]}>Build Your Sunrise</ThemedText>
          <ThemedText style={[styles.subtitle, { color: subtitleColor }]}>
            Create an account and make every morning feel lighter.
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
            editable={!loading}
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
                if (confirmPassword) {
                  setConfirmPasswordError(validateConfirmPassword(confirmPassword, text));
                }
              }}
              secureTextEntry={!showPassword}
              autoCapitalize='none'
              autoCorrect={false}
              editable={!loading}
            />
            <Pressable
              onPress={() => setShowPassword(prev => !prev)}
              disabled={loading}
              style={({ pressed }) => [
                styles.visibilityButton,
                { borderLeftColor: inputBorderColor },
                pressed && !loading ? styles.pressedState : undefined
              ]}>
              <ThemedText style={[styles.visibilityButtonText, { color: accentColor }]}>
                {showPassword ? 'Hide' : 'Show'}
              </ThemedText>
            </Pressable>
          </View>
          {passwordError ? <ThemedText style={styles.errorText}>{passwordError}</ThemedText> : null}

          <View
            style={[styles.passwordRow, { backgroundColor: inputColor, borderColor: inputBorderColor }]}>
            <TextInput
              style={[styles.passwordInput, { color: textColor }]}
              placeholder='Confirm Password'
              placeholderTextColor={placeholderColor}
              value={confirmPassword}
              onChangeText={text => {
                setConfirmPassword(text);
                if (confirmPasswordError) {
                  setConfirmPasswordError(validateConfirmPassword(text, password));
                }
              }}
              secureTextEntry={!showConfirmPassword}
              autoCapitalize='none'
              autoCorrect={false}
              editable={!loading}
            />
            <Pressable
              onPress={() => setShowConfirmPassword(prev => !prev)}
              disabled={loading}
              style={({ pressed }) => [
                styles.visibilityButton,
                { borderLeftColor: inputBorderColor },
                pressed && !loading ? styles.pressedState : undefined
              ]}>
              <ThemedText style={[styles.visibilityButtonText, { color: accentColor }]}>
                {showConfirmPassword ? 'Hide' : 'Show'}
              </ThemedText>
            </Pressable>
          </View>
          {confirmPasswordError ? (
            <ThemedText style={styles.errorText}>{confirmPasswordError}</ThemedText>
          ) : null}

          <Pressable
            onPress={handleSignup}
            disabled={isSignupDisabled}
            style={({ pressed }) => [
              styles.primaryButton,
              { backgroundColor: accentStrong },
              isSignupDisabled ? styles.primaryButtonDisabled : undefined,
              pressed && !isSignupDisabled ? styles.pressedState : undefined
            ]}>
            <ThemedText style={styles.primaryButtonText}>
              {loading ? 'Signing up...' : 'Sign Up'}
            </ThemedText>
          </Pressable>

          <Link href={'/login' as any} style={styles.link}>
            <ThemedText style={[styles.linkText, { color: subtitleColor }]}>
              Already have an account? Login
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
  link: {
    marginTop: 18,
    alignSelf: 'center'
  },
  linkText: {
    fontWeight: '600',
    textAlign: 'center'
  }
});
