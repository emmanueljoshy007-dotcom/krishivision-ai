import { useEffect, useState } from 'react';
import { CheckCircle2, Save } from 'lucide-react';
import { updateProfile } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useLang } from '../context/LanguageContext';

export default function ProfilePage() {
  const { user, refreshUser } = useAuth();
  const { setLang } = useLang();
  const [form, setForm] = useState({
    name: '',
    phone: '',
    location: '',
    preferredLanguage: 'en',
    farmInfo: '',
  });
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (user) {
      setForm({
        name: user.name || '',
        phone: user.phone || '',
        location: user.location || '',
        preferredLanguage: user.preferredLanguage || 'en',
        farmInfo: user.farmInfo || '',
      });
    }
  }, [user]);

  if (!user) return <p className="text-sm text-slate-600">Please sign in to manage your profile.</p>;

  const handleSave = async (e) => {
    e.preventDefault();
    await updateProfile(form);
    setLang(form.preferredLanguage);
    await refreshUser();
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <div className="mx-auto max-w-xl space-y-5">
      <h1 className="text-2xl font-extrabold text-[#144519]">Farmer Profile</h1>
      <form onSubmit={handleSave} className="space-y-4 rounded-3xl border border-emerald-100 bg-white p-6 shadow-sm">
        <div>
          <label className="text-xs font-semibold text-slate-600">Email</label>
          <input value={user.email} disabled className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-100 px-3.5 py-2.5 text-sm text-slate-500" />
        </div>
        <div>
          <label className="text-xs font-semibold text-slate-600">Name</label>
          <input
            required
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm"
          />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="text-xs font-semibold text-slate-600">Phone</label>
            <input
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-slate-600">Preferred Language</label>
            <select
              value={form.preferredLanguage}
              onChange={(e) => setForm({ ...form, preferredLanguage: e.target.value })}
              className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm"
            >
              <option value="en">English</option>
              <option value="ml">Malayalam (മലയാളം)</option>
            </select>
          </div>
        </div>
        <div>
          <label className="text-xs font-semibold text-slate-600">Location</label>
          <input
            value={form.location}
            onChange={(e) => setForm({ ...form, location: e.target.value })}
            className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm"
          />
        </div>
        <div>
          <label className="text-xs font-semibold text-slate-600">Farm Information</label>
          <textarea
            rows={3}
            value={form.farmInfo}
            onChange={(e) => setForm({ ...form, farmInfo: e.target.value })}
            className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm"
          />
        </div>
        <div className="flex items-center justify-between pt-2">
          {saved ? (
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700">
              <CheckCircle2 className="h-4 w-4" /> Profile saved!
            </span>
          ) : (
            <span />
          )}
          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded-xl bg-[#1B5E20] px-5 py-2.5 text-sm font-bold text-white"
          >
            <Save className="h-4 w-4" /> Save Changes
          </button>
        </div>
      </form>
    </div>
  );
}
