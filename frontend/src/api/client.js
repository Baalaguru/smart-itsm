import axios from "axios";

const api = axios.create({
  baseURL: "/api",
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("itsm_token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export function login(email, password) {
  return api.post("/auth/login", { email, password });
}

export function getMe() {
  return api.get("/auth/me");
}

export function getTickets(status) {
  const params = status ? { status } : {};
  return api.get("/tickets", { params });
}

export function getTicket(id) {
  return api.get(`/tickets/${id}`);
}

export function createTicket(data) {
  return api.post("/tickets", data);
}

export function updateTicketStatus(id, status) {
  return api.patch(`/tickets/${id}/status`, { status });
}

export function addComment(id, body) {
  return api.post(`/tickets/${id}/comments`, { body });
}

export function searchKB(q) {
  const params = q ? { q } : {};
  return api.get("/knowledge", { params });
}

export function getKBArticle(id) {
  return api.get(`/knowledge/${id}`);
}

export function getAnalytics() {
  return api.get("/analytics/summary");
}

export function getTechAnalytics() {
  return api.get("/analytics/technicians");
}

export default api;
