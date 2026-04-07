import { Stack, router, useLocalSearchParams } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Linking,
  Pressable,
  ScrollView,
  StyleSheet,
  View
} from 'react-native';
import { ThemedText } from '../../components/themed-text';
import { ThemedView } from '../../components/themed-view';
import {
  Article,
  Company,
  fetchCompany,
  fetchCompanyArticles,
  followCompany,
  getCurrentUserId,
  isFollowingCompany,
  unfollowCompany
} from '../../lib/social';

export default function CompanyProfileScreen() {
  const params = useLocalSearchParams<{ id?: string }>();
  const companyId = useMemo(() => String(params.id ?? ''), [params.id]);

  const [loading, setLoading] = useState(true);
  const [company, setCompany] = useState<Company | null>(null);
  const [articles, setArticles] = useState<Article[]>([]);
  const [following, setFollowing] = useState(false);
  const [userId, setUserId] = useState<string | null>(null);

  useEffect(() => {
    const load = async () => {
      if (!companyId) {
        router.back();
        return;
      }

      try {
        const currentUserId = await getCurrentUserId();

        const [profile, news, currentFollowState] = await Promise.all([
          fetchCompany(companyId),
          fetchCompanyArticles(companyId),
          currentUserId
            ? isFollowingCompany(currentUserId, companyId)
            : Promise.resolve(false)
        ]);

        setUserId(currentUserId);
        setCompany(profile);
        setArticles(news);
        setFollowing(currentFollowState);
      } catch (error) {
        console.error(error);
        Alert.alert('Could not load company', 'Please try again.');
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [companyId]);

  const onToggleFollow = async () => {
    if (!company) return;
    if (!userId) {
      Alert.alert('Login required', 'Please log in to follow companies.');
      return;
    }

    try {
      if (following) {
        await unfollowCompany(userId, company.id);
        setFollowing(false);
      } else {
        await followCompany(userId, company.id);
        setFollowing(true);
      }
    } catch (error) {
      console.error(error);
      Alert.alert('Could not update follow state', 'Please try again.');
    }
  };

  if (loading) {
    return (
      <ThemedView style={styles.loadingState}>
        <ActivityIndicator size='large' />
      </ThemedView>
    );
  }

  if (!company) {
    return (
      <ThemedView style={styles.loadingState}>
        <ThemedText>Company not found.</ThemedText>
      </ThemedView>
    );
  }

  return (
    <>
      <Stack.Screen options={{ title: company.name }} />
      <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
        <ThemedView style={styles.companyCard}>
          <ThemedText style={styles.companyName}>{company.name}</ThemedText>
          <ThemedText style={styles.companyHandle}>@{company.handle}</ThemedText>
          {!!company.industry && <ThemedText style={styles.badge}>{company.industry}</ThemedText>}
          {!!company.description && (
            <ThemedText style={styles.companyDescription}>{company.description}</ThemedText>
          )}
          <Pressable
            style={following ? styles.ghostButton : styles.followButton}
            onPress={onToggleFollow}
          >
            <ThemedText style={following ? styles.ghostButtonText : styles.followButtonText}>
              {following ? 'Following' : 'Follow'}
            </ThemedText>
          </Pressable>
        </ThemedView>

        <ThemedText style={styles.sectionTitle}>Latest News</ThemedText>

        {articles.map(article => (
          <ThemedView key={article.id} style={styles.articleCard}>
            <ThemedText style={styles.articleTitle}>{article.title}</ThemedText>
            {!!article.summary && (
              <ThemedText style={styles.articleSummary}>{article.summary}</ThemedText>
            )}
            <View style={styles.metaRow}>
              <ThemedText style={styles.metaText}>{formatDate(article.published_at)}</ThemedText>
              <ThemedText style={styles.metaText}>{article.source ?? 'News Source'}</ThemedText>
            </View>
            <Pressable style={styles.linkButton} onPress={() => Linking.openURL(article.url)}>
              <ThemedText style={styles.linkButtonText}>Read Full Article</ThemedText>
            </Pressable>
          </ThemedView>
        ))}

        {!articles.length ? (
          <ThemedText style={styles.emptyState}>No articles for this company yet.</ThemedText>
        ) : null}
      </ScrollView>
    </>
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
    flex: 1
  },
  content: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 28,
    gap: 12
  },
  loadingState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center'
  },
  companyCard: {
    borderWidth: 1,
    borderColor: '#e5e7eb',
    borderRadius: 14,
    padding: 14,
    gap: 8
  },
  companyName: {
    fontSize: 24,
    fontWeight: '800'
  },
  companyHandle: {
    fontSize: 13,
    opacity: 0.6
  },
  badge: {
    alignSelf: 'flex-start',
    borderRadius: 999,
    backgroundColor: '#d1fae5',
    color: '#065f46',
    paddingHorizontal: 10,
    paddingVertical: 4,
    fontSize: 12,
    overflow: 'hidden'
  },
  companyDescription: {
    fontSize: 14,
    lineHeight: 20,
    opacity: 0.8
  },
  followButton: {
    borderRadius: 10,
    backgroundColor: '#0f766e',
    alignItems: 'center',
    paddingVertical: 10
  },
  followButtonText: {
    color: '#fff',
    fontWeight: '700'
  },
  ghostButton: {
    borderWidth: 1,
    borderColor: '#9ca3af',
    borderRadius: 10,
    alignItems: 'center',
    paddingVertical: 10
  },
  ghostButtonText: {
    fontWeight: '700'
  },
  sectionTitle: {
    marginTop: 4,
    fontSize: 20,
    fontWeight: '800'
  },
  articleCard: {
    borderWidth: 1,
    borderColor: '#e5e7eb',
    borderRadius: 12,
    padding: 12,
    gap: 8
  },
  articleTitle: {
    fontSize: 16,
    fontWeight: '700',
    lineHeight: 22
  },
  articleSummary: {
    fontSize: 14,
    lineHeight: 20,
    opacity: 0.8
  },
  metaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 8
  },
  metaText: {
    fontSize: 12,
    opacity: 0.55
  },
  linkButton: {
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 10,
    alignItems: 'center',
    paddingVertical: 10
  },
  linkButtonText: {
    fontWeight: '700',
    fontSize: 13
  },
  emptyState: {
    marginTop: 4,
    textAlign: 'center',
    opacity: 0.65
  }
});
