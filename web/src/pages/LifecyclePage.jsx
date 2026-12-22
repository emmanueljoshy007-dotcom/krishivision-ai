import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  BookmarkCheck,
  CalendarDays,
  CheckCircle2,
  Circle,
  ShieldAlert,
  Sparkles,
  Trash2,
} from 'lucide-react';
import {
  createLifecyclePlan,
  deleteLifecyclePlan,
  fetchLifecycleTemplates,
  fetchMyLifecyclePlans,
  previewLifecyclePlan,
  toggleLifecycleTask,
} from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useLang } from '../context/LanguageContext';

const CATEGORY_STYLE = {
  'Land Prep': 'bg-amber-50 text-amber-800 border-amber-200',
  Planting: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  Irrigation: 'bg-sky-50 text-sky-800 border-sky-200',
  Nutrition: 'bg-lime-50 text-lime-800 border-lime-200',
  'Hormone / Flowering': 'bg-purple-50 text-purple-800 border-purple-200',
  'Pest & Disease Care': 'bg-rose-50 text-rose-800 border-rose-200',
  'Harvest & Ratoon': 'bg-teal-50 text-teal-800 border-teal-200',
};

export default function LifecyclePage() {
  const [searchParams] = useSearchParams();
  const { user } = useAuth();
  const { isMl } = useLang();

  const [tab, setTab] = useState('planner'); // planner | saved
  const [templates, setTemplates] = useState([]);
  const [templateKey, setTemplateKey] = useState(searchParams.get('crop') || 'pineapple');
  const [plantingDate, setPlantingDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [plotName, setPlotName] = useState('');
  const [variety, setVariety] = useState('');
  const [preview, setPreview] = useState(null);
  const [myPlans, setMyPlans] = useState([]);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState('');

  useEffect(() => {
    fetchLifecycleTemplates()
      .then((list) => {
        setTemplates(list);
        const initial = list.find((t) => t.key === templateKey) || list[0];
        if (initial) {
          setTemplateKey(initial.key);
          setVariety(initial.defaultVariety);
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!templateKey || !plantingDate) return;
    previewLifecyclePlan(templateKey, plantingDate).then(setPreview).catch(() => {});
  }, [templateKey, plantingDate]);

  const loadMyPlans = () => {
    if (!user) return;
    fetchMyLifecyclePlans().then(setMyPlans).catch(() => {});
  };

  useEffect(() => {
    loadMyPlans();
  }, [user]);

  const handleSavePlan = async () => {
    if (!user) {
      setFeedback('Please sign in first to save your crop lifecycle plan.');
      return;
    }
    setSaving(true);
    setFeedback('');
    try {
      await createLifecyclePlan({
        templateKey,
        plantingDate,
        plotName: plotName.trim() || `${preview?.template?.cropName || 'Crop'} Plot`,
        variety: variety.trim(),
      });
      setPlotName('');
      setFeedback('Crop lifecycle plan saved permanently to your account!');
      loadMyPlans();
      setTab('saved');
    } catch (err) {
      setFeedback(err.response?.data?.error || 'Could not save crop plan.');
    } finally {
      setSaving(false);
    }
  };

  const handleToggle = async (taskId) => {
    await toggleLifecycleTask(taskId);
    loadMyPlans();
  };

  const handleDelete = async (planId) => {
    await deleteLifecyclePlan(planId);
    loadMyPlans();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-[#144519]">
            {isMl ? 'വിള ജീവിതചക്ര പ്ലാനർ' : 'Crop Lifecycle & Task Planner'}
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Pick a crop (like the full <strong>3-Year Pineapple Cycle</strong>) and planting date to generate dated
            guidance for nutrition, irrigation, hormones/flowering, pest monitoring, harvest &amp; ratoon stages.
          </p>
        </div>

        <div className="flex rounded-xl bg-emerald-50 p-1 text-xs font-bold">
          <button
            type="button"
            onClick={() => setTab('planner')}
            className={`rounded-lg px-4 py-2 transition ${tab === 'planner' ? 'bg-white text-[#1B5E20] shadow-sm' : 'text-slate-600'}`}
          >
            Plan New Crop
          </button>
          <button
            type="button"
            onClick={() => setTab('saved')}
            className={`rounded-lg px-4 py-2 transition ${tab === 'saved' ? 'bg-white text-[#1B5E20] shadow-sm' : 'text-slate-600'}`}
          >
            My Saved Plans ({myPlans.length})
          </button>
        </div>
      </div>

      {feedback && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-bold text-[#144519]">
          <span>{feedback}</span>
          {!user && (
            <Link to="/login" className="underline">
              Sign In / Register →
            </Link>
          )}
        </div>
      )}

      {tab === 'planner' && (
        <div className="space-y-6">
          {/* Controls */}
          <div className="rounded-3xl border border-emerald-100 bg-white p-6 shadow-sm space-y-4">
            <div className="flex flex-wrap gap-2">
              {templates.map((t) => (
                <button
                  key={t.key}
                  type="button"
                  onClick={() => {
                    setTemplateKey(t.key);
                    setVariety(t.defaultVariety);
                  }}
                  className={`rounded-xl border px-4 py-2 text-xs font-bold transition ${
                    templateKey === t.key
                      ? 'border-[#1B5E20] bg-[#1B5E20] text-white'
                      : 'border-emerald-200 bg-emerald-50 text-[#144519] hover:bg-emerald-100'
                  }`}
                >
                  {t.cropName} ({t.durationMonths} mo) • {t.localNameMl}
                </button>
              ))}
            </div>

            <div className="grid gap-4 sm:grid-cols-3 pt-2">
              <div>
                <label className="block text-xs font-bold text-slate-600">Planting Date</label>
                <input
                  type="date"
                  value={plantingDate}
                  onChange={(e) => setPlantingDate(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600">Plot Name (Optional)</label>
                <input
                  placeholder="e.g., East Slope Pineapple Block"
                  value={plotName}
                  onChange={(e) => setPlotName(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600">Variety</label>
                <input
                  value={variety}
                  onChange={(e) => setVariety(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm"
                />
              </div>
            </div>

            {preview && (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[#F6FAF6] p-4">
                <div className="max-w-2xl">
                  <p className="text-sm font-bold text-[#144519]">
                    {preview.template.cropName} — {preview.template.durationMonths}-Month Roadmap
                  </p>
                  <p className="mt-0.5 text-xs text-slate-600">{preview.template.overview}</p>
                  <p className="mt-1 text-[11px] font-medium text-emerald-700">
                    Start: {preview.plantingDate} → Expected Cycle End: {preview.expectedEndDate} • Ref:{' '}
                    {preview.template.referenceSource}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleSavePlan}
                  disabled={saving}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#1B5E20] px-5 py-3 text-xs font-extrabold text-white shadow-sm hover:bg-[#144519] disabled:opacity-60"
                >
                  <BookmarkCheck className="h-4 w-4" />
                  {saving ? 'Saving...' : 'Save This Lifecycle Plan'}
                </button>
              </div>
            )}
          </div>

          {/* Visual Timeline */}
          {preview && (
            <div className="relative space-y-4 pl-6 before:absolute before:left-[11px] before:top-2 before:bottom-2 before:w-0.5 before:bg-emerald-200">
              {preview.tasks.map((task, idx) => (
                <div key={idx} className="relative rounded-2xl border border-emerald-100 bg-white p-5 shadow-sm">
                  <span className="absolute -left-[29px] top-5 h-4 w-4 rounded-full border-2 border-[#1B5E20] bg-white" />
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${
                          CATEGORY_STYLE[task.category] || 'bg-slate-50 text-slate-700 border-slate-200'
                        }`}
                      >
                        {task.category === 'Hormone / Flowering' && <Sparkles className="h-3 w-3" />}
                        {task.category}
                      </span>
                      <span className="text-xs font-bold text-slate-500">{task.stageName}</span>
                    </div>
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-[#1B5E20]">
                      <CalendarDays className="h-3.5 w-3.5" />
                      {task.dueDate} (M{task.startMonth}–M{task.endMonth})
                    </span>
                  </div>
                  <h3 className="mt-2.5 text-base font-bold text-slate-900">{task.title}</h3>
                  <p className="mt-1 text-xs leading-relaxed text-slate-700">{task.description}</p>
                  {task.safetyNote && (
                    <p className="mt-2.5 flex items-start gap-1.5 rounded-xl bg-amber-50 p-2.5 text-[11px] text-amber-900">
                      <ShieldAlert className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-600" />
                      <span>{task.safetyNote}</span>
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {tab === 'saved' && (
        <div className="space-y-5">
          {!user ? (
            <div className="rounded-3xl border border-emerald-100 bg-white p-10 text-center">
              <p className="font-bold text-slate-800">Sign in to view your saved crop lifecycle plans.</p>
              <Link
                to="/login"
                className="mt-4 inline-flex rounded-xl bg-[#1B5E20] px-5 py-2.5 text-xs font-bold text-white"
              >
                Sign In / Register
              </Link>
            </div>
          ) : myPlans.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-emerald-200 bg-white p-10 text-center text-sm text-slate-500">
              No saved crop plans yet. Switch to <strong>Plan New Crop</strong> and click Save!
            </div>
          ) : (
            myPlans.map((plan) => {
              const pct = plan.totalTasks ? Math.round((plan.completedTasks / plan.totalTasks) * 100) : 0;
              return (
                <div key={plan.id} className="rounded-3xl border border-emerald-100 bg-white p-6 shadow-sm space-y-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <h2 className="text-lg font-extrabold text-[#144519]">
                        {plan.plotName} — {plan.cropName} ({plan.localNameMl})
                      </h2>
                      <p className="text-xs text-slate-500">
                        Variety: {plan.variety} • Planted: {plan.plantingDate} → Ends: {plan.expectedEndDate}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDelete(plan.id)}
                      className="inline-flex items-center gap-1 rounded-lg bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100"
                    >
                      <Trash2 className="h-3.5 w-3.5" /> Delete
                    </button>
                  </div>

                  <div>
                    <div className="flex justify-between text-xs font-bold text-slate-600">
                      <span>Progress: {plan.completedTasks}/{plan.totalTasks} stages completed</span>
                      <span className="text-[#1B5E20]">{pct}%</span>
                    </div>
                    <div className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-slate-100">
                      <div className="h-full rounded-full bg-[#1B5E20] transition-all" style={{ width: `${pct}%` }} />
                    </div>
                  </div>

                  <div className="space-y-2">
                    {plan.tasks.map((t) => (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => handleToggle(t.id)}
                        className={`flex w-full items-start gap-3 rounded-xl border p-3 text-left transition ${
                          t.completed
                            ? 'border-emerald-200 bg-emerald-50/70'
                            : 'border-slate-100 bg-slate-50/60 hover:border-emerald-200'
                        }`}
                      >
                        {t.completed ? (
                          <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#1B5E20]" />
                        ) : (
                          <Circle className="mt-0.5 h-5 w-5 shrink-0 text-slate-300" />
                        )}
                        <div className="flex-1 min-w-0">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className={`text-xs font-bold ${t.completed ? 'line-through text-slate-500' : 'text-slate-900'}`}>
                              {t.title}
                            </span>
                            <span className="text-[11px] font-semibold text-[#1B5E20]">{t.dueDate}</span>
                          </div>
                          <p className="mt-0.5 text-[11px] text-slate-600">{t.category} • {t.stageName}</p>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}
    </div>
  );
}
