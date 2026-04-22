import { router } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ThemedText } from '../../components/themed-text';
import { ThemedView } from '../../components/themed-view';
import { Company, fetchFollowingCompanies, getCurrentUserId } from '../../lib/social';

export default function FollowingScreen() {
  const insets = useSafeAreaInsets();
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [companies, setCompanies] = useState<Company[]>([]);

  const load = useCallback(async () => {
    const userId = await getCurrentUserId();
    if (!userId) {
      setCompanies([]);
      return;
    }

    const list = await fetchFollowingCompanies(userId);
    setCompanies(list);
  }, []);

  useEffect(() => {
    const run = async () => {
      try {
        await load();
      } catch (error) {
        console.error(error);
        Alert.alert('Could not load following list', 'Please try again.');
      } finally {
        setLoading(false);
      }
    };

    run();
  }, [load]);

  const onRefresh = async () => {
    try {
      setRefreshing(true);
      await load();
    } catch (error) {
      console.error(error);
      Alert.alert('Refresh failed', 'Please try again.');
    } finally {
      setRefreshing(false);
    }
  };

  if (loading) {
    return (
      <ThemedView style={styles.loadingState}>
        <ActivityIndicator size='large' />
      </ThemedView>
    );
  }

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={[styles.content, { paddingTop: insets.top + 12 }]}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
    >
      <ThemedText style={styles.title}>Following</ThemedText>
      <ThemedText style={styles.subtitle}>Companies you currently follow.</ThemedText>

      {!companies.length ? (
        <ThemedView style={styles.emptyCard}>
          <ThemedText style={styles.emptyTitle}>No companies followed yet</ThemedText>
          <Pressable
            style={styles.linkButton}
            onPress={() => router.push('/(tabs)/search' as any)}
          >
            <ThemedText style={styles.linkButtonText}>Go to Search</ThemedText>
          </Pressable>
        </ThemedView>
      ) : null}

      {companies.map(company => (
        <Pressable
          key={company.id}
          style={styles.companyCard}
          onPress={() => router.push(`/company/${company.id}` as any)}
        >
          <ThemedText style={styles.companyName}>{company.name}</ThemedText>
          <ThemedText style={styles.companyHandle}>@{company.handle}</ThemedText>
          {!!company.industry && (
            <ThemedText style={styles.companyIndustry}>{company.industry}</ThemedText>
          )}
        </Pressable>
      ))}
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
  subtitle: {
    fontSize: 14,
    opacity: 0.7,
    marginBottom: 8
  },
  emptyCard: {
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 14,
    padding: 14,
    gap: 10
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '700'
  },
  linkButton: {
    alignSelf: 'flex-start',
    borderRadius: 10,
    backgroundColor: '#0f766e',
    paddingHorizontal: 12,
    paddingVertical: 8
  },
  linkButtonText: {
    color: '#fff',
    fontWeight: '700'
  },
  companyCard: {
    borderWidth: 1,
    borderColor: '#e5e7eb',
    borderRadius: 14,
    padding: 14,
    gap: 4
  },
  companyName: {
    fontSize: 16,
    fontWeight: '700'
  },
  companyHandle: {
    fontSize: 12,
    opacity: 0.6
  },
  companyIndustry: {
    marginTop: 6,
    fontSize: 12,
    color: '#0f766e'
  }
});
