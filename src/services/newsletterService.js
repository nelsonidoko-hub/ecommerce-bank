import axios from 'axios'
import { API_BASE } from '../config'

const API_URL = `${API_BASE}/api/newsletter`
const auth = (token) => ({ headers: { Authorization: `Bearer ${token}` } })

// Customers
export const subscribe = async (data) => (await axios.post(`${API_URL}/subscribe`, data)).data
export const confirmSubscription = async (token) => (await axios.post(`${API_URL}/confirm`, { token })).data
export const unsubscribe = async (token) => (await axios.post(`${API_URL}/unsubscribe`, { token })).data

// Shop owner
export const getNewsletterConfig = async (token) => (await axios.get(`${API_URL}/admin/config`, auth(token))).data
export const saveNewsletterConfig = async (data, token) => (await axios.put(`${API_URL}/admin/config`, data, auth(token))).data
export const getSubscribers = async (params, token) => (await axios.get(`${API_URL}/admin/subscribers`, { ...auth(token), params })).data
export const addSubscribers = async (data, token) => (await axios.post(`${API_URL}/admin/subscribers`, data, auth(token))).data
export const removeSubscriber = async (id, token) => (await axios.delete(`${API_URL}/admin/subscribers/${id}`, auth(token))).data
export const exportSubscribers = async (token) =>
  (await axios.get(`${API_URL}/admin/subscribers/export`, { ...auth(token), responseType: 'blob' })).data
export const getCampaigns = async (token) => (await axios.get(`${API_URL}/admin/campaigns`, auth(token))).data
export const saveCampaign = async (id, data, token) =>
  (id ? await axios.put(`${API_URL}/admin/campaigns/${id}`, data, auth(token)) : await axios.post(`${API_URL}/admin/campaigns`, data, auth(token))).data
export const deleteCampaign = async (id, token) => (await axios.delete(`${API_URL}/admin/campaigns/${id}`, auth(token))).data
export const testCampaign = async (id, to, token) => (await axios.post(`${API_URL}/admin/campaigns/${id}/test`, { to }, auth(token))).data
export const sendCampaign = async (id, token) => (await axios.post(`${API_URL}/admin/campaigns/${id}/send`, {}, auth(token))).data
