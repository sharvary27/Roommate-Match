import { StyleSheet } from 'react-native';

export const form = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', padding: 24, gap: 12 },
  title: { fontSize: 28, fontWeight: '700' },
  subtitle: { fontSize: 15, color: '#666', marginBottom: 12 },
  input: { borderWidth: 1, borderColor: '#ddd', borderRadius: 10, padding: 14, fontSize: 16 },
  codeInput: { fontSize: 28, letterSpacing: 12, textAlign: 'center' },
  error: { color: '#c0392b' },
  info: { color: '#27ae60' },
  button: { backgroundColor: '#4f46e5', padding: 16, borderRadius: 10, alignItems: 'center' },
  buttonText: { color: '#fff', fontWeight: '600', fontSize: 16 },
  link: { color: '#4f46e5', textAlign: 'center', marginTop: 8, fontWeight: '500' },
  linkDisabled: { color: '#aaa', textAlign: 'center', marginTop: 8 },
});