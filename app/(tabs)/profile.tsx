import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ThemedText } from '../../components/themed-text';
import { ThemedView } from '../../components/themed-view';
import { fetchFollowedCompanyIds, getCurrentUserId } from '../../lib/social';
import { supabase } from '../../lib/supabase';

type ProfileState = {
  email: string;
  followingCount: number;
};

export default function ProfileScreen() {
  const insets = useSafeAreaInsets();
  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState<ProfileState | null>(null);

  useEffect(() => {
    const load = async () => {
      try {
        const {
          data: { session }
        } = await supabase.auth.getSession();

        if (!session) {
          setProfile({
            email: 'Guest mode',
            followingCount: 0
          });
          return;
        }

        const companyIds = await fetchFollowedCompanyIds(session.user.id);

        setProfile({
          email: session.user.email ?? 'unknown@user',
          followingCount: companyIds.length
        });
      } catch (error) {
        console.error(error);
        Alert.alert('Could not load profile', 'Please try again.');
      } finally {
        setLoading(false);
      }
    };

    load();
  }, []);

  const onLogout = async () => {
    await supabase.auth.signOut();
    router.replace('/');
  };

  if (loading) {
    return (
      <ThemedView style={styles.loadingState}>
        <ActivityIndicator size='large' />
      </ThemedView>
    );
  }

  if (!profile) {
    return (
      <ThemedView style={styles.loadingState}>
        <ThemedText>Profile not available.</ThemedText>
      </ThemedView>
    );
  }

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={[styles.content, { paddingTop: insets.top + 12 }]}>
      <ThemedText style={styles.title}>Your Profile</ThemedText>

      <ThemedView style={styles.profileCard}>
        <ThemedText style={styles.email}>{profile.email}</ThemedText>
        <View style={styles.metricRow}>
          <ThemedText style={styles.metricLabel}>Following</ThemedText>
          <ThemedText style={styles.metricValue}>{profile.followingCount}</ThemedText>
        </View>
      </ThemedView>

      <Pressable style={styles.primaryButton} onPress={() => router.push('/(tabs)/search' as any)}>
        <ThemedText style={styles.primaryButtonText}>Discover Companies</ThemedText>
      </Pressable>

      <Pressable style={styles.logoutButton} onPress={onLogout}>
        <ThemedText style={styles.logoutText}>Log Out</ThemedText>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1
  },
  content: {
    paddingHorizontal: 16,
    paddingTop: 24,
    paddingBottom: 36,
    gap: 12
  },
  loadingState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center'
  },
  title: {
    fontSize: 28,
    fontWeight: '800'
  },
  profileCard: {
    borderWidth: 1,
    borderColor: '#e5e7eb',
    borderRadius: 14,
    padding: 14,
    gap: 10
  },
  email: {
    fontSize: 16,
    fontWeight: '700'
  },
  metricRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  metricLabel: {
    fontSize: 14,
    opacity: 0.7
  },
  metricValue: {
    fontSize: 18,
    fontWeight: '800'
  },
  primaryButton: {
    borderRadius: 10,
    backgroundColor: '#0f766e',
    alignItems: 'center',
    paddingVertical: 12
  },
  primaryButtonText: {
    color: '#fff',
    fontWeight: '700'
  },
  logoutButton: {
    borderWidth: 1,
    borderColor: '#ef4444',
    borderRadius: 10,
    alignItems: 'center',
    paddingVertical: 12
  },
  logoutText: {
    color: '#ef4444',
    fontWeight: '700'
  }
});
