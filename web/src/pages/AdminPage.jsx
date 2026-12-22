import { useEffect, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Plus, ShieldCheck } from 'lucide-react';
import {
  createAdminDisease,
  createAdminTreatment,
  fetchAdminDashboard,
  fetchAdminFarmers,
  fetchAdminFeedback,
  fetchAdminScans,
  fetchCrops,
  fetchDiseases,
  resolveAssetUrl,
} from '../api/client';
import { useAuth } from '../context/AuthContext';

const CHART_COLORS = ['#1B5E20', '#43A047', '#66BB6A', '#F59E0B', '#0284C7'];

export default function AdminPage() {
  const { user, login, logout } = useAuth();
  const [adminEmail, setAdminEmail] = useState('');
  const [adminPassword, setAdminPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [authLoading, setAuthLoading] = useState(false);
  const [stats, setStats] = useState(null);
  const [farmers, setFarmers] = useState([]);
  const [scans, setScans] = useState([]);
  const [feedbackList, setFeedbackList] = useState([]);
  const [crops, setCrops] = useState([]);
  const [diseases, setDiseases] = useState([]);
  const [msg, setMsg] = useState('');

  const [newDisease, setNewDisease] = useState({
    cropId: '',
    name: '',
    localNameMl: '',
    category: 'Fungal',
    symptoms: '',
    causes: '',
    preventionMethods: '',
    riskSeason: 'SW Monsoon',
    referenceSource: 'KAU / Krishi Bhavan',
    symptomKeywords: '',
  });

  const [newTreatment, setNewTreatment] = useState({
    diseaseId: '',
    title: '',
    treatmentType: 'Cultural',
    guidance: '',
    referenceSource: 'KAU Advisory',
  });

  const loadAll = async () => {
    const [d, f, s, fb, c, dis] = await Promise.all([
      fetchAdminDashboard(),
      fetchAdminFarmers(),
      fetchAdminScans(),
      fetchAdminFeedback().catch(() => []),
      fetchCrops(),
      fetchDiseases(),
    ]);
    setStats(d);
    setFarmers(f);
    setScans(s);
    setFeedbackList(fb);
    setCrops(c);
    setDiseases(dis);
    if (!newDisease.cropId && c[0]) setNewDisease((p) => ({ ...p, cropId: String(c[0].id) }));
    if (!newTreatment.diseaseId && dis[0]) setNewTreatment((p) => ({ ...p, diseaseId: String(dis[0].id) }));
  };

  useEffect(() => {
    if (user?.role === 'ADMIN') loadAll().catch(() => {});
  }, [user]);

  const handleAdminLogin = async (e) => {
    e.preventDefault();
    setAuthError('');
    setAuthLoading(true);
    try {
      const signedIn = await login(adminEmail.trim(), adminPassword);
      if (signedIn.role !== 'ADMIN') {
        logout();
        setAuthError('Access denied. This portal is restricted to authorized administrators only.');
      }
    } catch (err) {
      setAuthError(err.response?.data?.error || 'Invalid administrator credentials.');
    } finally {
      setAuthLoading(false);
    }
  };

  if (user?.role !== 'ADMIN') {
    return (
      <div className="mx-auto max-w-md space-y-5 py-8">
        <div className="text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#144519] text-white shadow">
            <ShieldCheck className="h-7 w-7" />
          </div>
          <h1 className="mt-3 text-2xl font-extrabold text-[#144519]">Administrator Portal</h1>
          <p className="mt-1 text-xs text-slate-500">
            Restricted access — authorized KrishiVision AI administrators only.
          </p>
        </div>

        <form onSubmit={handleAdminLogin} className="space-y-4 rounded-3xl border border-emerald-100 bg-white p-6 shadow-sm">
          {user && user.role !== 'ADMIN' && (
            <p className="rounded-xl bg-amber-50 p-3 text-xs font-medium text-amber-800">
              Currently signed in as a farmer ({user.email}). Enter administrator credentials below to switch.
            </p>
          )}
          <div>
            <label className="block text-xs font-semibold text-slate-600">Administrator Email</label>
            <input
              type="email"
              required
              value={adminEmail}
              onChange={(e) => setAdminEmail(e.target.value)}
              placeholder="Enter admin email"
              className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm focus:border-[#1B5E20] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600">Password</label>
            <input
              type="password"
              required
              value={adminPassword}
              onChange={(e) => setAdminPassword(e.target.value)}
              placeholder="Enter password"
              className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm focus:border-[#1B5E20] focus:outline-none"
            />
          </div>
          {authError && (
            <p className="rounded-xl bg-rose-50 p-2.5 text-xs font-medium text-rose-700">{authError}</p>
          )}
          <button
            type="submit"
            disabled={authLoading}
            className="w-full rounded-xl bg-[#144519] py-3 text-sm font-bold text-white shadow-sm hover:bg-[#0C2E10] disabled:opacity-60"
          >
            {authLoading ? 'Verifying...' : 'Sign In as Administrator'}
          </button>
        </form>
      </div>
    );
  }

  const cropChartData = Object.entries(stats?.diseasesByCrop || {}).map(([name, count]) => ({ name, count }));
  const catChartData = Object.entries(stats?.diseasesByCategory || {}).map(([name, value]) => ({ name, value }));

  const handleAddDisease = async (e) => {
    e.preventDefault();
    await createAdminDisease({ ...newDisease, cropId: Number(newDisease.cropId) });
    setMsg(`Added disease "${newDisease.name}" to the database.`);
    setNewDisease((p) => ({ ...p, name: '', localNameMl: '', symptoms: '', causes: '', preventionMethods: '', symptomKeywords: '' }));
    loadAll();
  };

  const handleAddTreatment = async (e) => {
    e.preventDefault();
    await createAdminTreatment({ ...newTreatment, diseaseId: Number(newTreatment.diseaseId) });
    setMsg(`Added treatment "${newTreatment.title}".`);
    setNewTreatment((p) => ({ ...p, title: '', guidance: '' }));
    loadAll();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-[#144519]">Admin Console &amp; Knowledge Management</h1>
        <p className="mt-1 text-sm text-slate-600">
          Manage crops, diseases, verified treatments, registered farmers, and uploaded scans live.
        </p>
      </div>

      {msg && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-bold text-[#144519]">
          {msg}
        </div>
      )}

      {/* KPIs */}
      {stats && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Kpi label="Registered Farmers" value={stats.totalFarmers} />
          <Kpi label="Disease Profiles" value={stats.totalDiseases} />
          <Kpi label="Treatment Guides" value={stats.totalTreatments} />
          <Kpi label="Uploaded Scans" value={stats.totalScans} />
        </div>
      )}

      {/* Charts */}
      <div className="grid gap-5 lg:grid-cols-2">
        <div className="rounded-2xl border border-emerald-100 bg-white p-5 shadow-sm">
          <h2 className="text-sm font-bold text-slate-800">Diseases Documented by Crop</h2>
          <div className="mt-4 h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={cropChartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="name" fontSize={12} />
                <YAxis allowDecimals={false} fontSize={12} />
                <Tooltip />
                <Bar dataKey="count" fill="#1B5E20" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-2xl border border-emerald-100 bg-white p-5 shadow-sm">
          <h2 className="text-sm font-bold text-slate-800">Diseases by Category</h2>
          <div className="mt-4 h-56">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={catChartData} dataKey="value" nameKey="name" outerRadius={80} label>
                  {catChartData.map((_, i) => (
                    <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Add Disease & Add Treatment Forms */}
      <div className="grid gap-5 lg:grid-cols-2">
        <form onSubmit={handleAddDisease} className="space-y-3 rounded-2xl border border-emerald-100 bg-white p-5 shadow-sm">
          <h2 className="flex items-center gap-1.5 text-sm font-bold text-[#144519]">
            <Plus className="h-4 w-4" /> Add New Disease Entry
          </h2>
          <select
            value={newDisease.cropId}
            onChange={(e) => setNewDisease({ ...newDisease, cropId: e.target.value })}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs"
          >
            {crops.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
          <div className="grid grid-cols-2 gap-2">
            <input required placeholder="Disease name" value={newDisease.name} onChange={(e) => setNewDisease({ ...newDisease, name: e.target.value })} className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs" />
            <input placeholder="Malayalam name" value={newDisease.localNameMl} onChange={(e) => setNewDisease({ ...newDisease, localNameMl: e.target.value })} className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs" />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <input placeholder="Category (Fungal/Viral)" value={newDisease.category} onChange={(e) => setNewDisease({ ...newDisease, category: e.target.value })} className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs" />
            <input placeholder="Risk season" value={newDisease.riskSeason} onChange={(e) => setNewDisease({ ...newDisease, riskSeason: e.target.value })} className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs" />
          </div>
          <textarea rows={2} placeholder="Symptoms" value={newDisease.symptoms} onChange={(e) => setNewDisease({ ...newDisease, symptoms: e.target.value })} className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs" />
          <input placeholder="Symptom tags (comma-separated)" value={newDisease.symptomKeywords} onChange={(e) => setNewDisease({ ...newDisease, symptomKeywords: e.target.value })} className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs" />
          <textarea rows={2} placeholder="Prevention methods" value={newDisease.preventionMethods} onChange={(e) => setNewDisease({ ...newDisease, preventionMethods: e.target.value })} className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs" />
          <button type="submit" className="w-full rounded-xl bg-[#1B5E20] py-2.5 text-xs font-bold text-white">Save Disease to Database</button>
        </form>

        <form onSubmit={handleAddTreatment} className="space-y-3 rounded-2xl border border-emerald-100 bg-white p-5 shadow-sm">
          <h2 className="flex items-center gap-1.5 text-sm font-bold text-[#144519]">
            <Plus className="h-4 w-4" /> Add Verified Treatment Guidance
          </h2>
          <select
            value={newTreatment.diseaseId}
            onChange={(e) => setNewTreatment({ ...newTreatment, diseaseId: e.target.value })}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs"
          >
            {diseases.map((d) => <option key={d.id} value={d.id}>{d.cropName} — {d.name}</option>)}
          </select>
          <input required placeholder="Guidance title" value={newTreatment.title} onChange={(e) => setNewTreatment({ ...newTreatment, title: e.target.value })} className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs" />
          <select
            value={newTreatment.treatmentType}
            onChange={(e) => setNewTreatment({ ...newTreatment, treatmentType: e.target.value })}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs"
          >
            <option>Cultural</option>
            <option>Biological</option>
            <option>Prevention</option>
            <option>Expert Consultation</option>
          </select>
          <textarea required rows={4} placeholder="Verified treatment or management guidance (no unsafe dosages)" value={newTreatment.guidance} onChange={(e) => setNewTreatment({ ...newTreatment, guidance: e.target.value })} className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs" />
          <input placeholder="Reference source (e.g., KAU / ICAR)" value={newTreatment.referenceSource} onChange={(e) => setNewTreatment({ ...newTreatment, referenceSource: e.target.value })} className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs" />
          <button type="submit" className="w-full rounded-xl bg-[#1B5E20] py-2.5 text-xs font-bold text-white">Save Treatment Guidance</button>
        </form>
      </div>

      {/* Farmers & Recent Scans Tables */}
      <div className="grid gap-5 lg:grid-cols-2">
        <div className="rounded-2xl border border-emerald-100 bg-white p-5 shadow-sm">
          <h2 className="text-sm font-bold text-slate-800">Registered Farmers ({farmers.length})</h2>
          <div className="mt-3 space-y-2 text-xs">
            {farmers.map((f) => (
              <div key={f.id} className="rounded-xl bg-[#F6FAF6] p-3">
                <p className="font-bold text-slate-800">{f.name} — {f.location || 'Kerala'}</p>
                <p className="text-slate-500">{f.email} • {f.farmInfo || 'No farm notes'}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-emerald-100 bg-white p-5 shadow-sm">
          <h2 className="text-sm font-bold text-slate-800">Uploaded Scans ({scans.length})</h2>
          <div className="mt-3 space-y-2 text-xs">
            {scans.length === 0 ? (
              <p className="text-slate-500">No scans uploaded yet.</p>
            ) : (
              scans.map((s) => (
                <div key={s.id} className="flex items-center gap-3 rounded-xl bg-[#F6FAF6] p-2.5">
                  <img src={resolveAssetUrl(s.imageUrl)} alt="scan" className="h-10 w-10 rounded-lg object-cover" />
                  <div>
                    <p className="font-bold text-slate-800">{s.cropName} by {s.userName}</p>
                    <p className="text-slate-500">{s.status} • {new Date(s.createdAt).toLocaleDateString()}</p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Expert Review / Farmer Feedback Queue */}
      <div className="rounded-2xl border border-emerald-100 bg-white p-5 shadow-sm">
        <h2 className="text-sm font-bold text-slate-800">
          Farmer Feedback &amp; Expert Review Queue ({feedbackList.length})
        </h2>
        <div className="mt-3 space-y-2 text-xs">
          {feedbackList.length === 0 ? (
            <p className="text-slate-500">No farmer feedback submitted yet.</p>
          ) : (
            feedbackList.map((fb) => (
              <div key={fb.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#F6FAF6] p-3">
                <div>
                  <p className="font-bold text-slate-800">
                    Scan #{fb.scanId} ({fb.cropName}) — {fb.userName}
                  </p>
                  <p className="text-slate-600">{fb.comment || 'No comment provided'}</p>
                </div>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                    fb.helpful ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-700'
                  }`}
                >
                  {fb.helpful ? 'Helpful' : 'Needs Review'}
                </span>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

function Kpi({ label, value }) {
  return (
    <div className="rounded-2xl border border-emerald-100 bg-white p-5 shadow-sm">
      <p className="text-xs font-medium text-slate-500">{label}</p>
      <p className="mt-1 text-3xl font-extrabold text-[#144519]">{value}</p>
    </div>
  );
}
