import React, { useEffect, useState } from 'react';
import {
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { fetchDiseases } from '../api/client';
import { useLang } from '../context/LanguageContext';
import { colors } from '../theme/colors';

export default function DiseaseGuideScreen({ route }) {
  const { isMl } = useLang();
  const [diseases, setDiseases] = useState([]);
  const [query, setQuery] = useState('');
  const [expandedId, setExpandedId] = useState(null);
  const cropFilter = route.params?.cropId || null;

  useEffect(() => {
    fetchDiseases().then(setDiseases).catch(() => {});
  }, []);

  const filtered = diseases.filter((d) => {
    const matchesCrop = !cropFilter || d.cropId === cropFilter;
    const q = query.trim().toLowerCase();
    const matchesQ =
      !q ||
      d.name.toLowerCase().includes(q) ||
      (d.localNameMl || '').toLowerCase().includes(q) ||
      d.cropName.toLowerCase().includes(q);
    return matchesCrop && matchesQ;
  });

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.container}>
        <TextInput
          style={styles.search}
          placeholder="Search disease, crop, or Malayalam name..."
          placeholderTextColor="#94A3B8"
          value={query}
          onChangeText={setQuery}
        />

        {filtered.map((d) => {
          const open = expandedId === d.id;
          return (
            <Pressable
              key={d.id}
              style={styles.card}
              onPress={() => setExpandedId(open ? null : d.id)}
            >
              <View style={styles.topRow}>
                <Text style={styles.badge}>{d.cropName} • {d.category}</Text>
                <Text style={styles.toggle}>{open ? '▲' : '▼'}</Text>
              </View>
              <Text style={styles.title}>{d.name}</Text>
              <Text style={styles.ml}>{d.localNameMl}</Text>

              {open && (
                <View style={styles.details}>
                  <Text style={styles.subHead}>Symptoms</Text>
                  <Text style={styles.body}>{isMl ? d.symptomsMl : d.symptoms}</Text>
                  <Text style={styles.subHead}>Causes</Text>
                  <Text style={styles.body}>{d.causes}</Text>
                  <Text style={styles.subHead}>Prevention</Text>
                  <Text style={styles.body}>{d.preventionMethods}</Text>
                  {d.treatments?.map((t) => (
                    <View key={t.id} style={styles.trBox}>
                      <Text style={styles.trTitle}>{t.title} ({t.treatmentType})</Text>
                      <Text style={styles.body}>{isMl ? t.guidanceMl : t.guidance}</Text>
                    </View>
                  ))}
                  <Text style={styles.ref}>Ref: {d.referenceSource}</Text>
                </View>
              )}
            </Pressable>
          );
        })}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  container: { padding: 16, gap: 10, paddingBottom: 32 },
  search: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 13,
    color: colors.textPrimary,
  },
  card: { backgroundColor: '#FFFFFF', borderRadius: 16, padding: 14, borderWidth: 1, borderColor: colors.border },
  topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  badge: { fontSize: 11, fontWeight: '700', color: colors.primary },
  toggle: { fontSize: 12, color: colors.textSecondary },
  title: { fontSize: 16, fontWeight: '800', color: colors.primaryDark, marginTop: 4 },
  ml: { fontSize: 12, color: colors.primary, fontWeight: '600' },
  details: { marginTop: 10, borderTopWidth: 1, borderTopColor: '#ECFDF5', paddingTop: 10, gap: 5 },
  subHead: { fontSize: 12, fontWeight: '700', color: colors.textPrimary, marginTop: 4 },
  body: { fontSize: 12, color: colors.textSecondary, lineHeight: 18 },
  trBox: { backgroundColor: '#F6FAF6', padding: 10, borderRadius: 10, marginTop: 6 },
  trTitle: { fontSize: 12, fontWeight: '700', color: colors.primaryDark },
  ref: { fontSize: 10, color: '#64748B', marginTop: 6 },
});
