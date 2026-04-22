import { useFocusEffect } from '@react-navigation/native';
import { router } from 'expo-router';
import { useCallback, useState } from 'react';
import {
  Alert,
  Animated,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  View
} from 'react-native';
import Swipeable from 'react-native-gesture-handler/Swipeable';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ThemedText } from '../../components/themed-text';
import { ThemedView } from '../../components/themed-view';
import { IconSymbol } from '../../components/ui/icon-symbol';
import { useThemeColor } from '../../hooks/use-theme-color';
import {
  AlarmItem,
  deleteAlarm,
  formatAlarmTime,
  getAlarms,
  toggleAlarmEnabled
} from '../../lib/alarms';

const DELETE_ACTION_WIDTH = 112;

export default function AlarmHomeScreen() {
  const [alarms, setAlarms] = useState<AlarmItem[]>(() => getAlarms());
  const [refreshing, setRefreshing] = useState(false);
  const insets = useSafeAreaInsets();

  const panelColor = useThemeColor(
    { light: 'rgba(255, 255, 255, 0.95)', dark: 'rgba(43, 35, 52, 0.96)' },
    'background'
  );
  const chipColor = useThemeColor({ light: '#ffedd5', dark: '#3f344d' }, 'background');
  const borderColor = useThemeColor({ light: '#fdba74', dark: '#6a5a79' }, 'icon');
  const accentStrong = useThemeColor({ light: '#f97316', dark: '#fb923c' }, 'tint');
  const titleColor = useThemeColor({ light: '#7c2d12', dark: '#ffedd5' }, 'text');
  const subtitleColor = useThemeColor({ light: '#9a3412', dark: '#f9c68e' }, 'icon');
  const deleteActionColor = useThemeColor({ light: '#dc2626', dark: '#ef4444' }, 'tint');
  const deleteActionChipColor = useThemeColor(
    { light: 'rgba(255, 255, 255, 0.2)', dark: 'rgba(17, 24, 39, 0.25)' },
    'background'
  );

  const loadAlarms = useCallback(() => {
    setAlarms(getAlarms());
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadAlarms();
    }, [loadAlarms])
  );

  const onRefresh = async () => {
    setRefreshing(true);
    loadAlarms();
    await new Promise(resolve => setTimeout(resolve, 250));
    setRefreshing(false);
  };

  const toggleAlarm = (id: string) => {
    toggleAlarmEnabled(id);
    loadAlarms();
  };

  const removeAlarm = (id: string) => {
    Alert.alert('Delete alarm?', 'This alarm will be removed from your list.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => {
          deleteAlarm(id);
          loadAlarms();
        }
      }
    ]);
  };

  const handleAddAlarm = () => {
    router.push('/alarm/create' as any);
  };

  const handleEditAlarm = (id: string) => {
    router.push({
      pathname: '/alarm/create' as any,
      params: { id }
    } as any);
  };

  return (
    <ThemedView style={styles.screen} lightColor='#f8f6f2' darkColor='#17151c'>
      <ScrollView
        contentContainerStyle={[styles.scrollContent, { paddingTop: insets.top + 12 }]}
        keyboardShouldPersistTaps='handled'
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}>
        <View style={styles.container}>
          <View style={styles.topActions}>
            <Pressable
              onPress={handleAddAlarm}
              style={({ pressed }) => [
                styles.primaryButton,
                { backgroundColor: accentStrong },
                pressed ? styles.pressedState : undefined
              ]}>
              <ThemedText style={styles.primaryButtonText}>Add Alarm</ThemedText>
            </Pressable>
          </View>

          {!alarms.length ? (
            <View style={[styles.emptyCard, { backgroundColor: panelColor, borderColor }]}>
              <ThemedText style={[styles.emptyTitle, { color: titleColor }]}>No alarms</ThemedText>
            </View>
          ) : null}

          {alarms.map(alarm => (
            <View key={alarm.id} style={styles.swipeRow}>
              <Swipeable
                friction={1.7}
                overshootRight
                overshootFriction={8}
                rightThreshold={46}
                dragOffsetFromRightEdge={20}
                renderRightActions={(progress, dragX) => {
                  const translateX = dragX.interpolate({
                    inputRange: [-DELETE_ACTION_WIDTH, 0],
                    outputRange: [0, DELETE_ACTION_WIDTH * 0.25],
                    extrapolate: 'clamp'
                  });
                  const scale = progress.interpolate({
                    inputRange: [0, 1],
                    outputRange: [0.92, 1],
                    extrapolate: 'clamp'
                  });
                  const opacity = progress.interpolate({
                    inputRange: [0, 0.3, 1],
                    outputRange: [0, 0.65, 1],
                    extrapolate: 'clamp'
                  });

                  return (
                    <Animated.View
                      style={[
                        styles.deleteActionContainer,
                        { transform: [{ translateX }, { scale }], opacity }
                      ]}>
                      <Pressable
                        onPress={() => removeAlarm(alarm.id)}
                        style={({ pressed }) => [
                          styles.deleteAction,
                          { backgroundColor: deleteActionColor },
                          pressed ? styles.deleteActionPressed : undefined
                        ]}>
                        <View
                          style={[
                            styles.deleteActionIconBadge,
                            { backgroundColor: deleteActionChipColor }
                          ]}>
                          <IconSymbol name='trash.fill' size={14} color='#fff' />
                        </View>
                        <ThemedText style={styles.deleteActionText}>Delete</ThemedText>
                      </Pressable>
                    </Animated.View>
                  );
                }}>
                <View style={[styles.alarmCard, { backgroundColor: panelColor, borderColor }]}>
                  <Pressable
                    onPress={() => handleEditAlarm(alarm.id)}
                    style={({ pressed }) => [
                      styles.alarmTapArea,
                      pressed ? styles.alarmCardPressed : undefined
                    ]}>
                    <View style={[styles.timePill, { backgroundColor: chipColor, borderColor }]}>
                      <ThemedText style={[styles.timeText, { color: titleColor }]}>
                        {formatAlarmTime(alarm)}
                      </ThemedText>
                      <ThemedText style={[styles.meridiemText, { color: subtitleColor }]}>
                        {alarm.meridiem}
                      </ThemedText>
                    </View>

                    <View style={styles.middleContent}>
                      <ThemedText
                        numberOfLines={2}
                        style={[styles.centerSentence, { color: subtitleColor }]}>
                        {alarm.label}
                      </ThemedText>
                    </View>
                  </Pressable>

                  <Pressable
                    onPress={() => toggleAlarm(alarm.id)}
                    style={({ pressed }) => [
                      styles.switchButton,
                      { backgroundColor: alarm.enabled ? accentStrong : '#cbd5e1' },
                      pressed ? styles.pressedState : undefined
                    ]}>
                    <ThemedText style={styles.switchButtonText}>
                      {alarm.enabled ? 'ON' : 'OFF'}
                    </ThemedText>
                  </Pressable>
                </View>
              </Swipeable>
            </View>
          ))}
        </View>
      </ScrollView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1
  },
  scrollContent: {
    flexGrow: 1,
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 112
  },
  container: {
    width: '100%',
    maxWidth: 560,
    gap: 12
  },
  topActions: {
    marginBottom: 4
  },
  primaryButton: {
    borderRadius: 14,
    paddingVertical: 13,
    alignItems: 'center'
  },
  primaryButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700'
  },
  emptyCard: {
    borderWidth: 1,
    borderRadius: 18,
    paddingHorizontal: 16,
    paddingVertical: 14
  },
  emptyTitle: {
    fontSize: 15,
    fontWeight: '700'
  },
  swipeRow: {
    borderRadius: 18,
    overflow: 'hidden'
  },
  deleteActionContainer: {
    width: DELETE_ACTION_WIDTH,
    paddingLeft: 8
  },
  deleteAction: {
    flex: 1,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6
  },
  deleteActionIconBadge: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center'
  },
  deleteActionPressed: {
    opacity: 0.94,
    transform: [{ scale: 0.98 }]
  },
  deleteActionText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 0.3
  },
  alarmCard: {
    borderWidth: 1,
    borderRadius: 18,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10
  },
  alarmTapArea: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10
  },
  alarmCardPressed: {
    opacity: 0.9
  },
  middleContent: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center'
  },
  centerSentence: {
    textAlign: 'center',
    fontSize: 13,
    fontWeight: '600',
    lineHeight: 18,
    paddingHorizontal: 8
  },
  timePill: {
    minWidth: 76,
    borderWidth: 1,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 8,
    paddingVertical: 10
  },
  timeText: {
    fontSize: 22,
    lineHeight: 24,
    fontWeight: '800'
  },
  meridiemText: {
    marginTop: 2,
    fontSize: 11,
    fontWeight: '700'
  },
  switchButton: {
    minWidth: 58,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 10,
    paddingVertical: 10
  },
  switchButtonText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '800'
  },
  pressedState: {
    opacity: 0.82
  }
});
