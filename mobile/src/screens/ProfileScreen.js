import React, { useState } from 'react';
import {
  Alert,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { getApiBaseUrl, setApiBaseUrl } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useLang } from '../context/LanguageContext';
import { colors } from '../theme/colors';

export default function ProfileScreen({ navigation }) {
  const { user, saveProfile, logout } = useAuth();
  const { lang, setLang } = useLang();
  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [location, setLocation] = useState(user?.location || '');
  const [farmInfo, setFarmInfo] = useState(user?.farmInfo || '');
  const [serverUrl, setServerUrl] = useState(getApiBaseUrl());

  const handleSave = async () => {
    try {
      await saveProfile({ name, phone, location, preferredLanguage: lang, farmInfo });
      Alert.alert('Saved', 'Your farmer profile has been updated.');
    } catch {
      Alert.alert('Error', 'Could not update profile.');
    }
  };

  const handleServerSave = () => {
    setApiBaseUrl(serverUrl);
    Alert.alert('Server Updated', `API URL set to ${getApiBaseUrl()}`);
  };

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.container}>
        {user ? (
          <View style={styles.card}>
            <Text style={styles.heading}>Farmer Profile</Text>
            <Text style={styles.sub}>{user.email} • {user.role}</Text>
            <Text style={styles.label}>Name</Text>
            <TextInput style={styles.input} value={name} onChangeText={setName} />
            <Text style={styles.label}>Phone</Text>
            <TextInput style={styles.input} value={phone} onChangeText={setPhone} />
            <Text style={styles.label}>Location</Text>
            <TextInput style={styles.input} value={location} onChangeText={setLocation} />
            <Text style={styles.label}>Farm Information</Text>
            <TextInput style={[styles.input, { height: 70 }]} multiline value={farmInfo} onChangeText={setFarmInfo} />

            <Text style={styles.label}>Language</Text>
            <View style={{ flexDirection: 'row', gap: 10, marginTop: 4 }}>
              <Pressable
                style={[styles.chip, lang === 'en' && styles.chipActive]}
                onPress={() => setLang('en')}
              >
                <Text style={[styles.chipText, lang === 'en' && { color: '#FFF' }]}>English</Text>
              </Pressable>
              <Pressable
                style={[styles.chip, lang === 'ml' && styles.chipActive]}
                onPress={() => setLang('ml')}
              >
                <Text style={[styles.chipText, lang === 'ml' && { color: '#FFF' }]}>മലയാളം</Text>
              </Pressable>
            </View>

            <Pressable style={styles.primaryBtn} onPress={handleSave}>
              <Text style={styles.primaryText}>Save Profile</Text>
            </Pressable>
            <Pressable
              style={styles.logoutBtn}
              onPress={() => {
                logout();
                navigation.navigate('Home');
              }}
            >
              <Text style={styles.logoutText}>Sign Out</Text>
            </Pressable>
          </View>
        ) : (
          <View style={styles.card}>
            <Text style={styles.heading}>Not Signed In</Text>
            <Pressable style={styles.primaryBtn} onPress={() => navigation.navigate('Auth')}>
              <Text style={styles.primaryText}>Sign In / Register</Text>
            </Pressable>
          </View>
        )}

        <View style={styles.card}>
          <Text style={styles.heading}>Backend Server URL</Text>
          <Text style={styles.sub}>Use http://10.0.2.2:8080 for Android emulator, or your PC's Wi-Fi IP for a real phone.</Text>
          <TextInput style={styles.input} value={serverUrl} onChangeText={setServerUrl} autoCapitalize="none" />
          <Pressable style={styles.secondaryBtn} onPress={handleServerSave}>
            <Text style={styles.secondaryText}>Apply Server URL</Text>
          </Pressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  container: { padding: 16, gap: 14 },
  card: { backgroundColor: '#FFFFFF', borderRadius: 18, padding: 16, borderWidth: 1, borderColor: colors.border },
  heading: { fontSize: 16, fontWeight: '700', color: colors.primaryDark },
  sub: { fontSize: 12, color: colors.textSecondary, marginTop: 2, marginBottom: 10 },
  label: { fontSize: 12, fontWeight: '600', color: colors.textSecondary, marginTop: 10, marginBottom: 4 },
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
  chip: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 99, backgroundColor: '#E8F5E9' },
  chipActive: { backgroundColor: colors.primary },
  chipText: { fontSize: 12, fontWeight: '700', color: colors.primaryDark },
  primaryBtn: { marginTop: 16, backgroundColor: colors.primary, borderRadius: 12, paddingVertical: 13, alignItems: 'center' },
  primaryText: { color: '#FFFFFF', fontWeight: '700', fontSize: 14 },
  secondaryBtn: { marginTop: 10, backgroundColor: '#E8F5E9', borderRadius: 12, paddingVertical: 12, alignItems: 'center' },
  secondaryText: { color: colors.primaryDark, fontWeight: '700', fontSize: 13 },
  logoutBtn: { marginTop: 10, backgroundColor: colors.errorBg, borderRadius: 12, paddingVertical: 12, alignItems: 'center' },
  logoutText: { color: colors.error, fontWeight: '700', fontSize: 13 },
});
