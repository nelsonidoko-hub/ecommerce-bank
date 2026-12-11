import axios from 'axios'
import { API_BASE } from '../config'

const API_URL = `${API_BASE}/api/payments`

const authHeader = (token) => ({
  headers: { Authorization: `Bearer ${token}` },
})

export const initializePayment = async (orderId, token) => {
  const response = await axios.post(`${API_URL}/initialize`, { orderId }, authHeader(token))
  return response.data
}

export const verifyPayment = async (reference, token) => {
  const response = await axios.get(`${API_URL}/verify/${reference}`, authHeader(token))
  return response.data
}
// Stripe (shops selling in dollars, euros, pounds...): a Stripe Checkout page
// for one order, and the check when the customer comes back
export const startStripeCheckout = async (orderId, token) => {
  const response = await axios.post(`${API_URL}/stripe/checkout`, { orderId }, authHeader(token))
  return response.data
}

export const verifyStripeCheckout = async (sessionId, token) => {
  const response = await axios.get(`${API_URL}/stripe/verify/${encodeURIComponent(sessionId)}`, authHeader(token))
  return response.data
}
