import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { fetchCrops, resolveImageUrl, uploadScan } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { colors } from '../theme/colors';

export default function ScannerScreen({ navigation }) {
  const { user } = useAuth();
  const [crops, setCrops] = useState([]);
  const [cropId, setCropId] = useState(null);
  const [asset, setAsset] = useState(null);
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState(null);

  useEffect(() => {
    fetchCrops()
      .then((data) => {
        setCrops(data);
        if (data.length > 0) setCropId(data[0].id);
      })
      .catch(() => {});
  }, []);

  const pickFromCamera = async () => {
    const perm = await ImagePicker.requestCameraPermissionsAsync();
    if (!perm.granted) {
      Alert.alert('Permission needed', 'Allow camera access to photograph crops.');
      return;
    }
    const res = await ImagePicker.launchCameraAsync({
      mediaTypes: ['images'],
      quality: 0.85,
    });
    if (!res.canceled && res.assets?.[0]) {
      setAsset(res.assets[0]);
      setResult(null);
    }
  };

  const pickFromGallery = async () => {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) {
      Alert.alert('Permission needed', 'Allow gallery access to choose crop photos.');
      return;
    }
    const res = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      quality: 0.85,
    });
    if (!res.canceled && res.assets?.[0]) {
      setAsset(res.assets[0]);
      setResult(null);
    }
  };

  const handleUpload = async () => {
    if (!user) {
      Alert.alert('Sign in required', 'Please sign in first to save scans.', [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Sign In', onPress: () => navigation.navigate('Auth') },
      ]);
      return;
    }
    if (!asset) {
      Alert.alert('No image selected', 'Capture or select a plant photograph first.');
      return;
    }

    setSubmitting(true);
    try {
      const formData = new FormData();
      const filename = asset.fileName || `scan_${Date.now()}.jpg`;
      const mimeType = asset.mimeType || 'image/jpeg';
      formData.append('image', { uri: asset.uri, name: filename, type: mimeType });
      if (cropId) formData.append('cropId', String(cropId));
      if (notes.trim()) formData.append('notes', notes.trim());

      const scan = await uploadScan(formData);
      setResult(scan);
    } catch (err) {
      Alert.alert('Upload failed', err.response?.data?.error || 'Could not reach backend.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.notice}>
          <Text style={styles.noticeTitle}>Honest AI Model Status</Text>
          <Text style={styles.noticeText}>
            Photos are saved to your account history and validated by the AI service. Until EfficientNet-B0 is trained
            on real Kerala crop datasets (Phase 3), no fake disease prediction is produced — use the Symptom Checker
            for immediate guidance.
          </Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.label}>1. Select Crop</Text>
          <View style={styles.chipRow}>
            {crops.map((c) => (
              <Pressable
                key={c.id}
                onPress={() => setCropId(c.id)}
                style={[styles.chip, cropId === c.id && styles.chipActive]}
              >
                <Text style={[styles.chipText, cropId === c.id && { color: '#FFF' }]}>
                  {c.name} ({c.localNameMl})
                </Text>
              </Pressable>
            ))}
          </View>

          <Text style={styles.label}>2. Capture or Upload Leaf Photo</Text>
          <View style={styles.btnRow}>
            <Pressable style={styles.camBtn} onPress={pickFromCamera}>
              <Text style={styles.camBtnText}>Open Camera</Text>
            </Pressable>
            <Pressable style={styles.galBtn} onPress={pickFromGallery}>
              <Text style={styles.galBtnText}>Choose Gallery</Text>
            </Pressable>
          </View>

          {asset && <Image source={{ uri: asset.uri }} style={styles.preview} resizeMode="cover" />}

          <Text style={styles.label}>3. Field Notes (Optional)</Text>
          <TextInput
            style={[styles.input, { height: 70 }]}
            multiline
            value={notes}
            onChangeText={setNotes}
            placeholder="e.g., Spots seen after heavy rain..."
            placeholderTextColor="#94A3B8"
          />

          <Pressable style={styles.submitBtn} onPress={handleUpload} disabled={submitting}>
            {submitting ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={styles.submitText}>Submit Scan</Text>
            )}
          </Pressable>
        </View>

        {result && (
          <View style={styles.resultCard}>
            <Text style={styles.resultTitle}>Scan #{result.id} Saved</Text>
            <Text style={styles.resultBadge}>Status: {result.status}</Text>
            <Image
              source={{ uri: resolveImageUrl(result.imageUrl) }}
              style={styles.resultImg}
              resizeMode="cover"
            />
            <Text style={styles.resultMsg}>{result.primaryDiagnosis?.message}</Text>
            <Text style={styles.resultMeta}>
              Severity: {result.primaryDiagnosis?.severity || 'Severity assessment unavailable'}
            </Text>
            <Pressable
              style={styles.secondaryBtn}
              onPress={() => navigation.navigate('SymptomChecker', { cropId: result.cropId })}
            >
              <Text style={styles.secondaryText}>Open Symptom Checker for {result.cropName}</Text>
            </Pressable>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  container: { padding: 16, gap: 14, paddingBottom: 32 },
  notice: { backgroundColor: '#FFFBEB', borderColor: '#FDE68A', borderWidth: 1, borderRadius: 14, padding: 12 },
  noticeTitle: { fontSize: 12, fontWeight: '700', color: '#92400E' },
  noticeText: { fontSize: 11, color: '#92400E', marginTop: 3, lineHeight: 16 },
  card: { backgroundColor: '#FFFFFF', borderRadius: 18, padding: 16, borderWidth: 1, borderColor: colors.border },
  label: { fontSize: 12, fontWeight: '700', color: colors.textSecondary, marginTop: 12, marginBottom: 6 },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { backgroundColor: '#E8F5E9', paddingHorizontal: 12, paddingVertical: 7, borderRadius: 99 },
  chipActive: { backgroundColor: colors.primary },
  chipText: { fontSize: 12, fontWeight: '600', color: colors.primaryDark },
  btnRow: { flexDirection: 'row', gap: 10 },
  camBtn: { flex: 1, backgroundColor: colors.primary, borderRadius: 12, paddingVertical: 12, alignItems: 'center' },
  camBtnText: { color: '#FFFFFF', fontWeight: '700', fontSize: 13 },
  galBtn: { flex: 1, backgroundColor: '#E8F5E9', borderRadius: 12, paddingVertical: 12, alignItems: 'center' },
  galBtnText: { color: colors.primaryDark, fontWeight: '700', fontSize: 13 },
  preview: { width: '100%', height: 220, borderRadius: 14, marginTop: 12 },
  input: {
    borderWidth: 1,
    borderColor: '#E2E8F0',
    backgroundColor: '#F8FAFC',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 13,
    color: colors.textPrimary,
  },
  submitBtn: { marginTop: 16, backgroundColor: colors.primary, borderRadius: 14, paddingVertical: 14, alignItems: 'center' },
  submitText: { color: '#FFFFFF', fontWeight: '800', fontSize: 14 },
  resultCard: { backgroundColor: '#FFFFFF', borderRadius: 18, padding: 16, borderWidth: 1, borderColor: '#BBF7D0' },
  resultTitle: { fontSize: 16, fontWeight: '800', color: colors.primaryDark },
  resultBadge: { fontSize: 12, fontWeight: '700', color: '#92400E', marginTop: 4 },
  resultImg: { width: '100%', height: 180, borderRadius: 12, marginVertical: 10 },
  resultMsg: { fontSize: 13, color: colors.textPrimary, lineHeight: 19 },
  resultMeta: { fontSize: 12, color: colors.textSecondary, marginTop: 6 },
  secondaryBtn: { marginTop: 12, backgroundColor: '#E8F5E9', borderRadius: 12, paddingVertical: 12, alignItems: 'center' },
  secondaryText: { color: colors.primaryDark, fontWeight: '700', fontSize: 13 },
});
