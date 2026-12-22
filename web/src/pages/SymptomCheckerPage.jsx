import { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { AlertCircle, Check, Search, Stethoscope } from 'lucide-react';
import { evaluateSymptoms, fetchCrops, fetchSymptomOptions } from '../api/client';
import { useLang } from '../context/LanguageContext';

export default function SymptomCheckerPage() {
  const [searchParams] = useSearchParams();
  const { isMl } = useLang();
  const [crops, setCrops] = useState([]);
  const [cropId, setCropId] = useState(searchParams.get('crop') || '');
  const [options, setOptions] = useState([]);
  const [selected, setSelected] = useState([]);
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(false);
  const skipNextReset = useRef(false);

  useEffect(() => {
    fetchCrops()
      .then((data) => {
        setCrops(data);
        if (!cropId && data.length > 0) setCropId(String(data[0].id));
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!cropId) return;
    if (skipNextReset.current) {
      skipNextReset.current = false;
    } else {
      setSelected([]);
      setMatches([]);
    }
    fetchSymptomOptions(cropId).then(setOptions).catch(() => setOptions([]));
  }, [cropId]);

  const toggleSymptom = (sym) => {
    setSelected((prev) =>
      prev.includes(sym) ? prev.filter((item) => item !== sym) : [...prev, sym]
    );
  };

  const handleCheck = async () => {
    if (!cropId || selected.length === 0) return;
    setLoading(true);
    try {
      const data = await evaluateSymptoms(Number(cropId), selected);
      setMatches(data);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-[#144519]">
          {isMl ? 'ലക്ഷണ പരിശോധനാ സഹായി' : 'Interactive Symptom Checker'}
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          {isMl
            ? 'നിങ്ങളുടെ വിളയിൽ കാണുന്ന ലക്ഷണങ്ങൾ തിരഞ്ഞെടുക്കുക. കൃഷി വിവരശേഖരവുമായി ഒത്തുനോക്കി സാധ്യമായ രോഗങ്ങൾ കാണിക്കും.'
            : 'Select observed symptoms on your crop to match against verified Kerala disease profiles.'}
        </p>
      </div>

      <div className="flex items-start gap-2.5 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-xs text-emerald-900">
        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#1B5E20]" />
        <span>
          This is a <strong>preliminary rule-based symptom guide</strong> powered by our database — not an AI image
          diagnosis. Confirm any suspected disease with your local Krishi Bhavan officer.
        </span>
      </div>

      {/* Visual Example Figure Card */}
      <div className="overflow-hidden rounded-3xl border border-emerald-200 bg-white shadow-sm">
        <div className="grid items-center gap-4 md:grid-cols-5">
          <div className="bg-[#F6FAF6] p-4 md:col-span-2">
            <img
              src="/images/symptom-example.jpg"
              alt="Example annotated Banana leaf showing Yellow Halo, Brown Spot, and Yellow Streaks"
              className="mx-auto max-h-56 w-full rounded-2xl object-contain"
            />
          </div>
          <div className="space-y-3 p-5 md:col-span-3">
            <span className="inline-flex rounded-full bg-emerald-100 px-3 py-0.5 text-[11px] font-bold uppercase tracking-wide text-[#144519]">
              Example Figure — How It Works
            </span>
            <h2 className="text-lg font-extrabold text-[#144519]">
              See a leaf that looks like this? (Sigatoka Leaf Spot Example)
            </h2>
            <p className="text-xs leading-relaxed text-slate-600">
              Look closely for <strong>Yellow Halo</strong>, <strong>Brown Spot</strong>, and{' '}
              <strong>Yellow Streaks</strong> on Banana leaves. Tap the button below to auto-select these exact 3
              symptoms and see how the Symptom Checker matches them to verified guidance!
            </p>
            <button
              type="button"
              onClick={async () => {
                const banana = crops.find((c) => c.name === 'Banana');
                if (!banana) return;
                if (String(cropId) !== String(banana.id)) {
                  skipNextReset.current = true;
                  setCropId(String(banana.id));
                }
                const exampleSyms = ['yellow halo', 'brown spots', 'yellow streaks'];
                setSelected(exampleSyms);
                setLoading(true);
                try {
                  const data = await evaluateSymptoms(banana.id, exampleSyms);
                  setMatches(data);
                } finally {
                  setLoading(false);
                }
              }}
              className="inline-flex items-center gap-2 rounded-xl bg-[#1B5E20] px-4 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-[#144519]"
            >
              <Search className="h-3.5 w-3.5" /> Try This Banana Example
            </button>
          </div>
        </div>
      </div>

      <div className="rounded-3xl border border-emerald-100 bg-white p-6 shadow-sm space-y-5">
        <div>
          <label className="block text-xs font-bold uppercase tracking-wide text-slate-600">
            1. {isMl ? 'വിള തിരഞ്ഞെടുക്കുക' : 'Choose Crop'}
          </label>
          <div className="mt-2.5 flex flex-wrap gap-2.5">
            {crops.map((crop) => (
              <button
                key={crop.id}
                type="button"
                onClick={() => setCropId(String(crop.id))}
                className={`rounded-xl border px-4 py-2 text-sm font-semibold transition ${
                  String(crop.id) === String(cropId)
                    ? 'border-[#1B5E20] bg-[#1B5E20] text-white'
                    : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-emerald-300'
                }`}
              >
                {crop.name} ({crop.localNameMl})
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold uppercase tracking-wide text-slate-600">
            2. {isMl ? 'കാണുന്ന ലക്ഷണങ്ങൾ തിരഞ്ഞെടുക്കുക' : 'Select Observed Symptoms'} ({selected.length} selected)
          </label>
          <div className="mt-3 flex flex-wrap gap-2">
            {options.length === 0 ? (
              <p className="text-xs text-slate-500">Loading symptom options for this crop...</p>
            ) : (
              options.map((sym) => {
                const active = selected.includes(sym);
                return (
                  <button
                    key={sym}
                    type="button"
                    onClick={() => toggleSymptom(sym)}
                    className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-medium capitalize transition ${
                      active
                        ? 'border-[#1B5E20] bg-emerald-100 text-[#144519] font-semibold'
                        : 'border-slate-200 bg-white text-slate-700 hover:border-emerald-300'
                    }`}
                  >
                    {active && <Check className="h-3.5 w-3.5" />}
                    {sym}
                  </button>
                );
              })
            )}
          </div>
        </div>

        <button
          type="button"
          onClick={handleCheck}
          disabled={selected.length === 0 || loading}
          className="inline-flex items-center gap-2 rounded-2xl bg-[#1B5E20] px-6 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-[#144519] disabled:opacity-50"
        >
          <Search className="h-4 w-4" />
          {loading ? 'Matching...' : isMl ? 'സാധ്യമായ രോഗങ്ങൾ കാണിക്കുക' : 'Find Possible Matches'}
        </button>
      </div>

      {matches.length > 0 && (
        <div className="space-y-4">
          <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900">
            <Stethoscope className="h-5 w-5 text-[#1B5E20]" />
            Possible Conditions to Inspect ({matches.length})
          </h2>
          {matches.map((m) => (
            <div key={m.disease.id} className="rounded-2xl border border-emerald-100 bg-white p-5 shadow-sm">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h3 className="text-lg font-bold text-[#144519]">
                    {m.disease.name}{' '}
                    <span className="text-sm font-medium text-emerald-700">({m.disease.localNameMl})</span>
                  </h3>
                  <p className="text-xs text-slate-500">
                    {m.disease.category} • Risk Season: {m.disease.riskSeason}
                  </p>
                </div>
                <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-[#144519]">
                  Matched {m.matchedCount}/{m.totalSelected} symptoms
                </span>
              </div>

              <div className="mt-3 flex flex-wrap gap-1.5">
                {m.matchedSymptoms.map((tag) => (
                  <span key={tag} className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-800 capitalize">
                    ✓ {tag}
                  </span>
                ))}
              </div>

              <p className="mt-3 text-sm text-slate-700 leading-relaxed">
                {isMl ? m.disease.symptomsMl : m.disease.symptoms}
              </p>

              <div className="mt-4 rounded-xl bg-[#F6FAF6] p-4 space-y-2">
                <p className="text-xs font-bold uppercase tracking-wide text-[#1B5E20]">
                  Recommended Guidance &amp; Prevention
                </p>
                <p className="text-xs text-slate-700">{m.disease.preventionMethods}</p>
                {m.disease.treatments?.map((t) => (
                  <div key={t.id} className="border-t border-emerald-100 pt-2 text-xs">
                    <span className="font-bold text-slate-800">{t.title}</span>{' '}
                    <span className="rounded bg-white px-1.5 py-0.5 text-[10px] font-semibold text-[#1B5E20]">
                      {t.treatmentType}
                    </span>
                    <p className="mt-1 text-slate-600">{isMl ? t.guidanceMl : t.guidance}</p>
                  </div>
                ))}
              </div>
              <p className="mt-3 text-[11px] text-slate-500">
                Source: {m.disease.referenceSource} — {m.note}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
