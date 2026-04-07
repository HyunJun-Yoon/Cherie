import { router } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Linking,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  View
} from 'react-native';
import { ThemedText } from '../../components/themed-text';
import { ThemedView } from '../../components/themed-view';
import {
  Article,
  fetchFeedArticles,
  fetchFollowedCompanyIds,
  getCurrentUserId
} from '../../lib/social';

export default function FeedScreen() {
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [articles, setArticles] = useState<Article[]>([]);

  const loadFeed = useCallback(async () => {
    const userId = await getCurrentUserId();
    if (!userId) {
      setArticles([]);
      return;
    }

    const companyIds = await fetchFollowedCompanyIds(userId);
    const feed = await fetchFeedArticles(companyIds);
    setArticles(feed);
  }, []);

  useEffect(() => {
    const run = async () => {
      try {
        await loadFeed();
      } catch (error) {
        console.error(error);
        Alert.alert('Could not load feed', 'Please try again.');
      } finally {
        setLoading(false);
      }
    };

    run();
  }, [loadFeed]);

  const onRefresh = async () => {
    try {
      setRefreshing(true);
      await loadFeed();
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
      contentContainerStyle={styles.content}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
    >
      <ThemedView style={styles.heroCard}>
        <View style={styles.heroOrbTop} />
        <View style={styles.heroOrbBottom} />
        <ThemedText style={styles.heroEyebrow}>CURATED FOR YOU</ThemedText>
        <ThemedText style={styles.heroTitle}>Daily Market Pulse</ThemedText>
        <ThemedText style={styles.heroSubtitle}>
          Follow company stories, launches, and strategic moves in one social-style feed.
        </ThemedText>
      </ThemedView>

      <View style={styles.rowBetween}>
        <ThemedText style={styles.sectionTitle}>Fresh Updates</ThemedText>
        <ThemedText style={styles.sectionHint}>{articles.length} posts</ThemedText>
      </View>

      {!articles.length ? (
        <ThemedView style={styles.emptyCard}>
          <ThemedText style={styles.emptyTitle}>Your feed is quiet right now</ThemedText>
          <ThemedText style={styles.emptyDescription}>
            Follow companies from Search and your feed will instantly feel alive.
          </ThemedText>
          <Pressable
            style={({ pressed }) => [styles.primaryButton, pressed && styles.buttonPressed]}
            onPress={() => router.push('/(tabs)/search' as any)}
          >
            <ThemedText style={styles.primaryButtonText}>Discover Companies</ThemedText>
          </Pressable>
        </ThemedView>
      ) : null}

      {articles.map(article => (
        <ThemedView key={article.id} style={styles.articleCard}>
          <View style={styles.companyRow}>
            <Pressable onPress={() => router.push(`/company/${article.company_id}` as any)}>
              <ThemedText style={styles.companyName}>
                {article.companies?.name ?? 'Company'}
              </ThemedText>
              <ThemedText style={styles.companyHandle}>
                @{article.companies?.handle ?? 'company'}
              </ThemedText>
            </Pressable>
            <View style={styles.badge}>
              <ThemedText style={styles.badgeText}>{article.source ?? 'News'}</ThemedText>
            </View>
          </View>

          <ThemedText style={styles.articleTitle}>{article.title}</ThemedText>
          {!!article.summary && (
            <ThemedText style={styles.articleSummary}>{article.summary}</ThemedText>
          )}

          <View style={styles.articleMetaRow}>
            <ThemedText style={styles.articleMeta}>{formatDate(article.published_at)}</ThemedText>
            <Pressable
              style={({ pressed }) => [styles.linkButton, pressed && styles.buttonPressed]}
              onPress={() => Linking.openURL(article.url)}
            >
              <ThemedText style={styles.linkButtonText}>Read</ThemedText>
            </Pressable>
          </View>
        </ThemedView>
      ))}
    </ScrollView>
  );
}

function formatDate(dateString: string) {
  try {
    return new Date(dateString).toLocaleString();
  } catch {
    return dateString;
  }
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#f8fafc'
  },
  content: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 110,
    gap: 12
  },
  loadingState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center'
  },
  heroCard: {
    position: 'relative',
    overflow: 'hidden',
    borderRadius: 24,
    padding: 18,
    gap: 8,
    backgroundColor: '#0f172a'
  },
  heroOrbTop: {
    position: 'absolute',
    width: 180,
    height: 180,
    borderRadius: 90,
    top: -70,
    right: -50,
    backgroundColor: '#fb7185',
    opacity: 0.3
  },
  heroOrbBottom: {
    position: 'absolute',
    width: 220,
    height: 220,
    borderRadius: 110,
    bottom: -120,
    left: -70,
    backgroundColor: '#2dd4bf',
    opacity: 0.35
  },
  heroEyebrow: {
    fontSize: 11,
    letterSpacing: 1.2,
    fontWeight: '700',
    color: '#67e8f9'
  },
  heroTitle: {
    fontSize: 30,
    lineHeight: 34,
    fontWeight: '800',
    color: '#f8fafc'
  },
  heroSubtitle: {
    fontSize: 14,
    lineHeight: 20,
    color: '#cbd5e1'
  },
  rowBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 6
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '800'
  },
  sectionHint: {
    fontSize: 12,
    color: '#64748b',
    fontWeight: '700'
  },
  emptyCard: {
    borderWidth: 1,
    borderColor: '#dbeafe',
    borderRadius: 18,
    padding: 16,
    gap: 10,
    backgroundColor: '#ffffff'
  },
  emptyTitle: {
    fontSize: 17,
    fontWeight: '700'
  },
  emptyDescription: {
    fontSize: 14,
    lineHeight: 20,
    color: '#475569'
  },
  primaryButton: {
    marginTop: 4,
    borderRadius: 12,
    backgroundColor: '#0ea5a3',
    alignItems: 'center',
    paddingVertical: 12
  },
  primaryButtonText: {
    color: '#fff',
    fontWeight: '800'
  },
  articleCard: {
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderRadius: 18,
    padding: 14,
    gap: 8,
    backgroundColor: '#ffffff'
  },
  companyRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start'
  },
  companyName: {
    fontSize: 15,
    fontWeight: '800'
  },
  companyHandle: {
    fontSize: 12,
    color: '#64748b'
  },
  badge: {
    backgroundColor: '#fef3c7',
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 4
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#92400e'
  },
  articleTitle: {
    fontSize: 18,
    fontWeight: '800',
    lineHeight: 25
  },
  articleSummary: {
    fontSize: 14,
    lineHeight: 20,
    color: '#334155'
  },
  articleMetaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 10
  },
  articleMeta: {
    fontSize: 12,
    color: '#64748b'
  },
  linkButton: {
    borderRadius: 10,
    backgroundColor: '#fee2e2',
    paddingHorizontal: 14,
    paddingVertical: 7
  },
  linkButtonText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#b91c1c'
  },
  buttonPressed: {
    opacity: 0.78
  }
});
