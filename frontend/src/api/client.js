import axios from 'axios';

const API_BASE_URL =
  import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
});

export function getErrorMessage(error, fallback = 'Something went wrong.') {
  if (error.response?.data?.message) {
    return error.response.data.message;
  }
  if (error.code === 'ERR_NETWORK' || error.message === 'Network Error') {
    return 'Cannot reach the server. Make sure the backend is running on port 5000.';
  }
  return fallback;
}

export async function fetchTransactions(params) {
  const { data } = await api.get('/transactions', { params });
  return data.data;
}

export async function createTransaction(payload) {
  const { data } = await api.post('/transactions', payload);
  return data.data;
}

export async function updateTransaction(id, payload) {
  const { data } = await api.put(`/transactions/${id}`, payload);
  return data.data;
}

export async function deleteTransaction(id) {
  const { data } = await api.delete(`/transactions/${id}`);
  return data.data;
}

export async function fetchSummary(month) {
  const { data } = await api.get('/summary', { params: { month } });
  return data.data;
}

export async function saveBudget(month, limit) {
  const { data } = await api.put(`/budgets/${month}`, { limit });
  return data.data;
}
