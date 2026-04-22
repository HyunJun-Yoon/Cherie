import { Redirect, router } from 'expo-router';
import { useEffect } from 'react';
import type { Session } from '@supabase/supabase-js';
import { ActivityIndicator, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ThemedView } from '../components/themed-view';
import { SKIP_AUTH_FOR_TESTING } from '../constants/app-flags';
import { supabase } from '../lib/supabase';

export default function IndexScreen() {
  const insets = useSafeAreaInsets();

  useEffect(() => {
    if (SKIP_AUTH_FOR_TESTING) {
      return;
    }

    let active = true;

    const handleRouting = (session: Session | null) => {
      if (!active) return;

      if (session?.user.email_confirmed_at) {
        router.replace('/(tabs)' as any);
      } else {
        router.replace('/login' as any);
      }
    };

    supabase.auth.getSession().then(({ data: { session } }) => {
      handleRouting(session);
    });

    const {
      data: { subscription }
    } = supabase.auth.onAuthStateChange((_event, session) => {
      handleRouting(session);
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  if (SKIP_AUTH_FOR_TESTING) {
    return <Redirect href={'/(tabs)' as any} />;
  }

  return (
    <ThemedView
      style={[styles.container, { paddingTop: insets.top, paddingBottom: insets.bottom }]}>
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
