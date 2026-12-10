import { api } from '@/lib/api';
import { form } from '@/styles/form';
import { Link, useRouter } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Pressable, Text, TextInput, View } from 'react-native';

export default function SignupScreen() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function onSubmit() {
    setError('');
    const cleanEmail = email.trim().toLowerCase();

    // Quick checks before calling the API (the backend checks these too)
    if (!cleanEmail.endsWith('.edu')) return setError('Please use your .edu email');
    if (password.length < 8) return setError('Password must be at least 8 characters');

    setBusy(true);
    try {
      await api('/auth/signup', { method: 'POST', body: { email: cleanEmail, password } });
      // Go to the code screen, passing the email along
      router.push({ pathname: '/verify', params: { email: cleanEmail } } as never);
    } catch (e) {
      setError((e as Error).message); // e.g. "Email already registered"
    } finally {
      setBusy(false);
    }
  }

  return (
    <View style={form.container}>
      <Text style={form.title}>Create account</Text>
      <Text style={form.subtitle}>Use your university email so everyone is a verified student.</Text>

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
        placeholder="Password (8+ characters)"
        secureTextEntry
        value={password}
        onChangeText={setPassword}
      />

      {error ? <Text style={form.error}>{error}</Text> : null}

      <Pressable style={form.button} onPress={onSubmit} disabled={busy}>
        {busy ? <ActivityIndicator color="#fff" /> : <Text style={form.buttonText}>Sign up</Text>}
      </Pressable>

      <Link href="/login" style={form.link}>
        Already have an account? Log in
      </Link>
    </View>
  );
}