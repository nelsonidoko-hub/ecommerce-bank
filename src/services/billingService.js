import axios from 'axios'
import { API_BASE } from '../config'

// The shop paying the platform for its plan
const API = `${API_BASE}/api/billing`

export const getBilling = async () => (await axios.get(API)).data
// currency: 'NGN', or 'USD' for merchants abroad (when the platform sets dollar prices)
export const startCheckout = async (plan, currency) => (await axios.post(`${API}/checkout`, { plan, ...(currency ? { currency } : {}) })).data
export const confirmPayment = async (reference) => (await axios.post(`${API}/confirm`, { reference })).data
export const changePlan = async (plan) => (await axios.post(`${API}/plan`, { plan })).data
export const setAutoRenew = async (on) => (await axios.post(`${API}/auto-renew`, { on })).data
