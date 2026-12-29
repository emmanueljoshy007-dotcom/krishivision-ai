import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  Platform,
  Pressable,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { fetchCrops } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { colors } from '../theme/colors';

export default function AuthScreen() {
  const { login, register, logout } = useAuth();
  const [mode, setMode] = useState('register'); // First-time users land on Register first
  const [loading, setLoading] = useState(false);

  // Silently wake up the Render backend while the user is typing their details
  useEffect(() => {
    fetchCrops().catch(() => {});
  }, []);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [location, setLocation] = useState('Thrissur, Kerala');
  const [farmInfo, setFarmInfo] = useState('');

  const handleSubmit = async () => {
    if (mode === 'register' && !name.trim()) {
      Alert.alert('Missing name', 'Please enter your full name.');
      return;
    }
    if (!email.trim() || !password.trim()) {
      Alert.alert('Missing fields', 'Please enter your email and password.');
      return;
    }
    if (password.trim().length < 6) {
      Alert.alert('Weak password', 'Password must be at least 6 characters.');
      return;
    }

    setLoading(true);
    try {
      if (mode === 'login') {
        const user = await login(email.trim(), password);
        if (user.role === 'ADMIN') {
          logout();
          Alert.alert(
            'Farmer App Only',
            'Please use the private web Administrator Portal for admin access.'
          );
        }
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
      // Once AuthContext updates `user`, App.js automatically switches to HomeScreen!
    } catch (err) {
      const data = err.response?.data;
      const msg = data?.fields
        ? Object.values(data.fields).join('\n')
        : data?.error ||
          'Cloud server may be waking up (~30–60s on free tier). Please wait a moment and try again.';
      Alert.alert('Could not sign in', msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.container}>
        {/* Branded Welcome Header */}
        <View style={styles.brandBox}>
          <Image source={require('../../assets/icon.png')} style={styles.logo} />
          <Text style={styles.brandTitle}>KrishiVision AI</Text>
          <Text style={styles.brandSub}>
            Your AI Crop Doctor for Kerala — register or sign in to continue.
          </Text>
        </View>

        {/* Register / Login Toggle */}
        <View style={styles.toggleRow}>
          <Pressable
            onPress={() => setMode('register')}
            style={[styles.toggleBtn, mode === 'register' && styles.toggleActive]}
          >
            <Text style={[styles.toggleText, mode === 'register' && styles.toggleTextActive]}>
              Register
            </Text>
          </Pressable>
          <Pressable
            onPress={() => setMode('login')}
            style={[styles.toggleBtn, mode === 'login' && styles.toggleActive]}
          >
            <Text style={[styles.toggleText, mode === 'login' && styles.toggleTextActive]}>
              Sign In
            </Text>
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
            placeholder="you@example.com"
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
              <Field label="Phone (optional)" value={phone} onChangeText={setPhone} placeholder="+91-9XXXXXXXXX" />
              <Field label="District / Location" value={location} onChangeText={setLocation} />
              <Field label="Farm Details (optional)" value={farmInfo} onChangeText={setFarmInfo} placeholder="Crops & acres" />
            </>
          )}

          <Pressable style={styles.submitBtn} onPress={handleSubmit} disabled={loading}>
            {loading ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={styles.submitText}>
                {mode === 'register' ? 'Create Farmer Account' : 'Sign In'}
              </Text>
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
          <Text style={styles.demoTitle}>Try Demo Farmer Account</Text>
          <Text style={styles.demoSub}>Tap to fill demo credentials, then press Sign In</Text>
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
  safe: {
    flex: 1,
    backgroundColor: colors.background,
    paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight || 24 : 0,
  },
  container: { padding: 18, gap: 14, paddingBottom: 32 },
  brandBox: { alignItems: 'center', paddingTop: 12, paddingBottom: 4 },
  logo: { width: 72, height: 72, borderRadius: 18, marginBottom: 10 },
  brandTitle: { fontSize: 26, fontWeight: '800', color: colors.primaryDark },
  brandSub: { fontSize: 12, color: colors.textSecondary, textAlign: 'center', marginTop: 4, lineHeight: 18 },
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
    alignItems: 'center',
  },
  demoTitle: { fontSize: 13, fontWeight: '700', color: colors.primaryDark },
  demoSub: { fontSize: 11, color: colors.textSecondary, marginTop: 2 },
});
