import { useEffect, useState } from 'react';
import { CalendarDays, Sprout } from 'lucide-react';
import { fetchKnowledge } from '../api/client';
import { useLang } from '../context/LanguageContext';

export default function CalendarPage() {
  const { isMl } = useLang();
  const [entries, setEntries] = useState([]);
  const [topicFilter, setTopicFilter] = useState('All');

  useEffect(() => {
    fetchKnowledge().then(setEntries).catch(() => {});
  }, []);

  const topics = ['All', ...new Set(entries.map((e) => e.topic))];
  const filtered = topicFilter === 'All' ? entries : entries.filter((e) => e.topic === topicFilter);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-[#144519]">
          {isMl ? 'കേരള കൃഷി കലണ്ടറും പരിചരണ മാർഗ്ഗങ്ങളും' : 'Kerala Farming Calendar & Crop Care'}
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          {isMl
            ? 'മഴക്കാലം, വേനൽക്കാലം, മണ്ണുപരിശോധന, വിള പരിപാലനം എന്നിവയ്ക്കുള്ള സീസണൽ മാർഗ്ഗനിർദ്ദേശങ്ങൾ.'
            : 'Seasonal checklists, monsoon advisories, and practical preventive care guides from our database.'}
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {topics.map((topic) => (
          <button
            key={topic}
            type="button"
            onClick={() => setTopicFilter(topic)}
            className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
              topicFilter === topic
                ? 'bg-[#1B5E20] text-white'
                : 'border border-emerald-200 bg-white text-[#1B5E20] hover:bg-emerald-50'
            }`}
          >
            {topic}
          </button>
        ))}
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {filtered.map((item) => (
          <article key={item.id} className="rounded-2xl border border-emerald-100 bg-white p-6 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-[11px] font-bold text-[#1B5E20]">
                {item.topic === 'Calendar' ? <CalendarDays className="h-3.5 w-3.5" /> : <Sprout className="h-3.5 w-3.5" />}
                {item.topic}
              </span>
              <span className="text-[11px] font-medium text-slate-500">{item.season}</span>
            </div>
            <h2 className="mt-3 text-lg font-bold text-slate-900">
              {isMl && item.titleMl ? item.titleMl : item.title}
            </h2>
            <p className="mt-1 text-xs font-semibold text-emerald-700">{item.cropName}</p>
            <p className="mt-3 text-sm leading-relaxed text-slate-700">
              {isMl && item.contentMl ? item.contentMl : item.content}
            </p>
            <p className="mt-4 border-t border-slate-100 pt-2.5 text-[11px] text-slate-500">
              Reference: {item.referenceSource}
            </p>
          </article>
        ))}
      </div>
    </div>
  );
}
