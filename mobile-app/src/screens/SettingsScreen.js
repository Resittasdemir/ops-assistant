import React, { useState, useEffect } from 'react';
import {
  View, Text, TextInput, TouchableOpacity,
  StyleSheet, Alert, ActivityIndicator
} from 'react-native';
import { getApiUrl, setApiUrl, checkHealth } from '../services/api';

export default function SettingsScreen() {
  const [url, setUrl] = useState('');
  const [status, setStatus] = useState(null);
  const [checking, setChecking] = useState(false);

  useEffect(() => {
    getApiUrl().then(setUrl);
  }, []);

  const save = async () => {
    await setApiUrl(url);
    Alert.alert('Kaydedildi', `API adresi güncellendi:\n${url}`);
  };

  const check = async () => {
    setChecking(true); setStatus(null);
    try {
      await checkHealth();
      setStatus('ok');
    } catch {
      setStatus('error');
    } finally {
      setChecking(false);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Backend API Adresi</Text>
        <Text style={styles.hint}>Docker çalışıyorsa: http://localhost:8001</Text>
        <TextInput
          style={styles.input}
          value={url}
          onChangeText={setUrl}
          placeholder="http://localhost:8001"
          placeholderTextColor="#555"
          autoCapitalize="none"
          autoCorrect={false}
          keyboardType="url"
        />
        <View style={styles.btnRow}>
          <TouchableOpacity style={styles.saveBtn} onPress={save}>
            <Text style={styles.saveBtnText}>Kaydet</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.checkBtn} onPress={check} disabled={checking}>
            {checking
              ? <ActivityIndicator size="small" color="#6366f1" />
              : <Text style={styles.checkBtnText}>Bağlantıyı Test Et</Text>
            }
          </TouchableOpacity>
        </View>
        {status === 'ok' && (
          <View style={styles.statusOk}>
            <Text style={styles.statusOkText}>✅ Backend çalışıyor</Text>
          </View>
        )}
        {status === 'error' && (
          <View style={styles.statusErr}>
            <Text style={styles.statusErrText}>❌ Backend'e ulaşılamıyor</Text>
          </View>
        )}
      </View>
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Hakkında</Text>
        <Text style={styles.infoText}>Ops Assistant v1.0</Text>
        <Text style={styles.infoText}>İç operasyon ekibi için AI asistan</Text>
        <Text style={styles.infoText}>FastAPI + Groq (Llama 3.1)</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0f0f13', padding: 16 },
  card: {
    backgroundColor: '#1e1e2e', borderRadius: 14, padding: 16,
    marginBottom: 16, borderWidth: 1, borderColor: '#2a2a3e',
  },
  cardTitle: { color: '#a5b4fc', fontSize: 13, fontWeight: '700', marginBottom: 8, textTransform: 'uppercase', letterSpacing: 1 },
  hint: { color: '#64748b', fontSize: 12, marginBottom: 10 },
  input: {
    backgroundColor: '#0f0f13', color: '#fff', borderRadius: 10,
    paddingHorizontal: 14, paddingVertical: 10, fontSize: 14,
    borderWidth: 1, borderColor: '#2a2a3e', marginBottom: 12,
  },
  btnRow: { flexDirection: 'row', gap: 10 },
  saveBtn: {
    flex: 1, backgroundColor: '#6366f1', borderRadius: 10,
    paddingVertical: 10, alignItems: 'center',
  },
  saveBtnText: { color: '#fff', fontWeight: '600' },
  checkBtn: {
    flex: 1, backgroundColor: '#1e1e2e', borderRadius: 10,
    paddingVertical: 10, alignItems: 'center',
    borderWidth: 1, borderColor: '#6366f1',
  },
  checkBtnText: { color: '#6366f1', fontWeight: '600' },
  statusOk: {
    marginTop: 12, backgroundColor: '#14532d', borderRadius: 8,
    padding: 10, alignItems: 'center',
  },
  statusOkText: { color: '#22c55e', fontWeight: '600' },
  statusErr: {
    marginTop: 12, backgroundColor: '#7f1d1d', borderRadius: 8,
    padding: 10, alignItems: 'center',
  },
  statusErrText: { color: '#ef4444', fontWeight: '600' },
  infoText: { color: '#64748b', fontSize: 13, marginBottom: 4 },
});
