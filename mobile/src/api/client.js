import axios from 'axios';

export const DEFAULT_API_BASE_URL =
  process.env.EXPO_PUBLIC_API_BASE_URL || 'https://krishivision-backend-8q5c.onrender.com';

let currentToken = null;

export const apiClient = axios.create({
  baseURL: DEFAULT_API_BASE_URL,
  timeout: 90000, // Allow cold-start wake-up on Render Free without premature timeout
});

apiClient.interceptors.request.use((config) => {
  if (currentToken) {
    config.headers.Authorization = `Bearer ${currentToken}`;
  }
  return config;
});

export function setAuthToken(token) {
  currentToken = token;
}

export function setApiBaseUrl(url) {
  if (url && url.trim()) {
    apiClient.defaults.baseURL = url.trim().replace(/\/+$/, '');
  }
}

export function getApiBaseUrl() {
  return apiClient.defaults.baseURL;
}

export function resolveImageUrl(path) {
  if (!path) return null;
  if (path.startsWith('http')) return path;
  return `${getApiBaseUrl()}${path}`;
}

export const checkBackendHealth = () => apiClient.get('/api/health').then((r) => r.data);

export const loginUser = (email, password) =>
  apiClient.post('/api/auth/login', { email, password }).then((r) => r.data);

export const registerUser = (payload) =>
  apiClient.post('/api/auth/register', payload).then((r) => r.data);

export const fetchProfile = () => apiClient.get('/api/profile').then((r) => r.data);

export const updateProfile = (payload) =>
  apiClient.put('/api/profile', payload).then((r) => r.data);

export const fetchCrops = () => apiClient.get('/api/crops').then((r) => r.data);

export const fetchDiseases = (q = '') =>
  apiClient.get('/api/diseases', { params: q ? { q } : {} }).then((r) => r.data);

export const fetchSymptomOptions = (cropId) =>
  apiClient.get(`/api/symptom-checker/options/${cropId}`).then((r) => r.data);

export const evaluateSymptoms = (cropId, symptoms) =>
  apiClient.post('/api/symptom-checker/evaluate', { cropId, symptoms }).then((r) => r.data);

// Use native fetch for multipart uploads on Android so React Native sets the exact boundary header
export const uploadScan = async (formData) => {
  const headers = {};
  if (currentToken) {
    headers.Authorization = `Bearer ${currentToken}`;
  }
  const response = await fetch(`${getApiBaseUrl()}/api/scans`, {
    method: 'POST',
    headers,
    body: formData,
  });
  const text = await response.text();
  let data = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = { error: text || 'Unexpected server response' };
  }
  if (!response.ok) {
    const err = new Error(data?.error || `Upload failed (HTTP ${response.status})`);
    err.response = { status: response.status, data };
    throw err;
  }
  return data;
};

export const fetchScanHistory = () => apiClient.get('/api/scans/history').then((r) => r.data);

export const askAssistant = (question, language = 'en') =>
  apiClient.post('/api/assistant/chat', { question, language }).then((r) => r.data);

export const evaluateCropSuitability = (payload) =>
  apiClient.post('/api/advisor/crop-suitability', payload).then((r) => r.data);

export const fetchLifecycleTemplates = () =>
  apiClient.get('/api/lifecycle/templates').then((r) => r.data);

export const previewLifecyclePlan = (templateKey, plantingDate) =>
  apiClient.post('/api/lifecycle/preview', { templateKey, plantingDate }).then((r) => r.data);

export const createLifecyclePlan = (payload) =>
  apiClient.post('/api/lifecycle/plans', payload).then((r) => r.data);

export const fetchMyLifecyclePlans = () =>
  apiClient.get('/api/lifecycle/plans').then((r) => r.data);

export const toggleLifecycleTask = (taskId) =>
  apiClient.patch(`/api/lifecycle/tasks/${taskId}/toggle`).then((r) => r.data);
