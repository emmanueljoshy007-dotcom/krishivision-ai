import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  CloudRain,
  Droplets,
  FlaskConical,
  Sprout,
  Thermometer,
} from 'lucide-react';
import { evaluateCropSuitability } from '../api/client';
import { useLang } from '../context/LanguageContext';

const SOIL_TYPES = ['Laterite', 'Sandy Loam', 'Loamy', 'Alluvial', 'Clayey'];

const PRESETS = [
  {
    label: 'Vazhakulam (Pineapple belt)',
    values: { ph: 5.2, temperatureC: 27, rainfallMm: 2200, humidityPct: 76, soilType: 'Laterite', nitrogenLevel: 'MEDIUM', phosphorusLevel: 'MEDIUM', potassiumLevel: 'MEDIUM' },
  },
  {
    label: 'Idukki Highlands',
    values: { ph: 5.6, temperatureC: 19, rainfallMm: 2800, humidityPct: 84, soilType: 'Loamy', nitrogenLevel: 'HIGH', phosphorusLevel: 'MEDIUM', potassiumLevel: 'MEDIUM' },
  },
  {
    label: 'Kuttanad Wetland',
    values: { ph: 5.8, temperatureC: 28, rainfallMm: 2400, humidityPct: 82, soilType: 'Alluvial', nitrogenLevel: 'MEDIUM', phosphorusLevel: 'MEDIUM', potassiumLevel: 'LOW' },
  },
];

