import { Stack, router, useLocalSearchParams } from 'expo-router';
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Alert,
  NativeScrollEvent,
  NativeSyntheticEvent,
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  View
} from 'react-native';
import { ThemedText } from '../../components/themed-text';
import { ThemedView } from '../../components/themed-view';
import { Fonts } from '../../constants/theme';
import { useThemeColor } from '../../hooks/use-theme-color';
import {
  addAlarm,
  ALARM_TONES,
  AlarmMeridiem,
  formatRepeatLabel,
  getAlarmById,
  updateAlarm,
  WEEKDAYS,
  Weekday
} from '../../lib/alarms';

const PICKER_ITEM_HEIGHT = 44;
const PICKER_VISIBLE_ROWS = 5;
const PICKER_HEIGHT = PICKER_ITEM_HEIGHT * PICKER_VISIBLE_ROWS;
const PICKER_VERTICAL_PADDING = (PICKER_HEIGHT - PICKER_ITEM_HEIGHT) / 2;
const HOUR_OPTIONS = Array.from({ length: 12 }, (_, index) => index + 1);
const MINUTE_OPTIONS = Array.from({ length: 60 }, (_, index) => index);

export default function CreateAlarmScreen() {
  const params = useLocalSearchParams<{ id?: string }>();
  const editingId = typeof params.id === 'string' ? params.id : '';
  const editingAlarm = useMemo(
    () => (editingId ? getAlarmById(editingId) : null),
    [editingId]
  );
  const isEditing = Boolean(editingId);

  const initialDate = useMemo(() => {
    const date = new Date();
    date.setMinutes(date.getMinutes() + 30);
    return date;
  }, []);

  const initialHour24 = initialDate.getHours();
  const initialMeridiem: AlarmMeridiem = initialHour24 >= 12 ? 'PM' : 'AM';
  const initialHour12 = ((initialHour24 + 11) % 12) + 1;
  const initialMinute = initialDate.getMinutes();

  const [hour, setHour] = useState(editingAlarm?.hour ?? initialHour12);
  const [minute, setMinute] = useState(editingAlarm?.minute ?? initialMinute);
  const [meridiem, setMeridiem] = useState<AlarmMeridiem>(
    editingAlarm?.meridiem ?? initialMeridiem
  );
  const [label, setLabel] = useState(editingAlarm?.label ?? 'Morning Alarm');
  const [repeatDays, setRepeatDays] = useState<Weekday[]>(
    editingAlarm?.repeatDays ? [...editingAlarm.repeatDays] : ['Mon', 'Tue', 'Wed', 'Thu', 'Fri']
  );
  const [toneLabel, setToneLabel] = useState(editingAlarm?.toneLabel ?? ALARM_TONES[0]);
  const [saving, setSaving] = useState(false);
  const hourListRef = useRef<ScrollView>(null);
  const minuteListRef = useRef<ScrollView>(null);

  const textColor = useThemeColor({}, 'text');
  const placeholderColor = useThemeColor({ light: '#9d8266', dark: '#bea896' }, 'icon');
  const panelColor = useThemeColor(
    { light: 'rgba(255, 255, 255, 0.95)', dark: 'rgba(43, 35, 52, 0.96)' },
    'background'
  );
  const inputColor = useThemeColor({ light: '#fff2df', dark: '#3f344d' }, 'background');
  const borderColor = useThemeColor({ light: '#f3c08c', dark: '#6a5a79' }, 'icon');
  const accentColor = useThemeColor({ light: '#ea580c', dark: '#fdba74' }, 'tint');
  const accentStrong = useThemeColor({ light: '#f97316', dark: '#fb923c' }, 'tint');
  const titleColor = useThemeColor({ light: '#7c2d12', dark: '#ffedd5' }, 'text');
  const subtitleColor = useThemeColor({ light: '#9a3412', dark: '#f9c68e' }, 'icon');

  useEffect(() => {
    if (!isEditing) return;
    if (editingAlarm) return;

    Alert.alert('Alarm not found', 'Could not load this alarm.');
    router.back();
  }, [isEditing, editingAlarm]);

  useEffect(() => {
    if (!editingAlarm) return;

    setHour(editingAlarm.hour);
    setMinute(editingAlarm.minute);
    setMeridiem(editingAlarm.meridiem);
    setLabel(editingAlarm.label);
    setRepeatDays([...editingAlarm.repeatDays]);
    setToneLabel(editingAlarm.toneLabel);
  }, [editingAlarm?.id]);

  const toggleRepeatDay = (day: Weekday) => {
    setRepeatDays(previous => {
      const next = previous.includes(day)
        ? previous.filter(value => value !== day)
        : [...previous, day];
      return WEEKDAYS.filter(weekday => next.includes(weekday));
    });
  };

  const clamp = (value: number, min: number, max: number) => {
    return Math.min(Math.max(value, min), max);
  };

  const getIndexFromOffset = (offsetY: number, totalCount: number) => {
    return clamp(Math.round(offsetY / PICKER_ITEM_HEIGHT), 0, totalCount - 1);
  };

  const handleHourMomentumEnd = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const index = getIndexFromOffset(event.nativeEvent.contentOffset.y, HOUR_OPTIONS.length);
    setHour(HOUR_OPTIONS[index]);
  };

  const handleMinuteMomentumEnd = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const index = getIndexFromOffset(event.nativeEvent.contentOffset.y, MINUTE_OPTIONS.length);
    setMinute(MINUTE_OPTIONS[index]);
  };

  const scrollPickerToIndex = (
    ref: { current: ScrollView | null },
    index: number
  ) => {
    ref.current?.scrollTo({
      y: index * PICKER_ITEM_HEIGHT,
      animated: true
    });
  };

  const handleSave = () => {
    const trimmedLabel = label.trim();

    if (!Number.isInteger(hour) || hour < 1 || hour > 12) {
      Alert.alert('Invalid time', 'Hour must be between 1 and 12.');
      return;
    }

    if (!Number.isInteger(minute) || minute < 0 || minute > 59) {
      Alert.alert('Invalid time', 'Minute must be between 00 and 59.');
      return;
    }

    if (!trimmedLabel) {
      Alert.alert('Missing label', 'Please add a label for this alarm.');
      return;
    }

    if (trimmedLabel.length > 40) {
      Alert.alert('Label too long', 'Label can be up to 40 characters.');
      return;
    }

    setSaving(true);

    if (isEditing && editingAlarm) {
      updateAlarm(editingAlarm.id, {
        hour,
        minute,
        meridiem,
        label: trimmedLabel,
        repeatDays,
        toneLabel
      });
    } else {
      addAlarm({
        hour,
        minute,
        meridiem,
        label: trimmedLabel,
        repeatDays,
        toneLabel
      });
    }

    setSaving(false);
    router.back();
  };

  return (
    <ThemedView style={styles.screen} lightColor='#f8f6f2' darkColor='#17151c'>
      <Stack.Screen options={{ title: isEditing ? 'Edit Alarm' : 'Create Alarm' }} />
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps='handled'
        showsVerticalScrollIndicator={false}>
        <View style={[styles.card, { backgroundColor: panelColor }]}>
          <ThemedText style={[styles.kicker, { color: accentColor }]}>
            {isEditing ? 'EDIT ALARM' : 'NEW ALARM'}
          </ThemedText>
          <ThemedText style={[styles.title, { color: titleColor }]}>
            {isEditing ? 'Edit Alarm' : 'Build Your Morning'}
          </ThemedText>
          <ThemedText style={[styles.subtitle, { color: subtitleColor }]}>
            {isEditing
              ? 'Adjust time, repeat schedule, or tone.'
              : 'Pick your wake-up time, repeat schedule, and favorite tone.'}
          </ThemedText>

          <ThemedText style={[styles.fieldTitle, { color: titleColor }]}>Time</ThemedText>
          <View style={styles.timeFieldsRow}>
            <View style={[styles.timePickerCard, { backgroundColor: inputColor, borderColor }]}>
              <ThemedText style={[styles.timeFieldLabel, { color: subtitleColor }]}>Hour</ThemedText>
              <View style={styles.pickerWindow}>
                <View
                  pointerEvents='none'
                  style={[styles.pickerSelectionFrame, { borderColor, backgroundColor: panelColor }]}
                />
                <ScrollView
                  ref={hourListRef}
                  showsVerticalScrollIndicator={false}
                  snapToInterval={PICKER_ITEM_HEIGHT}
                  decelerationRate='fast'
                  bounces={false}
                  nestedScrollEnabled
                  contentOffset={{
                    x: 0,
                    y: Math.max(HOUR_OPTIONS.indexOf(hour), 0) * PICKER_ITEM_HEIGHT
                  }}
                  contentContainerStyle={styles.pickerListContent}
                  onMomentumScrollEnd={handleHourMomentumEnd}
                  onScrollEndDrag={handleHourMomentumEnd}>
                  {HOUR_OPTIONS.map((item, index) => {
                    const selected = item === hour;
                    return (
                      <Pressable
                        key={`hour-${item}`}
                        onPress={() => {
                          setHour(item);
                          scrollPickerToIndex(hourListRef, index);
                        }}
                        style={styles.pickerItem}>
                        <ThemedText
                          style={[
                            styles.pickerItemText,
                            { color: selected ? titleColor : subtitleColor },
                            selected ? styles.pickerItemTextSelected : undefined
                          ]}>
                          {item}
                        </ThemedText>
                      </Pressable>
                    );
                  })}
                </ScrollView>
              </View>
            </View>
            <View style={[styles.timePickerCard, { backgroundColor: inputColor, borderColor }]}>
              <ThemedText style={[styles.timeFieldLabel, { color: subtitleColor }]}>Minute</ThemedText>
              <View style={styles.pickerWindow}>
                <View
                  pointerEvents='none'
                  style={[styles.pickerSelectionFrame, { borderColor, backgroundColor: panelColor }]}
                />
                <ScrollView
                  ref={minuteListRef}
                  showsVerticalScrollIndicator={false}
                  snapToInterval={PICKER_ITEM_HEIGHT}
                  decelerationRate='fast'
                  bounces={false}
                  nestedScrollEnabled
                  contentOffset={{
                    x: 0,
                    y: Math.max(MINUTE_OPTIONS.indexOf(minute), 0) * PICKER_ITEM_HEIGHT
                  }}
                  contentContainerStyle={styles.pickerListContent}
                  onMomentumScrollEnd={handleMinuteMomentumEnd}
                  onScrollEndDrag={handleMinuteMomentumEnd}>
                  {MINUTE_OPTIONS.map((item, index) => {
                    const selected = item === minute;
                    return (
                      <Pressable
                        key={`minute-${item}`}
                        onPress={() => {
                          setMinute(item);
                          scrollPickerToIndex(minuteListRef, index);
                        }}
                        style={styles.pickerItem}>
                        <ThemedText
                          style={[
                            styles.pickerItemText,
                            { color: selected ? titleColor : subtitleColor },
                            selected ? styles.pickerItemTextSelected : undefined
                          ]}>
                          {String(item).padStart(2, '0')}
                        </ThemedText>
                      </Pressable>
                    );
                  })}
                </ScrollView>
              </View>
            </View>
            <View style={[styles.meridiemCard, { borderColor }]}>
              {(['AM', 'PM'] as AlarmMeridiem[]).map(option => {
                const selected = meridiem === option;
                return (
                  <Pressable
                    key={option}
                    onPress={() => setMeridiem(option)}
                    style={({ pressed }) => [
                      styles.segmentButton,
                      { backgroundColor: selected ? accentStrong : inputColor },
                      pressed ? styles.pressedState : undefined
                    ]}>
                    <ThemedText
                      style={[
                        styles.segmentButtonText,
                        { color: selected ? '#fff' : subtitleColor }
                      ]}>
                      {option}
                    </ThemedText>
                  </Pressable>
                );
              })}
            </View>
          </View>
          <ThemedText style={[styles.helperText, { color: subtitleColor }]}>
            Selected time: {hour}:{String(minute).padStart(2, '0')} {meridiem}
          </ThemedText>

          <ThemedText style={[styles.fieldTitle, { color: titleColor }]}>Label</ThemedText>
          <TextInput
            value={label}
            onChangeText={setLabel}
            maxLength={40}
            placeholder='Morning Alarm'
            placeholderTextColor={placeholderColor}
            style={[
              styles.labelInput,
              {
                color: textColor,
                backgroundColor: inputColor,
                borderColor
              }
            ]}
          />

          <ThemedText style={[styles.fieldTitle, { color: titleColor }]}>Repeat</ThemedText>
          <View style={styles.repeatWrap}>
            {WEEKDAYS.map(day => {
              const selected = repeatDays.includes(day);
              return (
                <Pressable
                  key={day}
                  onPress={() => toggleRepeatDay(day)}
                  style={({ pressed }) => [
                    styles.dayChip,
                    {
                      backgroundColor: selected ? accentStrong : inputColor,
                      borderColor
                    },
                    pressed ? styles.pressedState : undefined
                  ]}>
                  <ThemedText style={[styles.dayChipText, { color: selected ? '#fff' : subtitleColor }]}>
                    {day}
                  </ThemedText>
                </Pressable>
              );
            })}
          </View>
          <ThemedText style={[styles.helperText, { color: subtitleColor }]}>
            {formatRepeatLabel(repeatDays)}
          </ThemedText>

          <ThemedText style={[styles.fieldTitle, { color: titleColor }]}>Tone</ThemedText>
          <View style={styles.toneWrap}>
            {ALARM_TONES.map(option => {
              const selected = toneLabel === option;
              return (
                <Pressable
                  key={option}
                  onPress={() => setToneLabel(option)}
                  style={({ pressed }) => [
                    styles.toneChip,
                    {
                      backgroundColor: selected ? accentStrong : inputColor,
                      borderColor
                    },
                    pressed ? styles.pressedState : undefined
                  ]}>
                  <ThemedText style={[styles.toneChipText, { color: selected ? '#fff' : accentColor }]}>
                    {option}
                  </ThemedText>
                </Pressable>
              );
            })}
          </View>

          <View style={styles.bottomButtons}>
            <Pressable
              onPress={handleSave}
              disabled={saving}
              style={({ pressed }) => [
                styles.primaryButton,
                { backgroundColor: accentStrong },
                saving ? styles.primaryButtonDisabled : undefined,
                pressed && !saving ? styles.pressedState : undefined
              ]}>
              <ThemedText style={styles.primaryButtonText}>
                {saving ? 'Saving...' : isEditing ? 'Save Changes' : 'Save Alarm'}
              </ThemedText>
            </Pressable>
            <Pressable
              onPress={() => router.back()}
              style={({ pressed }) => [
                styles.secondaryButton,
                { borderColor, backgroundColor: inputColor },
                pressed ? styles.pressedState : undefined
              ]}>
              <ThemedText style={[styles.secondaryButtonText, { color: subtitleColor }]}>
                Cancel
              </ThemedText>
            </Pressable>
          </View>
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
    padding: 16,
    paddingBottom: 44
  },
  card: {
    width: '100%',
    maxWidth: 580,
    borderRadius: 26,
    padding: 20,
    shadowColor: '#7c2d12',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.14,
    shadowRadius: 24,
    elevation: 8
  },
  kicker: {
    fontSize: 11,
    letterSpacing: 2,
    fontWeight: '700'
  },
  title: {
    marginTop: 6,
    fontSize: 34,
    lineHeight: 38,
    fontFamily: Fonts.rounded,
    fontWeight: '800'
  },
  subtitle: {
    marginTop: 6,
    marginBottom: 14,
    fontSize: 14,
    lineHeight: 20
  },
  fieldTitle: {
    marginTop: 12,
    marginBottom: 8,
    fontSize: 16,
    fontWeight: '800'
  },
  timeFieldsRow: {
    flexDirection: 'row',
    alignItems: 'stretch',
    gap: 8
  },
  timePickerCard: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 14,
    paddingHorizontal: 10,
    paddingVertical: 9
  },
  timeFieldLabel: {
    fontSize: 11,
    fontWeight: '700'
  },
  pickerWindow: {
    marginTop: 8,
    height: PICKER_HEIGHT,
    position: 'relative'
  },
  pickerSelectionFrame: {
    position: 'absolute',
    left: 4,
    right: 4,
    top: PICKER_VERTICAL_PADDING,
    height: PICKER_ITEM_HEIGHT,
    borderWidth: 1,
    borderRadius: 10
  },
  pickerListContent: {
    paddingVertical: PICKER_VERTICAL_PADDING
  },
  pickerItem: {
    height: PICKER_ITEM_HEIGHT,
    justifyContent: 'center',
    alignItems: 'center'
  },
  pickerItemText: {
    fontSize: 22,
    fontWeight: '700'
  },
  pickerItemTextSelected: {
    fontSize: 24,
    fontWeight: '800'
  },
  meridiemCard: {
    borderWidth: 1,
    borderRadius: 14,
    overflow: 'hidden',
    width: 86
  },
  segmentButton: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center'
  },
  segmentButtonText: {
    fontSize: 12,
    fontWeight: '800'
  },
  labelInput: {
    borderWidth: 1,
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 11,
    fontSize: 15
  },
  repeatWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8
  },
  dayChip: {
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 8
  },
  dayChipText: {
    fontSize: 12,
    fontWeight: '700'
  },
  helperText: {
    marginTop: 8,
    fontSize: 12,
    fontWeight: '600'
  },
  toneWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8
  },
  toneChip: {
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 8
  },
  toneChipText: {
    fontSize: 12,
    fontWeight: '700'
  },
  bottomButtons: {
    marginTop: 20,
    gap: 8
  },
  primaryButton: {
    borderRadius: 14,
    paddingVertical: 13,
    alignItems: 'center'
  },
  primaryButtonDisabled: {
    opacity: 0.45
  },
  primaryButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700'
  },
  secondaryButton: {
    borderWidth: 1,
    borderRadius: 14,
    paddingVertical: 12,
    alignItems: 'center'
  },
  secondaryButtonText: {
    fontSize: 14,
    fontWeight: '700'
  },
  pressedState: {
    opacity: 0.82
  }
});
