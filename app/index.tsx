import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet } from 'react-native';
import { ThemedView } from '../components/themed-view';
import { supabase } from '../lib/supabase';

export default function IndexScreen() {
  const [checkingAuth, setCheckingAuth] = useState(true);

  useEffect(() => {
    let mounted = true;

    const routeBySession = async () => {
      const {
        data: { session }
      } = await supabase.auth.getSession();

      if (!mounted) return;

      if (session && session.user.email_confirmed_at) {
        router.replace('/(tabs)' as any);
      } else {
        router.replace('/login' as any);
      }

      setCheckingAuth(false);
    };

    routeBySession();

    const {
      data: { subscription }
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!mounted) return;
      if (session && session.user.email_confirmed_at) {
        router.replace('/(tabs)' as any);
      } else {
        router.replace('/login' as any);
      }
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  if (!checkingAuth) {
    return null;
  }

  return (
    <ThemedView style={styles.container}>
      <ActivityIndicator size='large' />
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center'
  }
});
