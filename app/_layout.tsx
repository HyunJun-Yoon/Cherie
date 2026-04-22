import {
  DarkTheme,
  DefaultTheme,
  ThemeProvider
} from '@react-navigation/native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import 'react-native-reanimated';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { useColorScheme } from '@/hooks/use-color-scheme';

export const unstable_settings = {
  anchor: 'index',
  linking: {
    enabled: true,
    prefixes: ['cherie://', 'exp://192.168.2.18:8081'],
    config: {
      screens: {
        index: '',
        login: 'login',
        signup: 'signup',
        'reset-password': 'reset-password',
        'alarm/create': 'alarm/create',
        'auth/callback': 'auth/callback',
        '(tabs)': {
          screens: {
            index: 'feed',
            search: 'search',
            following: 'following',
            profile: 'profile'
          }
        },
        'company/[id]': 'company/:id'
      }
    }
  }
};

export default function RootLayout() {
  const colorScheme = useColorScheme();

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
        <Stack>
          <Stack.Screen name='index' options={{ headerShown: false }} />
          <Stack.Screen name='(tabs)' options={{ headerShown: false }} />
          <Stack.Screen
            name='modal'
            options={{ presentation: 'modal', title: 'Modal' }}
          />
          <Stack.Screen name='login' options={{ title: 'Login' }} />
          <Stack.Screen name='signup' options={{ title: 'Sign Up' }} />
          <Stack.Screen name='reset-password' options={{ title: 'Reset Password' }} />
          <Stack.Screen name='alarm/create' options={{ title: 'Create Alarm' }} />
          <Stack.Screen name='auth/callback' options={{ headerShown: false }} />
          <Stack.Screen name='company/[id]' options={{ title: 'Company' }} />
        </Stack>
        <StatusBar style='auto' />
      </ThemeProvider>
    </GestureHandlerRootView>
  );
}
