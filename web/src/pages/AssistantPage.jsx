import { useState } from 'react';
import { Bot, Loader2, Mic, Send, ShieldAlert, Sparkles } from 'lucide-react';
import { askAssistant } from '../api/client';
import { useLang } from '../context/LanguageContext';

const SAMPLE_QUESTIONS = [
  'Why are my banana leaves turning yellow?',
  'How can I prevent diseases in coconut trees?',
  'എന്റെ കുരുമുളക് ചെടിയുടെ ഇലയിൽ പാടുകൾ കാണുന്നു. എന്താണ് കാരണം?',
  'What should I do before the Kerala monsoon?',
];

export default function AssistantPage() {
  const { lang, isMl } = useLang();
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [listening, setListening] = useState(false);
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      text: isMl
        ? 'നമസ്കാരം! ഞാൻ കൃഷിവിഷൻ AI കാർഷിക സഹായിയാണ്. വാഴ, തെങ്ങ്, കുരുമുളക് എന്നിവയിലെ രോഗലക്ഷണങ്ങൾ, പരിചരണം, മഴക്കാല മുൻകരുതലുകൾ എന്നിവയെക്കുറിച്ച് ചോദിക്കാം.'
        : 'Hello! I am the KrishiVision AI agricultural assistant. Ask me about Banana, Coconut, or Black Pepper diseases, yellowing leaves, monsoon preparation, or prevention practices — in English or Malayalam.',
      sources: [],
    },
  ]);

  const sendQuestion = async (questionText) => {
    const q = questionText.trim();
    if (!q || loading) return;
    setMessages((prev) => [...prev, { role: 'user', text: q }]);
    setInput('');
    setLoading(true);
    try {
      const res = await askAssistant(q, lang);
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          text: res.answer,
          sources: res.sources || [],
          disclaimer: res.disclaimer,
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          text: 'Could not reach the backend assistant service right now. Please try again.',
          sources: [],
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const startVoiceInput = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert('Voice input is not supported in this browser. Try Chrome or Edge.');
      return;
    }
    const recognition = new SpeechRecognition();
    recognition.lang = isMl ? 'ml-IN' : 'en-IN';
    recognition.interimResults = false;
    setListening(true);
    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      setInput(transcript);
      setListening(false);
    };
    recognition.onerror = () => setListening(false);
    recognition.onend = () => setListening(false);
    recognition.start();
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-extrabold text-[#144519]">
          {isMl ? 'AI കാർഷിക സഹായി' : 'AI Agricultural Assistant'}
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          {isMl
            ? 'കാർഷിക വിവരശേഖരത്തിൽ നിന്ന് പരിശോധിച്ച വിവരങ്ങൾ മാത്രം നൽകുന്ന സഹായി (ഇംഗ്ലീഷ് & മലയാളം).'
            : 'Retrieval-based assistant grounded strictly in our verified Kerala crop database (English & Malayalam).'}
        </p>
      </div>

      {/* Quick Prompts */}
      <div className="flex flex-wrap gap-2">
        {SAMPLE_QUESTIONS.map((q) => (
          <button
            key={q}
            type="button"
            onClick={() => sendQuestion(q)}
            className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-white px-3.5 py-1.5 text-xs font-medium text-[#1B5E20] transition hover:bg-emerald-50"
          >
            <Sparkles className="h-3 w-3" /> {q}
          </button>
        ))}
      </div>

      {/* Chat Container */}
      <div className="flex min-h-[420px] flex-col rounded-3xl border border-emerald-100 bg-white shadow-sm">
        <div className="flex-1 space-y-4 overflow-y-auto p-5 max-h-[520px]">
          {messages.map((m, idx) => (
            <div key={idx} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div
                className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-line ${
                  m.role === 'user'
                    ? 'bg-[#1B5E20] text-white'
                    : 'bg-[#F6FAF6] text-slate-800 border border-emerald-100'
                }`}
              >
                {m.role === 'assistant' && (
                  <div className="mb-1 flex items-center gap-1.5 text-[11px] font-bold text-[#1B5E20]">
                    <Bot className="h-3.5 w-3.5" /> KrishiVision Assistant
                  </div>
                )}
                {m.text}
                {m.sources?.length > 0 && (
                  <div className="mt-3 space-y-1.5 border-t border-emerald-200/70 pt-2">
                    <p className="text-[10px] font-bold uppercase tracking-wide text-emerald-800">
                      Retrieved Sources
                    </p>
                    {m.sources.map((s, sIdx) => (
                      <div key={sIdx} className="rounded-lg bg-white px-2.5 py-1.5 text-[11px] text-slate-600">
                        <span className="font-bold text-slate-800">{s.title}</span> ({s.type} • {s.referenceSource})
                      </div>
                    ))}
                  </div>
                )}
                {m.disclaimer && (
                  <p className="mt-2 flex items-start gap-1 text-[10px] text-amber-800">
                    <ShieldAlert className="mt-0.5 h-3 w-3 shrink-0" /> {m.disclaimer}
                  </p>
                )}
              </div>
            </div>
          ))}
          {loading && (
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <Loader2 className="h-4 w-4 animate-spin text-[#1B5E20]" /> Searching verified agricultural knowledge...
            </div>
          )}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendQuestion(input);
          }}
          className="flex items-center gap-2 border-t border-emerald-100 p-3"
        >
          <button
            type="button"
            onClick={startVoiceInput}
            title="Voice input"
            className={`rounded-xl p-2.5 transition ${
              listening ? 'bg-rose-100 text-rose-700 animate-pulse' : 'bg-emerald-50 text-[#1B5E20] hover:bg-emerald-100'
            }`}
          >
            <Mic className="h-4 w-4" />
          </button>
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={
              isMl
                ? 'മലയാളത്തിലോ ഇംഗ്ലീഷിലോ ചോദ്യം ടൈപ്പ് ചെയ്യുക...'
                : 'Ask about crop diseases, symptoms, or prevention...'
            }
            className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm focus:border-[#1B5E20] focus:outline-none"
          />
          <button
            type="submit"
            disabled={!input.trim() || loading}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#1B5E20] px-4 py-2.5 text-sm font-bold text-white transition hover:bg-[#144519] disabled:opacity-50"
          >
            <Send className="h-4 w-4" />
          </button>
        </form>
      </div>
    </div>
  );
}
