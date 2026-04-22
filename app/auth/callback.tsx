import { router } from 'expo-router';
import { useEffect } from 'react';
import { ActivityIndicator, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ThemedText } from '../../components/themed-text';
import { ThemedView } from '../../components/themed-view';
import { supabase } from '../../lib/supabase';

export default function AuthCallbackScreen() {
  const insets = useSafeAreaInsets();

  useEffect(() => {
    let isMounted = true;

    const handleAuthCallback = () => {
      try {
        // Wait a bit for the session to be set after verification
        const timerId = setTimeout(async () => {
          try {
            const {
              data: { session }
            } = await supabase.auth.getSession();

            if (!isMounted) return;

            if (session && session.user.email_confirmed_at) {
              router.replace('/(tabs)');
            } else {
              router.replace('/');
            }
          } catch (error) {
            console.error('Auth callback error:', error);
            router.replace('/');
          }
        }, 1000);

        return () => clearTimeout(timerId);
      } catch (error) {
        console.error('Auth callback error:', error);
        router.replace('/');
      }
    };

    const cleanup = handleAuthCallback();

    return () => {
      isMounted = false;
      cleanup?.();
    };
  }, []);

  return (
    <ThemedView
      style={[styles.container, { paddingTop: insets.top, paddingBottom: insets.bottom }]}>
      <ActivityIndicator size='large' />
      <ThemedText style={styles.text}>Verifying your email...</ThemedText>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center'
  },
  text: {
    marginTop: 16,
    fontSize: 16
  }
});
