import AsyncStorage from '@react-native-async-storage/async-storage';

const DEFAULT_API_URL = 'http://localhost:8001';

export async function getApiUrl() {
  const saved = await AsyncStorage.getItem('api_url');
  return saved || DEFAULT_API_URL;
}

export async function setApiUrl(url) {
  await AsyncStorage.setItem('api_url', url.trim().replace(/\/$/, ''));
}

export async function sendQuery(question) {
  const base = await getApiUrl();
  const res = await fetch(`${base}/api/v1/query`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ question }),
  });
  if (!res.ok) {
    const err = await res.json();
    throw new Error(err.detail || 'Sunucu hatası');
  }
  return res.json();
}

export async function fetchCases() {
  const base = await getApiUrl();
  const res = await fetch(`${base}/api/v1/cases`);
  if (!res.ok) throw new Error('Vakalar yüklenemedi');
  return res.json();
}

export async function fetchCustomers() {
  const base = await getApiUrl();
  const res = await fetch(`${base}/api/v1/customers`);
  if (!res.ok) throw new Error('Müşteriler yüklenemedi');
  return res.json();
}

export async function checkHealth() {
  const base = await getApiUrl();
  const res = await fetch(`${base}/health`);
  if (!res.ok) throw new Error('Backend erişilemiyor');
  return res.json();
}
