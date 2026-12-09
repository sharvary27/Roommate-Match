import { useAuth } from '@/context/AuthContext';
import { Redirect, Stack } from 'expo-router';
import { ActivityIndicator } from 'react-native';

export default function AuthLayout() {
  const { status } = useAuth();

  if (status === 'loading') return <ActivityIndicator style={{ flex: 1 }} />;
  if (status === 'signedIn') return <Redirect href="/" />;

  return <Stack screenOptions={{ headerShown: false }} />;
}