import React, { useState, useRef } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, FlatList,
  StyleSheet, KeyboardAvoidingView, Platform, ActivityIndicator, ScrollView
} from 'react-native';
import { sendQuery } from '../services/api';

const QUICK = [
  'Bu iade talebi hangi prosedüre göre ele alınmalı?',
  'Benzer bir vaka daha önce olmuş mu?',
  'Ahmet Yılmaz için istisna kuralı var mı?',
  'Bu ödeme itirazı onaylanmalı mı?',
];

export default function ChatScreen() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const listRef = useRef(null);

  const send = async (text) => {
    const q = (text || input).trim();
    if (!q) return;
    setInput('');
    const userMsg = { id: Date.now().toString(), role: 'user', text: q };
    setMessages(prev => [...prev, userMsg]);
    setLoading(true);
    try {
      const data = await sendQuery(q);
      const botMsg = {
        id: (Date.now() + 1).toString(),
        role: 'bot',
        text: data.answer,
        sources: data.sources_used,
        routing: data.routing_reason,
      };
      setMessages(prev => [...prev, botMsg]);
    } catch (e) {
      setMessages(prev => [...prev, {
        id: (Date.now() + 1).toString(),
        role: 'error',
        text: e.message,
      }]);
    } finally {
      setLoading(false);
      setTimeout(() => listRef.current?.scrollToEnd({ animated: true }), 100);
    }
  };

  const renderItem = ({ item }) => {
    if (item.role === 'user') {
      return (
        <View style={styles.userBubble}>
          <Text style={styles.userText}>{item.text}</Text>
        </View>
      );
    }
    if (item.role === 'error') {
      return (
        <View style={styles.errorBubble}>
          <Text style={styles.errorText}>⚠️ {item.text}</Text>
        </View>
      );
    }
    return (
      <View style={styles.botBubble}>
        <Text style={styles.botText}>{item.text}</Text>
        {item.sources?.length > 0 && (
          <View style={styles.sourcesRow}>
            {item.sources.map((s, i) => (
              <View key={i} style={styles.sourceTag}>
                <Text style={styles.sourceTagText}>{s}</Text>
              </View>
            ))}
          </View>
        )}
        {item.routing ? (
          <Text style={styles.routing}>🔀 {item.routing}</Text>
        ) : null}
      </View>
    );
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={90}
    >
      {messages.length === 0 && (
        <ScrollView contentContainerStyle={styles.quickContainer}>
          <Text style={styles.quickTitle}>Hızlı Sorular</Text>
          {QUICK.map((q, i) => (
            <TouchableOpacity key={i} style={styles.quickBtn} onPress={() => send(q)}>
              <Text style={styles.quickText}>{q}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      )}

      <FlatList
        ref={listRef}
        data={messages}
        keyExtractor={item => item.id}
        renderItem={renderItem}
        contentContainerStyle={styles.list}
        onContentSizeChange={() => listRef.current?.scrollToEnd({ animated: true })}
      />

      {loading && (
        <View style={styles.loadingRow}>
          <ActivityIndicator size="small" color="#6366f1" />
          <Text style={styles.loadingText}>Yanıt üretiliyor...</Text>
        </View>
      )}

      <View style={styles.inputRow}>
        <TextInput
          style={styles.input}
          value={input}
          onChangeText={setInput}
          placeholder="Sorunuzu yazın..."
          placeholderTextColor="#888"
          multiline
          onSubmitEditing={() => send()}
        />
        <TouchableOpacity
          style={[styles.sendBtn, (!input.trim() || loading) && styles.sendBtnDisabled]}
          onPress={() => send()}
          disabled={!input.trim() || loading}
        >
          <Text style={styles.sendBtnText}>↑</Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0f0f13' },
  list: { padding: 16, paddingBottom: 8 },
  userBubble: {
    alignSelf: 'flex-end', backgroundColor: '#6366f1',
    borderRadius: 16, borderBottomRightRadius: 4,
    padding: 12, marginBottom: 10, maxWidth: '80%',
  },
  userText: { color: '#fff', fontSize: 15 },
  botBubble: {
    alignSelf: 'flex-start', backgroundColor: '#1e1e2e',
    borderRadius: 16, borderBottomLeftRadius: 4,
    padding: 12, marginBottom: 10, maxWidth: '90%',
    borderWidth: 1, borderColor: '#2a2a3e',
  },
  botText: { color: '#e2e2f0', fontSize: 15, lineHeight: 22 },
  errorBubble: {
    alignSelf: 'flex-start', backgroundColor: '#2d1b1b',
    borderRadius: 12, padding: 12, marginBottom: 10,
    borderWidth: 1, borderColor: '#ef4444',
  },
  errorText: { color: '#ef4444', fontSize: 14 },
  sourcesRow: { flexDirection: 'row', flexWrap: 'wrap', marginTop: 8, gap: 6 },
  sourceTag: {
    backgroundColor: '#2a2a3e', borderRadius: 8,
    paddingHorizontal: 8, paddingVertical: 3,
  },
  sourceTagText: { color: '#a5b4fc', fontSize: 11 },
  routing: { color: '#64748b', fontSize: 11, marginTop: 6 },
  loadingRow: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: 16, paddingVertical: 8, gap: 8,
  },
  loadingText: { color: '#888', fontSize: 13 },
  inputRow: {
    flexDirection: 'row', alignItems: 'flex-end',
    padding: 12, borderTopWidth: 1, borderTopColor: '#2a2a3e',
    backgroundColor: '#0f0f13',
  },
  input: {
    flex: 1, backgroundColor: '#1e1e2e', color: '#fff',
    borderRadius: 20, paddingHorizontal: 16, paddingVertical: 10,
    fontSize: 15, maxHeight: 100, borderWidth: 1, borderColor: '#2a2a3e',
  },
  sendBtn: {
    marginLeft: 8, backgroundColor: '#6366f1',
    width: 42, height: 42, borderRadius: 21,
    alignItems: 'center', justifyContent: 'center',
  },
  sendBtnDisabled: { backgroundColor: '#3a3a5e' },
  sendBtnText: { color: '#fff', fontSize: 20, fontWeight: 'bold' },
  quickContainer: { padding: 20 },
  quickTitle: { color: '#a5b4fc', fontSize: 13, marginBottom: 12, fontWeight: '600' },
  quickBtn: {
    backgroundColor: '#1e1e2e', borderRadius: 12, padding: 14,
    marginBottom: 8, borderWidth: 1, borderColor: '#2a2a3e',
  },
  quickText: { color: '#e2e2f0', fontSize: 14 },
});
