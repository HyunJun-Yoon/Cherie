import { Link, router } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { Alert, Button, Platform, Pressable, StyleSheet, TextInput } from 'react-native';
import { ThemedText } from '../components/themed-text';
import { ThemedView } from '../components/themed-view';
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

  const textColor = useThemeColor({}, 'text');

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
    <ThemedView style={styles.container}>
      <ThemedText style={styles.title}>Login</ThemedText>
      <TextInput
        style={[styles.input, { color: textColor }]}
        placeholder='Email'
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
      />
      {emailError ? <ThemedText style={styles.errorText}>{emailError}</ThemedText> : null}
      <TextInput
        style={[styles.input, { color: textColor }]}
        placeholder='Password'
        value={password}
        onChangeText={text => {
          setPassword(text);
          if (passwordError) {
            setPasswordError(validatePassword(text));
          }
        }}
        secureTextEntry
      />
      {passwordError ? <ThemedText style={styles.errorText}>{passwordError}</ThemedText> : null}
      <Button
        title={loading ? 'Logging in...' : 'Login'}
        onPress={handleLogin}
        disabled={loading || resetLoading}
      />
      <Pressable
        onPress={handleResetPassword}
        disabled={loading || resetLoading}
        style={styles.resetButton}>
        <ThemedText style={styles.resetButtonText}>
          {resetLoading ? 'Sending reset email...' : 'Forgot password?'}
        </ThemedText>
      </Pressable>
      <Link href={'/signup' as any} style={styles.link}>
        <ThemedText>Don&apos;t have an account? Sign up</ThemedText>
      </Link>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    padding: 20
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 20
  },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    padding: 10,
    marginBottom: 8,
    borderRadius: 5
  },
  errorText: {
    fontSize: 12,
    color: '#ff4444',
    marginBottom: 10
  },
  resetButton: {
    marginTop: 14,
    alignItems: 'center'
  },
  resetButtonText: {
    color: '#2563eb',
    fontWeight: '600'
  },
  link: {
    marginTop: 16,
    textAlign: 'center'
  }
});
