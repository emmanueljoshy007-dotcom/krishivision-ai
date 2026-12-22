import React, { useEffect, useState } from 'react';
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
import {
  createLifecyclePlan,
  fetchLifecycleTemplates,
  previewLifecyclePlan,
} from '../api/client';
import { useAuth } from '../context/AuthContext';
import { colors } from '../theme/colors';

export default function LifecycleScreen({ route, navigation }) {
  const { user } = useAuth();
  const [templates, setTemplates] = useState([]);
  const [selectedKey, setSelectedKey] = useState(route.params?.cropKey || 'pineapple');
  const [plantingDate, setPlantingDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [preview, setPreview] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchLifecycleTemplates().then(setTemplates).catch(() => {});
  }, []);

  useEffect(() => {
    previewLifecyclePlan(selectedKey, plantingDate).then(setPreview).catch(() => {});
  }, [selectedKey, plantingDate]);

  const handleSave = async () => {
    if (!user) {
      Alert.alert('Sign in required', 'Sign in to save your crop lifecycle plan.', [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Sign In', onPress: () => navigation.navigate('Auth') },
      ]);
      return;
    }
    setSaving(true);
    try {
      await createLifecyclePlan({
        templateKey: selectedKey,
        plantingDate,
        plotName: `${preview?.template?.cropName || 'Crop'} Mobile Plot`,
      });
      Alert.alert('Saved!', 'Your crop lifecycle plan is saved to your account.');
    } catch {
      Alert.alert('Error', 'Could not save lifecycle plan.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.card}>
          <Text style={styles.label}>Select Crop Lifecycle</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingVertical: 6 }}>
            {templates.map((t) => (
              <Pressable
                key={t.key}
                onPress={() => setSelectedKey(t.key)}
                style={[styles.chip, selectedKey === t.key && styles.chipActive]}
              >
                <Text style={[styles.chipText, selectedKey === t.key && { color: '#FFF' }]}>
                  {t.cropName} ({t.durationMonths}m)
                </Text>
              </Pressable>
            ))}
          </ScrollView>

          <Text style={styles.label}>Planting Date (YYYY-MM-DD)</Text>
          <TextInput style={styles.input} value={plantingDate} onChangeText={setPlantingDate} />

          {preview ? (
            <View style={styles.summary}>
              <Text style={styles.sumTitle}>
                {preview.template.cropName} — {preview.template.durationMonths} Months
              </Text>
              <Text style={styles.sumMeta}>
                {preview.plantingDate} → {preview.expectedEndDate} ({preview.tasks.length} stages)
              </Text>
              <Pressable style={styles.saveBtn} onPress={handleSave} disabled={saving}>
                <Text style={styles.saveText}>{saving ? 'Saving...' : 'Save This Plan'}</Text>
              </Pressable>
            </View>
          ) : null}
        </View>

        {preview?.tasks?.map((task, idx) => (
          <View key={idx} style={styles.taskCard}>
            <View style={styles.taskTop}>
              <Text style={styles.cat}>{task.category}</Text>
              <Text style={styles.date}>{task.dueDate}</Text>
            </View>
            <Text style={styles.taskTitle}>{task.title}</Text>
            <Text style={styles.taskDesc}>{task.description}</Text>
            {task.safetyNote ? <Text style={styles.safety}>⚠ {task.safetyNote}</Text> : null}
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  container: { padding: 16, gap: 10, paddingBottom: 32 },
  card: { backgroundColor: '#FFF', borderRadius: 18, padding: 16, borderWidth: 1, borderColor: colors.border },
  label: { fontSize: 12, fontWeight: '700', color: colors.textSecondary, marginTop: 8, marginBottom: 4 },
  chip: { backgroundColor: '#E8F5E9', paddingHorizontal: 12, paddingVertical: 8, borderRadius: 99 },
  chipActive: { backgroundColor: colors.primary },
  chipText: { fontSize: 12, fontWeight: '700', color: colors.primaryDark },
  input: {
    borderWidth: 1,
    borderColor: '#E2E8F0',
    backgroundColor: '#F8FAFC',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 9,
    fontSize: 13,
    color: colors.textPrimary,
  },
  summary: { marginTop: 12, backgroundColor: '#F6FAF6', borderRadius: 12, padding: 12 },
  sumTitle: { fontSize: 14, fontWeight: '800', color: colors.primaryDark },
  sumMeta: { fontSize: 11, color: colors.textSecondary, marginTop: 2 },
  saveBtn: { marginTop: 10, backgroundColor: colors.primary, paddingVertical: 11, borderRadius: 10, alignItems: 'center' },
  saveText: { color: '#FFF', fontWeight: '800', fontSize: 13 },
  taskCard: { backgroundColor: '#FFF', borderRadius: 14, padding: 14, borderWidth: 1, borderColor: colors.border, gap: 4 },
  taskTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  cat: { fontSize: 11, fontWeight: '700', color: colors.primary },
  date: { fontSize: 11, fontWeight: '700', color: colors.primaryDark },
  taskTitle: { fontSize: 14, fontWeight: '700', color: colors.textPrimary },
  taskDesc: { fontSize: 12, color: colors.textSecondary, lineHeight: 17 },
  safety: { fontSize: 11, color: '#92400E', backgroundColor: '#FFFBEB', padding: 8, borderRadius: 8, marginTop: 4 },
});
