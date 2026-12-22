import React, { useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { askAssistant } from '../api/client';
import { useLang } from '../context/LanguageContext';
import { colors } from '../theme/colors';

const QUICK_PROMPTS = [
  'Why are my banana leaves turning yellow?',
  'How can I prevent diseases in coconut trees?',
  'എന്റെ കുരുമുളക് ചെടിയുടെ ഇലയിൽ പാടുകൾ കാണുന്നു.',
];

export default function AssistantScreen() {
  const { lang, isMl } = useLang();
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      text: isMl
        ? 'നമസ്കാരം! വാഴ, തെങ്ങ്, കുരുമുളക് എന്നിവയെക്കുറിച്ച് ചോദിക്കാം.'
        : 'Hello! Ask me about Banana, Coconut, or Black Pepper diseases, prevention, or Kerala monsoon care.',
    },
  ]);

  const send = async (text) => {
    const q = text.trim();
    if (!q || loading) return;
    setMessages((prev) => [...prev, { role: 'user', text: q }]);
    setInput('');
    setLoading(true);
    try {
      const res = await askAssistant(q, lang);
      setMessages((prev) => [...prev, { role: 'assistant', text: res.answer }]);
    } catch {
      setMessages((prev) => [...prev, { role: 'assistant', text: 'Could not reach backend assistant.' }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={90}
      >
        <ScrollView contentContainerStyle={styles.chat}>
          <View style={styles.quickRow}>
            {QUICK_PROMPTS.map((q) => (
              <Pressable key={q} style={styles.quickChip} onPress={() => send(q)}>
                <Text style={styles.quickText}>{q}</Text>
              </Pressable>
            ))}
          </View>

          {messages.map((m, idx) => (
            <View
              key={idx}
              style={[styles.bubble, m.role === 'user' ? styles.userBubble : styles.aiBubble]}
            >
              <Text style={[styles.bubbleText, m.role === 'user' && { color: '#FFFFFF' }]}>{m.text}</Text>
            </View>
          ))}
          {loading && <ActivityIndicator color={colors.primary} style={{ alignSelf: 'flex-start', margin: 6 }} />}
        </ScrollView>

        <View style={styles.inputRow}>
          <TextInput
            style={styles.input}
            value={input}
            onChangeText={setInput}
            placeholder="Ask in English or Malayalam..."
            placeholderTextColor="#94A3B8"
          />
          <Pressable style={styles.sendBtn} onPress={() => send(input)}>
            <Text style={styles.sendText}>Send</Text>
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  chat: { padding: 16, gap: 10 },
  quickRow: { gap: 6, marginBottom: 6 },
  quickChip: { backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: colors.border, borderRadius: 12, paddingHorizontal: 12, paddingVertical: 8 },
  quickText: { fontSize: 12, color: colors.primaryDark, fontWeight: '600' },
  bubble: { maxWidth: '88%', padding: 12, borderRadius: 16 },
  userBubble: { alignSelf: 'flex-end', backgroundColor: colors.primary },
  aiBubble: { alignSelf: 'flex-start', backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: colors.border },
  bubbleText: { fontSize: 13, color: colors.textPrimary, lineHeight: 19 },
  inputRow: { flexDirection: 'row', gap: 8, padding: 12, backgroundColor: '#FFFFFF', borderTopWidth: 1, borderTopColor: colors.border },
  input: { flex: 1, backgroundColor: '#F8FAFC', borderWidth: 1, borderColor: '#E2E8F0', borderRadius: 12, paddingHorizontal: 12, paddingVertical: 10, fontSize: 13 },
  sendBtn: { backgroundColor: colors.primary, paddingHorizontal: 16, justifyContent: 'center', borderRadius: 12 },
  sendText: { color: '#FFFFFF', fontWeight: '700', fontSize: 13 },
});
