import { useAuth } from '@/context/AuthContext';
import { Redirect, Stack } from 'expo-router';
import { ActivityIndicator } from 'react-native';

export default function AppLayout() {
  const { status } = useAuth();

  if (status === 'loading') return <ActivityIndicator style={{ flex: 1 }} />;
  if (status === 'signedOut') return <Redirect href="/login" />; // not logged in → login

  return <Stack />;
}