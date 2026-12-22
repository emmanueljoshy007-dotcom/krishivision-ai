import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { BookOpen, Search, ShieldAlert, X } from 'lucide-react';
import { fetchCrops, fetchDiseases } from '../api/client';
import { useLang } from '../context/LanguageContext';

export default function EncyclopediaPage() {
  const [searchParams] = useSearchParams();
  const { isMl } = useLang();
  const [crops, setCrops] = useState([]);
  const [diseases, setDiseases] = useState([]);
  const [cropFilter, setCropFilter] = useState(searchParams.get('crop') || 'all');
  const [query, setQuery] = useState('');
  const [selectedDisease, setSelectedDisease] = useState(null);

  useEffect(() => {
    fetchCrops().then(setCrops).catch(() => {});
    fetchDiseases().then(setDiseases).catch(() => {});
  }, []);

  const filtered = diseases.filter((d) => {
    const matchesCrop = cropFilter === 'all' || String(d.cropId) === String(cropFilter);
    const q = query.trim().toLowerCase();
    const matchesQuery =
      !q ||
      d.name.toLowerCase().includes(q) ||
      (d.localNameMl || '').toLowerCase().includes(q) ||
      (d.symptoms || '').toLowerCase().includes(q) ||
      (d.category || '').toLowerCase().includes(q) ||
      d.cropName.toLowerCase().includes(q);
    return matchesCrop && matchesQuery;
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-[#144519]">
          {isMl ? 'വിള രോഗ വിവരശേഖരം' : 'Crop Disease & Treatment Guide'}
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          {isMl
            ? 'വാഴ, തെങ്ങ്, കുരുമുളക് എന്നിവയിലെ പ്രധാന രോഗങ്ങളും പ്രതിരോധ മാർഗ്ഗങ്ങളും.'
            : 'Verified reference library of common Banana, Coconut & Black Pepper diseases in Kerala.'}
        </p>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-emerald-100 bg-white p-4 shadow-sm">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="absolute left-3.5 top-2.5 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={isMl ? 'രോഗം അല്ലെങ്കിൽ ലക്ഷണം തിരയുക...' : 'Search disease, symptom, or category...'}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-10 pr-4 text-sm focus:border-[#1B5E20] focus:outline-none"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          <FilterChip active={cropFilter === 'all'} onClick={() => setCropFilter('all')}>
            All Crops
          </FilterChip>
          {crops.map((c) => (
            <FilterChip
              key={c.id}
              active={String(cropFilter) === String(c.id)}
              onClick={() => setCropFilter(String(c.id))}
            >
              {c.name}
            </FilterChip>
          ))}
        </div>
      </div>

      {/* Disease Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((d) => (
          <button
            key={d.id}
            type="button"
            onClick={() => setSelectedDisease(d)}
            className="flex flex-col justify-between rounded-2xl border border-emerald-100 bg-white p-5 text-left shadow-sm transition hover:-translate-y-0.5 hover:border-emerald-300 hover:shadow-md"
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-[#1B5E20]">
                  {d.cropName}
                </span>
                <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-medium text-slate-600">
                  {d.category}
                </span>
              </div>
              <h3 className="mt-3 text-base font-bold text-slate-900">{d.name}</h3>
              <p className="text-xs font-medium text-emerald-700">{d.localNameMl}</p>
              <p className="mt-2.5 text-xs leading-relaxed text-slate-600 line-clamp-3">
                {isMl ? d.symptomsMl : d.symptoms}
              </p>
            </div>
            <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-[11px]">
              <span className="text-slate-500">{d.treatments?.length || 0} guides</span>
              <span className="font-bold text-[#1B5E20]">View Details →</span>
            </div>
          </button>
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="rounded-2xl border border-dashed border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
          <BookOpen className="mx-auto h-8 w-8 text-slate-300" />
          <p className="mt-2">No matching disease profiles found.</p>
        </div>
      )}

      {/* Detail Modal */}
      {selectedDisease && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl sm:p-8">
            <div className="flex items-start justify-between gap-4 border-b border-emerald-100 pb-4">
              <div>
                <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-bold text-[#144519]">
                  {selectedDisease.cropName} ({selectedDisease.cropLocalNameMl}) • {selectedDisease.category}
                </span>
                <h2 className="mt-2 text-2xl font-extrabold text-slate-900">{selectedDisease.name}</h2>
                <p className="text-sm font-medium text-emerald-700">{selectedDisease.localNameMl}</p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedDisease(null)}
                className="rounded-xl p-2 text-slate-500 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-5 space-y-4 text-sm">
              <DetailBlock title={isMl ? 'ലക്ഷണങ്ങൾ' : 'Symptoms'}>
                {isMl ? selectedDisease.symptomsMl : selectedDisease.symptoms}
              </DetailBlock>
              <DetailBlock title={isMl ? 'കാരണങ്ങൾ' : 'Causes'}>{selectedDisease.causes}</DetailBlock>
              <DetailBlock title={isMl ? 'രോഗസാധ്യതയുള്ള സാഹചര്യങ്ങൾ' : 'Favorable Conditions'}>
                {selectedDisease.favorableConditions} • Risk season: <strong>{selectedDisease.riskSeason}</strong>
              </DetailBlock>
              <DetailBlock title={isMl ? 'പ്രതിരോധ മാർഗ്ഗങ്ങൾ' : 'Prevention Methods'}>
                {selectedDisease.preventionMethods}
              </DetailBlock>

              <div>
                <h3 className="text-xs font-bold uppercase tracking-wide text-[#1B5E20]">
                  {isMl ? 'പരിചരണ & ചികിത്സാ നിർദ്ദേശങ്ങൾ' : 'Verified Treatment & Management Guidance'}
                </h3>
                <div className="mt-2 space-y-3">
                  {selectedDisease.treatments?.map((t) => (
                    <div key={t.id} className="rounded-2xl border border-emerald-100 bg-[#F6FAF6] p-4">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-bold text-slate-900">{t.title}</span>
                        <span className="rounded-full bg-white px-2.5 py-0.5 text-[11px] font-semibold text-[#1B5E20]">
                          {t.treatmentType}
                        </span>
                      </div>
                      <p className="mt-1.5 text-xs leading-relaxed text-slate-700">
                        {isMl ? t.guidanceMl : t.guidance}
                      </p>
                      <p className="mt-1.5 text-[10px] text-slate-500">Ref: {t.referenceSource}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex items-start gap-2 rounded-xl bg-amber-50 p-3 text-xs text-amber-900">
                <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                <span>
                  Source: {selectedDisease.referenceSource}. Recommendations are informational only; never apply
                  chemical dosages without local Krishi Bhavan confirmation.
                </span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function FilterChip({ active, onClick, children }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
        active
          ? 'bg-[#1B5E20] text-white'
          : 'bg-emerald-50 text-[#1B5E20] hover:bg-emerald-100'
      }`}
    >
      {children}
    </button>
  );
}

function DetailBlock({ title, children }) {
  return (
    <div>
      <h3 className="text-xs font-bold uppercase tracking-wide text-[#1B5E20]">{title}</h3>
      <p className="mt-1 leading-relaxed text-slate-700">{children}</p>
    </div>
  );
}
