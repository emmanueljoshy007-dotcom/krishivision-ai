import React, { useCallback, useEffect, useState } from 'react';
import {
  Image,
  Pressable,
  RefreshControl,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { fetchScanHistory, resolveImageUrl } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { colors } from '../theme/colors';

export default function HistoryScreen({ navigation }) {
  const { user } = useAuth();
  const [scans, setScans] = useState([]);
  const [refreshing, setRefreshing] = useState(false);

  const loadHistory = useCallback(async () => {
    if (!user) return;
    setRefreshing(true);
    try {
      const data = await fetchScanHistory();
      setScans(data);
    } catch {
      setScans([]);
    } finally {
      setRefreshing(false);
    }
  }, [user]);

  useEffect(() => {
    loadHistory();
  }, [loadHistory]);

  if (!user) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.emptyBox}>
          <Text style={styles.emptyTitle}>Sign In to View History</Text>
          <Text style={styles.emptySub}>Your uploaded crop photographs and follow-up records are stored privately.</Text>
          <Pressable style={styles.btn} onPress={() => navigation.navigate('Auth')}>
            <Text style={styles.btnText}>Sign In / Register</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView
        contentContainerStyle={styles.container}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={loadHistory} />}
      >
        {scans.length === 0 ? (
          <View style={styles.emptyBox}>
            <Text style={styles.emptyTitle}>No scans yet</Text>
            <Text style={styles.emptySub}>Pull down to refresh or upload your first leaf photo.</Text>
            <Pressable style={styles.btn} onPress={() => navigation.navigate('Scanner')}>
              <Text style={styles.btnText}>Open Crop Scanner</Text>
            </Pressable>
          </View>
        ) : (
          scans.map((scan) => (
            <View key={scan.id} style={styles.card}>
              <Image source={{ uri: resolveImageUrl(scan.imageUrl) }} style={styles.thumb} />
              <View style={{ flex: 1 }}>
                <Text style={styles.title}>
                  {scan.cropName} #{scan.id}
                </Text>
                <Text style={styles.status}>{scan.status}</Text>
                <Text style={styles.date}>{new Date(scan.createdAt).toLocaleString()}</Text>
                {scan.farmerNotes ? <Text style={styles.notes}>{scan.farmerNotes}</Text> : null}
              </View>
            </View>
          ))
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  container: { padding: 16, gap: 12 },
  emptyBox: {
    margin: 16,
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 24,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  emptyTitle: { fontSize: 16, fontWeight: '700', color: colors.primaryDark },
  emptySub: { fontSize: 12, color: colors.textSecondary, textAlign: 'center', marginTop: 6 },
  btn: { marginTop: 14, backgroundColor: colors.primary, paddingHorizontal: 18, paddingVertical: 11, borderRadius: 12 },
  btnText: { color: '#FFFFFF', fontWeight: '700', fontSize: 13 },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 12,
    flexDirection: 'row',
    gap: 12,
    borderWidth: 1,
    borderColor: colors.border,
  },
  thumb: { width: 84, height: 84, borderRadius: 12, backgroundColor: '#F1F5F9' },
  title: { fontSize: 15, fontWeight: '700', color: colors.primaryDark },
  status: { fontSize: 11, fontWeight: '700', color: '#92400E', marginTop: 2 },
  date: { fontSize: 11, color: colors.textSecondary, marginTop: 2 },
  notes: { fontSize: 12, color: colors.textPrimary, marginTop: 4 },
});
