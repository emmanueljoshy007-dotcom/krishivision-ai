import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  Camera,
  CheckCircle2,
  Loader2,
  Stethoscope,
  ThumbsDown,
  ThumbsUp,
  Trash2,
  Upload,
} from 'lucide-react';
import { fetchCrops, resolveAssetUrl, submitFeedback, uploadScan } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useLang } from '../context/LanguageContext';

const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_MB = 10;

export default function ScannerPage() {
  const { user } = useAuth();
  const { isMl } = useLang();
  const [crops, setCrops] = useState([]);
  const [cropId, setCropId] = useState('');
  const [notes, setNotes] = useState('');
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState(null);
  const [feedbackSent, setFeedbackSent] = useState('');
  const fileInputRef = useRef(null);

  useEffect(() => {
    fetchCrops()
      .then((data) => {
        setCrops(data);
        if (data.length > 0) setCropId(String(data[0].id));
      })
      .catch(() => {});
  }, []);

  const handleSelectFile = (selected) => {
    setError('');
    setResult(null);
    if (!selected) return;
    if (!ALLOWED_TYPES.includes(selected.type)) {
      setError('Unsupported format. Please choose a JPEG, PNG, or WEBP photograph.');
      return;
    }
    if (selected.size > MAX_MB * 1024 * 1024) {
      setError(`File is too large. Maximum allowed size is ${MAX_MB} MB.`);
      return;
    }
    setFile(selected);
    setPreview(URL.createObjectURL(selected));
  };

  const clearImage = () => {
    setFile(null);
    setPreview('');
    setResult(null);
    setError('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!user) {
      setError('Please sign in first so your crop scan is saved to your farmer account.');
      return;
    }
    if (!file) {
      setError('Please select or capture a plant photograph first.');
      return;
    }
    setSubmitting(true);
    setError('');
    try {
      const formData = new FormData();
      formData.append('image', file);
      if (cropId) formData.append('cropId', cropId);
      if (notes.trim()) formData.append('notes', notes.trim());
      const scan = await uploadScan(formData);
      setResult(scan);
    } catch (err) {
      setError(err.response?.data?.error || 'Could not upload scan. Please verify the backend is running.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-[#144519]">
          {isMl ? 'AI വിള സ്കാനർ' : 'AI Crop Scanner'}
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          {isMl
            ? 'ബാധിച്ച ഇലയുടെ വ്യക്തമായ ഫോട്ടോ അപ്‌ലോഡ് ചെയ്യുക.'
            : 'Upload or capture a clear daylight photograph of the affected leaf, stem, or fruit.'}
        </p>
      </div>

      {/* Honest AI Status Banner */}
      <div className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
        <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
        <div>
          <p className="font-bold">AI Model Status: Awaiting Phase 3 Training Data</p>
          <p className="mt-0.5 text-xs leading-relaxed text-amber-800">
            KrishiVision AI never fakes predictions. Your photo is genuinely validated, saved to storage &amp; your scan
            history, and sent to the FastAPI AI service. Until the EfficientNet-B0 model is trained on validated Kerala
            crop datasets, use the{' '}
            <Link to="/symptom-checker" className="font-bold underline">
              Symptom Checker
            </Link>{' '}
            for immediate disease guidance.
          </p>
        </div>
      </div>

      {!user && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-200 bg-white p-4">
          <p className="text-sm text-slate-700">
            Sign in to upload photographs and keep track of your crop scan history &amp; follow-ups.
          </p>
          <Link
            to="/login"
            className="rounded-xl bg-[#1B5E20] px-4 py-2 text-xs font-bold text-white hover:bg-[#144519]"
          >
            Sign In / Register
          </Link>
        </div>
      )}

      <form onSubmit={handleSubmit} className="grid gap-6 lg:grid-cols-5">
        {/* Upload Zone */}
        <div className="lg:col-span-3">
          <div
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              handleSelectFile(e.dataTransfer.files?.[0]);
            }}
            className="flex min-h-[320px] flex-col items-center justify-center rounded-3xl border-2 border-dashed border-emerald-300 bg-white p-6 text-center transition hover:border-[#1B5E20]"
          >
            {preview ? (
              <div className="w-full space-y-4">
                <img
                  src={preview}
                  alt="Selected crop preview"
                  className="mx-auto max-h-72 rounded-2xl object-contain shadow-sm"
                />
                <div className="flex items-center justify-center gap-3">
                  <span className="text-xs font-medium text-slate-600">
                    {file?.name} ({(file?.size / 1024 / 1024).toFixed(2)} MB)
                  </span>
                  <button
                    type="button"
                    onClick={clearImage}
                    className="inline-flex items-center gap-1 rounded-lg bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100"
                  >
                    <Trash2 className="h-3.5 w-3.5" /> Remove
                  </button>
                </div>
              </div>
            ) : (
              <>
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-[#1B5E20]">
                  <Upload className="h-7 w-7" />
                </div>
                <p className="mt-4 text-sm font-bold text-slate-800">
                  Drag &amp; drop a plant photo here, or choose an option below
                </p>
                <p className="mt-1 text-xs text-slate-500">JPEG, PNG, or WEBP • Max 10 MB</p>
                <div className="mt-5 flex flex-wrap justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex items-center gap-2 rounded-xl bg-[#1B5E20] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#144519]"
                  >
                    <Upload className="h-4 w-4" /> Choose Photo
                  </button>
                  <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-5 py-2.5 text-xs font-bold text-[#1B5E20] hover:bg-emerald-100">
                    <Camera className="h-4 w-4" /> Open Camera
                    <input
                      type="file"
                      accept="image/*"
                      capture="environment"
                      className="hidden"
                      onChange={(e) => handleSelectFile(e.target.files?.[0])}
                    />
                  </label>
                </div>
              </>
            )}
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="hidden"
              onChange={(e) => handleSelectFile(e.target.files?.[0])}
            />
          </div>
        </div>

        {/* Form Controls */}
        <div className="space-y-4 rounded-3xl border border-emerald-100 bg-white p-6 shadow-sm lg:col-span-2">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wide text-slate-600">
              {isMl ? 'വിള തിരഞ്ഞെടുക്കുക' : 'Select Crop'}
            </label>
            <select
              value={cropId}
              onChange={(e) => setCropId(e.target.value)}
              className="mt-2 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-medium focus:border-[#1B5E20] focus:outline-none"
            >
              {crops.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} ({c.localNameMl})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wide text-slate-600">
              {isMl ? 'നിരീക്ഷണങ്ങൾ (ഐച്ഛികം)' : 'Field Observations (Optional)'}
            </label>
            <textarea
              rows={4}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g., Spots noticed on lower leaves after 3 days of heavy rain..."
              className="mt-2 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm focus:border-[#1B5E20] focus:outline-none"
            />
          </div>

          {error && <p className="rounded-xl bg-rose-50 p-3 text-xs font-medium text-rose-700">{error}</p>}

          <button
            type="submit"
            disabled={submitting || !file}
            className="flex w-full items-center justify-center gap-2 rounded-2xl bg-[#1B5E20] px-5 py-3.5 text-sm font-extrabold text-white shadow-sm transition hover:bg-[#144519] disabled:opacity-50"
          >
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" /> Analyzing &amp; Saving...
              </>
            ) : (
              <>
                <Camera className="h-4 w-4" /> Submit Crop Scan
              </>
            )}
          </button>

          <Link
            to="/symptom-checker"
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-bold text-[#1B5E20] hover:bg-emerald-100"
          >
            <Stethoscope className="h-4 w-4" /> Try Symptom Checker Instead
          </Link>
        </div>
      </form>

      {/* Visual Example Figure for Taking Good Crop Photos */}
      <section className="overflow-hidden rounded-3xl border border-emerald-100 bg-white shadow-sm">
        <div className="grid items-center gap-4 md:grid-cols-3">
          <div className="bg-[#F6FAF6] p-4">
            <img
              src="/images/symptom-example.jpg"
              alt="Example clear leaf diagram showing Yellow Halo, Brown Spot, and Yellow Streaks"
              className="mx-auto max-h-48 w-full rounded-2xl object-contain"
            />
          </div>
          <div className="p-5 md:col-span-2">
            <span className="rounded-full bg-emerald-100 px-3 py-0.5 text-[11px] font-bold uppercase tracking-wide text-[#144519]">
              Illustrative Photo Example
            </span>
            <h2 className="mt-2 text-base font-bold text-slate-900">
              How to take a clear leaf photograph
            </h2>
            <ul className="mt-2 space-y-1 text-xs text-slate-600 list-disc pl-4">
              <li>Capture in bright natural daylight (avoid flash glare and dark shadows).</li>
              <li>Hold the camera steady and keep the affected leaf filling most of the frame.</li>
              <li>Include clear spots, streaks, or halos so both experts and AI can inspect details.</li>
            </ul>
          </div>
        </div>
      </section>

      {/* Honest Result Report */}
      {result && (
        <section className="rounded-3xl border border-emerald-200 bg-white p-6 shadow-sm">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="flex items-center gap-2.5">
              <CheckCircle2 className="h-6 w-6 text-[#1B5E20]" />
              <div>
                <h2 className="text-lg font-extrabold text-slate-900">Scan Report #{result.id}</h2>
                <p className="text-xs text-slate-500">
                  Crop: {result.cropName} • Saved {new Date(result.createdAt).toLocaleString()}
                </p>
              </div>
            </div>
            <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-800">
              {result.status}
            </span>
          </div>

          <div className="mt-5 grid gap-5 md:grid-cols-3">
            <img
              src={resolveAssetUrl(result.imageUrl)}
              alt="Saved scan"
              className="max-h-56 w-full rounded-2xl border border-slate-100 object-cover"
            />
            <div className="space-y-3 md:col-span-2">
              <div className="rounded-xl bg-[#F6FAF6] p-4 text-sm text-slate-700">
                <p className="font-bold text-[#144519]">AI Analysis Status</p>
                <p className="mt-1 leading-relaxed">{result.primaryDiagnosis?.message}</p>
              </div>
              <div className="grid gap-3 sm:grid-cols-2 text-xs">
                <div className="rounded-xl border border-slate-100 p-3">
                  <p className="text-slate-500">Severity Assessment</p>
                  <p className="mt-0.5 font-bold text-slate-800">
                    {result.primaryDiagnosis?.severity || 'Severity assessment unavailable'}
                  </p>
                </div>
                <div className="rounded-xl border border-slate-100 p-3">
                  <p className="text-slate-500">Model Version</p>
                  <p className="mt-0.5 font-bold text-slate-800">
                    {result.primaryDiagnosis?.modelVersion || 'untrained-phase1'}
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap gap-3 pt-1">
                <Link
                  to="/history"
                  className="rounded-xl bg-[#1B5E20] px-4 py-2 text-xs font-bold text-white hover:bg-[#144519]"
                >
                  View in Scan History
                </Link>
                <Link
                  to={`/symptom-checker?crop=${result.cropId || ''}`}
                  className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2 text-xs font-bold text-[#1B5E20]"
                >
                  Check Symptoms for {result.cropName}
                </Link>
              </div>
              {result.primaryDiagnosis?.id && (
                <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3 text-xs">
                  <span className="font-medium text-slate-600">Was this report helpful?</span>
                  {feedbackSent ? (
                    <span className="font-bold text-emerald-700">{feedbackSent}</span>
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={async () => {
                          await submitFeedback(result.primaryDiagnosis.id, true, 'Helpful report');
                          setFeedbackSent('Thanks for your feedback!');
                        }}
                        className="inline-flex items-center gap-1 rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1 font-semibold text-[#1B5E20] hover:bg-emerald-100"
                      >
                        <ThumbsUp className="h-3.5 w-3.5" /> Yes
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          await submitFeedback(result.primaryDiagnosis.id, false, 'Needs expert review');
                          setFeedbackSent('Flagged for admin/expert review.');
                        }}
                        className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1 font-semibold text-rose-700 hover:bg-rose-100"
                      >
                        <ThumbsDown className="h-3.5 w-3.5" /> Flag for Review
                      </button>
                    </>
                  )}
                </div>
              )}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
