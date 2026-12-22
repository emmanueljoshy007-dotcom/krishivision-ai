import axios from 'axios';

export const DEFAULT_API_BASE_URL =
  process.env.EXPO_PUBLIC_API_BASE_URL || 'http://10.0.2.2:8080';

let currentToken = null;

export const apiClient = axios.create({
  baseURL: DEFAULT_API_BASE_URL,
  timeout: 30000,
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

export const uploadScan = (formData) =>
  apiClient
    .post('/api/scans', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
    .then((r) => r.data);

export const fetchScanHistory = () => apiClient.get('/api/scans/history').then((r) => r.data);

export const askAssistant = (question, language = 'en') =>
  apiClient.post('/api/assistant/chat', { question, language }).then((r) => r.data);
