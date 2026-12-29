import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { evaluateSymptoms, fetchCrops, fetchSymptomOptions } from '../api/client';
import { useLang } from '../context/LanguageContext';
import { colors } from '../theme/colors';

export default function SymptomCheckerScreen({ route }) {
  const { isMl } = useLang();
  const [crops, setCrops] = useState([]);
  const [cropId, setCropId] = useState(route.params?.cropId || null);
  const [options, setOptions] = useState([]);
  const [selected, setSelected] = useState([]);
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchCrops()
      .then((data) => {
        setCrops(data);
        if (!cropId && data.length > 0) setCropId(data[0].id);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!cropId) return;
    setSelected([]);
    setMatches([]);
    fetchSymptomOptions(cropId).then(setOptions).catch(() => setOptions([]));
  }, [cropId]);

  const toggleSymptom = (sym) => {
    setSelected((prev) =>
      prev.includes(sym) ? prev.filter((item) => item !== sym) : [...prev, sym]
    );
  };

  const runCheck = async () => {
    if (!cropId || selected.length === 0) return;
    setLoading(true);
    try {
      const data = await evaluateSymptoms(cropId, selected);
      setMatches(data);
    } catch {
      Alert.alert('Connection issue', 'Could not reach the server. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.noteBox}>
          <Text style={styles.noteText}>
            Preliminary database symptom check — confirm any suspected disease with your local Krishi Bhavan officer.
          </Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.label}>1. Select Crop</Text>
          <View style={styles.chipRow}>
            {crops.map((c) => (
              <Pressable
                key={c.id}
                style={[styles.chip, cropId === c.id && styles.chipActive]}
                onPress={() => setCropId(c.id)}
              >
                <Text style={[styles.chipText, cropId === c.id && { color: '#FFF' }]}>{c.name}</Text>
              </Pressable>
            ))}
          </View>

          <Text style={styles.label}>2. Tap Observed Symptoms ({selected.length})</Text>
          <View style={styles.chipRow}>
            {options.map((sym) => {
              const active = selected.includes(sym);
              return (
                <Pressable
                  key={sym}
                  style={[styles.symChip, active && styles.symChipActive]}
                  onPress={() => toggleSymptom(sym)}
                >
                  <Text style={[styles.symText, active && { color: colors.primaryDark, fontWeight: '700' }]}>
                    {active ? '✓ ' : ''}{sym}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <Pressable
            style={[styles.primaryBtn, selected.length === 0 && { opacity: 0.5 }]}
            onPress={runCheck}
            disabled={selected.length === 0 || loading}
          >
            {loading ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={styles.primaryText}>Find Possible Matches</Text>
            )}
          </Pressable>
        </View>

        {matches.map((m) => (
          <View key={m.disease.id} style={styles.resultCard}>
            <Text style={styles.resultTitle}>
              {m.disease.name} ({m.disease.localNameMl})
            </Text>
            <Text style={styles.matchBadge}>
              Matched {m.matchedCount}/{m.totalSelected} symptoms • {m.disease.category}
            </Text>
            <Text style={styles.bodyText}>{isMl ? m.disease.symptomsMl : m.disease.symptoms}</Text>
            <Text style={styles.subHead}>Prevention</Text>
            <Text style={styles.bodyText}>{m.disease.preventionMethods}</Text>
            <Text style={styles.ref}>Source: {m.disease.referenceSource}</Text>
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  container: { padding: 16, gap: 12, paddingBottom: 32 },
  noteBox: { backgroundColor: '#E8F5E9', padding: 12, borderRadius: 12 },
  noteText: { fontSize: 11, color: colors.primaryDark, lineHeight: 16 },
  card: { backgroundColor: '#FFFFFF', borderRadius: 18, padding: 16, borderWidth: 1, borderColor: colors.border },
  label: { fontSize: 12, fontWeight: '700', color: colors.textSecondary, marginTop: 10, marginBottom: 8 },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { backgroundColor: '#E8F5E9', paddingHorizontal: 14, paddingVertical: 8, borderRadius: 99 },
  chipActive: { backgroundColor: colors.primary },
  chipText: { fontSize: 12, fontWeight: '700', color: colors.primaryDark },
  symChip: { borderWidth: 1, borderColor: '#E2E8F0', backgroundColor: '#F8FAFC', paddingHorizontal: 11, paddingVertical: 6, borderRadius: 99 },
  symChipActive: { borderColor: colors.primary, backgroundColor: '#DCFCE7' },
  symText: { fontSize: 12, color: colors.textSecondary },
  primaryBtn: { marginTop: 16, backgroundColor: colors.primary, paddingVertical: 13, borderRadius: 12, alignItems: 'center' },
  primaryText: { color: '#FFFFFF', fontWeight: '800', fontSize: 14 },
  resultCard: { backgroundColor: '#FFFFFF', borderRadius: 16, padding: 14, borderWidth: 1, borderColor: '#BBF7D0', gap: 5 },
  resultTitle: { fontSize: 15, fontWeight: '800', color: colors.primaryDark },
  matchBadge: { fontSize: 11, fontWeight: '700', color: colors.primary },
  subHead: { fontSize: 12, fontWeight: '700', color: colors.textPrimary, marginTop: 6 },
  bodyText: { fontSize: 12, color: colors.textSecondary, lineHeight: 18 },
  ref: { fontSize: 10, color: '#64748B', marginTop: 4 },
});
