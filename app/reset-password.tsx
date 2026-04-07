import { router } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Button, StyleSheet, TextInput } from 'react-native';
import { ThemedText } from '../components/themed-text';
import { ThemedView } from '../components/themed-view';
import { useThemeColor } from '../hooks/use-theme-color';
import { supabase } from '../lib/supabase';

const validatePassword = (value: string) => {
  if (!value) return 'New password is required';
  if (value.length < 8) return 'Password must be at least 8 characters';
  return '';
};

export default function ResetPasswordScreen() {
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [loading, setLoading] = useState(false);
  const [checkingSession, setCheckingSession] = useState(true);
  const [hasRecoverySession, setHasRecoverySession] = useState(false);

  const textColor = useThemeColor({}, 'text');

  useEffect(() => {
    let mounted = true;

    const checkSession = async () => {
      const {
        data: { session }
      } = await supabase.auth.getSession();

      if (!mounted) return;

      setHasRecoverySession(!!session);
      setCheckingSession(false);
    };

    checkSession();

    const {
      data: { subscription }
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!mounted) return;
      setHasRecoverySession(!!session);
      setCheckingSession(false);
    });

    const timerId = setTimeout(checkSession, 1500);

    return () => {
      mounted = false;
      clearTimeout(timerId);
      subscription.unsubscribe();
    };
  }, []);

  const handleUpdatePassword = async () => {
    const nextPasswordError = validatePassword(password);

    setPasswordError(nextPasswordError);
    if (nextPasswordError) {
      return;
    }

    if (password !== confirmPassword) {
      Alert.alert('Error', 'Passwords do not match');
      return;
    }

    setLoading(true);
    const { error } = await supabase.auth.updateUser({
      password
    });
    setLoading(false);

    if (error) {
      Alert.alert('Update failed', error.message);
      return;
    }

    await supabase.auth.signOut();
    Alert.alert('Success', 'Password updated. Please log in with your new password.');
    router.replace('/login' as any);
  };

  if (checkingSession) {
    return (
      <ThemedView style={styles.centered}>
        <ActivityIndicator size='large' />
        <ThemedText style={styles.infoText}>Checking reset link...</ThemedText>
      </ThemedView>
    );
  }

  if (!hasRecoverySession) {
    return (
      <ThemedView style={styles.centered}>
        <ThemedText style={styles.title}>Reset link is invalid or expired</ThemedText>
        <ThemedText style={styles.infoText}>
          Request a new password reset email from the login screen.
        </ThemedText>
        <Button title='Back to Login' onPress={() => router.replace('/login' as any)} />
      </ThemedView>
    );
  }

  return (
    <ThemedView style={styles.container}>
      <ThemedText style={styles.title}>Set New Password</ThemedText>
      <TextInput
        style={[styles.input, { color: textColor }]}
        placeholder='New Password'
        secureTextEntry
        value={password}
        onChangeText={text => {
          setPassword(text);
          if (passwordError) {
            setPasswordError(validatePassword(text));
          }
        }}
      />
      {passwordError ? <ThemedText style={styles.errorText}>{passwordError}</ThemedText> : null}
      <TextInput
        style={[styles.input, { color: textColor }]}
        placeholder='Confirm New Password'
        secureTextEntry
        value={confirmPassword}
        onChangeText={setConfirmPassword}
      />
      <Button
        title={loading ? 'Updating...' : 'Update Password'}
        onPress={handleUpdatePassword}
        disabled={loading}
      />
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    padding: 20
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    textAlign: 'center',
    marginBottom: 16
  },
  infoText: {
    textAlign: 'center',
    marginBottom: 16
  },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    padding: 10,
    marginBottom: 10,
    borderRadius: 5
  },
  errorText: {
    fontSize: 12,
    color: '#ff4444',
    marginBottom: 10
  }
});
