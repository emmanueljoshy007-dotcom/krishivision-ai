import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { checkBackendHealth, fetchCrops } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useLang } from '../context/LanguageContext';
import { colors } from '../theme/colors';

export default function HomeScreen({ navigation }) {
  const { user } = useAuth();
  const { isMl, toggleLang } = useLang();
  const [status, setStatus] = useState(null);
  const [crops, setCrops] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [h, c] = await Promise.all([checkBackendHealth(), fetchCrops()]);
      setStatus(h);
      setCrops(c);
    } catch {
      setStatus(null);
      setError('Backend unreachable. Update Server URL inside Profile if testing on a phone.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const backendOnline = status?.status === 'UP';
  const aiOnline = status?.aiService?.reachable === true;

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.container}>
        {/* Hero */}
        <View style={styles.heroCard}>
          <View style={styles.heroTopRow}>
            <Text style={styles.badge}>
              {user ? `${isMl ? 'സ്വാഗതം' : 'Hello'}, ${user.name}` : isMl ? 'കേരള വിള ഡോക്ടർ' : 'Kerala Crop Doctor'}
            </Text>
            <Pressable onPress={toggleLang} style={styles.langPill}>
              <Text style={styles.langText}>{isMl ? 'EN' : 'മലയാളം'}</Text>
            </Pressable>
          </View>
          <Text style={styles.title}>{isMl ? 'കൃഷിവിഷൻ AI' : 'KrishiVision AI'}</Text>
          <Text style={styles.subtitle}>
            {isMl
              ? 'വാഴ, തെങ്ങ്, കുരുമുളക് വിളകൾക്കായുള്ള AI രോഗനിർണ്ണയവും പ്രതിരോധ സഹായിയും.'
              : 'Diagnose crop symptoms, upload leaf photos & get verified KAU/ICAR guidance.'}
          </Text>
          <Pressable style={styles.scanButton} onPress={() => navigation.navigate('Scanner')}>
            <Text style={styles.scanButtonText}>
              {isMl ? 'വിള സ്കാൻ ചെയ്യുക' : 'SCAN YOUR CROP'}
            </Text>
          </Pressable>
        </View>

        {/* Quick Actions Grid */}
        <Text style={styles.sectionTitle}>{isMl ? 'പ്രധാന സേവനങ്ങൾ' : 'Agriculture Tools'}</Text>
        <View style={styles.grid}>
          <ActionCard
            title={isMl ? 'ലക്ഷണ പരിശോധന' : 'Symptom Checker'}
            sub={isMl ? 'ലക്ഷണങ്ങൾ ഒത്തുനോക്കുക' : 'Match leaf & stem signs'}
            onPress={() => navigation.navigate('SymptomChecker')}
          />
          <ActionCard
            title={isMl ? 'രോഗ വിവരശേഖരം' : 'Disease Guide'}
            sub={isMl ? '9 കേരള വിള രോഗങ്ങൾ' : 'Symptoms & treatments'}
            onPress={() => navigation.navigate('DiseaseGuide')}
          />
          <ActionCard
            title={isMl ? 'AI സഹായി' : 'AI Assistant'}
            sub={isMl ? 'മലയാളം & ഇംഗ്ലീഷ്' : 'Ask farm questions'}
            onPress={() => navigation.navigate('Assistant')}
          />
          <ActionCard
            title={isMl ? 'മണ്ണ് & വിള ഉപദേശകൻ' : 'Crop Advisor'}
            sub={isMl ? 'pH, താപനില, മഴ' : 'Best crop for your land'}
            onPress={() => navigation.navigate('CropAdvisor')}
          />
          <ActionCard
            title={isMl ? 'വിള ജീവിതചക്രം' : 'Lifecycle Planner'}
            sub={isMl ? '3-വർഷ കൈതച്ചക്ക' : '3-year care roadmap'}
            onPress={() => navigation.navigate('Lifecycle')}
          />
          <ActionCard
            title={isMl ? 'സ്കാൻ ചരിത്രം' : 'Scan History'}
            sub={isMl ? 'മുൻപ് ചെയ്ത സ്കാനുകൾ' : 'View uploaded scans'}
            onPress={() => navigation.navigate('History')}
          />
        </View>

        {/* Account / Profile Button */}
        <Pressable
          style={styles.accountCard}
          onPress={() => navigation.navigate(user ? 'Profile' : 'Auth')}
        >
          <View>
            <Text style={styles.accountTitle}>
              {user ? user.name : isMl ? 'ലോഗിൻ / രജിസ്റ്റർ ചെയ്യുക' : 'Sign In / Create Farmer Account'}
            </Text>
            <Text style={styles.accountSub}>
              {user
                ? `${user.location || 'Kerala'} • ${user.role}`
                : 'Save crop scans, history & customize API Server URL'}
            </Text>
          </View>
          <Text style={styles.arrow}>→</Text>
        </Pressable>

        {/* Target Crops from DB */}
        <Text style={styles.sectionTitle}>{isMl ? 'പിന്തുണയുള്ള വിളകൾ' : 'Target Kerala Crops'}</Text>
        <View style={{ gap: 10 }}>
          {crops.map((crop) => (
            <Pressable
              key={crop.id}
              style={styles.cropCard}
              onPress={() => navigation.navigate('DiseaseGuide', { cropId: crop.id })}
            >
              <View>
                <Text style={styles.cropName}>{crop.name}</Text>
                <Text style={styles.cropMeta}>{crop.diseaseCount} verified disease profiles</Text>
              </View>
              <Text style={styles.cropMl}>{crop.localNameMl}</Text>
            </Pressable>
          ))}
        </View>

        {/* Connectivity Card */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Text style={styles.cardTitle}>Backend Status</Text>
            <Pressable onPress={loadData} style={styles.refreshBtn}>
              <Text style={styles.refreshText}>Refresh</Text>
            </Pressable>
          </View>
          {loading ? (
            <ActivityIndicator color={colors.primary} style={{ marginVertical: 10 }} />
          ) : (
            <View style={{ gap: 8 }}>
              <StatusRow label="Spring Boot API" online={backendOnline} />
              <StatusRow label="FastAPI AI Service" online={aiOnline} />
              {error ? <Text style={styles.errorText}>{error}</Text> : null}
            </View>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function ActionCard({ title, sub, onPress }) {
  return (
    <Pressable style={styles.actionCard} onPress={onPress}>
      <Text style={styles.actionTitle}>{title}</Text>
      <Text style={styles.actionSub}>{sub}</Text>
    </Pressable>
  );
}

function StatusRow({ label, online }) {
  return (
    <View style={styles.statusRow}>
      <Text style={styles.statusLabel}>{label}</Text>
      <View style={[styles.pill, { backgroundColor: online ? colors.successBg : colors.errorBg }]}>
        <Text style={[styles.pillText, { color: online ? colors.success : colors.error }]}>
          {online ? 'Online' : 'Offline'}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  container: { padding: 16, gap: 14, paddingBottom: 32 },
  heroCard: { backgroundColor: colors.primary, borderRadius: 24, padding: 20 },
  heroTopRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  badge: { color: '#DCFCE7', fontSize: 12, fontWeight: '600' },
  langPill: { backgroundColor: 'rgba(255,255,255,0.2)', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 99 },
  langText: { color: '#FFFFFF', fontSize: 11, fontWeight: '700' },
  title: { color: '#FFFFFF', fontSize: 28, fontWeight: '800', marginTop: 8 },
  subtitle: { color: '#E8F5E9', fontSize: 13, lineHeight: 19, marginTop: 6 },
  scanButton: { marginTop: 16, backgroundColor: '#FFFFFF', paddingVertical: 14, borderRadius: 14, alignItems: 'center' },
  scanButtonText: { color: colors.primaryDark, fontWeight: '800', fontSize: 14, letterSpacing: 0.5 },
  sectionTitle: { fontSize: 16, fontWeight: '700', color: colors.textPrimary, marginTop: 4 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  actionCard: {
    width: '48%',
    backgroundColor: colors.surface,
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: colors.border,
  },
  actionTitle: { fontSize: 14, fontWeight: '700', color: colors.primaryDark },
  actionSub: { fontSize: 11, color: colors.textSecondary, marginTop: 4 },
  accountCard: {
    backgroundColor: '#E8F5E9',
    borderRadius: 16,
    padding: 15,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  accountTitle: { fontSize: 14, fontWeight: '700', color: colors.primaryDark },
  accountSub: { fontSize: 11, color: colors.textSecondary, marginTop: 2 },
  arrow: { fontSize: 20, color: colors.primaryDark, fontWeight: '700' },
  cropCard: {
    backgroundColor: colors.surface,
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: colors.border,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  cropName: { fontSize: 15, fontWeight: '700', color: colors.primaryDark },
  cropMeta: { fontSize: 11, color: colors.textSecondary, marginTop: 2 },
  cropMl: { fontSize: 14, color: colors.primary, fontWeight: '700' },
  card: { backgroundColor: colors.surface, borderRadius: 16, padding: 14, borderWidth: 1, borderColor: colors.border },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  cardTitle: { fontSize: 14, fontWeight: '700', color: colors.textPrimary },
  refreshBtn: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: 8, backgroundColor: colors.accentBg },
  refreshText: { color: colors.primary, fontWeight: '700', fontSize: 12 },
  statusRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  statusLabel: { fontSize: 13, color: colors.textSecondary },
  pill: { paddingHorizontal: 10, paddingVertical: 3, borderRadius: 99 },
  pillText: { fontSize: 11, fontWeight: '700' },
  errorText: { fontSize: 11, color: colors.error, marginTop: 4 },
});
