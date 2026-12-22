import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Sprout } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function AuthPage() {
  const { login, register } = useAuth();
  const navigate = useNavigate();
  const [mode, setMode] = useState('login');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    phone: '',
    location: 'Thrissur, Kerala',
    preferredLanguage: 'en',
    farmInfo: '',
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      if (mode === 'login') {
        const user = await login(form.email, form.password);
        navigate(user.role === 'ADMIN' ? '/admin' : '/');
      } else {
        await register(form);
        navigate('/');
      }
    } catch (err) {
      const data = err.response?.data;
      if (data?.fields && typeof data.fields === 'object') {
        const details = Object.values(data.fields).join(' • ');
        setError(details || data.error || 'Please check your input and try again.');
      } else {
        setError(data?.error || 'Authentication failed. Check your credentials and try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  const fillDemo = (email, password) => {
    setMode('login');
    setForm((prev) => ({ ...prev, email, password }));
  };

  return (
    <div className="mx-auto max-w-md space-y-5 py-4">
      <div className="text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#1B5E20] text-white shadow">
          <Sprout className="h-7 w-7" />
        </div>
        <h1 className="mt-3 text-2xl font-extrabold text-[#144519]">
          {mode === 'login' ? 'Sign In to KrishiVision AI' : 'Create Farmer Account'}
        </h1>
        <p className="mt-1 text-xs text-slate-500">Passwords are encrypted with BCrypt • Secured with JWT</p>
      </div>

      <div className="rounded-3xl border border-emerald-100 bg-white p-6 shadow-sm">
        <div className="mb-5 grid grid-cols-2 rounded-xl bg-emerald-50 p-1 text-xs font-bold">
          <button
            type="button"
            onClick={() => setMode('login')}
            className={`rounded-lg py-2 transition ${mode === 'login' ? 'bg-white text-[#1B5E20] shadow-sm' : 'text-slate-600'}`}
          >
            Login
          </button>
          <button
            type="button"
            onClick={() => setMode('register')}
            className={`rounded-lg py-2 transition ${mode === 'register' ? 'bg-white text-[#1B5E20] shadow-sm' : 'text-slate-600'}`}
          >
            Register
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3.5">
          {mode === 'register' && (
            <Input
              label="Full Name"
              required
              value={form.name}
              onChange={(v) => setForm({ ...form, name: v })}
            />
          )}
          <Input
            label="Email"
            type="email"
            required
            value={form.email}
            onChange={(v) => setForm({ ...form, email: v })}
          />
          <Input
            label="Password"
            type="password"
            required
            placeholder={mode === 'register' ? 'Minimum 6 characters' : 'Enter password'}
            value={form.password}
            onChange={(v) => setForm({ ...form, password: v })}
          />
          {mode === 'register' && (
            <>
              <Input label="Phone" value={form.phone} onChange={(v) => setForm({ ...form, phone: v })} />
              <Input
                label="Location (District, Kerala)"
                value={form.location}
                onChange={(v) => setForm({ ...form, location: v })}
              />
              <Input
                label="Farm Details (crops, acres)"
                value={form.farmInfo}
                onChange={(v) => setForm({ ...form, farmInfo: v })}
              />
            </>
          )}

          {error && <p className="rounded-xl bg-rose-50 p-2.5 text-xs font-medium text-rose-700">{error}</p>}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-[#1B5E20] py-3 text-sm font-bold text-white shadow-sm hover:bg-[#144519] disabled:opacity-60"
          >
            {loading ? 'Please wait...' : mode === 'login' ? 'Sign In' : 'Create Account'}
          </button>
        </form>
      </div>

      {/* Dev Demo Accounts */}
      <div className="rounded-2xl border border-emerald-100 bg-white p-4 text-xs">
        <p className="font-bold text-slate-700">Development Demo Accounts (H2 Seed Data)</p>
        <div className="mt-2.5 grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => fillDemo('farmer@krishivision.local', 'Farmer@123')}
            className="rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-left hover:bg-emerald-100"
          >
            <p className="font-bold text-[#144519]">Demo Farmer</p>
            <p className="text-[10px] text-slate-600">farmer@krishivision.local</p>
          </button>
          <button
            type="button"
            onClick={() => fillDemo('admin@krishivision.local', 'Admin@123')}
            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-left hover:bg-slate-100"
          >
            <p className="font-bold text-slate-800">Demo Admin</p>
            <p className="text-[10px] text-slate-600">admin@krishivision.local</p>
          </button>
        </div>
      </div>
    </div>
  );
}

function Input({ label, type = 'text', value, onChange, required = false, placeholder = '' }) {
  return (
    <div>
      <label className="block text-xs font-semibold text-slate-600">{label}</label>
      <input
        type={type}
        required={required}
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm focus:border-[#1B5E20] focus:outline-none"
      />
    </div>
  );
}
