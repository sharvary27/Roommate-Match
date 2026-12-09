import { useAuth } from '@/context/AuthContext';
import { Pressable, Text, View } from 'react-native';

export default function Home() {
  const { user, logout } = useAuth();

  return (
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', gap: 12 }}>
      <Text style={{ fontSize: 18 }}>Signed in as {user?.email}</Text>
      <Text>Role: {user?.type ?? 'not chosen yet'}</Text>
      <Pressable onPress={logout} style={{ padding: 12 }}>
        <Text style={{ color: '#4f46e5', fontWeight: '600' }}>Log out</Text>
      </Pressable>
    </View>
  );
}