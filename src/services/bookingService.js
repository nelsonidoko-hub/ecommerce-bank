import axios from 'axios'
import { API_BASE } from '../config'

const API_URL = `${API_BASE}/api/bookings`
const auth = (token) => (token ? { headers: { Authorization: `Bearer ${token}` } } : {})

// Customers (no account needed; a token, if logged in, links the booking to them)
export const getBookingInfo = async () => (await axios.get(`${API_URL}/info`)).data
export const getSlots = async (service, date) => (await axios.get(`${API_URL}/slots`, { params: { service, date } })).data
export const createBooking = async (data, token) => (await axios.post(API_URL, data, auth(token))).data
export const getMyBooking = async (reference, t) => (await axios.get(`${API_URL}/manage/${reference}`, { params: { t } })).data
export const cancelMyBooking = async (reference, t) => (await axios.post(`${API_URL}/manage/${reference}/cancel`, { t })).data

// Shop owner
export const getBookingConfig = async (token) => (await axios.get(`${API_URL}/admin/config`, auth(token))).data
export const saveBookingConfig = async (data, token) => (await axios.put(`${API_URL}/admin/config`, data, auth(token))).data
export const getServices = async (token) => (await axios.get(`${API_URL}/admin/services`, auth(token))).data
export const saveService = async (id, data, token) =>
  (id ? await axios.put(`${API_URL}/admin/services/${id}`, data, auth(token)) : await axios.post(`${API_URL}/admin/services`, data, auth(token))).data
export const deleteService = async (id, token) => (await axios.delete(`${API_URL}/admin/services/${id}`, auth(token))).data
export const getBookings = async (params, token) => (await axios.get(`${API_URL}/admin/list`, { ...auth(token), params })).data
export const addBooking = async (data, token) => (await axios.post(`${API_URL}/admin/bookings`, data, auth(token))).data
export const setBookingStatus = async (id, status, note, token) =>
  (await axios.patch(`${API_URL}/admin/bookings/${id}`, { status, note }, auth(token))).data
