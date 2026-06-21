import axios from 'axios';

const API_BASE = import.meta.env.VITE_API_URL || '/api';

const client = axios.create({ baseURL: `${API_BASE}/transactions` });

export const getTransactions = (params = {}) => client.get('/', { params }).then((r) => r.data);

export const createTransaction = (data) => client.post('/', data).then((r) => r.data);

export const updateTransaction = (id, data) => client.put(`/${id}`, data).then((r) => r.data);

export const deleteTransaction = (id) => client.delete(`/${id}`).then((r) => r.data);

export const getMonthlySummary = (year) =>
  client.get('/summary/monthly', { params: { year } }).then((r) => r.data);

export const getYearlySummary = () => client.get('/summary/yearly').then((r) => r.data);

export const getCategoryBreakdown = (type) =>
  client.get('/summary/categories', { params: { type } }).then((r) => r.data);
