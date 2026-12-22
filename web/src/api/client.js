import axios from 'axios';

const baseURL = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/+$/, '');

export const apiClient = axios.create({
  baseURL,
  timeout: 30000,
});

export function resolveAssetUrl(path) {
  if (!path) return '';
  if (path.startsWith('http://') || path.startsWith('https://')) return path;
  return `${baseURL}${path}`;
}

apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('kv_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// System
export const fetchSystemHealth = () => apiClient.get('/api/health').then((r) => r.data);

// Auth & Profile
export const registerUser = (payload) => apiClient.post('/api/auth/register', payload).then((r) => r.data);
export const loginUser = (payload) => apiClient.post('/api/auth/login', payload).then((r) => r.data);
export const fetchProfile = () => apiClient.get('/api/profile').then((r) => r.data);
export const updateProfile = (payload) => apiClient.put('/api/profile', payload).then((r) => r.data);

// Crops, Diseases & Treatments
export const fetchCrops = () => apiClient.get('/api/crops').then((r) => r.data);
export const fetchDiseases = (q = '') =>
  apiClient.get('/api/diseases', { params: q ? { q } : {} }).then((r) => r.data);
export const fetchCropDiseases = (cropId) =>
  apiClient.get(`/api/crops/${cropId}/diseases`).then((r) => r.data);

// Symptom Checker
export const fetchSymptomOptions = (cropId) =>
  apiClient.get(`/api/symptom-checker/options/${cropId}`).then((r) => r.data);
export const evaluateSymptoms = (cropId, symptoms) =>
  apiClient.post('/api/symptom-checker/evaluate', { cropId, symptoms }).then((r) => r.data);

// Scans & Follow-ups
export const uploadScan = (formData) =>
  apiClient.post('/api/scans', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }).then((r) => r.data);
export const fetchScanHistory = () => apiClient.get('/api/scans/history').then((r) => r.data);
export const fetchFollowUps = (scanId) =>
  apiClient.get(`/api/scans/${scanId}/followups`).then((r) => r.data);
export const createFollowUp = (formData) =>
  apiClient.post('/api/followups', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }).then((r) => r.data);
export const submitFeedback = (diagnosisId, helpful, comment) =>
  apiClient.post(`/api/diagnoses/${diagnosisId}/feedback`, { helpful, comment }).then((r) => r.data);

// Knowledge & Assistant
export const fetchKnowledge = (params = {}) =>
  apiClient.get('/api/knowledge', { params }).then((r) => r.data);
export const askAssistant = (question, language = 'en') =>
  apiClient.post('/api/assistant/chat', { question, language }).then((r) => r.data);

// Soil & Climate Crop Suitability Advisor
export const evaluateCropSuitability = (payload) =>
  apiClient.post('/api/advisor/crop-suitability', payload).then((r) => r.data);

// Crop Lifecycle Planner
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
export const deleteLifecyclePlan = (planId) =>
  apiClient.delete(`/api/lifecycle/plans/${planId}`).then((r) => r.data);

// Admin
export const fetchAdminDashboard = () => apiClient.get('/api/admin/dashboard').then((r) => r.data);
export const fetchAdminFarmers = () => apiClient.get('/api/admin/farmers').then((r) => r.data);
export const fetchAdminScans = () => apiClient.get('/api/admin/scans').then((r) => r.data);
export const fetchAdminFeedback = () => apiClient.get('/api/admin/feedback').then((r) => r.data);
export const createAdminCrop = (payload) => apiClient.post('/api/admin/crops', payload).then((r) => r.data);
export const createAdminDisease = (payload) => apiClient.post('/api/admin/diseases', payload).then((r) => r.data);
export const createAdminTreatment = (payload) => apiClient.post('/api/admin/treatments', payload).then((r) => r.data);
