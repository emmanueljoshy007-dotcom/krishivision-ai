import React, { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useAuth } from '../context/AuthContext';
import { colors } from '../theme/colors';

export default function AuthScreen({ navigation }) {
  const { login, register } = useAuth();
  const [mode, setMode] = useState('login');
  const [loading, setLoading] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [location, setLocation] = useState('Thrissur, Kerala');
  const [farmInfo, setFarmInfo] = useState('');

  const handleSubmit = async () => {
    if (!email.trim() || !password.trim()) {
      Alert.alert('Missing fields', 'Please enter email and password.');
      return;
    }
    setLoading(true);
    try {
      if (mode === 'login') {
        await login(email.trim(), password);
      } else {
        await register({
          name: name.trim(),
          email: email.trim(),
          password,
          phone: phone.trim(),
          location: location.trim(),
          preferredLanguage: 'en',
          farmInfo: farmInfo.trim(),
        });
      }
      navigation.goBack();
    } catch (err) {
      const data = err.response?.data;
      const msg = data?.fields
        ? Object.values(data.fields).join('\n')
        : data?.error || 'Check server URL and credentials.';
      Alert.alert('Authentication failed', msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.toggleRow}>
          <Pressable
            onPress={() => setMode('login')}
            style={[styles.toggleBtn, mode === 'login' && styles.toggleActive]}
          >
            <Text style={[styles.toggleText, mode === 'login' && styles.toggleTextActive]}>Login</Text>
          </Pressable>
          <Pressable
            onPress={() => setMode('register')}
            style={[styles.toggleBtn, mode === 'register' && styles.toggleActive]}
          >
            <Text style={[styles.toggleText, mode === 'register' && styles.toggleTextActive]}>Register</Text>
          </Pressable>
        </View>

        <View style={styles.card}>
          {mode === 'register' && (
            <Field label="Full Name" value={name} onChangeText={setName} placeholder="e.g., Arjun Nair" />
          )}
          <Field
            label="Email"
            value={email}
            onChangeText={setEmail}
            placeholder="farmer@krishivision.local"
            autoCapitalize="none"
            keyboardType="email-address"
          />
          <Field
            label="Password"
            value={password}
            onChangeText={setPassword}
            placeholder="Minimum 6 characters"
            secureTextEntry
          />
          {mode === 'register' && (
            <>
              <Field label="Phone" value={phone} onChangeText={setPhone} placeholder="+91-9XXXXXXXXX" />
              <Field label="District / Location" value={location} onChangeText={setLocation} />
              <Field label="Farm Details" value={farmInfo} onChangeText={setFarmInfo} placeholder="Crops & acres" />
            </>
          )}

          <Pressable style={styles.submitBtn} onPress={handleSubmit} disabled={loading}>
            {loading ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={styles.submitText}>{mode === 'login' ? 'Sign In' : 'Create Account'}</Text>
            )}
          </Pressable>
        </View>

        <Pressable
          style={styles.demoBtn}
          onPress={() => {
            setMode('login');
            setEmail('farmer@krishivision.local');
            setPassword('Farmer@123');
          }}
        >
          <Text style={styles.demoTitle}>Fill Demo Farmer Account</Text>
          <Text style={styles.demoSub}>farmer@krishivision.local / Farmer@123</Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

function Field({ label, ...props }) {
  return (
    <View style={{ marginBottom: 12 }}>
      <Text style={styles.label}>{label}</Text>
      <TextInput style={styles.input} placeholderTextColor="#94A3B8" {...props} />
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  container: { padding: 16, gap: 14 },
  toggleRow: { flexDirection: 'row', backgroundColor: '#E8F5E9', borderRadius: 12, padding: 4 },
  toggleBtn: { flex: 1, paddingVertical: 10, borderRadius: 10, alignItems: 'center' },
  toggleActive: { backgroundColor: '#FFFFFF' },
  toggleText: { fontSize: 13, fontWeight: '700', color: colors.textSecondary },
  toggleTextActive: { color: colors.primaryDark },
  card: { backgroundColor: '#FFFFFF', borderRadius: 18, padding: 16, borderWidth: 1, borderColor: colors.border },
  label: { fontSize: 12, fontWeight: '600', color: colors.textSecondary, marginBottom: 4 },
  input: {
    borderWidth: 1,
    borderColor: '#E2E8F0',
    backgroundColor: '#F8FAFC',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: colors.textPrimary,
  },
  submitBtn: { marginTop: 8, backgroundColor: colors.primary, borderRadius: 12, paddingVertical: 14, alignItems: 'center' },
  submitText: { color: '#FFFFFF', fontSize: 14, fontWeight: '800' },
  demoBtn: {
    backgroundColor: '#E8F5E9',
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: '#BBF7D0',
  },
  demoTitle: { fontSize: 13, fontWeight: '700', color: colors.primaryDark },
  demoSub: { fontSize: 11, color: colors.textSecondary, marginTop: 2 },
});
