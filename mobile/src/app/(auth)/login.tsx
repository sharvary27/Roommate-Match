import { useAuth } from '@/context/AuthContext';
import { api, ApiError } from '@/lib/api';
import { form } from '@/styles/form';
import { Link, useRouter } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Pressable, Text, TextInput, View } from 'react-native';

export default function LoginScreen() {
  const { login } = useAuth();
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function onSubmit() {
    setError('');
    const cleanEmail = email.trim().toLowerCase();
    setBusy(true);
    try {
      await login(cleanEmail, password);
    } catch (e) {
      // Right password, but email never verified → send a new code and go verify
      if (e instanceof ApiError && e.status === 403) {
        await api('/auth/resend', { method: 'POST', body: { email: cleanEmail } }).catch(() => {});
        router.push({ pathname: '/verify', params: { email: cleanEmail } });
        return;
      }
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <View style={form.container}>
      <Text style={form.title}>Welcome back</Text>

      <TextInput
        style={form.input}
        placeholder="you@binghamton.edu"
        autoCapitalize="none"
        keyboardType="email-address"
        value={email}
        onChangeText={setEmail}
      />
      <TextInput
        style={form.input}
        placeholder="Password"
        secureTextEntry
        value={password}
        onChangeText={setPassword}
      />

      {error ? <Text style={form.error}>{error}</Text> : null}

      <Pressable style={form.button} onPress={onSubmit} disabled={busy}>
        {busy ? <ActivityIndicator color="#fff" /> : <Text style={form.buttonText}>Log in</Text>}
      </Pressable>

      <Link href="/signup" style={form.link}>
        New here? Create an account
      </Link>
    </View>
  );
}