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
import { evaluateCropSuitability } from '../api/client';
import { colors } from '../theme/colors';

const SOILS = ['Laterite', 'Sandy Loam', 'Loamy', 'Alluvial', 'Clayey'];

export default function CropAdvisorScreen({ navigation }) {
  const [ph, setPh] = useState('5.4');
  const [temp, setTemp] = useState('27');
  const [rain, setRain] = useState('2200');
  const [humidity, setHumidity] = useState('75');
  const [soilType, setSoilType] = useState('Laterite');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);

  const run = async () => {
    setLoading(true);
    try {
      const res = await evaluateCropSuitability({
        ph: parseFloat(ph) || 6.0,
        temperatureC: parseFloat(temp) || 27,
        rainfallMm: parseFloat(rain) || 2200,
        humidityPct: parseFloat(humidity) || 75,
        soilType,
      });
      setResults(res.recommendations || []);
    } catch {
      Alert.alert('Connection issue', 'Could not reach the server. Please wait a moment and try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.card}>
          <Text style={styles.heading}>Soil & Climate Suitability</Text>
          <Text style={styles.sub}>Rule-based agronomic scoring across 10 Kerala crops.</Text>

          <View style={styles.row}>
            <NumInput label="Soil pH" value={ph} onChangeText={setPh} />
            <NumInput label="Temp (°C)" value={temp} onChangeText={setTemp} />
          </View>
          <View style={styles.row}>
            <NumInput label="Rainfall (mm)" value={rain} onChangeText={setRain} />
            <NumInput label="Humidity (%)" value={humidity} onChangeText={setHumidity} />
          </View>

          <Text style={styles.label}>Soil Type</Text>
          <View style={styles.chips}>
            {SOILS.map((s) => (
              <Pressable
                key={s}
                onPress={() => setSoilType(s)}
                style={[styles.chip, soilType === s && styles.chipActive]}
              >
                <Text style={[styles.chipText, soilType === s && { color: '#FFF' }]}>{s}</Text>
              </Pressable>
            ))}
          </View>

          <Pressable style={styles.primaryBtn} onPress={run} disabled={loading}>
            {loading ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={styles.primaryText}>Find Best Suitable Crops</Text>
            )}
          </Pressable>
        </View>

        {results.slice(0, 5).map((crop, idx) => (
          <View key={crop.cropName} style={[styles.resCard, idx === 0 && styles.topCard]}>
            <View style={styles.resTop}>
              <Text style={styles.resName}>
                {idx === 0 ? '★ ' : ''}{crop.cropName} ({crop.localNameMl})
              </Text>
              <Text style={styles.score}>{crop.suitabilityScore}%</Text>
            </View>
            <Text style={styles.rating}>{crop.rating}</Text>
            <Text style={styles.body}>{crop.summary}</Text>
            {crop.lifecycleTemplateKey ? (
              <Pressable
                style={styles.linkBtn}
                onPress={() => navigation.navigate('Lifecycle', { cropKey: crop.lifecycleTemplateKey })}
              >
                <Text style={styles.linkText}>Open {crop.cropName} Lifecycle Plan →</Text>
              </Pressable>
            ) : null}
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

function NumInput({ label, value, onChangeText }) {
  return (
    <View style={{ flex: 1 }}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        style={styles.input}
        value={value}
        onChangeText={onChangeText}
        keyboardType="decimal-pad"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  container: { padding: 16, gap: 12, paddingBottom: 32 },
  card: { backgroundColor: '#FFF', borderRadius: 18, padding: 16, borderWidth: 1, borderColor: colors.border },
  heading: { fontSize: 16, fontWeight: '800', color: colors.primaryDark },
  sub: { fontSize: 11, color: colors.textSecondary, marginTop: 2, marginBottom: 8 },
  row: { flexDirection: 'row', gap: 10 },
  label: { fontSize: 11, fontWeight: '700', color: colors.textSecondary, marginTop: 10, marginBottom: 4 },
  input: {
    borderWidth: 1,
    borderColor: '#E2E8F0',
    backgroundColor: '#F8FAFC',
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 8,
    fontSize: 14,
    color: colors.textPrimary,
  },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 4 },
  chip: { backgroundColor: '#E8F5E9', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 99 },
  chipActive: { backgroundColor: colors.primary },
  chipText: { fontSize: 11, fontWeight: '700', color: colors.primaryDark },
  primaryBtn: { marginTop: 14, backgroundColor: colors.primary, borderRadius: 12, paddingVertical: 13, alignItems: 'center' },
  primaryText: { color: '#FFF', fontWeight: '800', fontSize: 13 },
  resCard: { backgroundColor: '#FFF', borderRadius: 16, padding: 14, borderWidth: 1, borderColor: colors.border, gap: 4 },
  topCard: { borderColor: colors.primary, borderWidth: 1.5 },
  resTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  resName: { fontSize: 15, fontWeight: '800', color: colors.primaryDark },
  score: { fontSize: 18, fontWeight: '800', color: colors.primary },
  rating: { fontSize: 11, fontWeight: '700', color: colors.textSecondary },
  body: { fontSize: 12, color: colors.textSecondary, lineHeight: 17 },
  linkBtn: { marginTop: 6, backgroundColor: '#E8F5E9', paddingVertical: 8, borderRadius: 10, alignItems: 'center' },
  linkText: { fontSize: 12, fontWeight: '700', color: colors.primaryDark },
});
