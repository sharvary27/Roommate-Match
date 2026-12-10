import { useAuth } from '@/context/AuthContext';
import { api } from '@/lib/api';
import { form } from '@/styles/form';
import { useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, Text, TextInput, View } from 'react-native';

const RESEND_SECONDS = 30;

export default function VerifyScreen() {
  const { email } = useLocalSearchParams<{ email: string }>(); // from the URL
  const { verify } = useAuth();

  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const [busy, setBusy] = useState(false);
  const [cooldown, setCooldown] = useState(RESEND_SECONDS);

  // Count down 30 → 0, one second at a time
  useEffect(() => {
    if (cooldown === 0) return;
    const timer = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(timer); // clean up if the screen closes
  }, [cooldown]);

  async function onSubmit() {
    setError('');
    setInfo('');
    if (code.length !== 6) return setError('Enter the 6-digit code');

    setBusy(true);
    try {
      await verify(email, code);
      // Success: status → signedIn → the (auth) layout redirects home
    } catch (e) {
      setError((e as Error).message); // "Invalid or expired code"
    } finally {
      setBusy(false);
    }
  }

  async function onResend() {
    setError('');
    try {
      await api('/auth/resend', { method: 'POST', body: { email } });
      setInfo('A new code is on its way.');
      setCooldown(RESEND_SECONDS);
      setCode('');
    } catch (e) {
      setError((e as Error).message);
    }
  }

  return (
    <View style={form.container}>
      <Text style={form.title}>Check your email</Text>
      <Text style={form.subtitle}>We sent a 6-digit code to {email}</Text>

      <TextInput
        style={[form.input, form.codeInput]}
        placeholder="000000"
        keyboardType="number-pad"
        textContentType="oneTimeCode"
        maxLength={6}
        autoFocus
        value={code}
        onChangeText={setCode}
      />

      {error ? <Text style={form.error}>{error}</Text> : null}
      {info ? <Text style={form.info}>{info}</Text> : null}

      <Pressable style={form.button} onPress={onSubmit} disabled={busy}>
        {busy ? <ActivityIndicator color="#fff" /> : <Text style={form.buttonText}>Verify</Text>}
      </Pressable>

      <Pressable onPress={onResend} disabled={cooldown > 0}>
        <Text style={cooldown > 0 ? form.linkDisabled : form.link}>
          {cooldown > 0 ? `Resend code in ${cooldown}s` : 'Resend code'}
        </Text>
      </Pressable>
    </View>
  );
}