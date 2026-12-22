import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Camera, History, Plus, X } from 'lucide-react';
import { createFollowUp, fetchFollowUps, fetchScanHistory, resolveAssetUrl } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useLang } from '../context/LanguageContext';

export default function HistoryPage() {
  const { user } = useAuth();
  const { isMl } = useLang();
  const [scans, setScans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeScan, setActiveScan] = useState(null);
  const [followUps, setFollowUps] = useState([]);
  const [observations, setObservations] = useState('');
  const [statusNote, setStatusNote] = useState('Observing');
  const [fuFile, setFuFile] = useState(null);
  const [saving, setSaving] = useState(false);

  const loadHistory = () => {
    if (!user) {
      setLoading(false);
      return;
    }
    setLoading(true);
    fetchScanHistory()
      .then(setScans)
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadHistory();
  }, [user]);

  const openFollowUps = async (scan) => {
    setActiveScan(scan);
    setObservations('');
    setFuFile(null);
    const list = await fetchFollowUps(scan.id).catch(() => []);
    setFollowUps(list);
  };

  const handleAddFollowUp = async (e) => {
    e.preventDefault();
    if (!observations.trim() || !activeScan) return;
    setSaving(true);
    try {
      const fd = new FormData();
      fd.append('scanId', String(activeScan.id));
      fd.append('observations', observations.trim());
      fd.append('selfReportedStatus', statusNote);
      if (fuFile) fd.append('image', fuFile);
      await createFollowUp(fd);
      const updated = await fetchFollowUps(activeScan.id);
      setFollowUps(updated);
      setObservations('');
      setFuFile(null);
      loadHistory();
    } finally {
      setSaving(false);
    }
  };

  if (!user) {
    return (
      <div className="rounded-3xl border border-emerald-100 bg-white p-10 text-center shadow-sm">
        <History className="mx-auto h-10 w-10 text-[#1B5E20]" />
        <h1 className="mt-3 text-xl font-bold text-slate-900">Sign In to View Scan History</h1>
        <p className="mt-1 text-sm text-slate-600">
          Track all uploaded crop photographs, observations, and follow-up comparisons securely.
        </p>
        <Link
          to="/login"
          className="mt-5 inline-flex rounded-xl bg-[#1B5E20] px-5 py-2.5 text-sm font-bold text-white"
        >
          Sign In / Register
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-[#144519]">
            {isMl ? 'സ്കാൻ ചരിത്രവും തുടർനിരീക്ഷണവും' : 'Scan History & Follow-up Tracking'}
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Review past crop photographs and log follow-up images side-by-side.
          </p>
        </div>
        <Link
          to="/scan"
          className="inline-flex items-center gap-2 rounded-xl bg-[#1B5E20] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#144519]"
        >
          <Camera className="h-4 w-4" /> New Scan
        </Link>
      </div>

      {loading ? (
        <p className="text-sm text-slate-500">Loading scans...</p>
      ) : scans.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-emerald-200 bg-white p-12 text-center">
          <Camera className="mx-auto h-10 w-10 text-emerald-300" />
          <p className="mt-3 text-sm font-semibold text-slate-700">No crop scans yet.</p>
          <p className="mt-1 text-xs text-slate-500">Upload your first leaf photograph to start tracking.</p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {scans.map((scan) => (
            <div key={scan.id} className="overflow-hidden rounded-2xl border border-emerald-100 bg-white shadow-sm">
              <div className="flex gap-4 p-4">
                <img
                  src={resolveAssetUrl(scan.imageUrl)}
                  alt={`Scan ${scan.id}`}
                  className="h-28 w-28 shrink-0 rounded-xl border border-slate-100 object-cover"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-bold text-slate-900">
                      {scan.cropName} <span className="text-xs text-slate-400">#{scan.id}</span>
                    </h3>
                    <span className="rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-bold text-amber-800">
                      {scan.status}
                    </span>
                  </div>
                  <p className="mt-1 text-[11px] text-slate-500">
                    {new Date(scan.createdAt).toLocaleString()}
                  </p>
                  {scan.farmerNotes && (
                    <p className="mt-2 text-xs text-slate-600 line-clamp-2">{scan.farmerNotes}</p>
                  )}
                  <button
                    type="button"
                    onClick={() => openFollowUps(scan)}
                    className="mt-3 inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-[#1B5E20] hover:bg-emerald-100"
                  >
                    <Plus className="h-3.5 w-3.5" /> Follow-ups ({scan.followUpCount})
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Follow-up Modal */}
      {activeScan && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-emerald-100 pb-3">
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  Follow-up Tracking — {activeScan.cropName} (#{activeScan.id})
                </h2>
                <p className="text-[11px] text-slate-500">
                  Side-by-side comparison records farmer observations only (not automated progression scoring).
                </p>
              </div>
              <button type="button" onClick={() => setActiveScan(null)} className="rounded-lg p-1.5 hover:bg-slate-100">
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleAddFollowUp} className="mt-4 space-y-3 rounded-2xl bg-[#F6FAF6] p-4">
              <textarea
                rows={2}
                required
                value={observations}
                onChange={(e) => setObservations(e.target.value)}
                placeholder="Write today's field observation..."
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm focus:border-[#1B5E20] focus:outline-none"
              />
              <div className="flex flex-wrap items-center gap-3">
                <select
                  value={statusNote}
                  onChange={(e) => setStatusNote(e.target.value)}
                  className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium"
                >
                  <option>Observing</option>
                  <option>Appears Unchanged (Farmer note)</option>
                  <option>Monitoring New Leaves</option>
                  <option>Consulted Krishi Bhavan</option>
                </select>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={(e) => setFuFile(e.target.files?.[0] || null)}
                  className="text-xs"
                />
                <button
                  type="submit"
                  disabled={saving}
                  className="ml-auto rounded-xl bg-[#1B5E20] px-4 py-2 text-xs font-bold text-white"
                >
                  {saving ? 'Saving...' : 'Add Follow-up'}
                </button>
              </div>
            </form>

            <div className="mt-5 space-y-4">
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div>
                  <p className="mb-1 font-bold text-slate-600">Original Scan</p>
                  <img
                    src={resolveAssetUrl(activeScan.imageUrl)}
                    alt="Original"
                    className="h-36 w-full rounded-xl border border-slate-200 object-cover"
                  />
                </div>
                {followUps[0]?.imageUrl ? (
                  <div>
                    <p className="mb-1 font-bold text-slate-600">Latest Follow-up</p>
                    <img
                      src={resolveAssetUrl(followUps[0].imageUrl)}
                      alt="Latest follow-up"
                      className="h-36 w-full rounded-xl border border-slate-200 object-cover"
                    />
                  </div>
                ) : (
                  <div className="flex h-36 items-center justify-center rounded-xl border border-dashed border-slate-200 text-slate-400">
                    Upload a follow-up photo to compare
                  </div>
                )}
              </div>

              {followUps.map((f) => (
                <div key={f.id} className="rounded-xl border border-slate-100 p-3 text-xs">
                  <div className="flex justify-between font-semibold text-slate-700">
                    <span>{f.selfReportedStatus}</span>
                    <span className="text-slate-400">{new Date(f.createdAt).toLocaleString()}</span>
                  </div>
                  <p className="mt-1 text-slate-600">{f.observations}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
