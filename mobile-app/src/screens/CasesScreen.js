import React, { useState, useEffect } from 'react';
import {
  View, Text, FlatList, StyleSheet,
  ActivityIndicator, TouchableOpacity, RefreshControl
} from 'react-native';
import { fetchCases } from '../services/api';

const STATUS_COLOR = {
  'onaylandı': '#22c55e',
  'reddedildi': '#ef4444',
  'eskalasyon': '#f59e0b',
  'beklemede': '#6366f1',
};

export default function CasesScreen() {
  const [cases, setCases] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = async () => {
    setLoading(true); setError(null);
    try {
      const data = await fetchCases();
      setCases(data.cases || []);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  if (loading) return (
    <View style={styles.center}>
      <ActivityIndicator size="large" color="#6366f1" />
    </View>
  );

  if (error) return (
    <View style={styles.center}>
      <Text style={styles.errorText}>⚠️ {error}</Text>
      <TouchableOpacity style={styles.retryBtn} onPress={load}>
        <Text style={styles.retryText}>Tekrar Dene</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <FlatList
      style={styles.container}
      data={cases}
      keyExtractor={item => item.vaka_id}
      refreshControl={<RefreshControl refreshing={loading} onRefresh={load} tintColor="#6366f1" />}
      renderItem={({ item }) => (
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Text style={styles.vakaId}>{item.vaka_id}</Text>
            <View style={[styles.badge, { backgroundColor: STATUS_COLOR[item.sonuc] || '#475569' }]}>
              <Text style={styles.badgeText}>{item.sonuc}</Text>
            </View>
          </View>
          <Text style={styles.musteri}>{item.musteri_adi}</Text>
          <View style={styles.row}>
            <Text style={styles.label}>Kategori:</Text>
            <Text style={styles.value}>{item.kategori}</Text>
          </View>
          <View style={styles.row}>
            <Text style={styles.label}>Segment:</Text>
            <Text style={styles.value}>{item.segment}</Text>
          </View>
          <View style={styles.row}>
            <Text style={styles.label}>Tutar:</Text>
            <Text style={styles.value}>{item.tutar} TL</Text>
          </View>
          {item.notlar ? (
            <Text style={styles.notlar}>{item.notlar}</Text>
          ) : null}
        </View>
      )}
      contentContainerStyle={styles.list}
    />
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0f0f13' },
  list: { padding: 16 },
  center: { flex: 1, backgroundColor: '#0f0f13', alignItems: 'center', justifyContent: 'center' },
  card: {
    backgroundColor: '#1e1e2e', borderRadius: 14, padding: 14,
    marginBottom: 12, borderWidth: 1, borderColor: '#2a2a3e',
  },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 },
  vakaId: { color: '#a5b4fc', fontSize: 13, fontWeight: '600', fontFamily: 'monospace' },
  badge: { borderRadius: 8, paddingHorizontal: 8, paddingVertical: 3 },
  badgeText: { color: '#fff', fontSize: 11, fontWeight: '600' },
  musteri: { color: '#fff', fontSize: 16, fontWeight: '600', marginBottom: 8 },
  row: { flexDirection: 'row', marginBottom: 4 },
  label: { color: '#64748b', fontSize: 13, width: 70 },
  value: { color: '#cbd5e1', fontSize: 13, flex: 1 },
  notlar: { color: '#64748b', fontSize: 12, marginTop: 8, fontStyle: 'italic' },
  errorText: { color: '#ef4444', fontSize: 15, marginBottom: 16 },
  retryBtn: { backgroundColor: '#6366f1', borderRadius: 10, paddingHorizontal: 20, paddingVertical: 10 },
  retryText: { color: '#fff', fontWeight: '600' },
});