export default function CropAdvisorPage() {
  const { isMl } = useLang();
  const [form, setForm] = useState({
    ph: 5.4,
    temperatureC: 27,
    rainfallMm: 2200,
    humidityPct: 75,
    soilType: 'Laterite',
    nitrogenLevel: 'MEDIUM',
    phosphorusLevel: 'MEDIUM',
    potassiumLevel: 'MEDIUM',
  });
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const runAdvisor = async (payload = form) => {
    setLoading(true);
    try {
      const data = await evaluateCropSuitability({
        ...payload,
        ph: Number(payload.ph),
        temperatureC: Number(payload.temperatureC),
        rainfallMm: Number(payload.rainfallMm),
        humidityPct: Number(payload.humidityPct),
      });
      setResult(data);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-[#144519]">
          {isMl ? 'മണ്ണ് & കാലാവസ്ഥ വിള ഉപദേശകൻ' : 'Soil & Climate Crop Suitability Advisor'}
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Enter your land's soil pH, temperature, rainfall, humidity, and soil type to see which Kerala crops fit best.
        </p>
      </div>

      {/* Transparency Banner */}
      <div className="flex items-start gap-2.5 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-xs text-emerald-900">
        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#1B5E20]" />
        <span>
          Powered by a <strong>transparent Rule-Based Agronomic Suitability Engine</strong> using published general
          KAU/ICAR optimal ranges across 10 Kerala crops (not a black-box AI guess).
        </span>
      </div>

      {/* Quick Presets */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs font-semibold text-slate-500">Quick Kerala presets:</span>
        {PRESETS.map((p) => (
          <button
            key={p.label}
            type="button"
            onClick={() => {
              setForm(p.values);
              runAdvisor(p.values);
            }}
            className="rounded-full border border-emerald-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-[#1B5E20] hover:bg-emerald-50"
          >
            {p.label}
          </button>
        ))}
      </div>

      {/* Input Panel */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          runAdvisor(form);
        }}
        className="rounded-3xl border border-emerald-100 bg-white p-6 shadow-sm space-y-5"
      >
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          <RangeInput
            icon={FlaskConical}
            label="Soil pH"
            value={form.ph}
            min={3.5}
            max={9.0}
            step={0.1}
            unit=""
            onChange={(v) => setForm({ ...form, ph: v })}
          />
          <RangeInput
            icon={Thermometer}
            label="Temperature"
            value={form.temperatureC}
            min={10}
            max={42}
            step={0.5}
            unit="°C"
            onChange={(v) => setForm({ ...form, temperatureC: v })}
          />
          <RangeInput
            icon={CloudRain}
            label="Annual Rainfall"
            value={form.rainfallMm}
            min={400}
            max={4500}
            step={50}
            unit=" mm"
            onChange={(v) => setForm({ ...form, rainfallMm: v })}
          />
          <RangeInput
            icon={Droplets}
            label="Humidity"
            value={form.humidityPct}
            min={30}
            max={100}
            step={1}
            unit="%"
            onChange={(v) => setForm({ ...form, humidityPct: v })}
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 pt-2 border-t border-slate-100">
          <div>
            <label className="block text-xs font-bold text-slate-600">Soil Type</label>
            <select
              value={form.soilType}
              onChange={(e) => setForm({ ...form, soilType: e.target.value })}
              className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm"
            >
              {SOIL_TYPES.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>
          {['nitrogenLevel', 'phosphorusLevel', 'potassiumLevel'].map((field, idx) => (
            <div key={field}>
              <label className="block text-xs font-bold text-slate-600">
                {['Nitrogen (N)', 'Phosphorus (P)', 'Potassium (K)'][idx]}
              </label>
              <select
                value={form[field]}
                onChange={(e) => setForm({ ...form, [field]: e.target.value })}
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm"
              >
                <option value="LOW">Low</option>
                <option value="MEDIUM">Medium</option>
                <option value="HIGH">High</option>
              </select>
            </div>
          ))}
        </div>

        <button
          type="submit"
          disabled={loading}
          className="inline-flex items-center gap-2 rounded-2xl bg-[#1B5E20] px-6 py-3 text-sm font-extrabold text-white shadow-sm hover:bg-[#144519] disabled:opacity-60"
        >
          <Sprout className="h-4 w-4" />
          {loading ? 'Analyzing Land Parameters...' : 'Find Best Suitable Crops'}
        </button>
      </form>

      {/* Results */}
      {result && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-lg font-bold text-slate-900">Ranked Crop Recommendations</h2>
            <span className="rounded-full bg-emerald-50 px-3 py-1 text-[11px] font-semibold text-[#1B5E20]">
              {result.engineType}
            </span>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            {result.recommendations.slice(0, 6).map((crop, idx) => (
              <div
                key={crop.cropName}
                className={`rounded-2xl border bg-white p-5 shadow-sm ${
                  idx === 0 ? 'border-emerald-400 ring-2 ring-emerald-100' : 'border-emerald-100'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      {idx === 0 && (
                        <span className="rounded-full bg-[#1B5E20] px-2.5 py-0.5 text-[10px] font-bold text-white">
                          TOP MATCH
                        </span>
                      )}
                      <h3 className="text-lg font-extrabold text-[#144519]">{crop.cropName}</h3>
                      <span className="text-xs font-semibold text-emerald-700">{crop.localNameMl}</span>
                    </div>
                    <p className="mt-1 text-xs text-slate-600">{crop.summary}</p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-2xl font-extrabold text-[#1B5E20]">{crop.suitabilityScore}%</p>
                    <p className="text-[10px] font-semibold text-slate-500">{crop.rating}</p>
                  </div>
                </div>

                {/* Progress Bar */}
                <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                  <div
                    className={`h-full rounded-full ${
                      crop.suitabilityScore >= 82
                        ? 'bg-[#1B5E20]'
                        : crop.suitabilityScore >= 62
                          ? 'bg-amber-500'
                          : 'bg-rose-400'
                    }`}
                    style={{ width: `${crop.suitabilityScore}%` }}
                  />
                </div>

                {/* Factor Pills */}
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {crop.factors.map((f) => (
                    <span
                      key={f.factor}
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${
                        f.status === 'OPTIMAL'
                          ? 'bg-emerald-100 text-emerald-800'
                          : f.status === 'ACCEPTABLE'
                            ? 'bg-amber-50 text-amber-800'
                            : 'bg-rose-50 text-rose-700'
                      }`}
                    >
                      {f.status === 'OPTIMAL' && <CheckCircle2 className="h-3 w-3" />}
                      {f.factor}: {f.inputValue}
                    </span>
                  ))}
                </div>

                {crop.recommendations?.length > 0 && (
                  <ul className="mt-3 space-y-1 text-[11px] text-slate-600 list-disc pl-4">
                    {crop.recommendations.slice(0, 2).map((tip, i) => (
                      <li key={i}>{tip}</li>
                    ))}
                  </ul>
                )}

                {crop.lifecycleTemplateKey && (
                  <Link
                    to={`/lifecycle?crop=${crop.lifecycleTemplateKey}`}
                    className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-emerald-50 px-3.5 py-2 text-xs font-bold text-[#1B5E20] hover:bg-emerald-100"
                  >
                    Open {crop.cropName} Lifecycle Plan <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                )}
              </div>
            ))}
          </div>

          <p className="text-xs text-slate-500">{result.disclaimer}</p>
        </div>
      )}
    </div>
  );
}

function RangeInput({ icon: Icon, label, value, min, max, step, unit, onChange }) {
  return (
    <div className="rounded-2xl bg-[#F6FAF6] p-3.5">
      <div className="flex items-center justify-between text-xs font-bold text-slate-700">
        <span className="inline-flex items-center gap-1.5">
          <Icon className="h-3.5 w-3.5 text-[#1B5E20]" /> {label}
        </span>
        <span className="text-[#144519]">
          {value}{unit}
        </span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="mt-2.5 w-full accent-[#1B5E20]"
      />
      <div className="flex justify-between text-[10px] text-slate-400">
        <span>{min}{unit}</span>
        <span>{max}{unit}</span>
      </div>
    </div>
  );
}
