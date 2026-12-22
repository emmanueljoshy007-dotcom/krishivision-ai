import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  Bot,
  CalendarDays,
  Camera,
  CheckCircle2,
  Cpu,
  FlaskConical,
  Leaf,
  ListChecks,
  Server,
  Stethoscope,
  XCircle,
} from 'lucide-react';
import { fetchCrops, fetchDiseases, fetchKnowledge, fetchSystemHealth } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useLang } from '../context/LanguageContext';

export default function DashboardPage() {
  const { user } = useAuth();
  const { isMl } = useLang();
  const [crops, setCrops] = useState([]);
  const [diseaseCount, setDiseaseCount] = useState(0);
  const [knowledgeCount, setKnowledgeCount] = useState(0);
  const [health, setHealth] = useState(null);

  useEffect(() => {
    fetchCrops().then(setCrops).catch(() => {});
    fetchDiseases().then((d) => setDiseaseCount(d.length)).catch(() => {});
    fetchKnowledge().then((k) => setKnowledgeCount(k.length)).catch(() => {});
    fetchSystemHealth().then(setHealth).catch(() => {});
  }, []);

  const quickActions = [
    {
      to: '/scan',
      title: isMl ? 'വിള സ്കാൻ ചെയ്യുക' : 'AI Crop Scanner',
      desc: isMl
        ? 'ചെടിയുടെ ഫോട്ടോ എടുക്കുകയോ അപ്‌ലോഡ് ചെയ്യുകയോ ചെയ്യുക'
        : 'Upload or capture a leaf photo & save to scan history',
      icon: Camera,
      color: 'bg-[#1B5E20] text-white',
    },
    {
      to: '/symptom-checker',
      title: isMl ? 'ലക്ഷണ പരിശോധന' : 'Symptom Checker',
      desc: isMl
        ? 'കാണുന്ന ലക്ഷണങ്ങൾ തിരഞ്ഞെടുത്ത് സാധ്യമായ രോഗങ്ങൾ കണ്ടെത്തുക'
        : 'Pick observed leaf/stem symptoms to match likely conditions',
      icon: Stethoscope,
      color: 'bg-emerald-50 text-[#1B5E20]',
    },
    {
      to: '/crop-advisor',
      title: isMl ? 'മണ്ണ് & വിള ഉപദേശകൻ' : 'Soil & Crop Advisor',
      desc: isMl
        ? 'pH, താപനില, മഴ എന്നിവ നൽകി അനുയോജ്യമായ വിള കണ്ടെത്തുക'
        : 'Enter pH, temperature & rainfall to rank best crops',
      icon: FlaskConical,
      color: 'bg-sky-50 text-sky-800',
    },
    {
      to: '/lifecycle',
      title: isMl ? 'വിള ജീവിതചക്രം' : 'Lifecycle Planner',
      desc: isMl
        ? 'കൈതച്ചക്ക പോലുള്ള വിളകളുടെ 3 വർഷത്തെ പരിചരണ പട്ടിക'
        : '3-year Pineapple & crop roadmap: nutrition, hormones & harvest',
      icon: ListChecks,
      color: 'bg-purple-50 text-purple-800',
    },
    {
      to: '/assistant',
      title: isMl ? 'AI കാർഷിക സഹായി' : 'AI Crop Assistant',
      desc: isMl
        ? 'മലയാളത്തിലും ഇംഗ്ലീഷിലും കാർഷിക ചോദ്യങ്ങൾ ചോദിക്കുക'
        : 'Ask crop-care questions in English or Malayalam',
      icon: Bot,
      color: 'bg-teal-50 text-teal-800',
    },
    {
      to: '/calendar',
      title: isMl ? 'കേരള കൃഷി കലണ്ടർ' : 'Kerala Farm Calendar',
      desc: isMl
        ? 'മഴക്കാല, വേനൽക്കാല കൃഷി മുൻകരുതലുകൾ'
        : 'Monsoon prep, soil care, irrigation & sanitation schedule',
      icon: CalendarDays,
      color: 'bg-amber-50 text-amber-800',
    },
  ];

  const backendUp = health?.status === 'UP';
  const aiUp = health?.aiService?.reachable === true;

  return (
    <div className="space-y-8">
      {/* Hero Banner */}
      <section className="relative overflow-hidden rounded-3xl bg-[#0F3A13] p-7 text-white shadow-lg sm:p-10">
        <img
          src="/images/hero-farm.jpg"
          alt="Lush Kerala tropical farm with banana leaves, coconut palms, and black pepper vines"
          className="absolute inset-0 h-full w-full object-cover opacity-40"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0C2E10]/95 via-[#144519]/85 to-[#1B5E20]/55" />
        <div className="relative z-10 max-w-3xl">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-medium text-emerald-50">
            <Leaf className="h-3.5 w-3.5" />
            {user
              ? `${isMl ? 'സ്വാഗതം' : 'Welcome back'}, ${user.name}`
              : isMl
                ? 'കേരളത്തിലെ കർഷകർക്കായുള്ള AI പ്ലാറ്റ്‌ഫോം'
                : 'Kerala Agriculture Intelligence Platform'}
          </span>
          <h1 className="mt-4 text-3xl font-extrabold leading-tight sm:text-4xl">
            {isMl
              ? 'കേരളത്തിലെ 10 പ്രധാന വിളകൾക്കുള്ള സമ്പൂർണ്ണ AI വിള ഡോക്ടർ'
              : 'Your Complete Crop Doctor for 10 Kerala Crops'}
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-emerald-100 sm:text-base">
            {isMl
              ? 'വിള രോഗങ്ങൾ പരിശോധിക്കാനും, ലക്ഷണങ്ങളുടെ അടിസ്ഥാനത്തിൽ പ്രതിരോധ മാർഗ്ഗങ്ങൾ കണ്ടെത്താനും, കൃഷി കലണ്ടറും AI സഹായിയും ഉപയോഗിക്കാനും തുടങ്ങാം.'
              : 'Scan crop photos, run symptom checks, explore verified KAU/ICAR disease & treatment guides, track follow-ups, and chat in English or Malayalam.'}
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link
              to="/scan"
              className="inline-flex items-center gap-2 rounded-2xl bg-white px-6 py-3.5 text-sm font-extrabold text-[#144519] shadow-md transition hover:bg-emerald-50"
            >
              <Camera className="h-5 w-5" />
              {isMl ? 'വിള സ്കാൻ ചെയ്യുക' : 'SCAN YOUR CROP'}
            </Link>
            <Link
              to="/encyclopedia"
              className="inline-flex items-center gap-2 rounded-2xl border border-white/30 bg-white/10 px-5 py-3.5 text-sm font-semibold text-white transition hover:bg-white/20"
            >
              <BookOpen className="h-4 w-4" />
              {isMl ? 'രോഗ വിവരശേഖരം കാണുക' : 'Browse Disease Guide'}
            </Link>
          </div>
        </div>
      </section>

      {/* Live Stats Strip */}
      <section className="grid gap-4 sm:grid-cols-3">
        <StatCard
          label={isMl ? 'പിന്തുണയുള്ള വിളകൾ' : 'Target Kerala Crops'}
          value={crops.length || 10}
          hint="Banana, Coconut, Pepper, Pineapple, Ginger, Turmeric, Rice, Cardamom, Rubber & Tapioca"
        />
        <StatCard
          label={isMl ? 'രോഗ വിവരങ്ങൾ (DB)' : 'Verified Disease Profiles'}
          value={diseaseCount}
          hint={isMl ? 'ചികിത്സാ മാർഗ്ഗങ്ങളോടെ' : 'With cultural, bio & expert guidance'}
        />
        <StatCard
          label={isMl ? 'കാർഷിക കുറിപ്പുകൾ' : 'Knowledge & Calendar Guides'}
          value={knowledgeCount}
          hint={isMl ? 'ഇംഗ്ലീഷ് & മലയാളം' : 'Bilingual English & Malayalam'}
        />
      </section>

      {/* Quick Features */}
      <section>
        <h2 className="text-lg font-bold text-slate-900">
          {isMl ? 'പ്രധാന സവിശേഷതകൾ' : 'Explore Agriculture Features'}
        </h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {quickActions.map(({ to, title, desc, icon: Icon, color }) => (
            <Link
              key={to}
              to={to}
              className="group flex flex-col justify-between rounded-2xl border border-emerald-100 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-emerald-300 hover:shadow-md"
            >
              <div>
                <div className={`inline-flex h-11 w-11 items-center justify-center rounded-xl ${color}`}>
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="mt-4 text-base font-bold text-slate-900">{title}</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600">{desc}</p>
              </div>
              <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[#1B5E20]">
                {isMl ? 'തുറക്കുക' : 'Open'} <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" />
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* Catchy Visual Example Figure Spotlight */}
      <section className="overflow-hidden rounded-3xl border border-emerald-200 bg-white shadow-sm">
        <div className="grid items-center gap-6 md:grid-cols-2">
          <div className="bg-[#F6FAF6] p-4 sm:p-6">
            <img
              src="/images/symptom-example.jpg"
              alt="Annotated Banana leaf showing Yellow Halo, Brown Spot, and Yellow Streaks"
              className="mx-auto max-h-72 w-full rounded-2xl object-contain"
            />
          </div>
          <div className="p-6 sm:pr-8">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-3 py-1 text-[11px] font-bold uppercase tracking-wide text-[#144519]">
              Visual Example • Illustrative Guide
            </span>
            <h2 className="mt-3 text-2xl font-extrabold text-[#144519]">
              {isMl ? 'ലക്ഷണങ്ങൾ എളുപ്പത്തിൽ തിരിച്ചറിയാം' : 'Spot Leaf Disease Signs Early'}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              {isMl
                ? 'ഇലയിലെ മഞ്ഞ വലയം, തവിട്ടുനിറത്തിലുള്ള പാടുകൾ, മഞ്ഞ വരകൾ എന്നിവ സിഗറ്റോക്ക ഇലപ്പുള്ളി രോഗത്തിന്റെ സാധാരണ ലക്ഷണങ്ങളാണ്.'
                : 'See how our guide highlights key visual clues — like Yellow Halo, Brown Spot, and Yellow Streaks on Banana leaves — so you can check symptoms quickly and accurately.'}
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              {['Yellow Halo', 'Brown Spot', 'Yellow Streaks'].map((tag) => (
                <span key={tag} className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-[#1B5E20]">
                  ✓ {tag}
                </span>
              ))}
            </div>
            <div className="mt-5 flex flex-wrap gap-3">
              <Link
                to="/symptom-checker"
                className="inline-flex items-center gap-2 rounded-xl bg-[#1B5E20] px-5 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-[#144519]"
              >
                <Stethoscope className="h-4 w-4" />
                {isMl ? 'ഈ ഉദാഹരണം പരീക്ഷിക്കുക' : 'Try This Example'}
              </Link>
              <Link
                to="/encyclopedia"
                className="inline-flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-bold text-[#1B5E20] hover:bg-emerald-100"
              >
                Read Disease Guide →
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Crops Grid from Real Database */}
      <section>
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-900">
            {isMl ? 'കേരളത്തിലെ പ്രാരംഭ വിളകൾ' : 'Supported Kerala Crops'}
          </h2>
          <Link to="/encyclopedia" className="text-xs font-semibold text-[#1B5E20] hover:underline">
            {isMl ? 'എല്ലാം കാണുക' : 'View all diseases →'}
          </Link>
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {crops.map((crop) => {
            const photoMap = {
              Banana: '/images/crop-banana.jpg',
              Coconut: '/images/crop-coconut.jpg',
              'Black Pepper': '/images/crop-pepper.jpg',
            };
            const imgSrc = photoMap[crop.name];
            const accentMap = {
              Pineapple: 'from-amber-500 to-emerald-700',
              Ginger: 'from-lime-700 to-emerald-800',
              Turmeric: 'from-amber-600 to-lime-800',
              'Rice (Paddy)': 'from-emerald-600 to-teal-800',
              Cardamom: 'from-teal-700 to-green-900',
              Rubber: 'from-slate-700 to-emerald-900',
              'Tapioca (Cassava)': 'from-green-700 to-amber-800',
            };
            const gradient = accentMap[crop.name] || 'from-[#1B5E20] to-[#2E7D32]';
            return (
              <Link
                key={crop.id}
                to={`/encyclopedia?crop=${crop.id}`}
                className="group overflow-hidden rounded-2xl border border-emerald-100 bg-white shadow-sm transition hover:-translate-y-0.5 hover:border-emerald-300 hover:shadow-md"
              >
                {imgSrc ? (
                  <div className="h-36 overflow-hidden bg-emerald-50">
                    <img
                      src={imgSrc}
                      alt={`${crop.name} leaf`}
                      className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                    />
                  </div>
                ) : (
                  <div className={`flex h-28 items-end justify-between bg-gradient-to-br ${gradient} p-4 text-white`}>
                    <Leaf className="h-8 w-8 opacity-85" />
                    <span className="rounded-full bg-white/20 px-3 py-1 text-xs font-bold backdrop-blur-sm">
                      {crop.localNameMl}
                    </span>
                  </div>
                )}
                <div className="p-5">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="text-lg font-bold text-[#144519]">{crop.name}</h3>
                      <p className="text-xs italic text-slate-500">{crop.scientificName}</p>
                    </div>
                    {imgSrc && (
                      <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-[#1B5E20]">
                        {crop.localNameMl}
                      </span>
                    )}
                  </div>
                  <p className="mt-3 text-xs leading-relaxed text-slate-600 line-clamp-3">
                    {isMl ? crop.descriptionMl : crop.description}
                  </p>
                  <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-[11px] font-medium text-slate-500">
                    <span>{crop.diseaseCount} {isMl ? 'രോഗങ്ങൾ' : 'disease profiles'}</span>
                    <span className="text-[#1B5E20] font-semibold">{isMl ? 'കൂടുതൽ അറിയുക →' : 'Explore →'}</span>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Live Service Connectivity Bar */}
      <section className="rounded-2xl border border-emerald-100 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-4 text-xs">
          <div className="flex items-center gap-2 font-semibold text-slate-700">
            <Server className="h-4 w-4 text-[#1B5E20]" />
            <span>Spring Boot API</span>
            <Pill ok={backendUp} />
          </div>
          <div className="flex items-center gap-2 font-semibold text-slate-700">
            <Cpu className="h-4 w-4 text-[#1B5E20]" />
            <span>FastAPI AI Service</span>
            <Pill ok={aiUp} />
            {aiUp && health?.aiService?.details?.modelLoaded === false && (
              <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-medium text-amber-800">
                Model awaits Phase 3 training
              </span>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}

function StatCard({ label, value, hint }) {
  return (
    <div className="rounded-2xl border border-emerald-100 bg-white p-5 shadow-sm">
      <p className="text-xs font-medium text-slate-500">{label}</p>
      <p className="mt-1 text-3xl font-extrabold text-[#144519]">{value}</p>
      <p className="mt-1 text-[11px] text-slate-500">{hint}</p>
    </div>
  );
}

function Pill({ ok }) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
        ok ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-50 text-rose-700'
      }`}
    >
      {ok ? <CheckCircle2 className="h-3 w-3" /> : <XCircle className="h-3 w-3" />}
      {ok ? 'Online' : 'Offline'}
    </span>
  );
}
