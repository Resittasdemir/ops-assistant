import React, { useState, useEffect } from 'react';
import {
  View, Text, FlatList, StyleSheet,
  ActivityIndicator, TouchableOpacity, RefreshControl
} from 'react-native';
import { fetchCustomers } from '../services/api';

const SEGMENT_COLOR = {
  'Platinum': '#a855f7',
  'Gold': '#f59e0b',
  'Silver': '#94a3b8',
  'Standard': '#475569', 'Standart': '#475569',
};

export default function CustomersScreen() {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = async () => {
    setLoading(true); setError(null);
    try {
      const data = await fetchCustomers();
      setCustomers(data.customers || []);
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
      data={customers}
      keyExtractor={item => item.musteri_id}
      refreshControl={<RefreshControl refreshing={loading} onRefresh={load} tintColor="#6366f1" />}
      renderItem={({ item }) => {
        const flags = [];
        if (item.oncelikli_destek) flags.push('Öncelikli');
        if (item.otomatik_kupon_hakki) flags.push('Oto. Kupon');

        return (
          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <Text style={styles.musteriId}>{item.musteri_id}</Text>
              <View style={[styles.segmentBadge, { backgroundColor: SEGMENT_COLOR[item.segment] || '#475569' }]}>
                <Text style={styles.segmentText}>{item.segment}</Text>
              </View>
            </View>
            <Text style={styles.musteriAdi}>{item.musteri_adi}</Text>
            <View style={styles.row}>
              <Text style={styles.label}>İade Süresi:</Text>
              <Text style={styles.value}>{item.iade_suresi_gun} gün</Text>
            </View>
            <View style={styles.row}>
              <Text style={styles.label}>Max İade:</Text>
              <Text style={styles.value}>{item.max_iade_tutari_tl?.toLocaleString()} TL</Text>
            </View>
            {flags.length > 0 && (
              <View style={styles.flagsRow}>
                {flags.map((f, i) => (
                  <View key={i} style={[styles.flag, f === 'Kara Liste' && styles.flagDanger]}>
                    <Text style={styles.flagText}>{f}</Text>
                  </View>
                ))}
              </View>
            )}
          </View>
        );
      }}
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
  musteriId: { color: '#64748b', fontSize: 12, fontFamily: 'monospace' },
  segmentBadge: { borderRadius: 8, paddingHorizontal: 10, paddingVertical: 3 },
  segmentText: { color: '#fff', fontSize: 12, fontWeight: '700' },
  musteriAdi: { color: '#fff', fontSize: 16, fontWeight: '600', marginBottom: 8 },
  row: { flexDirection: 'row', marginBottom: 4 },
  label: { color: '#64748b', fontSize: 13, width: 80 },
  value: { color: '#cbd5e1', fontSize: 13, flex: 1 },
  flagsRow: { flexDirection: 'row', flexWrap: 'wrap', marginTop: 8, gap: 6 },
  flag: { backgroundColor: '#2a2a3e', borderRadius: 6, paddingHorizontal: 8, paddingVertical: 3 },
  flagDanger: { backgroundColor: '#7f1d1d' },
  flagText: { color: '#a5b4fc', fontSize: 11, fontWeight: '600' },
  errorText: { color: '#ef4444', fontSize: 15, marginBottom: 16 },
  retryBtn: { backgroundColor: '#6366f1', borderRadius: 10, paddingHorizontal: 20, paddingVertical: 10 },
  retryText: { color: '#fff', fontWeight: '600' },
});
