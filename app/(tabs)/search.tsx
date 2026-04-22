import { router } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  View
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ThemedText } from '../../components/themed-text';
import { ThemedView } from '../../components/themed-view';
import {
  Company,
  fetchFollowingSet,
  followCompany,
  getCurrentUserId,
  searchCompanies,
  unfollowCompany
} from '../../lib/social';

export default function SearchScreen() {
  const insets = useSafeAreaInsets();
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [companies, setCompanies] = useState<Company[]>([]);
  const [followingSet, setFollowingSet] = useState<Set<string>>(new Set());
  const [userId, setUserId] = useState<string | null>(null);

  const trimmedQuery = useMemo(() => query.trim(), [query]);

  useEffect(() => {
    const bootstrap = async () => {
      try {
        const id = await getCurrentUserId();
        const list = await searchCompanies('');
        setCompanies(list);

        if (id) {
          setUserId(id);
          const set = await fetchFollowingSet(id);
          setFollowingSet(set);
        } else {
          setUserId(null);
          setFollowingSet(new Set());
        }
      } catch (error) {
        console.error(error);
        Alert.alert('Could not load companies', 'Please try again.');
      } finally {
        setLoading(false);
      }
    };

    bootstrap();
  }, []);

  useEffect(() => {
    const handle = setTimeout(async () => {
      try {
        const list = await searchCompanies(trimmedQuery);
        setCompanies(list);
      } catch (error) {
        console.error(error);
      }
    }, 220);

    return () => clearTimeout(handle);
  }, [trimmedQuery]);

  const toggleFollow = async (companyId: string) => {
    if (!userId) {
      Alert.alert('Login required', 'Please log in to follow companies.');
      return;
    }

    try {
      const isFollowing = followingSet.has(companyId);

      if (isFollowing) {
        await unfollowCompany(userId, companyId);
        setFollowingSet(prev => {
          const next = new Set(prev);
          next.delete(companyId);
          return next;
        });
      } else {
        await followCompany(userId, companyId);
        setFollowingSet(prev => new Set(prev).add(companyId));
      }
    } catch (error) {
      console.error(error);
      Alert.alert('Action failed', 'Please try again.');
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
      contentContainerStyle={[styles.content, { paddingTop: insets.top + 12 }]}>
      <ThemedText style={styles.title}>Search</ThemedText>
      <ThemedText style={styles.subtitle}>Find brands and build your personalized company feed.</ThemedText>

      <View style={styles.searchWrapper}>
        <TextInput
          style={styles.input}
          placeholder='Search by company name or handle'
          placeholderTextColor='#64748b'
          value={query}
          onChangeText={setQuery}
          autoCapitalize='none'
        />
      </View>

      {companies.map(company => {
        const isFollowing = followingSet.has(company.id);

        return (
          <ThemedView key={company.id} style={styles.companyCard}>
            <Pressable onPress={() => router.push(`/company/${company.id}` as any)}>
              <View style={styles.companyTopRow}>
                <View>
                  <ThemedText style={styles.companyName}>{company.name}</ThemedText>
                  <ThemedText style={styles.companyHandle}>@{company.handle}</ThemedText>
                </View>
                {!!company.industry && (
                  <View style={styles.industryBadge}>
                    <ThemedText style={styles.industryText}>{company.industry}</ThemedText>
                  </View>
                )}
              </View>

              {!!company.description && (
                <ThemedText style={styles.companyDescription} numberOfLines={2}>
                  {company.description}
                </ThemedText>
              )}
            </Pressable>

            <View style={styles.actionsRow}>
              <Pressable
                style={({ pressed }) => [
                  isFollowing ? styles.ghostButton : styles.followButton,
                  pressed && styles.buttonPressed
                ]}
                onPress={() => toggleFollow(company.id)}
              >
                <ThemedText style={isFollowing ? styles.ghostButtonText : styles.followButtonText}>
                  {isFollowing ? 'Following' : 'Follow'}
                </ThemedText>
              </Pressable>
            </View>
          </ThemedView>
        );
      })}

      {!companies.length ? (
        <ThemedText style={styles.emptyText}>No companies found.</ThemedText>
      ) : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#f8fafc'
  },
  content: {
    paddingHorizontal: 16,
    paddingTop: 18,
    paddingBottom: 110,
    gap: 12
  },
  loadingState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center'
  },
  title: {
    fontSize: 30,
    fontWeight: '800'
  },
  subtitle: {
    fontSize: 14,
    color: '#64748b',
    marginBottom: 4
  },
  searchWrapper: {
    borderRadius: 16,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#dbeafe',
    paddingHorizontal: 12,
    paddingVertical: 4
  },
  input: {
    fontSize: 15,
    paddingVertical: 10
  },
  companyCard: {
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderRadius: 18,
    padding: 14,
    gap: 10,
    backgroundColor: '#ffffff'
  },
  companyTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 10
  },
  companyName: {
    fontSize: 17,
    fontWeight: '800'
  },
  companyHandle: {
    fontSize: 12,
    color: '#64748b'
  },
  industryBadge: {
    alignSelf: 'flex-start',
    backgroundColor: '#ecfeff',
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 4
  },
  industryText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#0f766e'
  },
  companyDescription: {
    marginTop: 8,
    fontSize: 14,
    lineHeight: 20,
    color: '#334155'
  },
  actionsRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end'
  },
  followButton: {
    backgroundColor: '#0ea5a3',
    borderRadius: 10,
    paddingHorizontal: 16,
    paddingVertical: 9
  },
  followButtonText: {
    color: '#fff',
    fontWeight: '800',
    fontSize: 13
  },
  ghostButton: {
    borderWidth: 1,
    borderColor: '#94a3b8',
    borderRadius: 10,
    backgroundColor: '#f8fafc',
    paddingHorizontal: 16,
    paddingVertical: 9
  },
  ghostButtonText: {
    fontWeight: '800',
    fontSize: 13,
    color: '#0f172a'
  },
  emptyText: {
    textAlign: 'center',
    color: '#64748b',
    marginTop: 10
  },
  buttonPressed: {
    opacity: 0.8
  }
});
