export type AlarmMeridiem = 'AM' | 'PM';
export type Weekday = 'Mon' | 'Tue' | 'Wed' | 'Thu' | 'Fri' | 'Sat' | 'Sun';

export type AlarmItem = {
  id: string;
  hour: number;
  minute: number;
  meridiem: AlarmMeridiem;
  label: string;
  repeatDays: Weekday[];
  toneLabel: string;
  enabled: boolean;
};

export const WEEKDAYS: Weekday[] = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
export const ALARM_TONES = ['Sunrise Chime', 'Soft Bell', 'Warm Piano', 'Ocean Light'];

type NewAlarmInput = {
  hour: number;
  minute: number;
  meridiem: AlarmMeridiem;
  label: string;
  repeatDays: Weekday[];
  toneLabel: string;
};

let alarms: AlarmItem[] = [
  {
    id: 'wake-up',
    hour: 6,
    minute: 30,
    meridiem: 'AM',
    label: 'Wake Up',
    repeatDays: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'],
    toneLabel: 'Sunrise Chime',
    enabled: true
  },
  {
    id: 'hydrate',
    hour: 7,
    minute: 0,
    meridiem: 'AM',
    label: 'Water Reminder',
    repeatDays: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    toneLabel: 'Soft Bell',
    enabled: true
  },
  {
    id: 'focus-start',
    hour: 9,
    minute: 0,
    meridiem: 'AM',
    label: 'Focus Session',
    repeatDays: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'],
    toneLabel: 'Warm Piano',
    enabled: false
  }
];

const repeatDaysEqual = (left: Weekday[], right: Weekday[]) => {
  if (left.length !== right.length) return false;
  return left.every((day, index) => day === right[index]);
};

const to24Hour = (alarm: AlarmItem) => {
  return (alarm.hour % 12) + (alarm.meridiem === 'PM' ? 12 : 0);
};

const compareAlarms = (left: AlarmItem, right: AlarmItem) => {
  const minuteDiff =
    to24Hour(left) * 60 + left.minute - (to24Hour(right) * 60 + right.minute);
  if (minuteDiff !== 0) return minuteDiff;
  return left.label.localeCompare(right.label);
};

export const getAlarms = () => {
  return [...alarms].sort(compareAlarms);
};

export const getAlarmById = (id: string) => {
  return alarms.find(alarm => alarm.id === id) ?? null;
};

export const addAlarm = (input: NewAlarmInput) => {
  const alarm: AlarmItem = {
    id: `alarm-${Date.now()}`,
    hour: input.hour,
    minute: input.minute,
    meridiem: input.meridiem,
    label: input.label,
    repeatDays: [...input.repeatDays],
    toneLabel: input.toneLabel,
    enabled: true
  };

  alarms = [...alarms, alarm];
  return alarm;
};

export const updateAlarm = (id: string, input: NewAlarmInput) => {
  let updated: AlarmItem | null = null;

  alarms = alarms.map(alarm => {
    if (alarm.id !== id) {
      return alarm;
    }

    const nextAlarm: AlarmItem = {
      ...alarm,
      hour: input.hour,
      minute: input.minute,
      meridiem: input.meridiem,
      label: input.label,
      repeatDays: [...input.repeatDays],
      toneLabel: input.toneLabel
    };

    updated = nextAlarm;
    return nextAlarm;
  });

  return updated;
};

export const toggleAlarmEnabled = (id: string) => {
  alarms = alarms.map(alarm =>
    alarm.id === id ? { ...alarm, enabled: !alarm.enabled } : alarm
  );
};

export const deleteAlarm = (id: string) => {
  alarms = alarms.filter(alarm => alarm.id !== id);
};

export const formatAlarmTime = (alarm: AlarmItem) => {
  return `${alarm.hour}:${String(alarm.minute).padStart(2, '0')}`;
};

export const formatRepeatLabel = (days: Weekday[]) => {
  if (!days.length) return 'One-time';

  const orderedDays = WEEKDAYS.filter(day => days.includes(day));

  if (repeatDaysEqual(orderedDays, WEEKDAYS)) return 'Every day';
  if (repeatDaysEqual(orderedDays, WEEKDAYS.slice(0, 5))) return 'Weekdays';
  if (repeatDaysEqual(orderedDays, ['Sat', 'Sun'])) return 'Weekends';
  if (orderedDays.length === 1) return orderedDays[0];

  return orderedDays.join(' | ');
};
